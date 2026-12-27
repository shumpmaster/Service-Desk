// T11's record (plain titles and outcomes) as the owner read it for both parts of S-018's checks
// (decisions/questions/P-005-s018-checks-stop.md; Service-Desk AGENTS.md §4, "Titles, outcomes and
// purposes", model 3.8 batch 1, L-0164), with the Chief of Staff's two settlings:
// - a commit: its subject is `plain_title` and its `Outcome:` sentence is `outcome`, where its last
//   paragraph carries both `Agent-Session:` and `Outcome:`;
// - a pull request: its title is `plain_title` and its outcome sentence (the first sentence after
//   anything that failed or was skipped in its "What this means for you" paragraph) is `outcome`, where
//   its body carries its own `## Purpose` section;
// - a verdict file: its `Outcome:` line straight after its `Verdict:` line is its review event's
//   `outcome`, and `plain_title` is "not recorded";
// - anything else: both "not recorded";
// - the form counts only on Service-Desk's records (its repository name, whatever owner prefix) made at or after 2026-12-01T02:20:43Z, when ledger
//   entry L-0062 was written (commit 6fa6c955, in pull request #490, brought to main by d4b8f1bd; the
//   Chief of Staff's settling, addendum to brief 2d): "made" is a commit's committer time, a pull
//   request's `created_at`, or the committer time of the commit that added a verdict file; a record whose
//   making time the case does not hold is not shown to be made after, so it gives "not recorded"; records
//   in the other projects give "not recorded" (no other project has taken the form);
// - a commit is matched by a sha of 7 characters or more (a prefix of its full sha).
import { NR, sourcePath, instant } from './s018-lib.mjs';

export const DESK_TOOK = Date.parse('2026-12-01T02:20:43Z'); // L-0062 written, 6fa6c955
// Projects compared by repository name (the part after any "/"), since J1 gives `project` as `<repo>`
// and part 1 compares so (`repoOf`); brief 2e, C2-AL / C1-V.
export const FORM_REPOS = ['Service-Desk'];
export const repoOf = (project) => String(project).split('/').pop();
const sameProject = (p, e) => repoOf(p.project) === repoOf(e.project);
const after = (t) => { const ms = typeof t === 'string' ? (Number.isNaN(instant(t)) ? Date.parse(t) : instant(t)) : NaN; return !Number.isNaN(ms) && ms >= DESK_TOOK; };

// Each pull request's outcome sentence, read by the check author from its "What this means for you"
// paragraph as GitHub gave it on 2026-12-03 (the sentence after the one saying what failed or was not done).
// #490 was opened at 01:49:06Z, before L-0062 was written, so it gives "not recorded".
// A pull request with the form that is not listed here must draw one whole sentence of that paragraph.
export const PR_OUTCOMES = {
  'Service-Desk#494': "Merging this brings onto main the records of what did happen: the full list of every way your four projects keep the records the timeline draws, finished after five reviews that each failed on a narrower gap.",
  'Service-Desk#497': "The merge brings this session's records of the timeline spec's last two reviews, the freeze question with your three answers word for word, how the spec was frozen, and the handoff with the next session's start prompt.",
};

function allCommits(data) {
  const out = [];
  for (const p of data.projects || []) for (const c of [...(p.commits || []), ...Object.values(p.branch_commits || {}).flat(), ...Object.values(p.pull_commits || {}).flat()]) if (c && typeof c.sha === 'string') out.push(c);
  return out;
}
// The commit an event names, by a sha of 7 or more characters in its id or source (a prefix match).
export function commitOf(e, data) {
  const cs = allCommits(data);
  for (const h of `${e.id} ${e.source}`.match(/\b[0-9a-f]{7,40}\b/g) || []) {
    const k = cs.find((c) => c.sha.startsWith(h));
    if (k) return k;
  }
  return null;
}
export function lastParagraph(message) {
  const paras = String(message).trim().split(/\n\s*\n/);
  return paras[paras.length - 1];
}
export function commitT11(c) {
  if (!c || !c.commit || typeof c.commit.message !== 'string') return null;
  const last = lastParagraph(c.commit.message);
  const o = /^Outcome:[ \t]*(.+?)\s*$/m.exec(last);
  if (!o || !/^Agent-Session:/m.test(last)) return null;
  if (!after(c.commit.committer && c.commit.committer.date)) return null;
  return { plain_title: c.commit.message.split('\n')[0].trim(), outcome: o[1] };
}
export function meansParagraph(body) {
  const m = /^##\s*What this means for you\s*\n+([\s\S]*?)(\n\s*\n|$)/m.exec(String(body || ''));
  return m ? m[1].replace(/\s+/g, ' ').trim() : null;
}
export function pullT11(pr, project) {
  if (!pr || !/^##\s*Purpose\s*$/m.test(String(pr.body || '')) || !after(pr.created_at)) return null;
  const para = meansParagraph(pr.body);
  const exact = PR_OUTCOMES[`${repoOf(project)}#${pr.number}`];
  return { plain_title: pr.title, outcome: exact !== undefined ? exact : { sentenceOf: para } };
}
// A verdict file's Outcome line (straight after its Verdict line), read for a `review` event in its own
// project, made when the earliest commit on that project's main (`commits`) that adds it was made
// (as part 1 reads it; brief 2e, C2-AO).
export function verdictT11(path, e, data) {
  const proj = (data.projects || []).find((p) => sameProject(p, e) && typeof (p.files || {})[path] === 'string');
  if (!proj) return null;
  const L = proj.files[path].replace(/^\uFEFF/, '').split('\n');
  const i = L.findIndex((l) => /^[\s\u200B-\u200F\uFEFF]*Verdict:/.test(l));
  const o = i >= 0 && /^Outcome:[ \t]*(.+?)\s*$/.exec(L.slice(i + 1).find((l) => l.trim()) || ''); // S-036 AC3: after blank lines too
  if (!o) return null;
  const adds = (proj.commits || []).filter((k) => (k.files || []).some((f) => f.filename === path && f.status === 'added'))
    .map((k) => k.commit.committer.date).sort((x, y) => Date.parse(x) - Date.parse(y));
  if (!adds.length || !after(adds[0])) return null;
  return { plain_title: NR, outcome: o[1] };
}
// The pull request an event names, in the event's own project only (brief 2e, C2-AP).
export function pullOf(e, data) {
  const n = (/\/pull\/(\d+)/.exec(String(e.source)) || /pull request\/(\d+)$/.exec(String(e.id)) || [])[1];
  if (!n) return null;
  for (const p of (data.projects || []).filter((x) => sameProject(x, e))) {
    const pr = (p.pulls || []).find((x) => String(x.number) === n);
    if (pr) return { pr, project: p.project };
  }
  return null;
}
// T11's record for one event: { plain_title, outcome } (outcome a string, or { sentenceOf: paragraph }),
// or both "not recorded".
export function t11Of(e, data) {
  let t = null;
  if (!FORM_REPOS.includes(repoOf(e.project))) return { plain_title: NR, outcome: NR };
  if (e.kind === 'commit') t = commitT11(commitOf(e, data)); else if (e.kind === 'merge') t = mergeT11(e, data); // S-036 AC3: at the end
  else if (e.kind === 'pull request') { const x = pullOf(e, data); t = x && pullT11(x.pr, x.project); }
  else if (e.kind === 'review' && sourcePath(e.source)) t = verdictT11(sourcePath(e.source), e, data);
  return t || { plain_title: NR, outcome: NR };
}
// The sentences of a paragraph, split as part 1 splits them.
export const sentences = (t) => String(t).replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[A-Z"“(])/).map((x) => x.trim()).filter(Boolean);
// Does a drawn outcome meet T11's record? A pull request not written out in PR_OUTCOMES must draw exactly
// one sentence of its paragraph (C1-X: never several).
export function outcomeMeets(got, want) {
  if (typeof want === 'string') return got === want;
  if (typeof got !== 'string' || !want.sentenceOf) return false;
  return sentences(want.sentenceOf).includes(got.replace(/\s+/g, ' ').trim());
}

// S-036 AC3: a merge's outcome is its own `Outcome:` line, wherever it stands in its message; else what its pull request's
// own step takes; else none. `plain_title` stays "not recorded".
function mergeT11(e, data) {
  const c = commitOf(e, data); const msg = c && c.commit ? String(c.commit.message).replace(/\r\n?/g, '\n') : ''; const own = /^Outcome:[ \t]*(.+?)\s*$/m.exec(msg);
  if (own && after(c.commit.committer && c.commit.committer.date)) return { plain_title: NR, outcome: own[1] };
  const n = (/^Merge pull request #(\d+)\b/.exec(msg) || / \(#(\d+)\)$/.exec(msg.split('\n')[0]) || [])[1];
  // a merge whose commit isn't in the case is known by its pull request alone, which names it
  const sha = String(e.id).split('/').pop(); const by = (data.projects || []).filter((p) => sameProject(p, e)).flatMap((p) => p.pulls || []).find((p) => p.merge_commit_sha === sha);
  const x = (n || by) && pullOf({ project: e.project, source: `/pull/${n || by.number}`, id: '' }, data); const t = x && pullT11(x.pr, x.project);
  return t && { plain_title: NR, outcome: t.outcome };
}
