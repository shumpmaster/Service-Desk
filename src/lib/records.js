// Record parsers for the desk page (spec S-001, J1's CI rule, J2, J9 and J10).
// Pure functions over text: no network, no DOM. Shared by the page (as a copy under
// public/lib/, kept identical by the build) and the tests.

import { prBodyParts } from './pulls.js';

// ---------------------------------------------------------------------------
// Paths (J2, J9)

export const CARD_RE = /^queue\/([A-Z]+-[0-9]+)-([^/]+)-([0-9]+)\.md$/;
export const ANSWER_RE = /^decisions\/([A-Z]+-[0-9]+)\/([^/]+)-([0-9]+)\.md$/;
export const QUESTION_RE = /^questions\/([^/]+)\.md$/;
export const QUESTION_ANSWER_RE = /^decisions\/questions\/([^/]+)\.md$/;
export const STATUS_RE = /^status\/([A-Z]+-[0-9]+)\.toml$/;
export const LOG_RE = /^dispatch-log\/([0-9]{4}-[0-9]{2})\.jsonl$/;
export const ROUTING_PATH = 'governance/ROUTING.toml';
export const LEDGER_PATH = 'docs/LEDGER.md';
export const SPRINT_RE = /^docs\/sprints\/([^/]+\.md)$/;
// From M2: the Orchestrator's hold cards (AC46) and merge cards (AC47), and the merge gate's record.
export const HOLD_RE = /^queue\/ci-hold-([0-9a-f]{12})\.md$/;
export const MERGE_CARD_RE = /^queue\/([A-Z]+-[0-9]+)-merge-(conflict|by-hand)\.md$/;
export const MERGES_PATH = 'status/merges.jsonl';
export const OUTCOMES_PATH = 'status/outcomes.jsonl';
const SPRINT_SKIP = new Set(['PROGRESS.md', 'SPRINT_PLAN.md']);

/** A card path's parts, or null. `queue/P-001-dor-fail-2.md` → P-001, dor-fail, 2. */
export function parseCardPath(path) {
  const m = CARD_RE.exec(path);
  if (!m) return null;
  const [, item, gate, n] = m;
  return { path, item, gate, n: Number(n), answerPath: `decisions/${item}/${gate}-${n}.md` };
}

/** An answer path's parts, or null. `-notes.md` files are notes, not answers. */
export function parseAnswerPath(path) {
  if (path.endsWith('-notes.md')) return null;
  const m = ANSWER_RE.exec(path);
  if (!m) return null;
  return { path, item: m[1], gate: m[2], n: Number(m[3]) };
}

/** An owner question's name, or null (questions/_TEMPLATE.md is not a question). */
export function questionName(path) {
  const m = QUESTION_RE.exec(path);
  if (!m || m[1] === '_TEMPLATE') return null;
  return m[1];
}

/** A question answer's (ruling's) name, or null. `-notes.md` files are notes. */
export function questionAnswerName(path) {
  if (path.endsWith('-notes.md')) return null;
  const m = QUESTION_ANSWER_RE.exec(path);
  return m ? m[1] : null;
}

/** True for a v2.5 sprint file the desk reads (not PROGRESS.md or SPRINT_PLAN.md). */
export function isSprintPath(path) {
  const m = SPRINT_RE.exec(path);
  return Boolean(m) && !SPRINT_SKIP.has(m[1]);
}

/** A merge card path's parts (AC47), or null: `queue/P-001-merge-by-hand.md` → P-001, by-hand. */
export function parseMergeCardPath(path) {
  const m = MERGE_CARD_RE.exec(path);
  return m ? { path, item: m[1], step: m[2] } : null;
}

/**
 * Classify a path under queue/ (J2). Returns { kind: 'card', card } | { kind: 'hold' } |
 * { kind: 'merge-card', merge } | { kind: 'readme' } | { kind: 'merge-note' } | { kind: 'unparsed' } | null.
 */
export function classifyQueuePath(path) {
  if (!path.startsWith('queue/')) return null;
  if (path === 'queue/README.md') return { kind: 'readme' };
  if (path.startsWith('queue/merge/')) return { kind: 'merge-note' };
  if (HOLD_RE.test(path)) return { kind: 'hold' };
  const merge = parseMergeCardPath(path);
  if (merge) return { kind: 'merge-card', merge };
  const card = parseCardPath(path);
  if (card) return { kind: 'card', card };
  return { kind: 'unparsed' };
}

// ---------------------------------------------------------------------------
// Card text (J2)

function lines(text) {
  return String(text).replace(/\r\n?/g, '\n').split('\n');
}

function sectionLines(all, heading) {
  const start = all.findIndex((l) => l.trim() === heading);
  if (start < 0) return null;
  const out = [];
  for (let i = start + 1; i < all.length; i++) {
    if (/^## /.test(all[i])) break;
    out.push(all[i]);
  }
  return out;
}

/**
 * Parse a card's text. Returns { title, options, answerPath, notes }.
 * title: the first line under `## 1. The decision`; options: the backquoted word at the start of
 * each line under `## 4. Options`; answerPath: the first backquoted text on the `answer:` line.
 */
export function parseCard(text) {
  const all = lines(text);
  const notes = [];
  const decision = sectionLines(all, '## 1. The decision');
  const title = decision ? (decision.find((l) => l.trim() !== '') || '').trim() || null : null;
  if (!title) notes.push('no title under "## 1. The decision"');
  const optionLines = sectionLines(all, '## 4. Options');
  const options = [];
  if (optionLines) {
    for (const l of optionLines) {
      const m = /^- `([^`]+)`/.exec(l);
      if (m) options.push({ word: m[1], text: l.replace(/^- /, '') });
    }
  }
  if (options.length === 0) notes.push('no options under "## 4. Options"');
  const answerLine = all.find((l) => /^answer:/.test(l));
  let answerPath = null;
  if (answerLine) {
    const m = /`([^`]+)`/.exec(answerLine);
    if (m) answerPath = m[1];
  }
  if (!answerPath) notes.push('no answer path on the "answer:" line');
  const head = /^# (.+)$/.exec(all[0] || '');
  return { heading: head ? head[1] : null, title, options, answerPath, notes };
}

/** The text of a `## <heading>` section (J2), trimmed, or null when the section is missing. */
export function sectionText(text, heading) {
  const sec = sectionLines(lines(text), heading);
  return sec ? sec.join('\n').trim() : null;
}

/**
 * A hold card's text (AC46; `hold_card`, governance/checks/orchestrator_git.py:1233–1245):
 * { title, tip, state, heldFor, whatToDo, notes }. A line that doesn't match is named in notes;
 * the card is still flagged while open.
 */
export function parseHoldCard(text) {
  const all = lines(text);
  const notes = [];
  const head = /^# (.+)$/.exec(all[0] || '');
  if (!head) notes.push('line 1 is not a "# " title');
  const m = /^tip: ([0-9a-f]{40}) +state: (\S+) +held for: ([0-9]+) minutes$/.exec(all[2] || '');
  if (!m) notes.push('line 3 is not "tip: <sha>   state: <state>   held for: <n> minutes"');
  const whatToDo = sectionText(text, '## 2. What to do');
  if (whatToDo == null) notes.push('no "## 2. What to do" section');
  return { title: head ? head[1].trim() : null, tip: m ? m[1] : null, state: m ? m[2] : null,
    heldFor: m ? Number(m[3]) : null, whatToDo, notes };
}

// The Orchestrator's own pattern for a merge card's tip (orchestrator_git.py:3031, CARD_TIP_RE).
export const MERGE_TIP_RE = /^item: [PQE]-[0-9]+ +tip: ([0-9a-f]{40})\b/m;

/**
 * A merge card's text (AC47; `MergeGate.fail`, orchestrator_git.py:2887–2910):
 * { title, tip, decision, why, whatToDo, notes }. A card whose tip can't be read is named in notes
 * and still flagged.
 */
export function parseMergeCard(text) {
  const all = lines(text);
  const notes = [];
  const head = /^# (.+)$/.exec(all[0] || '');
  const t = MERGE_TIP_RE.exec(lines(text).join('\n'));
  if (!t) notes.push('no "item: <item>   tip: <40-hex sha>" line; its tip is unknown');
  const out = { title: head ? head[1].trim() : null, tip: t ? t[1] : null, notes };
  for (const [k, h] of [['decision', '## The decision'], ['why', '## Why'], ['whatToDo', '## What to do']]) {
    out[k] = sectionText(text, h);
    if (out[k] == null) notes.push(`no "${h}" section`);
  }
  return out;
}

/**
 * status/merges.jsonl (the merge gate's own merges): [{ item, tip }], notes, and `rows`: every line
 * that is a JSON object with an `item` string, as written, which J11's timeline reads (its `merge`
 * commit for AC51's link and its `spec`; v3_checks.read_merges).
 */
export function parseMerges(text) {
  const merges = [];
  const notes = [];
  const rows = [];
  lines(text).forEach((l, i) => {
    if (l.trim() === '') return;
    let v;
    try {
      v = JSON.parse(l);
    } catch {
      notes.push(`${MERGES_PATH} line ${i + 1} is not JSON; skipped`);
      return;
    }
    if (v && typeof v === 'object' && !Array.isArray(v) && typeof v.item === 'string') rows.push(v);
    if (!v || typeof v.item !== 'string' || typeof v.item_tip !== 'string') {
      notes.push(`${MERGES_PATH} line ${i + 1} has no item and item_tip strings; skipped`);
      return;
    }
    merges.push({ item: v.item, tip: v.item_tip });
  });
  return { merges, notes, rows };
}

/** A compare answer's status (J1: ahead, identical, behind or diverged), or null. */
export function compareStatus(raw) {
  if (typeof raw !== 'string') return null;
  try {
    const v = JSON.parse(raw);
    return v && typeof v.status === 'string' ? v.status : null;
  } catch {
    return null;
  }
}

/** Line 1 of an answer file: the text after `Decision: `, or null. */
export function parseAnswer(text) {
  const first = lines(text)[0] || '';
  const m = /^Decision: (.+)$/.exec(first);
  return m ? m[1].trim() : null;
}

// ---------------------------------------------------------------------------
// A question's `Blocks:` line (J2, from 2026-10-25; AC96, stage QW3 of "After the questions request"; the owner's answer 2,
// "The question names them (Recommended)": "the Chief of Staff writes a "Blocks:" line in the question file when filing it").

/**
 * The `Blocks:` line of a question's text, v3 or v2.5 (J2; AC96, "The line"): the first column-0 line starting `Blocks:`
 * before the file's `WHY:` line (its first column-0 `WHY:` line), or, in a file with no `WHY:` line, before its
 * `## Context` line or its end; a `Blocks:` line after that, and a second one, are not read. Its entries are split on ", ",
 * each trimmed, an empty one dropped, each in AC96's forms: `#<n>`, a pull request in the question's own project
 * ({ kind: 'pr', number }); `queue/<file>.md`, a card ({ kind: 'card', path }); `questions/<name>.md`, another question
 * ({ kind: 'question', path }); anything else an entry in no form ({ kind: 'bad' }). Each keeps its words (`entry`) for the
 * sheet. Returns null for a text with no such line (a record naming nothing), else { line, entries }. Read from the text J2
 * already reads whole, so no read is added (A3); the cached parse is unchanged (J6's blob cache keeps the text).
 */
export function blocksLine(text) {
  if (text == null) return null;
  const all = lines(text);
  let stop = all.findIndex((l) => l.startsWith('WHY:'));
  if (stop < 0) stop = all.findIndex((l) => /^## Context[ \t]*$/.test(l));
  if (stop < 0) stop = all.length;
  const at = all.slice(0, stop).findIndex((l) => l.startsWith('Blocks:'));
  if (at < 0) return null;
  const line = all[at].replace(/[ \t]+$/, '');
  const entries = line.slice('Blocks:'.length).split(', ').map((x) => x.trim()).filter(Boolean).map(blocksEntry);
  return { line, entries };
}

/** One entry of a `Blocks:` line in AC96's forms (blocksLine, above). */
export function blocksEntry(entry) {
  const pr = /^#([1-9][0-9]*)$/.exec(entry);
  if (pr) return { entry, kind: 'pr', number: Number(pr[1]) };
  if (/^queue\/[^/\s]+\.md$/.test(entry)) return { entry, kind: 'card', path: entry };
  if (/^questions\/[^/\s]+\.md$/.test(entry)) return { entry, kind: 'question', path: entry };
  return { entry, kind: 'bad' };
}

// ---------------------------------------------------------------------------
// Model S-033's `Milestone:` lines (J2, from 2026-10-17; L-0016): a question's, an answer record's and a card's.

/**
 * The first column-0 `Milestone:` line of a text, trailing white space dropped, or null
 * (governance_checks.question_milestone, model S-033 J1). With `afterLine1`, line 1 is skipped, as the
 * model reads an answer record's line (asks_merge._answer_milestone).
 */
export function firstMilestoneLine(text, afterLine1 = false) {
  const ls = String(text == null ? '' : text).replace(/\r\n/g, '\n').split('\n');
  for (const l of afterLine1 ? ls.slice(1) : ls) if (l.startsWith('Milestone:')) return l.replace(/[ \t\r]+$/, '');
  return null;
}

/**
 * A `Milestone:` line's value in AC61 (c)'s form: { none: <reason> } for `none (<reason>)`, else
 * { ids }, the value split on ", "; null for no line. The desk reads it and checks no form (the
 * model's checks do, in the project's own CI).
 */
export function milestoneValue(line) {
  if (line == null) return null;
  const v = String(line).replace(/^Milestone:/, '').trim();
  const none = /^none \((.+)\)$/.exec(v);
  return none ? { none: none[1].trim() } : { ids: v.split(', ').map((x) => x.trim()).filter(Boolean) };
}

/**
 * A card's own `Milestone:` line (model S-033 AC5, `card_text`): the line directly under its
 * `answer:` line, when it starts `Milestone:`; otherwise null (the card has no milestone of its
 * own, and AC66 falls to its item).
 */
export function cardMilestoneLine(text) {
  const ls = String(text == null ? '' : text).replace(/\r\n?/g, '\n').split('\n');
  const i = ls.findIndex((l) => /^answer:/.test(l));
  const next = i >= 0 ? ls[i + 1] : undefined;
  return next != null && next.startsWith('Milestone:') ? next.replace(/[ \t]+$/, '') : null;
}

/** Line 1 of a ruling file: the text after `Ruling: `, or null. */
export function parseRuling(text) {
  const first = lines(text)[0] || '';
  const m = /^Ruling: (.+)$/.exec(first);
  return m ? m[1].trim() : null;
}

// ---------------------------------------------------------------------------
// Owner questions (J2, AC12)

const QUESTION_LABELS = ['WHY', 'OPTIONS', 'RECOMMENDATION', 'RISK CLASS', 'REVERSIBILITY',
  'BLAST RADIUS', 'DEFAULT', 'TIMEOUT'];
const LABEL_ALT = QUESTION_LABELS.map((l) => l.replace(/ /g, '\\s')).join('|');

function labelValue(all, label) {
  const re = new RegExp(`(?:^|\\s)${label.replace(/ /g, '\\s')}:[ \\t]*(.*?)(?=\\s+(?:${LABEL_ALT}):|$)`);
  for (const l of all) {
    const m = re.exec(l);
    if (m) return m[1].trim();
  }
  return null;
}

/**
 * Parse an owner question in the form of questions/_TEMPLATE.md. Missing fields are null; the
 * view shows them as "not given". `name` stands in as the title when line 1 is missing.
 */
export function parseQuestion(text, name) {
  const all = lines(text);
  const head = /^# Ruling needed: (.+)$/.exec(all[0] || '');
  const title = head ? head[1].trim() : name;
  const options = [];
  const start = all.findIndex((l) => /^OPTIONS:/.test(l));
  if (start >= 0) {
    for (let i = start + 1; i < all.length; i++) {
      if (/^[A-Z][A-Z ]*:/.test(all[i])) break;
      const m = /^\s+([A-Z])\. (.+)$/.exec(all[i]);
      if (m) options.push({ letter: m[1], text: m[2].trim() });
    }
  }
  const recText = labelValue(all, 'RECOMMENDATION');
  const recLetter = recText ? (/[A-Z]/.exec(recText) || [null])[0] : null;
  return {
    title,
    titleFromFile: Boolean(head),
    why: labelValue(all, 'WHY'),
    options,
    recommendation: recText,
    recommendationLetter: recLetter,
    riskClass: labelValue(all, 'RISK CLASS'),
    reversibility: labelValue(all, 'REVERSIBILITY'),
    blastRadius: labelValue(all, 'BLAST RADIUS'),
    default: labelValue(all, 'DEFAULT'),
    timeout: labelValue(all, 'TIMEOUT'),
  };
}

/**
 * The option letter a question's DEFAULT names: a capital letter starting the field ("C", "C — …"),
 * or null ("none — this is your pick and never defaults (AC43)", missing). One rule for the accepted
 * view's label, the trial view's sheet and its card (AC12, AC85; stage 4's build review, round 1, B1:
 * a capital anywhere in the field, such as AC43's "A", is no default).
 */
export function defaultLetter(q) {
  const m = q && q.default ? /^([A-Z])\b/.exec(String(q.default).trim()) : null;
  return m ? m[1] : null;
}

/**
 * The DEFAULT label (AC12). It only reports what the file says; nothing adopts a default. A DEFAULT
 * naming no letter is quoted as the file writes it, never read as "defaults to" anything.
 * raisedAt: Date | null (the oldest commit of the question file).
 */
export function defaultLabel(q, raisedAt, fmt) {
  const rev = (q.reversibility || '').toLowerCase();
  if (rev.startsWith('irreversible')) return 'per the question file: never defaults';
  if (!q.default) return 'not given';
  const letter = defaultLetter(q);
  if (!rev.startsWith('reversible')) {
    return `per the question file: DEFAULT ${q.default} (reversibility not given)`;
  }
  if (!letter) return `per the question file: DEFAULT ${q.default}`;
  const hours = q.timeout && /^[0-9]+(\.[0-9]+)?/.exec(q.timeout.trim());
  if (!hours) return `per the question file: defaults to ${letter} (TIMEOUT not given)`;
  if (!raisedAt) {
    return `per the question file: defaults to ${letter} at its raised time + ${hours[0]} hours (raised time not recorded)`;
  }
  const at = new Date(raisedAt.getTime() + Number(hours[0]) * 3600e3);
  return `per the question file: defaults to ${letter} at ${fmt ? fmt(at) : at.toISOString()}`;
}

// ---------------------------------------------------------------------------
// Commit history pages (J1 history request; J2 raised and answered times)

/**
 * From the raw history pages [page1, lastPage?], the oldest and newest commit times, or nulls.
 * Oldest: the last entry of the last page (or of page 1 when there is no last page). A last page that came back empty holds
 * no oldest commit, and page 1's last entry is never taken for it (S-023 AC1).
 */
export function parseHistory(pages) {
  const parse = (raw) => {
    if (raw == null) return null;
    try {
      const v = JSON.parse(raw);
      return Array.isArray(v) ? v : null;
    } catch {
      return null;
    }
  };
  const p1 = parse(pages && pages[0]);
  if (!p1) return { oldest: null, newest: null, ok: false };
  const last = pages.length > 1 ? parse(pages[1]) : null;
  const dateOf = (c) => {
    const d = c && c.commit && c.commit.committer && c.commit.committer.date;
    return d ? new Date(d) : null;
  };
  if (pages.length > 1 && !last) return { oldest: null, newest: null, ok: false };
  const tail = last || p1;
  const o = tail.length ? tail[tail.length - 1] : null;
  return {
    ok: true,
    newest: p1.length ? dateOf(p1[0]) : null,
    oldest: o ? dateOf(o) : null,
    // S-020 piece 10: the oldest commit's sha, so the page can tell whether it is on the main line (Reviewer N4)
    ...(o && typeof o.sha === 'string' ? { oldestSha: o.sha } : {}),
  };
}

// ---------------------------------------------------------------------------
// v3 status files (J9)

export const STAGE_NAMES = { 2: 'Shape', 3: 'Define', 4: 'Lock the checks', 5: 'Produce', 6: 'Launch', 8: 'Evidence' };
export const STATES = ['ready', 'dispatched', 'returned', 'waiting-owner', 'done', 'closed'];

export function stageName(n) {
  if (n == null) return 'not recorded';
  return STAGE_NAMES[n] ? `${n} ${STAGE_NAMES[n]}` : `stage ${n}`;
}

// J9's field types (AC31): a value of the wrong type is named in notes (file, line, field) and
// skipped, so the field shows "not recorded", never a wrong value or zero. Unknown keys are ignored.
const ISO_UTC_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\.[0-9]+)?Z$/;
export const STATUS_TYPES = {
  stage: 'integer', card: 'integer', plan_round: 'integer', build_round: 'integer', attempts: 'integer',
  sessions: 'integer', confirm_used: 'boolean', kind: 'string', role: 'string', last_verdict: 'string',
  gate: 'string', spec: 'string', outcome: 'string', dispatched_at: 'time', state: 'state',
};

/** Whether `v` has J9's type `type` (null allowed only where `nullable`). */
export function hasType(v, type, nullable = false) {
  if (v === null) return nullable;
  switch (type) {
    case 'integer': return Number.isInteger(v);
    case 'boolean': return typeof v === 'boolean';
    case 'string': return typeof v === 'string';
    case 'time': return typeof v === 'string' && ISO_UTC_RE.test(v) && !Number.isNaN(Date.parse(v));
    case 'state': return typeof v === 'string' && STATES.includes(v);
    default: return true;
  }
}

const TYPE_WORDS = { integer: 'an integer', boolean: 'true or false', string: 'a string', time: 'an ISO UTC time',
  state: `one of ${STATES.join(', ')}` };

/** Parse a status file: `key = <JSON value>` lines. Returns { fields, notes, ok }. */
export function parseStatus(text, path = 'status file') {
  const fields = {};
  const notes = [];
  lines(text).forEach((l, i) => {
    if (l.trim() === '' || l.startsWith('#')) return;
    const m = /^([a-z_]+) = (.+)$/.exec(l);
    if (!m) {
      notes.push(`${path} line ${i + 1} skipped: ${l.slice(0, 80)}`);
      return;
    }
    let v;
    try {
      v = JSON.parse(m[2]);
    } catch {
      notes.push(`${path} line ${i + 1} skipped (value is not JSON): ${l.slice(0, 80)}`);
      return;
    }
    // A `__proto__` key would set the parsed file's prototype, and an inherited name is no field type
    // (build review round 2, N4): the first is skipped with a note, the second read as an unknown field.
    if (m[1] === '__proto__') {
      notes.push(`${path} line ${i + 1} skipped (__proto__ is not a status field)`);
      return;
    }
    const type = Object.prototype.hasOwnProperty.call(STATUS_TYPES, m[1]) ? STATUS_TYPES[m[1]] : null;
    if (type && !hasType(v, type)) {
      notes.push(`${path} line ${i + 1} field ${m[1]}: expected ${TYPE_WORDS[type]}; skipped`);
      return;
    }
    fields[m[1]] = v;
  });
  const ok = typeof fields.state === 'string' && STATES.includes(fields.state);
  if (!ok) notes.push(`${path}: no valid state`);
  return { fields, notes, ok };
}

/** ROUTING.toml's [limits] and [time_limits] as integer maps (J9). */
export function parseRouting(text) {
  const tables = {};
  let current = null;
  for (const raw of lines(text)) {
    const l = raw.replace(/#.*$/, '').trim();
    if (l === '') continue;
    const t = /^\[([a-z_]+)\]$/.exec(l);
    if (t) {
      current = t[1];
      continue;
    }
    if (/^\[\[/.test(l)) {
      current = null;
      continue;
    }
    if (current !== 'limits' && current !== 'time_limits') continue;
    const m = /^([A-Za-z0-9_-]+)\s*=\s*(-?[0-9]+)$/.exec(l);
    if (m) (tables[current] ||= {})[m[1]] = Number(m[2]);
  }
  return { limits: tables.limits || {}, timeLimits: tables.time_limits || {} };
}

/** A role's limit in minutes, plus the stall grace (J9). Falls back to 30 and 15. */
export function timeLimitMinutes(routing, role) {
  const notes = [];
  let limit = 30;
  let grace = 15;
  if (!routing) {
    notes.push('ROUTING.toml not read; using 30 + 15 minutes');
  } else {
    const t = routing.timeLimits;
    if (t && Number.isInteger(t[role])) limit = t[role];
    else if (t && Number.isInteger(t.default)) limit = t.default;
    else notes.push('no time limit in ROUTING.toml; using 30 minutes');
    if (routing.limits && Number.isInteger(routing.limits.stall_grace_minutes)) {
      grace = routing.limits.stall_grace_minutes;
    } else notes.push('no stall_grace_minutes in ROUTING.toml; using 15');
  }
  return { minutes: limit + grace, notes };
}

// ---------------------------------------------------------------------------
// Dispatch log (J9)

/** The shape of one dispatch-log entry, or null when it matches none. */
export function entryShape(e) {
  if (!e || typeof e !== 'object' || Array.isArray(e)) return null;
  if (e.trigger === 'request') return 'request';
  if (e.action === 'dispatch') return 'dispatch';
  if (e.action === 'card') return 'card';
  if (e.action === 'done') return 'done';
  if (e.trigger === 'outcome') return 'outcome';
  if (e.trigger === 'decision') return 'decision';
  if (e.trigger === 'anomaly' && e.error != null) return 'anomaly';
  return null;
}

// J9's key types for dispatch-log and outcomes.jsonl lines (AC31). Strings may be null where the
// samples show null; `time` never is.
export const LOG_TYPES = {
  item: 'string', role: 'string', route: 'string', time: 'string', session: 'string', result: 'string',
  verdict: 'string', record: 'string', gate: 'string', word: 'string', error: 'string', stage: 'integer',
  card: 'integer', proxy: 'boolean', strike: 'boolean',
};
// The keys each shape needs: a wrong-typed one skips the whole line.
const NEEDED = {
  request: ['item', 'time'], dispatch: ['item', 'role', 'route', 'time'], outcome: ['session', 'time'],
  card: ['item', 'gate', 'card', 'time'], decision: ['record', 'time'], done: ['item', 'time'], anomaly: ['time'],
};

/**
 * Check one log line's keys against LOG_TYPES. A wrong-typed key the shape needs (or `time`, which
 * may never be null) skips the line: returns { skip: note }. Any other wrong-typed key is dropped and
 * named: returns { entry, notes }.
 */
export function typeCheckEntry(e, shape, where) {
  const notes = [];
  const entry = { ...e };
  for (const [k, type] of Object.entries(LOG_TYPES)) {
    if (!(k in entry)) continue;
    const nullable = k !== 'time';
    if (hasType(entry[k], type, nullable) && !(entry[k] === null && (NEEDED[shape] || []).includes(k))) continue;
    if ((NEEDED[shape] || []).includes(k)) return { skip: `${where} field ${k}: expected ${TYPE_WORDS[type]}; line skipped` };
    notes.push(`${where} field ${k}: expected ${TYPE_WORDS[type]}; field skipped`);
    delete entry[k];
  }
  for (const k of NEEDED[shape] || []) {
    if (!(k in entry)) return { skip: `${where} has no ${k}; line skipped` };
  }
  return { entry, notes };
}

/**
 * Parse a dispatch-log month. Returns { entries: [{...e, shape, line}], notes, rows }. `rows` holds
 * every line that is a JSON object, as written and in order: the model's timeline reads them so
 * (J11; v3_checks.read_log), shapes or not.
 */
export function parseLog(text, label = 'dispatch log') {
  const entries = [];
  const notes = [];
  const rows = [];
  lines(text).forEach((l, i) => {
    if (l.trim() === '') return;
    let e;
    try {
      e = JSON.parse(l);
    } catch {
      notes.push(`${label} line ${i + 1} is not JSON; skipped`);
      return;
    }
    if (e && typeof e === 'object' && !Array.isArray(e)) rows.push(e);
    const shape = entryShape(e);
    if (!shape) {
      notes.push(`${label} line ${i + 1} matches no known shape; skipped`);
      return;
    }
    const checked = typeCheckEntry(e, shape, `${label} line ${i + 1}`);
    if (checked.skip) {
      notes.push(checked.skip);
      return;
    }
    notes.push(...checked.notes);
    entries.push({ ...checked.entry, shape, line: i + 1, label });
  });
  return { entries, notes, rows };
}

/** The words for one log entry (J9's headline forms). `t` is the formatted time. */
export function entryWords(e, t) {
  const stage = e.stage != null ? stageName(e.stage).replace(/^[0-9]+ /, '') : 'stage not recorded';
  switch (e.shape) {
    case 'request':
      return `${e.item} created, ${t}`;
    case 'dispatch':
      return `${e.item}: ${e.role} started (${stage}), ${t}`;
    case 'outcome':
      if (e.verdict != null && e.verdict !== 'none') {
        return `${e.item}: ${e.role} finished — ${e.result}, verdict ${e.verdict}, ${t}`;
      }
      return `${e.item}: ${e.role} finished — ${e.result}, ${t}`;
    case 'card':
      return `${e.item}: waiting on you — card ${e.gate}-${e.card}, ${t}`;
    case 'decision': {
      const proxy = e.proxy === true ? ' (proxy)' : '';
      if (typeof e.result === 'string' && e.result.startsWith('closed/')) {
        return `${e.item} closed: ${e.word} (card ${e.gate}-${e.card}), ${t}${proxy}`;
      }
      return `${e.item}: you answered ${e.gate}-${e.card} with ${e.word}, ${t}${proxy}`;
    }
    case 'done':
      return `${e.item} done, ${t}`;
    case 'anomaly':
      return `${e.item}: Orchestrator anomaly, ${t}`;
    default:
      return null;
  }
}

/**
 * J9's headline words for a log entry, with no time (AC60, AC67, AC71: dates only, never a clock time): entryWords with
 * its ", <t>" left out, " (proxy)" kept after a ruling's words; null where entryWords gives none.
 */
export function headlineWords(e) {
  const w = entryWords(e, '\u0000');
  return w ? w.replace(/,? \u0000/, '').replace('\u0000', '') : null;
}

/**
 * Mark retries: a dispatch of the same item and role right after an outcome of that item with
 * result `error` (J9). Mutates and returns entries (each gets `retry: true|undefined`).
 */
export function markRetries(entries) {
  const lastOutcome = new Map();
  for (const e of entries) {
    if (e.shape === 'outcome') lastOutcome.set(e.item, e);
    if (e.shape === 'dispatch') {
      const o = lastOutcome.get(e.item);
      if (o && o.result === 'error' && o.role === e.role) e.retry = true;
      lastOutcome.delete(e.item);
    }
  }
  return entries;
}

// ---------------------------------------------------------------------------
// Session usage (J10, AC23): status/outcomes.jsonl

// The `usage` form frozen by model S-020 (AC2), as J10 quotes it. USAGE_KEYS are the whole-number
// figures; the three others have their own kinds (J10): `derived` a list of figure names,
// `would_have_stopped` true/false/null, `cost_usd_estimate` a number or null.
export const USAGE_KEYS = ['input_tokens', 'output_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens',
  'num_turns', 'duration_ms', 'context_window', 'autocompact_threshold', 'context_peak', 'compactions'];
export const USAGE_OTHER_KEYS = ['derived', 'would_have_stopped', 'cost_usd_estimate'];
export const NOT_AVAILABLE = 'not available';
export const NOT_RECORDED = 'not recorded';

/** One `usage` key's value for display: the value, NOT_AVAILABLE (null or absent), or null for the wrong kind. */
function usageValue(k, x) {
  if (x === undefined || x === null) return NOT_AVAILABLE;
  if (k === 'derived') return Array.isArray(x) && x.every((n) => typeof n === 'string') ? [...x] : null;
  if (k === 'would_have_stopped') return typeof x === 'boolean' ? x : null;
  if (k === 'cost_usd_estimate') return typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : null;
  return Number.isInteger(x) && x >= 0 ? x : null;
}

// A negative figure or cost is the wrong kind too (the Orchestrator's ruling on PR #52's review):
// no count, time or cost can be below zero, so "whole number" here means 0, 1, 2, …
const USAGE_KIND = { derived: 'a list of figure names', would_have_stopped: 'true, false or null',
  cost_usd_estimate: 'a number of 0 or more, or null' };

/**
 * Parse status/outcomes.jsonl: one line per session. Returns { bySession: { session → { item,
 * role, result, verdict, usage } }, notes } (a plain object, so the page can keep it in storage).
 * `usage` is null for a line without one ("not recorded"); otherwise each J10 key maps to its
 * value, NOT_AVAILABLE (null, or not reported), or NOT_RECORDED (a value of the wrong kind, named
 * in notes; only that key, the rest of the line's figures still show). A line whose `session`
 * isn't a string is named and skipped (AC31).
 */
export function parseOutcomes(text) {
  const bySession = {};
  const notes = [];
  lines(text).forEach((l, i) => {
    if (l.trim() === '') return;
    const where = `${OUTCOMES_PATH} line ${i + 1}`;
    let v;
    try {
      v = JSON.parse(l);
    } catch {
      notes.push(`${where} is not JSON; skipped`);
      return;
    }
    if (!v || typeof v !== 'object' || Array.isArray(v)) {
      notes.push(`${where} is not an object; skipped`);
      return;
    }
    if (typeof v.session !== 'string' || v.session === '__proto__') {
      notes.push(`${where} field session: expected a string; line skipped`);
      return;
    }
    const row = { session: v.session };
    for (const k of ['item', 'role', 'result', 'verdict', 'record']) {
      if (v[k] == null) continue;
      if (typeof v[k] === 'string') row[k] = v[k];
      else notes.push(`${where} field ${k}: expected a string; field skipped`);
    }
    let usage = null;
    if ('usage' in v && v.usage !== null) {
      if (typeof v.usage !== 'object' || Array.isArray(v.usage)) {
        notes.push(`${where} field usage: expected an object; shown as not recorded`);
      } else {
        usage = {};
        for (const k of [...USAGE_KEYS, ...USAGE_OTHER_KEYS]) {
          const x = usageValue(k, v.usage[k]);
          if (x !== null) usage[k] = x;
          else {
            usage[k] = NOT_RECORDED;
            notes.push(`${where} field usage.${k}: expected ${USAGE_KIND[k] || 'a whole number'}; shown as not recorded`);
          }
        }
      }
    }
    row.usage = usage;
    bySession[v.session] = row;
  });
  return { bySession, notes };
}

// ---------------------------------------------------------------------------
// v2.5 reduced view (J9)

/** A sprint file: { title, open }. */
export function parseSprint(text) {
  const all = lines(text);
  const titleLine = all.find((l) => /^# /.test(l));
  const statusLine = all.find((l) => /^status:/.test(l));
  return {
    title: titleLine ? titleLine.slice(2).trim() : null,
    open: Boolean(statusLine && /^status:\s*open\s*$/.test(statusLine)),
  };
}

/** The ledger's last entry: { id, title, next, date } (each null when missing). */
export function parseLedger(text) {
  const all = lines(text);
  let idx = -1;
  let m = null;
  for (let i = all.length - 1; i >= 0; i--) {
    const mm = /^## (L-[0-9]+) — (.+)$/.exec(all[i]);
    if (mm) {
      idx = i;
      m = mm;
      break;
    }
  }
  // count (AC83, a v2.5 project's "Records" row, from 2026-10-20): how many `## L-<n> — ` entries the ledger holds.
  const count = all.filter((l) => /^## L-[0-9]+ — /.test(l)).length;
  if (idx < 0) return { id: null, title: null, next: null, date: null, count };
  let next = null;
  let date = null;
  for (let i = idx + 1; i < all.length && !/^## /.test(all[i]); i++) {
    const n = /^licenses_next:\s*(.*)$/.exec(all[i]);
    if (n && next === null) next = n[1].trim();
    const d = /^date:\s*(.*)$/.exec(all[i]);
    if (d && date === null) date = d[1].trim();
  }
  return { id: m[1], title: m[2].trim(), next, date, count };
}

// ---------------------------------------------------------------------------
// Pull requests (J2, AC2)

/** Parse raw PR pages into the fields the desk reads. Bad pages are reported, not thrown. */
export function parsePulls(pages) {
  const pulls = [];
  const notes = [];
  (pages || []).forEach((raw, i) => {
    if (raw == null) return;
    let arr;
    try {
      arr = JSON.parse(raw);
    } catch {
      notes.push(`PR page ${i + 1} is not JSON`);
      return;
    }
    if (!Array.isArray(arr)) {
      notes.push(`PR page ${i + 1} is not a list`);
      return;
    }
    for (const p of arr) {
      pulls.push({
        number: p.number,
        title: p.title,
        url: p.html_url,
        draft: p.draft === true,
        base: p.base && p.base.ref,
        head: p.head && p.head.ref,
        // The head's repository (null for a fork that was deleted). It comes in the same list
        // response J1 already reads, so it costs no request.
        headRepo: (p.head && p.head.repo && typeof p.head.repo.full_name === 'string') ? p.head.repo.full_name : null,
        login: p.user && p.user.login,
        // From 2026-10-18: the head's sha (J20 reads a pull request's files again only when it changes)
        // and the author's association (AC74: an outside author's title never reaches the lock screen).
        headSha: (p.head && typeof p.head.sha === 'string') ? p.head.sha : null,
        // From 2026-10-19 (AC80, J22): whether the base repository is private; the page asks GitHub's
        // owner check only where it reads `false` (null: not given).
        baseRepoPrivate: (p.base && p.base.repo && typeof p.base.repo.private === 'boolean') ? p.base.repo.private : null,
        association: typeof p.author_association === 'string' ? p.author_association : null,
        createdAt: p.created_at,
        // From 2026-10-16: an open pull request's `updated_at` (AC71's movement) and, of its body, only
        // the parts AC61 (c) reads: its `Milestone:` line, Context and Why (J12, "What the page keeps").
        updatedAt: typeof p.updated_at === 'string' ? p.updated_at : null,
        parts: prBodyParts(p.body),
      });
    }
  });
  return { pulls, notes };
}

/**
 * Whether a PR needs the owner (Terms, AC2): open (the list holds only open PRs), not a draft, and
 * based on the default branch. One from an `item/<id>` branch is no exception (S-034): the merge gate
 * merges branches, never a pull request, so a ready one was opened for the owner.
 * Returns { flagged: boolean, why: string }.
 */
export function classifyPull(pr, project) {
  if (pr.draft) return { flagged: false, why: 'draft' };
  if (pr.base !== project.defaultBranch) return { flagged: false, why: `into ${pr.base}` };
  return { flagged: true, why: 'waiting on your review or merge' };
}

// ---------------------------------------------------------------------------
// CI (J1's reduction rule, from workflow runs: AC29)

const FAILING = new Set(['failure', 'timed_out', 'action_required', 'startup_failure']);
const NOT_FAILING = new Set(['success', 'neutral', 'skipped', 'cancelled', 'stale']);

/** Reduce runs ({ status, conclusion }) to failing | running | passing | none (J1). */
/**
 * The run the CI state comes from (AC89 (k): the v2.5 page's CI row names its workflow and date): a failing run when
 * one fails, else one still running, else the latest by time; { name, at } (at null where the read gives no time), or
 * null with no counted run.
 */
export function ciRunOf(runs) {
  if (!runs.length) return null;
  const by = (xs) => [...xs].sort((a, b) => (b.at || 0) - (a.at || 0))[0];
  const failing = runs.filter((r) => r.status === 'completed' && FAILING.has(r.conclusion));
  const running = runs.filter((r) => r.status !== 'completed');
  const r = by(failing.length ? failing : running.length ? running : runs);
  return { name: r.name || r.path, at: Number.isFinite(r.at) ? r.at : null };
}

export function reduceChecks(runs) {
  if (runs.some((r) => r.status === 'completed' && FAILING.has(r.conclusion))) return 'failing';
  if (runs.some((r) => r.status !== 'completed')) return 'running';
  if (runs.some((r) => r.conclusion === 'success') && runs.every((r) => NOT_FAILING.has(r.conclusion))) {
    return 'passing';
  }
  return 'none';
}

/** The workflows whose runs are activity, never CI (J1): deploys wait for approval; the
 * Orchestrator's own runs are cancelled and skipped by design. Paths a project lacks never match. */
export const DEPLOY_WORKFLOW = '.github/workflows/desk-deploy.yml';
export const ORCHESTRATOR_WORKFLOW = '.github/workflows/orchestrator.yml';
export const GOVERNANCE_WORKFLOW = '.github/workflows/governance.yml';
// From 2026-10-18 (Workflows 3 and 4): a notification sender's runs are activity, "Notifications: <conclusion>".
export const NOTIFY_WORKFLOW = '.github/workflows/desk-notify.yml';
export const ACTIVITY_WORKFLOWS = [DEPLOY_WORKFLOW, ORCHESTRATOR_WORKFLOW, NOTIFY_WORKFLOW];

/**
 * Parse raw workflow-run pages (J1's 3a and 3b, in J6's `checks`) into runs:
 * [{ path, name, event, status, conclusion, runNumber, headSha, url }]. A page that isn't a run
 * list, and a run without a `path` or a whole-number `run_number`, are named in notes and skipped.
 */
export function parseWorkflowRuns(pages) {
  const runs = [];
  const notes = [];
  (pages || []).forEach((raw, i) => {
    if (raw == null) return;
    let v;
    try {
      v = JSON.parse(raw);
    } catch {
      notes.push(`workflow-run page ${i + 1} is not JSON`);
      return;
    }
    if (!v || !Array.isArray(v.workflow_runs)) {
      notes.push(`workflow-run page ${i + 1} has no workflow_runs list`);
      return;
    }
    for (const r of v.workflow_runs) {
      if (!r || typeof r.path !== 'string' || !Number.isInteger(r.run_number)) {
        notes.push(`workflow-run page ${i + 1}: a run without a path or run_number; skipped`);
        continue;
      }
      runs.push({ id: Number.isInteger(r.id) ? r.id : null, path: r.path.replace(/@.*$/, ''), name: typeof r.name === 'string' ? r.name : r.path,
        event: r.event, status: r.status, conclusion: r.conclusion, runNumber: r.run_number,
        headSha: typeof r.head_sha === 'string' ? r.head_sha : null, url: typeof r.html_url === 'string' ? r.html_url : null,
        // AC89 (k): when the run last changed (its `updated_at`), for the v2.5 page's CI row; null where the read lacks it.
        at: typeof r.updated_at === 'string' && Number.isFinite(Date.parse(r.updated_at)) ? Date.parse(r.updated_at) : null,
        // AC72: a hand-started deploy's commit is in its title, `deploy <sha> — <note>` (desk-deploy's run-name).
        title: typeof r.display_title === 'string' ? r.display_title : null });
    }
  });
  return { runs, notes };
}

/** Latest run per workflow (J1): grouped by `path`, the greatest `run_number` in each. */
export function latestPerWorkflow(runs) {
  const by = new Map();
  for (const r of runs) {
    const cur = by.get(r.path);
    if (!cur || r.runNumber > cur.runNumber) by.set(r.path, r);
  }
  return by;
}

/** A run's words: its conclusion when completed, else its status. */
function runWord(r) {
  return r.status === 'completed' ? (r.conclusion || 'no conclusion') : (r.status || 'status not recorded');
}

/** The words for desk-deploy's latest run (J1): "deploy <short sha>: <what happened>". */
export function deployWords(r) {
  const sha = r.headSha ? r.headSha.slice(0, 7) : 'sha not recorded';
  let what;
  if (r.status === 'waiting') what = 'waiting for approval';
  else if (r.status !== 'completed') what = r.status || 'status not recorded';
  else if (r.conclusion === 'success') what = 'deployed';
  // A run whose deploy the owner rejected and one whose job failed both conclude `failure` as far
  // as the run list shows (C: J1 says the first rejected deploy shows how GitHub concludes it).
  else if (r.conclusion === 'failure') what = 'failed or rejected';
  else what = r.conclusion || 'no conclusion';
  return `deploy ${sha}: ${what}`;
}

/**
 * The counted workflows on the head (AC92 (c), Details' CI line; built in G5): x the workflows AC29 counts as CI (the
 * latest run of each, the deploy, Orchestrator and notification workflows set aside), y those whose latest run
 * completed with a conclusion AC29 counts as not failing (NOT_FAILING), z those still running.
 */
export function ciCounts(counted) {
  return { x: counted.length, y: counted.filter((r) => r.status === 'completed' && NOT_FAILING.has(r.conclusion)).length,
    z: counted.filter((r) => r.status !== 'completed').length };
}

/**
 * J1's CI result for a head from its workflow runs (3a and 3b together): the latest run per
 * workflow; desk-deploy and the Orchestrator are activity; the rest reduce to failing | running |
 * passing | none. Returns { ci, activity: [text], governance: run|null, latest: Map, ciRun, counts: ciCounts' { x, y, z } }.
 */
export function reduceWorkflowRuns(runs) {
  const latest = latestPerWorkflow(runs);
  const activity = [];
  const counted = [];
  for (const [path, r] of latest) {
    if (path === DEPLOY_WORKFLOW) activity.push({ text: deployWords(r), url: r.url });
    else if (path === ORCHESTRATOR_WORKFLOW) activity.push({ text: `Orchestrator run: ${runWord(r)}`, url: r.url });
    else if (path === NOTIFY_WORKFLOW) activity.push({ text: `Notifications: ${runWord(r)}`, url: r.url });
    else counted.push(r);
  }
  return { ci: reduceChecks(counted), activity, governance: latest.get(GOVERNANCE_WORKFLOW) || null, latest, ciRun: ciRunOf(counted), counts: ciCounts(counted) };
}

// ---------------------------------------------------------------------------
// Tree (J1, J6)

/** Parse a raw tree: { blobs: Map(path → {sha, size}), truncated, ok }. */
export function parseTree(raw) {
  let v;
  try {
    v = JSON.parse(raw);
  } catch {
    return { ok: false, blobs: new Map(), truncated: false };
  }
  const blobs = new Map();
  for (const e of v.tree || []) {
    if (e.type === 'blob') blobs.set(e.path, { sha: e.sha, size: e.size });
  }
  return { ok: true, blobs, truncated: v.truncated === true };
}

// S-047 AC2: a project's file list as the phone keeps it: main's commit, its time, GitHub's "truncated" mark, and of each
// file what the page uses, `<sha> <size> <path>`. One text and not a list of thousands, which a phone's store takes in and
// gives back far slower; NUL parts the files, since no path holds one.
const TREE_FORM = 1;
const KEPT_FILE = /^[0-9a-f]{40} \d* [^]/;

/** What the phone keeps of a list read whole, or null where its commit has no time. */
export function treeToKeep({ commit, at, blobs, truncated }) {
  const ms = Date.parse(at);
  if (!Number.isFinite(ms) || !blobs.size) return null;
  const list = [];
  for (const [path, e] of blobs) list.push(`${e.sha} ${e.size ?? ''} ${path}`);
  return { form: TREE_FORM, commit, at: ms, truncated, n: list.length, list: list.join('\0') };
}

/** A kept list read back: { commit, blobs, truncated }, or null for one damaged or of another form. */
export function treeFromKept(v) {
  if (!v || typeof v !== 'object' || v.form !== TREE_FORM || typeof v.commit !== 'string' || !/^[0-9a-f]{40}$/.test(v.commit)
    || !Number.isFinite(v.at) || typeof v.truncated !== 'boolean' || typeof v.list !== 'string') return null;
  const blobs = new Map();
  for (const f of v.list.split('\0')) {
    if (!KEPT_FILE.test(f)) return null;
    const end = f.indexOf(' ', 41);
    blobs.set(f.slice(end + 1), { sha: f.slice(0, 40), size: end > 41 ? Number(f.slice(41, end)) : undefined });
  }
  return blobs.size === v.n ? { commit: v.commit, blobs, truncated: v.truncated } : null;
}
