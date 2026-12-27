# frozen_string_literal: true

require 'date'
require 'json'
require 'yaml'

module CircleCIDocs
  ROOT_DOCS = %w[AGENTS.md README.md CONTRIBUTING.md].freeze
  MACHINE_KEYS = %w[schema_version status applies_to].freeze
  MANIFEST = 'docs/doc-lifecycle-manifest.json'
  MANIFEST_SCHEMA = 'coding-harness-doc-lifecycle-manifest/v1'
  DOC_SCHEMA = 'coding-harness-doc/v1'
  ALIGNMENT = {
    'doc_type' => 'docType', 'authority' => 'canonicality', 'distribution' => 'distribution',
    'lifecycle_state' => 'lifecycleState', 'semver_impact' => 'semverDefault', 'owner' => 'owner'
  }.freeze
  LISTS = %w[audience maintenance_trigger validated_by depends_on].freeze
  DATES = %w[created last_reviewed].freeze
  BRANCH_ONLY = { 'branches' => { 'only' => 'main' }, 'tags' => { 'ignore' => '/.*/' } }.freeze
  PR_ONLY = { 'branches' => { 'ignore' => 'main' }, 'tags' => { 'ignore' => '/.*/' } }.freeze
  PUBLISH_REQUIRES = %w[dependency-scan orb-pinning native-docs-gate lint typecheck test audit check memory security-scan].freeze

  def self.assert(condition, message)
    raise ArgumentError, message unless condition
  end

  def self.safe_path(path)
    pieces = path.is_a?(String) ? path.split('/', -1) : []
    assert(!pieces.empty? && pieces.none? { |piece| ['', '.', '..'].include?(piece) }, "Invalid repository path #{path.inspect}")
    assert(!path.include?("\\") && !path.match?(/[[:cntrl:]]/), "Invalid repository path #{path.inspect}")
    assert(pieces.each_index.none? { |i| File.symlink?(pieces.take(i + 1).join('/')) }, "Symlink in policy path #{path}")
    path
  end

  def self.frontmatter(content)
    content = content.gsub("\r\n", "\n")
    return [{}, content] unless content.start_with?("---\n")

    header, body = content.delete_prefix("---\n").split(/^---[ \t]*$\n?/, 2)
    assert(body, 'Unclosed YAML frontmatter')
    metadata = YAML.safe_load(header, permitted_classes: [Date]) || {}
    assert(metadata.is_a?(Hash), 'Frontmatter must be a YAML mapping')
    [metadata, body]
  end

  def self.prose(body)
    fence = nil
    body.lines.reject do |line|
      marker = line[/^ {0,3}([\x60~]{3,})/, 1]
      was_fenced = fence
      if fence
        fence = nil if line.match?(/^ {0,3}#{Regexp.escape(fence[0])}{#{fence.size},}[ \t]*$/)
      elsif marker && marker.chars.uniq.size == 1
        fence = marker
      end
      was_fenced || fence
    end
  end

  def self.metadata_errors(content)
    metadata, body = frontmatter(content)
    keys = MACHINE_KEYS & metadata.keys
    prose(body).map do |line|
      label = line[/^ {0,3}#{'#'}{1,6}\s+(.+?)\s*#*\s*$/, 1] || line[/^\s*[-*+]\s+\[([^\]]+)\]\(#[^)]+\)/, 1]
      key = label&.delete(96.chr)&.strip&.downcase&.gsub(/\s+/, '_')
      "#{key} belongs in frontmatter only" if keys.include?(key)
    end.compact.uniq
  end

  def self.lifecycle_input?(path)
    [MANIFEST, 'docs/doc-lifecycle.schema.json'].include?(path) ||
      path.start_with?('src/templates/') ||
      path.match?(%r{\A\.harness/(research|audits|implementation-notes|specs|plan|linear)/.+\.md\z})
  end

  def self.manifest_entries(paths)
    unless File.file?(safe_path(MANIFEST))
      assert(paths.none? { |path| lifecycle_input?(path) }, "#{MANIFEST} is required for changed lifecycle inputs")
      return nil
    end

    manifest = JSON.parse(File.read(MANIFEST))
    assert(manifest.is_a?(Hash) && manifest['schema'] == MANIFEST_SCHEMA, "#{MANIFEST} has an invalid schema")
    entries = manifest['documents']
    assert(entries.is_a?(Array) && entries.all? { |entry| entry.is_a?(Hash) }, "#{MANIFEST} must contain document entries")
    governed = entries.map { |entry| safe_path(entry.fetch('path')) }
    assert(governed.uniq == governed, "#{MANIFEST} has duplicate document paths")
    entries if paths.any? { |path| lifecycle_input?(path) || governed.include?(path) }
  end

  def self.lifecycle_fields(entry, metadata)
    expected = ALIGNMENT.transform_values { |field| entry.fetch(field) }
    expected['canon_class'] = entry['canonicality'] == 'canon' ? 'canonical' : entry['canonicality']
    expected['doc_schema'] = DOC_SCHEMA
    expected.each do |key, value|
      assert(value.is_a?(String) && !value.empty? && metadata[key] == value, "#{key} disagrees with the lifecycle manifest")
    end
    assert(metadata['review_cadence'].is_a?(String) && !metadata['review_cadence'].empty?, 'Missing review_cadence')
    LISTS.each do |key|
      assert(metadata[key].is_a?(Array) && !metadata[key].empty?, "#{key} must be a nonempty list")
    end
  end

  def self.lifecycle_transition(metadata)
    state = metadata['lifecycle_state']
    date_keys = metadata.key?('remove_after') || state == 'deprecated' ? DATES + ['remove_after'] : DATES
    date_keys.each do |key|
      value = metadata[key].to_s
      assert(value.match?(/\A\d{4}-\d{2}-\d{2}\z/) && Date.iso8601(value), "#{key} must use YYYY-MM-DD")
    end
    return unless %w[deprecated superseded].include?(state)

    replacement = safe_path(metadata['superseded_by'])
    assert(File.file?(replacement), "Missing lifecycle replacement #{replacement}")
  end

  def self.lifecycle_errors(paths)
    entries = manifest_entries(paths)
    return ['no governed paths changed', []] unless entries

    errors = entries.flat_map do |entry|
      path = entry.fetch('path')
      checked(path) do
        metadata, = frontmatter(File.read(safe_path(path)))
        lifecycle_fields(entry, metadata)
        lifecycle_transition(metadata)
        (metadata['depends_on'] + entry.fetch('dependsOn', [])).uniq.each do |dep|
          assert(File.exist?(safe_path(dep)), "Missing documentation dependency #{dep.inspect}")
        end
        []
      end
    end
    ["#{entries.size} governed documents", errors]
  end

  def self.truth_source_errors(policy)
    policy.fetch('contextIntegrityPolicy').fetch('truthSources').select { |source| source['required'] }.map do |source|
      path = safe_path(source.fetch('path'))
      exists = source.fetch('kind') == 'directory' ? File.directory?(path) : File.file?(path)
      "Missing required truth source #{path}" unless exists
    end.compact
  end

  def self.provider_errors(paths, provider)
    paths.map do |path|
      next unless File.file?(safe_path(path))

      declared = File.read(path).lines.map do |line|
        token = line[/\bactive(?:\s+CI)?\s+provider(?:\*\*)?\s*(?::|=|\bis\b)\s*[\x60'"*]*(Circle\s?CI|GitHub[ -]?Actions)\b/i, 1]
        token&.downcase&.delete(' -')
      end.compact.uniq
      "#{path} declares a CI provider inconsistent with #{provider}" if (declared - [provider]).any?
    end.compact
  end

  def self.manager_errors(policy)
    manager = policy.fetch('packageManagerPolicy').fetch('requiredManager')
    return [] unless manager

    package = JSON.parse(File.read('package.json'))
    errors = []
    declared = package['packageManager']&.split('@')&.first
    errors << "package.json declares #{declared}, expected #{manager}" if declared && declared != manager
    ROOT_DOCS.each do |path|
      commands = File.read(safe_path(path)).scan(/^\s*(?:\$\s+)?(npm|pnpm|yarn)\s+(?:ci|install|run)\b/).flatten
      errors << "#{path} documents commands inconsistent with #{manager}" if (commands - [manager]).any?
    end
    errors
  end

  def self.consistency(policy, config)
    candidate = JSON.parse(File.read('harness.contract.json'))
    actual = candidate.dig('ciProviderPolicy', 'activeProvider')
    expected = policy.fetch('ciProviderPolicy').fetch('activeProvider')
    errors = truth_source_errors(policy)
    errors << "Active CI provider must be #{expected}" unless actual == expected && expected == 'circleci'
    surfaces = policy.fetch('docsGatePolicy').fetch('surfaces').select { |doc| doc.fetch('requiredFor').include?('workflow_authority') }
    errors.concat(provider_errors((ROOT_DOCS + surfaces.map { |doc| doc.fetch('path') }).uniq, expected))
    errors.concat(manager_errors(policy))
    check = production_graph(config).fetch('check')
    errors << 'CircleCI required check must depend on successful typecheck' unless check['requires'] == ['typecheck']
    errors
  end

  def self.workflow_jobs(config)
    jobs = config.fetch('workflows').fetch('pr-pipeline').fetch('jobs').map do |entry|
      job, options = entry.is_a?(String) ? [entry, {}] : entry.first
      [options.fetch('name', job), options]
    end
    assert(jobs.map(&:first).uniq.size == jobs.size, 'Duplicate CircleCI workflow job name')
    jobs.to_h
  end

  def self.production_graph(config)
    jobs = workflow_jobs(config)
    publish = jobs.fetch('publish-pages')
    native = jobs.fetch('native-docs-gate')
    assert(native['check'] == 'docs' && native['filters'] == { 'tags' => { 'ignore' => '/.*/' } },
           'Native docs must run on branches including main and exclude tags')
    assert(!native.key?('context'), 'Native docs must run without a production context')
    release = jobs.fetch('release-portfolio')
    assert(publish['filters'] == BRANCH_ONLY && release['filters'] == BRANCH_ONLY, 'Production requires main and excludes tags')
    assert(publish['requires'] == PUBLISH_REQUIRES, 'Production publisher must keep all success-only prerequisites')
    verify_browser_gate(jobs)
    jobs
  end

  def self.verify_browser_gate(jobs)
    approval = jobs.fetch('verify-live-pages')
    assert(approval == { 'type' => 'approval', 'requires' => ['publish-pages'], 'filters' => BRANCH_ONLY },
           'Browser sign-off must follow a successful main publish without production credentials')
    required = jobs.fetch('release-portfolio').fetch('requires')
    assert(required == %w[publish-pages verify-live-pages], 'Release requires publish and browser sign-off')
    published = { 'publish-pages' => 'success' }
    assert(!ready?(required, published), 'Release allows missing browser sign-off')
    %w[on_hold canceled failed unauthorized].each do |status|
      assert(!ready?(required, published.merge('verify-live-pages' => status)), "Release allows #{status} sign-off")
    end
    assert(ready?(required, published.merge('verify-live-pages' => 'success')), 'Release rejects browser sign-off')
  end

  def self.rehearse(config)
    jobs = production_graph(config)
    rehearsal = jobs.fetch('native-docs-release-rehearsal')
    assert(rehearsal['filters'] == PR_ONLY && !rehearsal.key?('context'), 'Rehearsal must be PR-only with no context')
    assert(rehearsal['requires'] == ['native-docs-gate'], 'Rehearsal requires successful native docs')
    proposed = jobs.fetch('publish-pages').fetch('requires')
    outcomes = proposed.map { |name| [name, 'success'] }.to_h
    %w[failed canceled unauthorized].each do |status|
      failed = outcomes.merge('native-docs-gate' => status)
      assert(!ready?(proposed, failed), "Proposed release allows #{status} docs")
    end
    assert(!ready?(proposed, outcomes.reject { |name, _| name == 'native-docs-gate' }), 'Proposed release allows missing docs')
    assert(ready?(proposed, outcomes), 'Proposed release rejects all-success prerequisites')
  end

  def self.ready?(requires, statuses)
    requires.all? { |name| statuses[name] == 'success' }
  end

  def self.checked(path)
    yield
  rescue ArgumentError, KeyError, JSON::ParserError, Psych::Exception, Errno::ENOENT => error
    ["#{path}: #{error.message}"]
  end

  def self.docs(input, config)
    paths = input.fetch('paths')
    metadata = input.fetch('updated').select { |path| path.end_with?('.md') && (ROOT_DOCS.include?(path) || path.start_with?('docs/')) }
    errors = metadata.flat_map do |path|
      checked(path) { metadata_errors(File.read(safe_path(path))).map { |error| "#{path}: #{error}" } }
    end
    lifecycle, lifecycle_findings = lifecycle_errors(paths)
    errors.concat(lifecycle_findings)
    errors.concat(consistency(input.fetch('policy'), config))
    puts JSON.generate(check: 'docs-policy', head: input.fetch('head'), base: input.fetch('base'),
                       metadata_paths: metadata, lifecycle: lifecycle, errors: errors)
    errors.empty?
  end
end

if $PROGRAM_NAME == __FILE__
  begin
    config = YAML.safe_load(File.read('.circleci/config.yml'), aliases: true)
    if ARGV == ['release']
      CircleCIDocs.rehearse(config)
      puts "Production dependency rehearsal passed for #{ENV.fetch('CIRCLE_SHA1', 'local candidate')}; no deployment executed."
    else
      exit(CircleCIDocs.docs(JSON.parse($stdin.read), config) ? 0 : 1)
    end
  rescue ArgumentError, KeyError, JSON::ParserError, Psych::Exception, Errno::ENOENT => error
    warn error.message
    exit 1
  end
end
