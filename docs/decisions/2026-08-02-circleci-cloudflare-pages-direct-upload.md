# CircleCI-controlled Cloudflare Pages Direct Upload

## Status

Accepted — 2026-08-02.

## Context

The portfolio is a static Astro site whose canonical public front door is
`jscraik.com`. CircleCI is the repository's active CI provider, while Cloudflare
Pages is the selected hosting surface. The repository already produces a
static `dist/` artifact, but the CircleCI configuration referenced three npm
scripts that did not exist: `audit`, `audit:strict`, and `test:ci`.

The deployment path must keep pull-request validation separate from production
publication. It must also keep Cloudflare credentials out of Git and bind a
deployment to the exact commit that CircleCI checked out and built.

## Decision

Use **CircleCI-controlled Cloudflare Pages Direct Upload**:

- The `pr-pipeline` workflow's `publish-pages` job runs only for the `main`
  branch and ignores tags.
- Its `publish-pages` job runs `npm ci`, executes `npm run validate:source`,
  checks that `dist/` exists, and uploads that artifact with Wrangler.
- The job uses the restricted CircleCI context
  `cloudflare-pages-production`. That context must provide
  `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and
  `CLOUDFLARE_PAGES_PROJECT`; values are never stored in source or echoed.
- Wrangler is invoked at the repository-pinned version (`4.69.0`) and receives
  `--branch=main` plus the checked-out Git SHA as `--commit-hash` metadata.
- The publish job stamps three HTML routes (`/`, `/proof/` and `/now/`) with the checked-out SHA and
  verifies the Pages project's production branch before uploading. It runs
  the smoke check on the immutable preview deployment URL. A failed preview
  stops publication.
- The job plans a `portfolio-production` release and uploads the same stamped
  directory to `main`. It marks the release running. The publisher checks that
  `jscraik.com` is active on this project and that its canonical production
  deployment matches Wrangler’s new URL, the successful deploy stage, branch
  and full commit. It verifies all three pages at that immutable URL, then
  checks the deployment and domain again in case another upload took over.
- Cloudflare Bot Fight Mode challenged the Node client on the public domain.
  Keep that protection enabled. A maintainer checks the public domain in a
  browser at the `verify-live-pages` hold. After approval, `release-portfolio`
  listens for the `website_uptime` failure signal for 15 minutes.
- Automatic rollback remains disabled. A CircleCI release version is a Git SHA;
  Cloudflare's rollback API requires a Pages deployment ID. Do not enable
  automatic rollback until the mapping and rollback path have been verified.
- The `pr-pipeline` workflow remains the validation authority. Its
  `publish-pages` job is restricted to `main` and requires the applicable
  source, audit, security, and dependency jobs to finish successfully before
  it can publish. Pull-request-only metadata gates are excluded from the
  `main` path, so a branch push cannot satisfy a production publication by
  accident.
- The missing CircleCI command contracts are repaired in `package.json`:
  `test:ci` delegates to the repository's route smoke test, `audit` checks
  runtime dependencies, and `audit:strict` applies a high-severity threshold to
  runtime dependencies. Snyk remains a separate report-only dependency lane.

Before the first production run, the Cloudflare Pages project must exist, have
`main` as its production branch, and be associated with `jscraik.com` through
Cloudflare's Pages custom-domain flow. This decision does not perform that
account, DNS, or hosted-state setup.

## Consequences

- A pull request cannot publish a production Pages deployment accidentally.
- The uploaded artifact is source- and build-bound to the CircleCI checkout.
- A missing or mis-scoped CircleCI context fails the publish job before an
  upload is attempted.
- The release smoke check requires HTTP 200 HTML and the expected
  revision-and-route marker on each selected page. It rejects redirects,
  stale releases, and a fallback page served with HTTP 200.
- If the production smoke check fails after upload, confirm which deployment
  is live. Select an earlier successful production deployment and record its
  Pages deployment ID, immutable HTTPS origin and full Git SHA.
- Use a clean, trusted checkout of **the target deployment’s commit** for
  both checks below. Its `scripts/release-smoke.mjs` defines the routes that
  received a `deployment-revision` marker. Before the route change these were
  `/`, `/proof/`, `/blog/` and `/contact/`. The new set is `/`, `/proof/` and
  `/now/`. This lets the first release with the new routes roll back to the
  previous four-route deployment.
- Before rollback, run
  `node scripts/release-smoke.mjs verify <target-sha> <target-origin> 5`
  with the immutable origin without a trailing slash. Only roll back by the
  verified deployment ID if every target route passes. After rollback, repeat
  the [browser check](#browser-sign-off) for the target SHA and its route list.
  Escalate to the Cloudflare account owner if no stamped target can be verified
  or the restored site fails verification.
- CircleCI succeeds when the validation window closes without a matching
  failure. A silent or disconnected monitor is therefore not evidence of a
  healthy release. Verify webhook delivery during an active validation window
  before relying on this signal.
- Content availability remains a build-time publication decision; this route
  does not add runtime feature flags, a CMS, or a second hosting surface.
- Direct Upload is a deliberate Pages project choice. Moving that project to
  Cloudflare Git integration later would require a new Pages project, according
  to Cloudflare's current Direct Upload documentation.

## Browser sign-off

The upload has already changed the live site when CircleCI pauses. The hold
controls release validation. Cancelling the workflow will not roll back Pages.

1. Open the `main` workflow awaiting approval. Take the full commit SHA and
   the checklist from the end of `publish-pages`. Confirm this is still the
   current release before approving. Cancel a superseded hold.
2. In a fresh private Safari window, open Web Inspector and record the Network
   panel with caches disabled. Load [Home](https://jscraik.com/),
   [Work](https://jscraik.com/proof/) and [About](https://jscraik.com/now/)
   directly. For a rollback, use the target revision’s route list instead.
3. Check each document for a direct HTTP 200, HTML content and the expected
   page. Search its response for `deployment-revision`. The meta tag’s content
   must equal the full SHA followed by a colon and that exact path, including
   the trailing slash. For Work, expect `<full-sha>:/proof/`.
4. Record the workflow ID, UTC time, SHA and each URL, status and marker.
   Keep credentials, cookies and raw network captures out of the record.
   A challenge, redirect, missing marker or mismatch blocks approval. Investigate
   the live deployment and any [Cloudflare security events](https://developers.cloudflare.com/waf/analytics/security-events/).
5. Only after all results match, approve `verify-live-pages` on that workflow.
   CircleCI records the approval. The approval is a human attestation. CircleCI
   cannot inspect the browser. Watch `release-portfolio` through its full window.

## Operator setup outside Git

**Owners**: The portfolio maintainer owns the repository and CircleCI workflow
contract. The Cloudflare account owner owns the Pages project, account token,
and `jscraik.com` custom-domain/DNS association. A CircleCI project
administrator or designated DevOps operator owns the restricted context and
should make the following setup changes without committing any secret values.

Configure the `cloudflare-pages-production` CircleCI context with:

1. `CLOUDFLARE_ACCOUNT_ID` — the Cloudflare account containing the Pages
   project.
2. `CLOUDFLARE_API_TOKEN` — a least-privilege token with Cloudflare Pages Edit
   permission for that account.
3. `CLOUDFLARE_PAGES_PROJECT` — the existing Pages project name.

Associate the Pages project with `jscraik.com` in Cloudflare's Pages dashboard.
Do not add these values to `.circleci/config.yml`, `.env` files, or the Git
history.

Configure the uptime monitor to send a failure webhook to CircleCI with
`component_name` set to `portfolio`, `env` set to `production`,
`signal_name` set to `website_uptime`, and `status` set to `firing`. The
webhook must use the CircleCI validation secret as a bearer token. Keep the
secret in 1Password and the monitor's encrypted secret store, and rotate it
before the expiry shown in CircleCI. Select an alert interval shorter than
the 15-minute validation window, including reminders while an outage persists.
Send a test alert during a controlled active validation window and confirm that
it appears under the matching release check; an HTTP response alone does not
prove the event matched a release.

After setup, the CircleCI administrator should confirm that the context is
attached to the project and that all three variable names are present. A
missing variable must fail the `publish-pages` job before Wrangler is invoked;
add the missing value to the restricted context and rerun the `main` workflow.
An invalid or over-scoped API token must be revoked, replaced with a
least-privilege Pages Edit token, and rerun—never print the token in a job log.
If the Pages project is absent, create it with Direct Upload and set `main` as
its production branch before retrying. If custom-domain association fails,
correct the Pages custom-domain/DNS record in Cloudflare, then rerun the
hosted publication only after the domain reports active.

**Operator actions when issues occur**:

- **Missing context variables**: Access CircleCI organization settings, navigate
  to the `cloudflare-pages-production` context, and add the missing environment
  variables. Escalate to the Cloudflare account administrator if account ID or
  project name is unknown.
- **Invalid API token**: Regenerate a Cloudflare API token with Cloudflare Pages
  Edit permission, update the `CLOUDFLARE_API_TOKEN` value in the CircleCI
  context, and retry the failed job.
- **Pages project absent**: Create the Cloudflare Pages project using Direct
  Upload mode, set `main` as the production branch, and update the
  `CLOUDFLARE_PAGES_PROJECT` context variable with the project name.
- **Custom-domain setup fails**: In the Cloudflare Pages dashboard, navigate to
  the project's custom domain settings, add `jscraik.com`, and verify the DNS
  CNAME record points to the Pages project. Escalate to the DNS administrator if
  DNS changes are restricted.
  <!-- coderabbit-ai-generated:v1 -->

  <!-- coderabbit-ai-generated-section:v1:07ba72d1918a05d5290d368b4b1ee2a5c5ebf9effefc73a46398087b929ae7b4 -->

- **A release fails after upload**: The new Pages deployment may still be live.
  Inspect Cloudflare Pages and, if needed, follow the stamped deployment
  rollback procedure in [Consequences](#consequences). A failed CircleCI
  status does not itself revert Cloudflare.

  <!-- /coderabbit-ai-generated:v1 -->
- **No monitoring events appear**: Check the secret expiry, webhook delivery,
  component, environment, project and signal names. A release that passes with
  no matching events has not proved the monitoring connection.

## Validation

- `npm run test:ci` — **Expected**: Exit code 0, successful route smoke test.
- `npm run audit` — **Expected**: Exit code 0, no runtime vulnerabilities.
- `npm run audit:strict` — **Expected**: Exit code 0, no high-severity runtime
  vulnerabilities.
- `ASTRO_TELEMETRY_DISABLED=1 npm run validate:source` — **Expected**: Exit code
  0, successful static build with `dist/` artifact present.
- `git diff --check` — **Expected**: Exit code 0, no trailing whitespace or
  conflict markers.
- `npm run test:operator-workflow-contract` — **Expected**: Exit code 0, with
  publication prerequisites, release routing, and simulated failure paths
  passing.
- CircleCI `pr-pipeline` on `main` — **Expected**: required validation jobs
  finish green, then `publish-pages` uploads the exact checked-out SHA using the
  restricted context. Check the public release and approve `verify-live-pages`
  before the uptime validation window can start.

These checks prove local command and artifact contracts only. They do not prove
CircleCI context configuration, a successful hosted upload, custom-domain DNS,
matching webhook delivery during an active release, or a working rollback.

## References

- [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)
- [Cloudflare Pages Direct Upload with continuous integration](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/)
- [Cloudflare Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)
