// J12 on the page's side (spec S-001, MD sandbox; AC60, AC61, AC72; trial-view notes 2): the
// GraphQL answer the function hands back raw, judged here, and each pull request cut down to what
// the Timeline and the Queue's deploy check use. Also AC61 (c)'s reader of a pull request's body:
// its `Milestone:` line, its Context bullets and its Why. Pure: no network, no DOM, no storage.

import { plainInline } from './j11.js';

export const NOT_RECORDED = 'not recorded';
export const PULLS_MAX = 300; // J12: at most 3 pages of 100 are read, and at most 300 kept, the newest
export const PULLS_MAX_PAGES = 3;
export const PULLS_ALL_PAGES = 100; // S-036 AC6: a project's job reads every one, 10,000 at most
export const PULLS_FAR = 20; // and a device its list has waited for a long time reads those changed since, 2,000 at most
// J12: the device's own store for them, apart from the blob cache. v2 from 2026-10-17 (model 3.5.0's
// records, draft 5): each kept entry holds whether its merge is the asks-merge job's, so the key moved
// on and v1 is removed on load, every entry read again from J12. v3 from 2026-10-19 (draft 4 of "Work
// ahead by milestones"): each kept entry also holds whether it is estimate-only (AC60), so the key
// moved on again and v2 is removed on load too. v4 from stage VT1 of M3B (J12 and AC60, changed for M3B): each kept
// entry also holds whether it is a weekly value check (`valueCheck` and `valueCheckLine`), so the key moved on again and
// v3 is removed on load, every entry read again from J12, so none lacks them. v5 from S-020 (M7; AC55, J17): each kept
// entry also holds what the timeline's event reader takes from a body (`words`, bodyWords below), so the key moved on
// again and v4 is removed on load.
export const PULLS_KEY = 'desk-pulls-v5';
export const OLD_PULLS_KEYS = ['desk-pulls-v1', 'desk-pulls-v2', 'desk-pulls-v3', 'desk-pulls-v4'];
/** AC60's estimate-only exception (J14): the one path such a pull request changes. */
export const ESTIMATE_PATH = 'intake/estimates.jsonl';
/** AC60: an estimate pull request's `Milestone:` line, exactly, after trimming. */
export const ESTIMATE_MILESTONE = 'none (a rough estimate)';
/** AC60, changed for M3B (J25): the one path a weekly value check's pull request changes. */
export const VALUE_CHECK_PATH = 'intake/value-checks.jsonl';
/** AC60, changed for M3B: a weekly value check's pull request's `Milestone:` line, exactly, after trimming. */
export const VALUE_CHECK_MILESTONE = 'none (a weekly value check)';
export const PULLS_RATE_MS = 60 * 60e3; // J12: after a RATE_LIMITED answer, no read for 60 minutes, then the read again (C; draft 6)
// J12's backoff (2026-10-17, the desk follow-ups; build review round 2 of trial-view notes 2, N1): after
// any other failed read, the next J12 read comes 5, 10, 20 and 40 minutes after failures in a row,
// then every 60 minutes until a read answers; an answer sets it back to the start. A RATE_LIMITED
// answer keeps PULLS_RATE_MS and leaves the step as it was. Held in memory, so each opening starts at 5.
export const PULLS_BACKOFF_MS = Object.freeze([5, 10, 20, 40, 60].map((m) => m * 60e3));

/** The wait after the failure that follows `step` failures in a row (0 for the first): 5, 10, 20, 40, then 60 minutes. */
export function pullsBackoffMs(step) {
  const i = Number.isInteger(step) && step > 0 ? step : 0;
  return PULLS_BACKOFF_MS[Math.min(i, PULLS_BACKOFF_MS.length - 1)];
}
export const TOO_MANY_WORDS = 'older pull requests not read (over 300)';
export const CANT_READ_CHECKS = "the desk's token can't read checks";
export const NO_CHECKS = 'no checks recorded for this pull request';

const CHECK_STATES = new Set(['SUCCESS', 'FAILURE', 'ERROR', 'PENDING', 'EXPECTED']);

// ---------------------------------------------------------------------------
// AC61 (c): a pull request body's `Milestone:` line, Context and Why (model S-032 AC6, as frozen on
// 2026-10-16 at 24987db, merged in Personal-Org-Operating-Model at c816cec, and adopted here with
// model v3.4.0, L-0015). For a body in S-032's form these read as S-032's forms say, as its draft 1
// (7108d1d) did, so the reader is unchanged. The desk reads exactly these and checks no form
// (S-032's `pr-body` check does that in the project's own CI); a body out of form is read as AC61's
// "Where the desk differs from S-032" says, its display leniencies included.

const MILESTONE_RE = /^Milestone:[ \t]*(.*)$/;
const NONE_RE = /^none \((.+)\)$/;
const HEADING_RE = /^#{1,6}[ \t]+(.+?)[ \t]*#*[ \t]*$/;
const OPENING_RE = /^#{1,6}[ \t]+what this means for you:?[ \t]*$/i;
const EXCEPTION_RE = /^none beyond the ruling quoted in why\.?$/i;
const SOURCE_TAIL = ' (source: ';

const headingWord = (l) => {
  const m = HEADING_RE.exec(l);
  return m ? m[1].replace(/:$/, '').trim().toLowerCase() : null;
};

/** The lines of a section whose heading (any level, a colon allowed, case ignored) is `word`: from it to the next heading or the end; the first such counts. */
function sectionOf(lines, word) {
  const i = lines.findIndex((l) => headingWord(l) === word);
  if (i < 0) return null;
  const out = [];
  for (let j = i + 1; j < lines.length; j++) {
    if (HEADING_RE.test(lines[j])) break;
    out.push(lines[j]);
  }
  return out;
}

/** Where the `## What this means for you` paragraph ends (the line after it), or 0 with no such heading (C: the whole body is read). */
function afterOpening(lines) {
  const i = lines.findIndex((l) => OPENING_RE.test(l));
  if (i < 0) return 0;
  let j = i + 1;
  while (j < lines.length && !lines[j].trim()) j++;
  while (j < lines.length && lines[j].trim() && !HEADING_RE.test(lines[j])) j++;
  return j;
}

/**
 * One Context bullet, its continuation lines joined with one space (AC61 (c)): { fact, source }:
 * the source is the text inside the bullet's last ` (source: ` and its closing `)` at the end; the
 * exception bullet has `exception: true` and no source; a bullet not in that form keeps its words
 * as the fact with source null ("source not recorded"). An empty fact or source is "not recorded".
 */
export function contextBullet(text) {
  const t = String(text).trim();
  if (EXCEPTION_RE.test(t)) return { fact: t, source: null, exception: true };
  const at = t.lastIndexOf(SOURCE_TAIL);
  if (at >= 0 && t.endsWith(')')) {
    const fact = t.slice(0, at).trim();
    const source = t.slice(at + SOURCE_TAIL.length, -1).trim();
    return { fact: fact || NOT_RECORDED, source: source || NOT_RECORDED, exception: false };
  }
  return { fact: t || NOT_RECORDED, source: null, exception: false };
}

/**
 * A pull request body's parts as AC61 (c) reads them: { milestone: null | { none: reason } | { ids },
 * context: null | [{ fact, source, exception }], why: null | [paragraph] }. Nothing else of the body
 * is kept (J12).
 */
/**
 * A body's `Milestone:` value as AC61 (c) finds it (the first such line after the opening paragraph),
 * trimmed as a whole and nothing else: AC60's exact match reads it (from 2026-10-19). null with none.
 */
export function milestoneLineValue(body) {
  const lines = String(body == null ? '' : body).replace(/\r\n?/g, '\n').split('\n');
  for (let i = afterOpening(lines); i < lines.length; i++) {
    const m = MILESTONE_RE.exec(lines[i]);
    if (m) return m[1].trim();
  }
  return null;
}

export function prBodyParts(body) {
  const lines = String(body == null ? '' : body).replace(/\r\n?/g, '\n').split('\n');
  let milestone = null;
  const v = milestoneLineValue(body);
  if (v != null) {
    const none = NONE_RE.exec(v);
    milestone = none ? { none: none[1].trim() } : { ids: v.split(', ').map((x) => x.trim()).filter(Boolean) };
  }
  let context = null;
  const ctx = sectionOf(lines, 'context');
  if (ctx) {
    context = [];
    let cur = null;
    for (const l of ctx) {
      if (/^- /.test(l)) {
        if (cur != null) context.push(contextBullet(cur));
        cur = l.slice(2);
      } else if (cur != null && /^[ \t]+\S/.test(l)) cur += ` ${l.trim()}`;
      else {
        if (cur != null) context.push(contextBullet(cur));
        cur = null; // a line in the section that is no bullet is not shown
      }
    }
    if (cur != null) context.push(contextBullet(cur));
  }
  let why = null;
  const w = sectionOf(lines, 'why');
  if (w) {
    const paras = [];
    let p = [];
    for (const l of w) {
      const t = l.replace(/^>[ \t]?/, '').trim();
      if (!t) {
        if (p.length) paras.push(plainInline(p.join(' ')));
        p = [];
      } else p.push(t);
    }
    if (p.length) paras.push(plainInline(p.join(' ')));
    why = paras;
  }
  return { milestone, context, why };
}

// ---------------------------------------------------------------------------
// S-020 (M7; AC55, J17, AC12): what the timeline takes from a body, and nothing more of it is kept.

/** The `## Purpose` section's first paragraph (AGENTS.md §4: one sentence), on one line: '' where the section is empty, null with no such heading. */
function purposeOf(body) {
  const lines = String(body == null ? '' : body).replace(/\r\n?/g, '\n').split('\n');
  const i = lines.findIndex((l) => /^## Purpose[ \t]*$/.test(l));
  if (i < 0) return null;
  const out = [];
  for (const l of lines.slice(i + 1)) {
    if (l.startsWith('#') || (!l.trim() && out.length)) break;
    if (l.trim()) out.push(l.trim());
  }
  return out.join(' ');
}

/**
 * The parts of a body the event reader (events.js) reads, each as it finds it: { milestone, the first `Milestone:` line's
 * value; session, the id in the body's first session link; purpose, purposeOf's; opening, the paragraph under "What this
 * means for you", from which the outcome comes }, a part the body lacks left out. The reader takes an outcome only from a
 * body with a `## Purpose` section, so the paragraph is kept only for one. null for a pull request with no body.
 */
export function bodyWords(body) {
  if (!body) return null;
  const b = String(body).replace(/\r\n?/g, '\n');
  const out = {};
  const ms = /^Milestone:[ \t]*(.+?)\s*$/m.exec(b);
  if (ms) out.milestone = ms[1];
  const link = /claude\.ai\/code\/(session_[A-Za-z0-9]+)/.exec(b);
  if (link) out.session = link[1];
  const purpose = purposeOf(b);
  if (purpose != null) {
    out.purpose = purpose;
    const o = /^## What this means for you[ \t]*\n+([\s\S]*?)(?:\n[ \t]*\n|$(?![\s\S]))/m.exec(b);
    if (o && o[1].trim()) out.opening = o[1];
  }
  return out;
}

/** A body of only the parts kept (bodyWords), in the form the event reader reads: it gives the event the whole body gives. */
export function bodyOfWords(w) {
  if (!w) return '';
  const parts = [w.milestone != null ? `Milestone: ${w.milestone}` : null, w.session ? `https://claude.ai/code/${w.session}` : null,
    w.opening ? `## What this means for you\n\n${w.opening}` : null, w.purpose != null ? `## Purpose\n\n${w.purpose}` : null];
  return `${parts.filter((x) => x != null).join('\n\n')}\n`;
}

// ---------------------------------------------------------------------------
// J12, the asks-merge job's merges (from 2026-10-17; the owner's answer "B. Off the Timeline
// (Recommended)", decisions/questions/P-001-asks-merge-on-desk.md).

const TRAILER_RE = /^([A-Za-z0-9-]+)[ \t]*:([^\n]*)$/; // Python's `.`: anything but a line feed
const GIT_PREFIXES = ['Signed-off-by: ', '(cherry picked from commit '];
// Python's white space (str.isspace, str.strip with no argument), which `parse_trailers` uses; it differs
// from JavaScript's \s and trim(): U+001C to U+001F and U+0085 count, U+FEFF does not (build review
// round 1, N1).
const PY_SPACE = '\t\n\v\f\r\x1c\x1d\x1e\x1f \x85\xa0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000';
const PY_EDGES_RE = new RegExp(`^[${PY_SPACE}]+|[${PY_SPACE}]+$`, 'g');
const PY_SPACE_RE = new RegExp(`^[${PY_SPACE}]$`);
/** Python's str.strip() with no argument. */
export const pyStrip = (s) => String(s).replace(PY_EDGES_RE, '');
/** Python's str.isspace() for one character (false for the empty string). */
export const pyIsSpace = (c) => PY_SPACE_RE.test(c);
const isBlank = (l) => !pyStrip(l);
const startsSpace = (c) => c.length === 1 && pyIsSpace(c);

/**
 * [[key, value]] from a commit message's final trailer paragraph, as the model's
 * `govlib.parse_trailers` finds it (governance/checks/govlib.py:660, following `git
 * interpret-trailers --parse`): CRLF made LF; trailing blank and `#` comment lines dropped; the title
 * (up to the first blank line) never holds trailers; the last paragraph is a trailer block when every
 * line of it is a trailer or a continuation, or when it holds a git-generated line (`Signed-off-by: `,
 * "(cherry picked from commit ") and at least a quarter of it is trailers; comment lines skipped,
 * continuation lines unfolded, values stripped, keys as spelled.
 */
export function parseTrailers(message, commentChar = '#') {
  const lines = String(message == null ? '' : message).replace(/\r\n/g, '\n').split('\n');
  while (lines.length && (isBlank(lines[lines.length - 1]) || lines[lines.length - 1].startsWith(commentChar))) lines.pop();
  let i = 0;
  while (i < lines.length && (lines[i].startsWith(commentChar) || !isBlank(lines[i]))) i++;
  const endOfTitle = i;
  let end = lines.length;
  while (end > endOfTitle && isBlank(lines[end - 1])) end--;
  let start = end;
  while (start > endOfTitle && !isBlank(lines[start - 1])) start--;
  if (start <= endOfTitle || start >= end) return [];
  let trailerLines = 0;
  let nonTrailer = 0;
  let possibleCont = 0;
  let recognized = false;
  for (const line of lines.slice(start, end).reverse()) {
    if (line.startsWith(commentChar)) {
      nonTrailer += possibleCont;
      possibleCont = 0;
      continue;
    }
    if (GIT_PREFIXES.some((x) => line.startsWith(x))) {
      trailerLines++;
      possibleCont = 0;
      recognized = true;
      continue;
    }
    if (TRAILER_RE.test(line)) {
      trailerLines++;
      possibleCont = 0;
    } else if (startsSpace(line.slice(0, 1))) possibleCont++;
    else {
      nonTrailer += 1 + possibleCont;
      possibleCont = 0;
    }
  }
  nonTrailer += possibleCont;
  if (!((recognized && trailerLines * 3 >= nonTrailer) || (trailerLines && !nonTrailer))) return [];
  const out = [];
  let current = null;
  for (const line of lines.slice(start, end).filter((l) => !l.startsWith(commentChar))) {
    const m = TRAILER_RE.exec(line);
    if (m) {
      current = [m[1], pyStrip(m[2])];
      out.push(current);
    } else if (startsSpace(line.slice(0, 1)) && current) {
      const extra = pyStrip(line);
      if (extra) current[1] = pyStrip(`${current[1]} ${extra}`);
    } else current = null;
  }
  return out;
}

export const JOB_AUTHOR = 'github-actions[bot]'; // asks_merge.BOT (governance/checks/asks_merge.py:76)

/**
 * Whether a merge is the asks-merge job's (J12): its merge commit's final trailer paragraph holds
 * exactly one `Merged-By` trailer (the key in any case), `orchestrator`, and its author's name is
 * `github-actions[bot]`, as the model's `merged_by_problems` checks (asks_merge.py:371-382). A `null`
 * merge commit is not the job's (false). A merge commit with no message string gives null: J12 has
 * not read it (J12's "lacks the field").
 */
export function isJobMerge(mergeCommit) {
  if (mergeCommit == null) return false;
  if (typeof mergeCommit !== 'object' || typeof mergeCommit.message !== 'string') return null;
  const author = mergeCommit.author && typeof mergeCommit.author.name === 'string' ? mergeCommit.author.name : null;
  const by = parseTrailers(mergeCommit.message).filter(([k]) => k.toLowerCase() === 'merged-by').map(([, v]) => v);
  return author === JOB_AUTHOR && by.length === 1 && by[0] === 'orchestrator';
}

// ---------------------------------------------------------------------------
// J12: the GraphQL answer, judged by the page (the function does not parse it).

/**
 * Whether a pull request changes `intake/estimates.jsonl` only (J12, from 2026-10-19): yes when
 * `changedFiles` is 1 and that one path is it; no otherwise, and no when its changed paths are not
 * read (missing, `null`, or a field error on `changedFiles` or `files`: `unread`).
 */
export function estimateOnly(n, unread = false) {
  return onlyPath(n, ESTIMATE_PATH, unread);
}
/** Whether a pull request's one changed path is `path` (J12's `changedFiles` 1 and that path), never when its paths are not read. */
function onlyPath(n, path, unread) {
  if (unread || !n || n.changedFiles !== 1 || !n.files || !Array.isArray(n.files.nodes) || n.files.nodes.length !== 1) return false;
  const f = n.files.nodes[0];
  return Boolean(f) && f.path === path;
}
/**
 * Whether a pull request changes `intake/value-checks.jsonl` only (J12, changed for M3B; stage VT1): worked out as
 * `estimate` is, yes when `changedFiles` is 1 and that one path is it; no when its changed paths are not read.
 */
export const valueCheckOnly = (n, unread = false) => onlyPath(n, VALUE_CHECK_PATH, unread);
/** Whether a body's `Milestone:` line, trimmed as a whole, is exactly `none (a weekly value check)` (AC60, changed for M3B). */
export const valueCheckLine = (body) => milestoneLineValue(body) === VALUE_CHECK_MILESTONE;

/** Whether a body's `Milestone:` line, trimmed as a whole, is exactly `none (a rough estimate)` (AC60; no inner space or letter case forgiven). */
export const estimateLine = (body) => milestoneLineValue(body) === ESTIMATE_MILESTONE;

/**
 * A pull request as the page keeps it (J12, "What the page keeps"): never the rest of its body, and
 * of its merge commit's message only `job`, whether the merge is the asks-merge job's (from
 * 2026-10-17; left out when J12's answer gives no message, so the entry reads as one J12 has not read);
 * of its changed paths only `estimate`, whether it changes `intake/estimates.jsonl` only (from
 * 2026-10-19; never the paths); and `estimateLine`, whether its `Milestone:` line, trimmed as a whole,
 * is exactly `none (a rough estimate)` (AC60's exact match, worked out here since the body is not
 * kept); from VT1 (J12 changed for M3B), `valueCheck` and `valueCheckLine`, worked out the same way for
 * `intake/value-checks.jsonl` and `none (a weekly value check)`; and `words`, what the timeline's event reader takes from
 * the body (S-020; bodyWords). `filesUnread`: the answer's field error on its changed paths.
 */
export function keptPull(n, checks, filesUnread = false) {
  const out = {
    number: n.number, title: n.title, state: n.state, mergedAt: n.mergedAt || null, createdAt: n.createdAt || null,
    head: typeof n.headRefName === 'string' ? n.headRefName : null,
    mergeCommit: n.mergeCommit && typeof n.mergeCommit.oid === 'string' ? n.mergeCommit.oid : null,
    checks, parts: prBodyParts(n.body), estimate: estimateOnly(n, filesUnread), estimateLine: estimateLine(n.body),
    // J12, changed for M3B (VT1): whether it is a weekly value check's, never the paths or the line itself.
    valueCheck: valueCheckOnly(n, filesUnread), valueCheckLine: valueCheckLine(n.body),
    words: bodyWords(n.body),
  };
  const job = isJobMerge(n.mergeCommit);
  if (job !== null) out.job = job;
  return out;
}

/**
 * Whether J12 has read a kept pull request's merge (J12, AC60): a merged entry without the job's yes
 * or no (one kept before the key moved, or an answer with no message) has not been read, and is
 * placed only under a plan line that lists it, shown as a listed pull request J12 lacks.
 */
export const pullRead = (p) => Boolean(p) && (!p.mergedAt || typeof p.job === 'boolean');

/** The check rollup state of a node's last commit (J12): one of CHECK_STATES, or null. */
function rollupOf(n) {
  const nodes = n && n.commits && Array.isArray(n.commits.nodes) ? n.commits.nodes : [];
  const last = nodes[nodes.length - 1];
  const s = last && last.commit && last.commit.statusCheckRollup ? last.commit.statusCheckRollup.state : null;
  return CHECK_STATES.has(s) ? s : null;
}

/**
 * Judge one J12 answer (raw text, or null for a failed read). Returns
 * { ok: true, pulls: [kept], hasNext, cursor, fieldError } or { ok: false, rate, reason }:
 * - null, or not JSON: a failed read;
 * - an error whose `type` is RATE_LIMITED: a rate limit for J12 only (rate: true);
 * - `data` null or missing, or no `repository`: a failed read, the first error's message (or the answer's own) as the reason;
 * - an error whose `path` ends in the check rollup, with the rest of `data` present: the rest is used,
 *   each pull request's checks holding that error's message (AC60's "the desk's token can't read checks").
 */
export function judgePulls(raw) {
  if (raw == null) return { ok: false, rate: false, reason: "the pull requests' read failed: GitHub could not be reached" };
  let v;
  try {
    v = JSON.parse(raw);
  } catch {
    return { ok: false, rate: false, reason: "the pull requests' read failed: GitHub's answer is not JSON" };
  }
  const errors = v && Array.isArray(v.errors) ? v.errors : [];
  if (errors.some((e) => e && e.type === 'RATE_LIMITED')) {
    const e = errors.find((x) => x && x.type === 'RATE_LIMITED');
    return { ok: false, rate: true, reason: `GitHub's GraphQL rate limit: ${typeof e.message === 'string' ? e.message : 'no message'}` };
  }
  const repo = v && v.data && v.data.repository;
  const conn = repo && repo.pullRequests;
  if (!repo || !conn || !Array.isArray(conn.nodes)) {
    const first = errors.find((e) => e && typeof e.message === 'string');
    const msg = first ? first.message : v && typeof v.message === 'string' ? v.message : 'no repository in the answer';
    return { ok: false, rate: false, reason: `the pull requests' read failed: ${msg}` };
  }
  const fieldErr = errors.find((e) => e && Array.isArray(e.path) && e.path[e.path.length - 1] === 'statusCheckRollup');
  const fieldError = fieldErr ? (typeof fieldErr.message === 'string' ? fieldErr.message : 'no message') : null;
  // From 2026-10-19: an error whose path ends in `changedFiles` or `files`, judged as the check
  // rollup's is: the rest is used, and the changed paths are "not read", so none is estimate-only.
  const filesUnread = errors.some((e) => e && Array.isArray(e.path) && ['changedFiles', 'files'].includes(e.path[e.path.length - 1]));
  const pulls = conn.nodes.filter((n) => n && Number.isInteger(n.number) && typeof n.title === 'string')
    .map((n) => keptPull(n, fieldError ? { error: fieldError } : { state: rollupOf(n) }, filesUnread));
  const info = conn.pageInfo || {};
  // S-036 AC6: when the page's pull requests last changed, by GitHub's clock (ms); null where the answer doesn't say
  const changed = conn.nodes.map((n) => Date.parse(n && n.updatedAt)).filter(Number.isFinite);
  const [newest, oldest] = changed.length ? [Math.max(...changed), Math.min(...changed)] : [null, null];
  return { newest, oldest, updated: Object.fromEntries(conn.nodes.filter(Boolean).map((n) => [n.number, Date.parse(n.updatedAt)])), ok: true, pulls, hasNext: info.hasNextPage === true, cursor: typeof info.endCursor === 'string' ? info.endCursor : null, fieldError };
}

/** What the timeline draws of a kept pull request, and nothing more: a ready-made list carries every one (S-036 AC6). */
export const timelinePull = ({ number, title, state, createdAt, mergedAt, mergeCommit, head, words }) => ({ number, title, state, createdAt, mergedAt, mergeCommit, head, words });

/** Merge a page into what is kept (J12): each one replaces the one kept under its number; at most 300, the newest by creation. */
export function mergePulls(kept, page) {
  const by = new Map((kept || []).map((p) => [p.number, p]));
  for (const p of page) by.set(p.number, p);
  return [...by.values()].sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0) || b.number - a.number).slice(0, PULLS_MAX);
}

/** A pull request's checks mark (AC60): { mark, word, why } from what J12 gave. */
export function checksMark(pr) {
  const c = pr && pr.checks;
  if (c && c.error) return { mark: '–', word: 'checks', why: `checks not recorded: ${CANT_READ_CHECKS}` };
  const s = c && c.state;
  if (s === 'SUCCESS') return { mark: '✓', word: 'checks', why: null };
  if (s === 'FAILURE' || s === 'ERROR') return { mark: '✕', word: 'checks', why: null };
  if (s === 'PENDING' || s === 'EXPECTED') return { mark: '…', word: 'checks', why: null };
  return { mark: '–', word: 'checks', why: `checks not recorded: ${NO_CHECKS}` };
}

/**
 * GitHub's open list as a poll reads it (raw pages), in the kept entries' form: number, title, state, created, head and
 * the parts of the body the event reader takes (bodyWords). By J12's rule, only those into the default branch.
 */
export function openList(pages) {
  const out = [];
  for (const raw of pages) {
    let list = null;
    try { list = JSON.parse(raw); } catch { /* a page that can't be parsed adds nothing: J12's entries stand */ }
    for (const p of Array.isArray(list) ? list : []) {
      if (!p || !Number.isInteger(p.number) || typeof p.title !== 'string' || !p.head) continue;
      const main = p.base && p.base.repo && p.base.repo.default_branch;
      if (main && p.base.ref !== main) continue; // J12's rule: those into the default branch
      out.push({ number: p.number, title: p.title, state: 'OPEN', createdAt: p.created_at || null, head: p.head.ref || null, headSha: p.head.sha || null, words: bodyWords(p.body) });
    }
  }
  return out;
}
