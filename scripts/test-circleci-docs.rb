# frozen_string_literal: true

require 'fileutils'
require 'open3'
require 'tmpdir'
require_relative 'check-circleci-docs'

def check(condition, title)
  raise title unless condition
  puts "PASS #{title}"
end

def rejects(title, expected)
  yield
  raise "Expected rejection: #{title}"
rescue ArgumentError => error
  check(error.message.include?(expected), title)
end

metadata = "---\r\nstatus: active\r\nschema_version: 2\r\n---\r\n"
check(CircleCIDocs.metadata_errors(metadata + "# Status\n- [Schema version](#schema-version)\n").size == 2,
      'machine metadata headings and TOC entries fail')
check(CircleCIDocs.metadata_errors(metadata + "~~~markdown\n# Status\n~~~\n# Status updates\n").empty?,
      'code fences and ordinary prose pass')

Dir.mktmpdir do |root|
  Dir.chdir(root) do
    FileUtils.mkdir_p('docs')
    _, errors = CircleCIDocs.lifecycle_errors(['README.md'])
    check(errors.empty?, 'unrelated edits do not require a lifecycle manifest')
    rejects('deleted lifecycle manifest fails', 'required') { CircleCIDocs.lifecycle_errors([CircleCIDocs::MANIFEST]) }
    manifest = { schema: CircleCIDocs::MANIFEST_SCHEMA, documents: [{
      path: 'docs/guide.md', docType: 'guide', canonicality: 'canon', distribution: 'public',
      lifecycleState: 'active', owner: 'site', semverDefault: 'none'
    }] }
    File.write(CircleCIDocs::MANIFEST, JSON.generate(manifest))
    _, errors = CircleCIDocs.lifecycle_errors(['docs/guide.md'])
    check(errors.first.include?('No such file'), 'deleted governed document fails')
    File.write('README.md', "Active CI provider is GitHub Actions\n")
    check(CircleCIDocs.provider_errors(['README.md'], 'circleci').size == 1, 'conflicting provider fails')
    File.write('docs/guide.md', <<~DOC)
      ---
      doc_type: guide
      authority: canon
      canon_class: canonical
      distribution: public
      lifecycle_state: active
      semver_impact: none
      owner: site
      doc_schema: coding-harness-doc/v1
      review_cadence: quarterly
      created: 2026-12-08
      last_reviewed: 2026-12-08
      audience: [contributors]
      maintenance_trigger: [policy change]
      validated_by: [docs check]
      depends_on: [README.md]
      ---
      # Guide
    DOC
    _, errors = CircleCIDocs.lifecycle_errors(['docs/guide.md'])
    check(errors.empty?, 'valid governed document passes')
    File.delete('README.md')
    _, errors = CircleCIDocs.lifecycle_errors(['docs/guide.md'])
    check(errors.first.include?('dependency'), 'missing lifecycle dependency fails')
    policy = { 'contextIntegrityPolicy' => { 'truthSources' => [{ 'path' => 'README.md', 'kind' => 'file', 'required' => true }] } }
    check(CircleCIDocs.truth_source_errors(policy).size == 1, 'missing required truth source fails')
  end
end

config_path = File.expand_path('../.circleci/config.yml', __dir__)
config = YAML.safe_load(File.read(config_path), aliases: true)
check(CircleCIDocs.rehearse(config).nil?, 'production graph and native release dependency pass')
workflow = YAML.safe_load(<<~YAML)
  workflows:
    pr-pipeline:
      jobs:
        - lint
        - checks:
            name: typecheck
            requires: [lint]
YAML
check(CircleCIDocs.workflow_jobs(workflow) == { 'lint' => {}, 'typecheck' => { 'name' => 'typecheck', 'requires' => ['lint'] } },
      'bare and named workflow jobs preserve their effective names and options')
workflow.dig('workflows', 'pr-pipeline', 'jobs') << 'typecheck'
rejects('bare and named workflow jobs cannot share a name', 'Duplicate CircleCI workflow job name') do
  CircleCIDocs.workflow_jobs(workflow)
end
native = CircleCIDocs.workflow_jobs(config).fetch('native-docs-gate')
original_filters = native['filters']
native['filters'] = CircleCIDocs::PR_ONLY
rejects('production rejects a docs job that skips main', 'including main') { CircleCIDocs.rehearse(config) }
native['filters'] = original_filters
publish = CircleCIDocs.workflow_jobs(config).fetch('publish-pages')
publish['requires'] = publish['requires'].map { |name| name == 'native-docs-gate' ? { name => %w[success failed] } : name }
rejects('production cannot bypass failed docs', 'success-only') { CircleCIDocs.rehearse(config) }
