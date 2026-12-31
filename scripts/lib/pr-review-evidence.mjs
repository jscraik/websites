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
  const threads = current.reviewThreads;
  return threads?.pageInfo?.hasNextPage === false && Array.isArray(threads.nodes) &&
    threads.totalCount === threads.nodes.length && threads.nodes.every(thread => thread?.isResolved === true);
}

/** Require explicit clean verdicts in two live snapshots. Review counts alone cannot clear a merge. */
export function cleanBotVerdicts(pr, before, after) {
  for (const entries of [before, after]) {
    const latest = latestBotEvent(entries, "chatgpt-codex-connector[bot]");
    if (!latest || latest !== currentCodexCompletion(entries, pr.headRefOid, pr.url)) return false;
  }
  const finders = [currentCodexCompletion, currentCodeRabbitCompletion];
  return finders.every(find => {
    const entry = find(after, pr.headRefOid, pr.url);
    return Boolean(entry && unchangedComment(before, entry) && find(before, pr.headRefOid, pr.url)?.id === entry.id);
  });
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
      const code = JSON.parse(markers[0][1]).code_review;
      if (code?.commit_sha === head) candidates.push({ entry, code });
    } catch {
      return null;
    }
  }
  return candidates.length === 1 ? candidates[0] : null;
}

/** Locate an authenticated current-head Codex completion artifact, not merge clearance. */
export function currentCodexCompletion(entries, head, prUrl, proof = null) {
  const summary = codexSummary(entries, head, prUrl);
  if (!summary) return null;
  const { entry, code } = summary;
  if (code.status !== "completed") return null;
  const clean = code.has_any_findings === false && code.has_unresolved_findings === false;
  if (proof?.code_receipt_url && proof.security_receipt_url) {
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

function latestBotEvent(entries, login) {
  const events = entries.filter(entry => entry?.user?.login === login);
  const dated = events.map(entry => ({ entry, time: Math.max(Date.parse(entry.created_at), Date.parse(entry.updated_at)) }));
  if (dated.some(event => !Number.isFinite(event.time))) return null;
  dated.sort((left, right) => right.time - left.time);
  if (!dated.length || (dated[1] && dated[0].time === dated[1].time)) return null;
  if (login === "chatgpt-codex-connector[bot]") return dated[0].entry;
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
  const entry = latestBotEvent(entries, "coderabbitai[bot]");
  if (!isBotComment(entry, prUrl)) return null;
  if (matchesNativeReview(entry, head, evidence)) return entry;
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
