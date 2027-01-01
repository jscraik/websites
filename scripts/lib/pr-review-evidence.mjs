/** Enforce the hosted human quorum separately from independent bot-review evidence. */
export function checkHumanApprovals(result, approvals, required, head, addBlocker) {
  if (!Number.isInteger(required) || required < 0) {
    addBlocker(result, "approval_policy_invalid", "Required human approval count is unavailable or invalid");
  } else if (approvals.length < required) {
    addBlocker(result, "independent_approval_missing", `Current-head independent human approvals: ${approvals.length}; required: ${required}`, { head_sha: head });
  }
}

/** Inventory formal review artifacts only for an exact authenticated provider identity. */
export function currentBotReviews(entries, head, prUrl, login) {
  if (!["chatgpt-codex-connector[bot]", "coderabbitai[bot]"].includes(login)) return [];
  return entries.filter(review => review?.user?.login === login && review.user?.type === "Bot" &&
    Number.isInteger(review.user?.id) && review.user.id > 0 && Number.isInteger(review.id) && review.id > 0 &&
    review.commit_id === head && review.html_url === `${prUrl}#pullrequestreview-${review.id}` &&
    ["APPROVED", "COMMENTED"].includes(review.state));
}

/** Re-read the PR after the checks and reject incomplete thread inventories. */
export function stablePullRequest(repo, pr, current) {
  if (!current || current.url !== `https://github.com/${repo}/pull/${pr.number}`) return false;
  const keys = ["url", "number", "headRefName", "baseRefName", "headRefOid", "baseRefOid"];
  if (!keys.every(key => pr[key] && pr[key] === current[key])) return false;
  if (current.state !== "OPEN" || current.isDraft !== false || !["CLEAN", "UNSTABLE"].includes(current.mergeStateStatus)) return false;
  if (![null, "APPROVED"].includes(current.reviewDecision)) return false;
  return allThreadsResolved(current.reviewThreads);
}

function allThreadsResolved(threads) {
  return threads?.pageInfo?.hasNextPage === false && Array.isArray(threads.nodes) &&
    threads.totalCount === threads.nodes.length && threads.nodes.every(thread => thread?.isResolved === true);
}

/** Require explicit clean verdicts in two live snapshots. Review counts alone cannot clear a merge. */
export function cleanBotVerdicts(pr, before, after, first = {}, last = {}) {
  // REST exposes submission time only. Compare all formal reviews, including older ones.
  const inventory = entries => JSON.stringify(entries.filter(item => item.formal).map(item =>
    [item.id, item.user?.id, item.user?.login, item.commit_id, item.submitted_at, item.state, item.body]));
  if (inventory(before) !== inventory(after)) return false;
  if (first.rabbit?.check_run_id !== last.rabbit?.check_run_id ||
      JSON.stringify(first.codex) !== JSON.stringify(last.codex)) return false;
  const snapshots = [[before, first], [after, last]];
  const pairs = snapshots.map(([entries, proof]) => {
    const code = currentCodexCompletion(entries, pr.headRefOid, pr.url, { ...proof.codex, before });
    const latest = latestBotEvent(entries, "chatgpt-codex-connector[bot]");
    const rabbit = currentCodeRabbitCompletion(entries, pr.headRefOid, pr.url, proof.rabbit);
    if (!latest || (latest !== code && (!proof.codex || latest.html_url !== proof.codex.summary_url))) return [];
    return [code, rabbit];
  });
  return pairs.every(pair => pair.length === 2) && pairs[1].every((entry, i) =>
    Boolean(entry && entry.id === pairs[0][i]?.id && unchangedComment(before, entry)));
}

/** Reject edits, replacements or deletions across the live recheck. */
function unchangedComment(before, entry) {
  if (!Array.isArray(before) || !Number.isFinite(Date.parse(entry.updated_at))) return false;
  const matches = before.filter(item => item?.id === entry.id);
  if (matches.length !== 1) return false;
  const [prior] = matches;
  return prior.html_url === entry.html_url && prior.body === entry.body &&
    prior.updated_at === entry.updated_at && prior.user?.id === entry.user.id &&
    prior.user.login === entry.user.login && prior.user.type === entry.user.type;
}

/** For separately verified verdicts, require their distinct live artifacts on this PR. */
function splitCodexReview(entries, head, prUrl, proof) {
  if (proof?.reviewed_head !== head || proof.code_findings !== "none" ||
    proof.security_findings !== "no_findings" || proof.code_receipt_url === proof.security_receipt_url) return null;
  const receipts = entries.filter(entry => entry?.user?.login === "chatgpt-codex-connector[bot]" &&
    entry.user.type === "Bot" && Number.isSafeInteger(entry.user.id) && entry.user.id > 0 &&
    Number.isSafeInteger(entry.id) && entry.id > 0 && entry.html_url === `${prUrl}#issuecomment-${entry.id}` &&
    typeof entry.body === "string" && entry.body.startsWith("<!-- codex-review-receipt:v1 -->"));
  const code = receipts.filter(entry => entry.html_url === proof.code_receipt_url);
  const security = receipts.filter(entry => entry.html_url === proof.security_receipt_url);
  if (code.length !== 1 || security.length !== 1 || code[0].user.id !== security[0].user.id) return null;
  return unchangedComment(proof.before, code[0]) && unchangedComment(proof.before, security[0]) ? code[0] : null;
}

function isBotComment(entry, prUrl) {
  return entry?.user?.type === "Bot" && Number.isInteger(entry.user.id) && entry.user.id > 0 &&
    Number.isInteger(entry.id) && entry.id > 0 && entry.html_url === `${prUrl}#issuecomment-${entry.id}` &&
    typeof entry.body === "string";
}

function codexSummary(entries, head, prUrl) {
  const candidates = [];
  for (const entry of entries) {
    if (entry?.user?.login !== "chatgpt-codex-connector[bot]" || !isBotComment(entry, prUrl)) continue;
    if (!entry.body.startsWith("<!-- codex-pull-request-review-summary -->")) continue;
    const markers = [...entry.body.matchAll(/<!-- codex-review-state:v1 (.*?) -->/g)];
    if (markers.length !== 1) return null;
    try {
      const { code_review: code, security_review: security } = JSON.parse(markers[0][1]);
      if (code?.commit_sha === head) candidates.push({ entry, code, security });
    } catch {
      return null;
    }
  }
  return candidates.length === 1 ? candidates[0] : null;
}

function consistentSecurity(security, head, split) {
  if (security === undefined) return true;
  if (security?.commit_sha !== head || security.status !== "completed") return false;
  const flags = [security.has_any_findings, security.has_unresolved_findings];
  return flags.every(value => value === false) || (split && flags.every(value => value === null));
}

/** Locate an authenticated current-head Codex completion artifact, not merge clearance. */
export function currentCodexCompletion(entries, head, prUrl, proof = null) {
  const summary = codexSummary(entries, head, prUrl);
  if (!summary || entries.some(item => conflictingReceipt(item, head, prUrl))) return null;
  const { entry, code } = summary;
  const split = Boolean(proof?.code_receipt_url && proof.security_receipt_url);
  if (code.status !== "completed" || !consistentSecurity(summary.security, head, split)) return null;
  const clean = code.has_any_findings === false && code.has_unresolved_findings === false;
  if (split) {
    if (!matchesSplitSummary(entry, code, proof, clean)) return null;
    return splitCodexReview(entries, head, prUrl, proof);
  }
  return clean ? entry : null;
}

function matchesSplitSummary(entry, code, proof, clean) {
  const unknown = code.has_any_findings === null && code.has_unresolved_findings === null;
  return (clean || unknown) && proof.summary_url === entry.html_url && unchangedComment(proof.before, entry);
}

/** Match the live comment against a full review already verified by the caller. */
function matchesNativeReview(entry, head, evidence) {
  return evidence?.reviewed_head === head && evidence.incremental === false &&
    evidence.summary_url === entry.html_url && evidence.summary_body === entry.body &&
    Number.isSafeInteger(evidence.check_run_id) && evidence.check_run_id > 0 &&
    entry.body.startsWith("<!-- coderabbit-ai-generated:v1 -->");
}

function latestBotEvent(entries, login, fullReview = false) {
  const events = entries.filter(entry => entry?.user?.login === login);
  const dated = events.map(entry => ({ entry, time: Math.max(Date.parse(entry.created_at), Date.parse(entry.updated_at)) }));
  if (dated.some(event => !Number.isFinite(event.time))) return null;
  dated.sort((left, right) => right.time - left.time);
  if (!dated.length || (dated[1] && dated[0].time === dated[1].time)) return null;
  if (fullReview || login === "chatgpt-codex-connector[bot]") return dated[0].entry;
  const newestCreated = Date.parse(dated[0].entry.created_at);
  if (dated.slice(1).some(event => Date.parse(event.entry.created_at) >= newestCreated)) return null;
  return dated[0].entry;
}

function matchesReply(entry, head) {
  const header = "<!-- This is an auto-generated reply by CodeRabbit -->";
  const tip = "> [!TIP]\n> For best results, initiate chat on the files or code changes.";
  const analysis = /<details>\n<summary>🧩 Analysis chain<\/summary>\n\n🏁 Script executed:\n\n```shell\ngh api repos\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/issues\/comments\/[1-9][0-9]*\n```\n\nLength of output: [0-9]+\n\n---\n\n<\/details>\n\n/;
  const mention = /^(?:`@[A-Za-z0-9][A-Za-z0-9-]{0,38}`|@[A-Za-z0-9][A-Za-z0-9-]{0,38})\n\n/;
  let body = entry.body.replace(/^<!-- coderabbit-ai-generated:v1 -->\n\n/, "");
  if (!body.startsWith(`${header}\n\n`)) return false;
  body = body.slice(header.length + 2);
  if (body.startsWith(`${tip}\n\n`)) body = body.slice(tip.length + 2);
  const trace = analysis.exec(body);
  if (trace?.index === 0) body = body.slice(trace[0].length);
  body = body.replace(mention, "");
  return body === `No findings for ${head}.\n\n_You are interacting with an AI system._`;
}

/** Locate a supported authenticated CodeRabbit artifact. Merge clearance also requires a second live snapshot. */
export function currentCodeRabbitCompletion(entries, head, prUrl, evidence = null) {
  if (!/^[0-9a-f]{40}(?:[0-9a-f]{24})?$/.test(head)) return null;
  const candidates = entries.filter(item => !cleanSubmission(item, { headRefOid: head, url: prUrl }, evidence));
  const native = latestBotEvent(candidates, "coderabbitai[bot]", true);
  if (isBotComment(native, prUrl) && matchesNativeReview(native, head, evidence)) return native;
  const entry = latestBotEvent(entries, "coderabbitai[bot]");
  if (!isBotComment(entry, prUrl)) return null;
  return matchesReply(entry, head) ? entry : null;
}

function currentReviews(reviews, pr) {
  const latestByReviewer = new Map();
  for (const review of reviews) {
    if (review.commit_id !== pr.headRefOid) continue;
    const reviewer = review.user?.login || review.user?.id || review.id;
    const previous = latestByReviewer.get(reviewer);
    if (review.state === "COMMENTED" && ["APPROVED", "CHANGES_REQUESTED"].includes(previous?.state)) continue;
    latestByReviewer.set(reviewer, review);
  }
  return [...latestByReviewer.values()].filter((review) => review.state !== "DISMISSED");
}


function isBot(review) {
  const login = review.user?.login || "";
  return review.user?.type === "Bot" || login.endsWith("[bot]") || /coderabbit|codex|chatgpt/i.test(login);
}

function botEvidence(current, pr, evidence, getComments) {
  const currentCodex = currentBotReviews(current, pr.headRefOid, pr.url, "chatgpt-codex-connector[bot]");
  const currentCodeRabbit = currentBotReviews(current, pr.headRefOid, pr.url, "coderabbitai[bot]");
  const comments = currentCodex.length && currentCodeRabbit.length ? [] : getComments();
  const completion = currentCodexCompletion(comments, pr.headRefOid, pr.url, { ...evidence?.codex, before: evidence?.before });
  const rabbitCompletion = currentCodeRabbitCompletion(comments, pr.headRefOid, pr.url, evidence?.rabbit);
  return {
    current_codex: currentCodex.length || (completion ? 1 : 0),
    codex_completion_artifact: completion?.html_url ?? null,
    current_coderabbit: currentCodeRabbit.length || (rabbitCompletion ? 1 : 0),
    coderabbit_completion_artifact: rabbitCompletion?.html_url ?? null,
  };
}

export function summarizeReviews(reviews, pr, requiredApprovals, evidence, getComments) {
  const current = currentReviews(reviews, pr);
  const independentApprovals = current.filter(
    (review) => review.state === "APPROVED" && !isBot(review) && review.user?.login !== pr.author?.login,
  );
  const summary = {
    head_sha: pr.headRefOid,
    total: reviews.length,
    current_head: current.map((review) => ({ login: review.user?.login, state: review.state, commit_id: review.commit_id })),
    independent_approvals: independentApprovals.map((review) => review.user?.login),
    required_human_approvals: requiredApprovals,
    ...botEvidence(current, pr, evidence, getComments),
  };
  return { summary, independentApprovals };
}

function exactCoverage(body, pr) {
  const markers = [...body.matchAll(/^<!-- final_review_risk_coverage:(.*) -->$/gm)];
  const ranges = body.split("\n").filter(line => line.startsWith("Reviewing files that changed"));
  if (markers.length !== 1 || ranges.length !== 1) return false;
  const expected = `Reviewing files that changed from the base of the PR and between ${pr.baseRefOid} and ${pr.headRefOid}.`;
  try {
    const data = JSON.parse(markers[0][1]);
    return ranges[0] === expected && data.kind === "reviewed" && data.sourceCommitId === pr.headRefOid &&
      data.coveredCommitId === pr.headRefOid && [false, undefined].includes(data.pathFiltersExcludedFiles);
  } catch { return false; }
}

function cleanSubmission(item, pr, run) {
  if (!item.formal || !run || !currentBotReviews([item], pr.headRefOid, pr.url, "coderabbitai[bot]").length) return false;
  const time = Date.parse(item.submitted_at);
  if (!(time >= run.started && time <= run.completed)) return false;
  if (item.state === "APPROVED" && item.body === "") return true;
  return ["No actionable comments were generated in the recent review.", `No findings for ${pr.headRefOid}.`].includes(item.body);
}

function blockedReviewStatus(body) {
  return body.split("\n").some(line => {
    const text = line.trim().replace(/^(?:>\s*)+/, "").replace(/^#{1,6}\s+/, "");
    if (/^<!-- This is an auto-generated comment: (?:reviews? paused|incremental review|review skipped) by coderabbit\.ai -->$/i.test(text)) return true;
    const label = text.replace(/^<summary>/i, "").replace(/<\/summary>$/i, "").replace(/\*\*/g, "");
    return /^(?:reviews? paused|incremental review|review skipped)(?:[.!]?|\s*[·:]\s*.+)$/i.test(label);
  });
}

function nativeProof(pr, entries, runs) {
  const entry = latestBotEvent(entries.filter(item => !item.formal), "coderabbitai[bot]", true);
  if (!isBotComment(entry, pr.url) || !exactCoverage(entry.body, pr)) return null;
  if (!/^No actionable comments were generated in the recent review\.$/m.test(entry.body) ||
      blockedReviewStatus(entry.body)) return null;
  const proof = verifiedCheck(pr, runs, entry);
  const others = entries.filter(item => item !== entry && item.user?.login === entry.user.login &&
    !cleanSubmission(item, pr, proof));
  if (!proof || others.some(item => Math.max(Date.parse(item.created_at), Date.parse(item.updated_at)) >= proof.started)) return null;
  return proof;
}

function completedReviewWindow(run, entry) {
  const started = Date.parse(run.started_at), completed = Date.parse(run.completed_at);
  if (!Number.isFinite(started) || !Number.isFinite(completed) ||
      Date.parse(entry.updated_at) < started || started > completed) return null;
  return { started, completed };
}

function verifiedCheck(pr, runs, entry) {
  const matches = runs.filter(run => run?.app?.id === 347564 && run.app.slug === "coderabbitai" && run.name === "CodeRabbit");
  const [run] = matches;
  if (matches.length !== 1 || run.head_sha !== pr.headRefOid || run.status !== "completed" ||
      run.conclusion !== "success" || !run.output?.summary?.startsWith("Result: Success - Review completed\n")) return null;
  const window = completedReviewWindow(run, entry);
  if (!window) return null;
  const link = pr.url.replace("https://github.com/", "https://app.coderabbit.ai/change-stack/");
  const line = run.output.summary.split("\n")[2];
  if (line?.split("?")[0].replace(/\)$/, "") !== `CodeRabbit Review: [Open CodeRabbit Review](${link}`) return null;
  return { reviewed_head: pr.headRefOid, summary_url: entry.html_url, summary_body: entry.body,
    incremental: false, check_run_id: run.id, ...window };
}

// The optional help text must match the complete provider footer, including its closing tag.
const codeHelp = "<details> <summary>ℹ️ About Codex in GitHub</summary>\n<br/>\n\n[Your team has set up Codex to review pull requests in this repo](https://chatgpt.com/codex/cloud/settings/general). Reviews are triggered when you\n- Open a pull request for review\n- Mark a draft as ready\n- Comment \"@codex review\".\n\nIf Codex has suggestions, it will comment; otherwise it will react with 👍.\n\n\n</details>";
const securityHelp = "_Only the user who started this review can view the report in Codex._\n\n<details> <summary>ℹ️ About Codex security reviews in GitHub</summary>\n<br/>\n\nThis is an experimental Codex feature. Security reviews are triggered when:\n- You comment \"@codex security review\"\n- A regular code review gets triggered (for example, \"@codex review\" or when a PR is opened), and you’re opted in so security review runs alongside code review\n\nOnce complete, Codex will leave suggestions, or a comment if no findings are found.\n\n\n</details>";

function receiptKind(entry, head, prUrl) {
  if (!isBotComment(entry, prUrl) || entry.user.login !== "chatgpt-codex-connector[bot]") return null;
  const [marker, ...parts] = entry.body.split("\n\n");
  if (marker !== "<!-- codex-review-receipt:v1 -->") return null;
  const revision = "**Reviewed commit:** `" + head.slice(0, 10) + "`";
  const cleanCode = ["Hooray!", "Nice work!", "Chef's kiss.", ":tada:", ":rocket:", "What shall we delve into next?", "Already looking forward to the next diff."]
    .some(ending => parts[0] === "Codex Review: Didn't find any major issues. " + ending);
  if (cleanCode && parts[1] === revision &&
      parts.slice(2).join("\n\n") === codeHelp) return "code";
  return securityReceiptKind(parts, revision);
}

function securityReceiptKind(parts, revision) {
  const securityTitles = ["### 🛡️ Codex Security Review", "### 🛡️ Codex Security Review · _Automatically triggered_"];
  if (securityTitles.includes(parts[0]) && parts[2] === revision &&
      parts[1] === "Security review completed. No security issues were found in this pull request." &&
      /^\[View security finding report\]\(https:\/\/chatgpt\.com\/codex\/cloud\/tasks\/task_[a-z0-9_]+\)$/.test(parts[3]) &&
      parts.slice(4).join("\n\n") === securityHelp) return "security";
  return null;
}

function conflictingReceipt(entry, head, url) {
  if (entry?.user?.login !== "chatgpt-codex-connector[bot]" || entry.user.type !== "Bot") return false;
  if (!entry.body?.startsWith("<!-- codex-review-receipt:v1 -->")) return false;
  const revisions = [...entry.body.matchAll(/\*\*Reviewed commit:\*\* `([0-9a-f]{7,40})`/gi)];
  if (revisions.length !== 1) return true;
  return head.startsWith(revisions[0][1].toLowerCase()) && !receiptKind(entry, head, url);
}

function splitProof(pr, entries, resolve) {
  const head = pr.headRefOid, { entry: summary, security } = codexSummary(entries, head, pr.url) ?? {};
  if (!summary || summary !== latestBotEvent(entries, "chatgpt-codex-connector[bot]")) return null;
  if (!security || !consistentSecurity(security, head, true)) return null;
  const find = kind => entries.filter(item => item.user?.id === summary.user.id && receiptKind(item, head, pr.url) === kind);
  const code = find("code"), scan = find("security");
  if (code.length !== 1 || scan.length !== 1 || resolve(head.slice(0, 10)) !== head) return null;
  return { reviewed_head: head, code_findings: "none", security_findings: "no_findings",
    code_receipt_url: code[0].html_url, security_receipt_url: scan[0].html_url, summary_url: summary.html_url };
}

export function liveProof(pr, entries, runs, resolve) {
  return { rabbit: nativeProof(pr, entries, runs), codex: splitProof(pr, entries, resolve) };
}

/** Join GitHub cursor pages only when every page describes the same PR. */
export function combineThreads(pages) {
  if (!Array.isArray(pages) || !pages.length || pages.some(page => page?.errors)) return null;
  const pulls = pages.map(page => page?.data?.repository?.pullRequest);
  const last = pulls.at(-1), total = last?.reviewThreads?.totalCount;
  if (!Number.isSafeInteger(total) || !pulls.every((pull, i) => samePage(pull, last, i < pulls.length - 1))) return null;
  const nodes = pulls.flatMap(pull => pull.reviewThreads.nodes);
  if (nodes.length !== total || nodes.some(node => !node?.id) || new Set(nodes.map(node => node.id)).size !== total) return null;
  return { ...last, reviewThreads: { ...last.reviewThreads, nodes } };
}

function samePage(pull, last, more) {
  const threads = pull?.reviewThreads;
  if (!Array.isArray(threads?.nodes) || threads.pageInfo?.hasNextPage !== more) return false;
  if (more && (!threads.pageInfo.endCursor || !threads.nodes.length)) return false;
  const keys = ["number", "url", "headRefName", "baseRefName", "headRefOid", "baseRefOid",
    "state", "isDraft", "mergeStateStatus", "reviewDecision"];
  return threads.totalCount === last.reviewThreads.totalCount && keys.every(key => pull[key] === last[key]);
}

/** A missing page, duplicate ID or changing total invalidates native review proof. */
export function combineChecks(pages) {
  if (!Array.isArray(pages) || !pages.length) return [];
  const total = pages[0]?.total_count;
  if (!Number.isSafeInteger(total) || total < 1) return [];
  if (!pages.every(page => page?.total_count === total && Array.isArray(page.check_runs) && page.check_runs.length)) return [];
  const runs = pages.flatMap(page => page.check_runs);
  if (runs.length !== total || runs.some(run => !Number.isSafeInteger(run?.id) || run.id < 1)) return [];
  return new Set(runs.map(run => run.id)).size === total ? runs : [];
}
