// The read model of one connected project (spec S-001, Terms, J2, J6, J9; AC1–AC3, AC6–AC12).
// Pure: given the tree, the parsed records, the PR and workflow-run pages and the clock, it says
// what is flagged, what is activity, and what each view shows. No network, no DOM.

import {
  parseCardPath, parseAnswerPath, questionName, questionAnswerName, classifyQueuePath,
  STATUS_RE, LOG_RE, ROUTING_PATH, LEDGER_PATH, isSprintPath, HOLD_RE, MERGES_PATH, OUTCOMES_PATH,
  parseMergeCardPath, parseHoldCard, parseMergeCard, parseMerges,
  parseCard, parseAnswer, parseRuling, firstMilestoneLine, cardMilestoneLine, parseOutcomes, parseQuestion, parseStatus, parseRouting, parseLog, parseSprint,
  parseLedger, parsePulls, classifyPull, parseWorkflowRuns, reduceWorkflowRuns, entryWords, markRetries,
  stageName, timeLimitMinutes,
} from './records.js';
import { whenText, durationText } from './timefmt.js';
import { SESSION_PATH_RE, parseSessionFile } from './cos.js';
import { j11Kind, parseJ11, PROJECT_DOC_PATH, SURFACES_PATH, ORCH_WORKFLOW_PATH, SPEC_PATH_RE, REQUEST_PATH_RE,
  GATE_PHASE, README_PATH, REVIEW_VERDICT_RE, specMilestones, milestoneLines } from './j11.js';
import { PLAN_PATH_RE, ESTIMATES_PATH, LATER_WORK_PATH, LATER_Q_RE, planFiles, planPath, parsePlan, parseEstimates, parseLaterWork } from './workahead.js';
import { VALUE_CHECKS_PATH, parseValueChecks } from './values.js';
import { cardRows, questionRows, cardSummary, v5Waits, sessionRows, timelines, V25_NO_CARDS, V25_ANSWERED } from './asked.js';
import { parseRiskPaths, RISK_PATHS_PATH } from './j22.js';
import { askedInSession, questionHold } from './asking.js';
import { recordedAnswers } from './prfiles.js';
import { versionKind, parseVersionRecord, MODEL_VERSION_PATH, AGENTS_PATH, ROOT_VERSION_PATH } from './versions.js';
import { phaseOf } from './tl-home.js';
import { gateCaseOf } from './j11.js';

export const NOT_RECORDED = 'not recorded';
export const CI_CANT_READ = "can't read CI (the read token needs Actions: read)";
export const V25_NOT_RECORDED = "not recorded in this repository's records (operating model v2.5.1)";

/** The two dispatch-log months J2 reads: the current one and the one before, in UTC. */
export function logMonths(now) {
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  const fmt = (yy, mm) => `${yy}-${String(mm + 1).padStart(2, '0')}`;
  const prev = m === 0 ? fmt(y - 1, 11) : fmt(y, m - 1);
  return [prev, fmt(y, m)];
}

/**
 * Only the owner's rulings count (AC52, AC55; plan review round 1, B1): a file in
 * decisions/questions/ whose line 1 starts `Ruling:`, or `Decision:` for a target-user profile
 * approval (`<item>-user-profile-<n>.md`). A `-notes.md` file or a Critic's verdict is not one.
 */
export function isOwnerRuling(path, rec) {
  const name = questionAnswerName(path);
  if (!name || !rec || typeof rec.line1 !== 'string') return false;
  if (/^Ruling:/.test(rec.line1)) return true;
  return /-user-profile-[0-9]+$/.test(name) && /^Decision:/.test(rec.line1);
}

/** A later project item's own plan, in the plan form (model S-035): docs/projects/<item>.md. */
const ITEM_PLAN_RE = /^docs\/projects\/(P-\d{3,})\.md$/;

/** The kind of record a path holds, for parsing and caching (null: not read by the desk). */
export function recordKind(path, model) {
  // asked of every path of a project's tree at each reading of its records: worked out once for each
  let of = kinds.get(model);
  if (!of || of.size > 50_000) kinds.set(model, (of = new Map()));
  let kind = of.get(path);
  if (kind === undefined) of.set(path, (kind = kindOfPath(path, model)));
  return kind;
}
const kinds = new Map();
function kindOfPath(path, model) {
  if (questionName(path)) return 'question';
  if (model === 'v3') {
    if (NOTES_RE.test(path)) return 'notes'; // S-014 (J2, J8): a decision card's Chief of Staff notes
    if (STATUS_RE.test(path)) return 'status';
    if (path === ROUTING_PATH) return 'routing';
    if (LOG_RE.test(path)) return 'log';
    if (parseCardPath(path)) return 'card';
    if (parseAnswerPath(path)) return 'answer';
    if (HOLD_RE.test(path)) return 'hold';
    if (parseMergeCardPath(path)) return 'merge-card';
    if (path === MERGES_PATH) return 'merges';
    if (path === OUTCOMES_PATH) return 'outcomes';
    if (questionAnswerName(path)) return 'ruling';
    if (ITEM_PLAN_RE.test(path)) return 'project-doc'; // S-020 J4: read only while a waiting step needs it (neededReads)
    const j = j11Kind(path); // J11 (MD sandbox): read only when the sandbox asks (neededReads' ctx.j11)
    if (j) return j;
    if (SESSION_PATH_RE.test(path)) return 'cos-session'; // J13 (MD sandbox): the Chief of Staff's session lines
    // Work ahead (AC24; from 2026-10-18): J4's plans, J14's estimates and J15's later-work list, read
    // only in the planning project and only when the sandbox asks (neededReads' ctx.j11).
    if (PLAN_PATH_RE.test(path)) return 'work-plan';
    if (path === ESTIMATES_PATH) return 'estimates';
    if (path === LATER_WORK_PATH) return 'later-work';
    // J25 (VT1, AC97): the Chief of Staff's weekly value checks, read only in the planning project and only when
    // the sandbox asks (neededReads' ctx.j11).
    if (path === VALUE_CHECKS_PATH) return 'value-checks';
  } else {
    if (path === LEDGER_PATH) return 'ledger';
    if (isSprintPath(path)) return 'sprint';
  }
  if (path === README_PATH) return 'readme-root'; // AC54: the summary, for every project (read only with ctx.j11)
  if (path === RISK_PATHS_PATH) return 'risk-paths'; // J22 (AC80): every project's, v3 or v2.5 (read only with ctx.j11)
  // J23 (stage 3, AC83's top line): every project's model version and tier, and the root VERSION of the
  // project J7 marks `publishesModel` (read only with ctx.j11; VERSION only for that project, neededReads).
  const vk = versionKind(path);
  if (vk) return vk;
  return null;
}

/**
 * The missing cards (S-023 AC2): each status file on main whose item waits on the owner on a card that is not there, nor
 * answered, by the rule its `status-card` item is flagged under (buildModel): [{ path, sha, gate, card }].
 */
export function missingCards(tree, records) {
  const out = [];
  for (const [path, e] of tree) {
    const m = STATUS_RE.exec(path);
    const st = m && records.get(path);
    if (!st || !st.ok || st.fields.state !== 'waiting-owner') continue;
    const { gate, card } = st.fields;
    const gone = gate == null || card == null ? !openCards(tree).some((c) => c.item === m[1])
      : !tree.has(`queue/${m[1]}-${gate}-${card}.md`) && !tree.has(`decisions/${m[1]}/${gate}-${card}.md`);
    if (gone) out.push({ path, sha: e && e.sha, gate, card });
  }
  return out;
}

/** Parse a blob's text as its kind. The result is what the page caches by blob sha. */
export function parseRecord(kind, text, path) {
  switch (kind) {
    case 'status': return parseStatus(text, path);
    case 'routing': return parseRouting(text);
    case 'log': {
      const { entries, notes, rows } = parseLog(text, path);
      return { entries, notes, rows };
    }
    case 'card': return { text, ...parseCard(text) };
    case 'notes': return parseNotes(text);
    // reason: the first `Reason:` line's words (AC70: why a run began, from its boundary decision's record).
    case 'answer': return { verdict: parseAnswer(text), reason: answerReason(text) };
    case 'hold': return { text, ...parseHoldCard(text) };
    case 'merge-card': return { text, ...parseMergeCard(text) };
    case 'merges': return parseMerges(text);
    case 'outcomes': return parseOutcomes(text);
    case 'ruling': {
      // line1 and line2Proxy: the owner's "Your last action" and "Done today" (AC52, AC55, MD sandbox).
      const ls = String(text == null ? '' : text).replace(/\r\n?/g, '\n').split('\n');
      // milestone (J2, AC66; model S-033's J1, from 2026-10-17): the first column-0 `Milestone:` line after line 1, or null.
      return { ruling: parseRuling(text), proxy: /^Proxy:/m.test(String(text)), line1: ls[0] || '', line2Proxy: /^Proxy:/.test(ls[1] || ''),
        milestone: firstMilestoneLine(text, true) };
    }
    case 'question': return { text, ...parseQuestion(text, (questionName(path) || path)) };
    case 'ledger': return parseLedger(text);
    case 'sprint': return parseSprint(text);
    case 'cos-session': return parseSessionFile(text, path);
    // Work ahead (AC24): each parsed without the clock or J7, so it is cached by blob sha as the rest are.
    case 'work-plan': return { name: PLAN_PATH_RE.exec(path || '') ? PLAN_PATH_RE.exec(path)[1] : null, ...parsePlan(text) };
    case 'estimates': return { lines: parseEstimates(text) };
    case 'later-work': return parseLaterWork(text);
    case 'value-checks': return { lines: parseValueChecks(text) };
    case 'risk-paths': return parseRiskPaths(text);
    case 'model-version': case 'agents-tier': case 'root-version': return parseVersionRecord(kind, text);
    case 'project-doc': case 'surfaces': case 'orch-workflow': case 'spec': case 'request': case 'readme-root': case 'review-verdict':
      return parseJ11(kind, text, path);
    case 'gate-case': return { text, ...parseJ11(kind, text, path) }; // the text: its plain words, for a waiting gate's sheet (S-020 AC57)
    default: return null;
  }
}

/** An answer file's first `Reason:` line, its words after the label as written (AC70), or null. */
export function answerReason(text) {
  const l = String(text == null ? '' : text).replace(/\r\n?/g, '\n').split('\n').find((x) => x.startsWith('Reason:'));
  if (l == null) return null;
  const w = l.slice(7).replace(/^ /, '');
  return w.trim() ? w : null;
}

/** The gate words that send work back through a gate it did not pass (model S-023 AC6; orchestrator.py BOUNDARY_WORDS). */
export const BOUNDARY_WORDS = { dor: ['recycle', 're-aim'], criteria: ['recycle', 'revise'], launch: ['recycle', 'revise'] };

export function openCards(tree) {
  const cards = [];
  for (const path of tree.keys()) {
    const card = parseCardPath(path);
    if (card && !tree.has(card.answerPath)) cards.push(card);
  }
  return cards;
}

// --- S-014 (P-003): the one rule that holds or shows a decision card (D1; J1, J2, J3, J8)
export const DECISION_GATES = ['dor-fail', 'stop', 'failure'];
export const NOTES_RE = /^decisions\/[A-Z]+-[0-9]+\/[^/]+-[0-9]+-notes\.md$/;
export const COS_NONE = 'No Chief of Staff recommendation yet';
export const DECISION_LINES = { queue: 'Decision cards not shown: queue/ could not be read',
  notes: "Decision cards not shown: the Chief of Staff's notes could not be read",
  log: 'Decision cards without Chief of Staff notes not shown: the dispatch log could not be read' };
const notesPath = (c) => `decisions/${c.item}/${c.gate}-${c.n}-notes.md`;

/** J2: the backquoted words on a notes file's first line that begins `Recommendation:` once its heading, bold and italic marks are stripped. */
function parseNotes(text) {
  const line = String(text == null ? '' : text).replace(/\r\n?/g, '\n').split('\n')
    .find((l) => l.replace(/^#+ */, '').replace(/^[*_]+/, '').startsWith('Recommendation:'));
  return { words: line ? [...line.matchAll(/`([^`]*)`/g)].map((m) => m[1]) : [] };
}

/**
 * Each open decision card's state from the records a read got (keyed by path) and the moment `now` it is
 * handed, never a clock (AC11, AC13). `queueRead: false`: the read did not get the tree (J8). Returns
 * { cards: Map(path → { id, raised, state, word }), notRead: ['queue' | 'notes'], withoutNotes }: `state`
 * is 'held', 'shown, recommended <word>' or 'shown, no recommendation yet'; `raised` the earliest `card`
 * entry's time as recorded (J1), or 'not recorded'. A card the read cannot decide (AC16, AC17) is not in `cards`.
 */
export function decisionStates({ tree, records, now, queueRead = true }) {
  const open = openCards(tree || new Map());
  const dec = open.filter((c) => DECISION_GATES.includes(c.gate));
  const out = { cards: new Map(), notRead: [], withoutNotes: false };
  if (!queueRead || open.some((c) => !records.has(c.path))) out.notRead.push('queue');
  if (dec.some((c) => tree.has(notesPath(c)) && !records.has(notesPath(c)))) out.notRead.push('notes');
  if (out.notRead.length) return out;
  let logGot = true;
  const entries = [];
  for (const m of logMonths(now)) {
    const p = `dispatch-log/${m}.jsonl`;
    if (!tree.has(p)) continue;
    if (records.has(p)) entries.push(...records.get(p).entries);
    else logGot = false;
  }
  for (const c of dec) {
    const words = records.get(c.path).options.map((o) => o.word);
    const n = records.get(notesPath(c));
    const word = (n && n.words.find((w) => words.includes(w))) || null;
    const raised = entries.filter((e) => e.shape === 'card' && e.item === c.item && e.gate === c.gate && e.card === c.n)
      .reduce((a, e) => (a == null || Date.parse(e.time) < Date.parse(a) ? e.time : a), null);
    if (!word && !logGot) {
      out.withoutNotes = true;
      continue;
    }
    const state = word ? `shown, recommended ${word}`
      : raised == null || now - Date.parse(raised) >= DAY_MS ? 'shown, no recommendation yet' : 'held';
    out.cards.set(c.path, { id: `${c.item}-${c.gate}-${c.n}`, raised: raised ?? NOT_RECORDED, state, word });
  }
  return out;
}

function openQuestions(tree, model) {
  const out = [];
  for (const path of tree.keys()) {
    const name = questionName(path);
    if (!name) continue;
    if (model === 'v3' && tree.has(`decisions/questions/${name}.md`)) continue;
    out.push({ name, path });
  }
  return out;
}

export const TIME_ASKED_DAYS = 30;
const DAY_MS = 86400e3;

/** The Orchestrator's hold cards in the tree (AC46): [path]. */
function holdPaths(tree) {
  return [...tree.keys()].filter((p) => HOLD_RE.test(p)).sort();
}

/**
 * The newest hold card (J2): with one in the tree it is the newest; with several, the one whose
 * oldest commit (its creation, from J1's history read) is latest. Returns { newest, older, unknown }
 * where `unknown` lists cards whose creation time isn't known yet.
 */
export function newestHold(tree, history) {
  const paths = holdPaths(tree);
  if (paths.length <= 1) return { newest: paths[0] || null, older: [], unknown: [] };
  const known = [];
  const unknown = [];
  for (const p of paths) {
    const h = history.get(p);
    if (h && h.oldest) known.push({ p, at: Date.parse(h.oldest) });
    else unknown.push(p);
  }
  if (unknown.length) return { newest: null, older: [], unknown };
  known.sort((a, b) => b.at - a.at || (a.p < b.p ? 1 : -1));
  return { newest: known[0].p, older: known.slice(1).map((k) => k.p), unknown: [] };
}

/** The item's status state, or null. */
function itemState(records, item) {
  const st = records.get(`status/${item}.toml`);
  return st && st.ok ? st.fields.state : null;
}

/**
 * Whether a merge card is still open (J2, the Orchestrator's rule): the item isn't `closed`; no
 * merges.jsonl line has this item and tip; and the tip isn't merged by hand (a compare answer of
 * ahead or identical). An unknown tip, an unread record or a failed compare never clears it.
 * Returns { open, why }.
 */
function mergeCardState(card, rec, records, merges, compare) {
  if (itemState(records, card.item) === 'closed') return { open: false, why: `${card.item} is closed` };
  const tip = rec && rec.tip;
  if (!tip) return { open: true, why: 'its tip is unknown' };
  if (merges.some((m) => m.item === card.item && m.tip === tip)) return { open: false, why: 'merged by the merge gate' };
  if (compare.get(tip) === 'merged') return { open: false, why: 'its tip is merged into the default branch' };
  return { open: true, why: null };
}

// What a waiting step holds up (S-020 J4, `holds_up`): the milestones its records name

const MS_ID_RE = /^M[0-9A-Z]{1,7}$/;

/** The one spec a question's name names (`P-003-S-009-criteria`, `P-005-s012-pr-return`), or null for none or several. */
export function specNamed(name) {
  const ids = new Set([...String(name || '').matchAll(/(?:^|-)s-?(\d{3,})(?=-|$)/gi)].map((m) => `S-${m[1]}`));
  return ids.size === 1 ? [...ids][0] : null;
}

/** A record's text as the read holds it: the file's, else the parsed record's (the page's), else null. */
export const heldText = (path, { files = {}, records = new Map() }) => (typeof files[path] === 'string' ? files[path] : (records.get(path) || {}).text ?? null);

/**
 * The milestones a waiting step holds up: { ids, needs }. `file` is its card's or question's own file, whose `Milestone:`
 * line (`cardMilestoneLine` for a decision card, `firstMilestoneLine` for any other: `line`) decides whenever there is one (the owner's ruling, decisions/questions/P-005-s018-spec-gaps.md, C, point d3-4), so
 * one naming no `M<id>` (`none (<why>)`, or only a standard milestone's place, which J4's form does not hold) leaves
 * `ids` null. With no line of its own: its piece's spec's `milestones:` line (`spec`, else the spec its `name` names,
 * else the one its `item`'s status file names), then its plan's milestone lines (the item's own plan; else
 * docs/PROJECT.md's lines marked ` · for: <item>`, or its unmarked lines for the first item, whose plan it is). `ids`
 * is null where none names one. No record is ever passed over for a later one: `needs` is the file on main (`paths`) the
 * answer waits for because the read (`files`, texts; `records`, parsed) does not hold it yet, and until it does `ids` is
 * null; a status file the desk refuses, or a spec whose `milestones:` line is out of form, leaves `ids` null too.
 */
export function heldMilestones({ file = null, line = firstMilestoneLine, spec = null, name = null, item = null }, { paths = [], files = {}, records = new Map() }) {
  const none = { ids: null, needs: null };
  const some = (ids) => (ids.length ? { ids: [...new Set(ids)], needs: null } : none);
  const waits = (path) => ({ ids: null, needs: path });
  const text = file ? heldText(file, { files, records }) : null;
  if (file && text == null) return waits(file);
  const own = file ? line(text) : null;
  if (own != null) return some(String(own).replace(/^Milestone:/, '').split(',').map((x) => x.trim()).filter((x) => MS_ID_RE.test(x)));
  const on = new Set([...paths, ...Object.keys(files), ...records.keys()]);
  const got = (path, parse, field) => (typeof files[path] === 'string' ? parse(files[path]) : (records.get(path) || {})[field]);
  let named = spec || specNamed(name);
  const status = `status/${item}.toml`;
  if (!named && item && on.has(status)) {
    const st = records.get(status);
    if (!st) return waits(status);
    if (!st.ok || !st.fields) return none;
    named = st.fields.spec;
    // a `spec` line the reader skipped names a spec the desk can't tell
    if (!named && (st.notes || []).some((n) => /(?: field |: )spec\b/.test(n))) return none;
  }
  const specPath = named ? [...on].find((x) => x === `specs/${named}.md` || x.startsWith(`specs/${named}-`)) : null;
  if (specPath) {
    const m = got(specPath, specMilestones, 'milestones');
    if (!m) return waits(specPath);
    if (m.state !== 'missing') return some(m.ids);
  }
  if (!item) return none;
  const ownPlan = `docs/projects/${item}.md`;
  const planPath = on.has(ownPlan) ? ownPlan : on.has(PROJECT_DOC_PATH) ? PROJECT_DOC_PATH : null;
  if (!planPath) return none;
  const lines = got(planPath, (t) => milestoneLines(t).milestones, 'milestones');
  if (!lines) return waits(planPath);
  const first = [...on].map((x) => (/^(?:status|queue|decisions)\/(P-\d{3,})\b/.exec(x) || [])[1]).filter(Boolean).sort()[0];
  return some(lines.filter((l) => planPath === ownPlan || l.forItem === item || (!l.forItem && item === first)).map((l) => l.id));
}

/**
 * Which blobs, history paths and compares the page needs for this project now (J6, "Which blobs
 * it fetches"). `records` maps path → parsed record and ctx.history path → { oldest, newest }, for
 * the passes that depend on what was read first. ctx.head is the default-branch head the page last
 * read; ctx.compare maps an item tip → 'merged' (final) or its answer at that head.
 * Returns { blobs: [{ path, sha, kind }], history: [path], compare: [{ base, head }], optional:
 * { blobs, history } } — the optional reads (AC20's rulings) don't count towards "read successfully".
 */
export function neededReads(project, tree, records, now, ctx = {}) {
  const history = ctx.history || new Map();
  const compareState = ctx.compare || new Map();
  const want = [];
  const hist = [];
  const compare = [];
  const optBlobs = [];
  const optHist = [];
  const dates = { blobs: [], history: [] };
  const addTo = (list, path) => {
    const e = tree.get(path);
    const kind = recordKind(path, project.model);
    if (e && kind && !list.some((w) => w.path === path)) list.push({ path, sha: e.sha, kind });
  };
  const add = (path) => addTo(want, path);
  if (project.model === 'v3') {
    for (const path of tree.keys()) if (STATUS_RE.test(path)) add(path);
    add(ROUTING_PATH);
    for (const m of logMonths(now)) add(`dispatch-log/${m}.jsonl`);
    add(OUTCOMES_PATH); // J10 (AC22, AC23)
    for (const card of openCards(tree)) {
      add(card.path);
      if (DECISION_GATES.includes(card.gate)) add(notesPath(card)); // S-014 (J8): read only when in the tree
    }
    // An answer committed before the Orchestrator logs it (J2): read its verdict. That covers a
    // waiting-owner status's card and any card raised in the two log months (AC16, AC20).
    const logged = new Set();
    const raised = [];
    for (const m of logMonths(now)) {
      const log = records.get(`dispatch-log/${m}.jsonl`);
      for (const e of (log && log.entries) || []) {
        if (e.shape === 'decision') logged.add(e.record);
        if (e.shape === 'card') raised.push(`decisions/${e.item}/${e.gate}-${e.card}.md`);
      }
    }
    for (const path of tree.keys()) {
      const st = STATUS_RE.exec(path) && records.get(path);
      if (!st || !st.ok || st.fields.state !== 'waiting-owner' || st.fields.gate == null || st.fields.card == null) continue;
      raised.push(`decisions/${STATUS_RE.exec(path)[1]}/${st.fields.gate}-${st.fields.card}.md`);
    }
    for (const ans of raised) if (tree.has(ans) && !logged.has(ans)) add(ans);

    // Home's phase (tl-home.js phaseOf; the owner's ruling, decisions/questions/P-005-home-phase.md): the rulings of
    // the open project item's phase gates, decisions/<item>/{dor,criteria,launch}-<n>.md (never the -notes files),
    // whether or not their cards were raised in the two log months, so home counts the gates passed long ago from the
    // desk's first read. The item is the one phaseOf picks, once the status files are read. Each blob is read once per
    // sha and kept, as every record is.
    {
      const statusOf = (path) => { const r = records.get(path); return r && r.ok ? r.fields : null; };
      const open = phaseOf([...tree.keys()], statusOf, () => null);
      const re = open ? new RegExp(`^decisions/${open.item}/(?:dor|criteria|launch)-[0-9]+\\.md$`) : null;
      if (re) for (const path of [...tree.keys()].sort()) if (re.test(path)) add(path);
    }

    // Hold cards (AC46): only the newest is read (review N3: they are never deleted, so the rest
    // cost nothing but their creation time, read once per path and kept).
    const holds = holdPaths(tree);
    if (holds.length > 1) for (const p of holds) if (!history.has(p)) hist.push(p);
    const { newest } = newestHold(tree, history);
    if (newest) add(newest);

    // Merge cards (AC47), merges.jsonl when one is present, and one compare per open card and head.
    const mergeCards = [...tree.keys()].map(parseMergeCardPath).filter(Boolean);
    if (mergeCards.length) add(MERGES_PATH);
    const mergesRec = records.get(MERGES_PATH);
    for (const card of mergeCards) {
      add(card.path);
      const rec = records.get(card.path);
      if (!rec || !rec.tip || !ctx.head || (tree.has(MERGES_PATH) && !mergesRec)) continue;
      const st = mergeCardState(card, rec, records, (mergesRec && mergesRec.merges) || [], compareState);
      if (st.open && !compareState.has(rec.tip) && !compare.some((c) => c.base === rec.tip)) {
        compare.push({ base: rec.tip, head: ctx.head });
      }
    }

    // S-023 (J1, AC1 to AC3): the timeline's due times. The commit adding each open card and merge card (its history in
    // queue/), the history of a status file waiting on a card whose file is not on main, and, while a decision card is
    // open, every month of the dispatch log on main (to find its `card` entry, or that none holds one). Optional, so
    // they never hold a read back or make it fail; each history is read once per device, each blob once per sha, and
    // the timeline shows the project being read until they are in.
    {
      const open = openCards(tree);
      for (const card of open) if (!history.has(card.path)) optHist.push(card.path);
      // a decision card's notes: the commit adding them may come before its card entry + 24h (round 2, finding 2)
      for (const card of open) {
        const notes = `decisions/${card.item}/${card.gate}-${card.n}-notes.md`;
        if (DECISION_GATES.includes(card.gate) && tree.has(notes) && !history.has(notes)) optHist.push(notes);
      }
      for (const path of tree.keys()) if (parseMergeCardPath(path) && !history.has(path)) optHist.push(path);
      for (const path of tree.keys()) {
        const st = STATUS_RE.exec(path) && records.get(path);
        if (!st || !st.ok || st.fields.state !== 'waiting-owner' || st.fields.gate == null || st.fields.card == null || history.has(path)) continue;
        if (!tree.has(`queue/${STATUS_RE.exec(path)[1]}-${st.fields.gate}-${st.fields.card}.md`)) optHist.push(path);
      }
      if (open.some((c) => DECISION_GATES.includes(c.gate))) for (const path of [...tree.keys()].sort()) if (LOG_RE.test(path)) addTo(optBlobs, path);
    }

    // S-027 AC6: the optional reads asked for up to here are those that date what waits, so the count needs them
    dates.blobs = optBlobs.map((b) => b.path);
    dates.history = [...optHist];

    // Rulings (AC20): each ruling's answered time; for those inside the 30 days, its question's
    // raised time; for those whose question has a history, the ruling's `Ruling:` line. These feed
    // only the "Time asked" view, never a flag, so they are optional reads (review N1): a project
    // is read without them, and the scheduler fetches them in what budget a cycle has left, so
    // rulings piling up never hold a read back or make it fail. Each is read once per device.
    for (const path of tree.keys()) {
      const name = questionAnswerName(path);
      if (!name) continue;
      const h = history.get(path);
      if (!h) {
        optHist.push(path);
        continue;
      }
      if (!h.oldest || now - Date.parse(h.oldest) > TIME_ASKED_DAYS * DAY_MS) continue;
      const qpath = `questions/${name}.md`;
      const qh = history.get(qpath);
      if (!qh) optHist.push(qpath);
      else if (qh.oldest) addTo(optBlobs, path);
    }

    // J11 (the MD sandbox only, ctx.j11): the records its screens read, all optional, so they never
    // hold a read back or make it fail, and each is read once per blob sha.
    if (ctx.j11) {
      const opt = (path) => addTo(optBlobs, path);
      opt(PROJECT_DOC_PATH);
      opt(SURFACES_PATH);
      opt(ORCH_WORKFLOW_PATH);
      opt(MERGES_PATH);
      for (const path of [...tree.keys()].sort()) {
        if (LOG_RE.test(path) || (SPEC_PATH_RE.test(path) && !path.startsWith('specs/_')) || REQUEST_PATH_RE.test(path)) opt(path);
      }
      // S-020 J4 (`holds_up`): a later item's own plan, docs/projects/<item>.md, only while a step waits whose own line
      // and spec name no milestone: at most one blob an item, read once per sha.
      {
        const held = (step) => {
          const { needs } = heldMilestones(step, { paths: tree.keys(), records });
          if (needs && !want.some((w) => w.path === needs)) opt(needs);
        };
        for (const card of openCards(tree)) {
          const rec = DECISION_GATES.includes(card.gate) ? records.get(card.path) : null;
          if (rec) held({ file: card.path, line: cardMilestoneLine, item: card.item });
        }
        for (const q of openQuestions(tree, project.model)) {
          const rec = records.get(q.path);
          if (rec) held({ file: q.path, name: q.name, item: (/^(P-\d{3})-/.exec(q.name) || [])[1] });
        }
        const merges = (records.get(MERGES_PATH) || {}).merges || [];
        for (const card of [...tree.keys()].map(parseMergeCardPath).filter(Boolean)) {
          if (mergeCardState(card, records.get(card.path), records, merges, compareState).open) held({ item: card.item });
        }
        for (const path of tree.keys()) {
          const st = STATUS_RE.exec(path) && records.get(path);
          if (!st || !st.ok || st.fields.state !== 'waiting-owner' || st.fields.gate == null || st.fields.card == null) continue;
          const item = STATUS_RE.exec(path)[1];
          if (!tree.has(`queue/${item}-${st.fields.gate}-${st.fields.card}.md`)) held({ item });
        }
      }
      for (const card of openCards(tree)) {
        const phase = GATE_PHASE[card.gate];
        if (phase) opt(`docs/gates/${card.item}/${phase}-gate-${card.n}-case.md`);
        // S-020 AC55, AC57: the case the card itself names, whose number is often not the card's; once its card is read
        const named = phase ? gateCaseOf((records.get(card.path) || {}).text) : null;
        if (named) opt(named);
      }
      for (const path of tree.keys()) if (/^decisions\/questions\/P-[0-9]+-(groundwork|discovery)\.md$/.test(path)) opt(path);
      // From 2026-10-16: AC60's review marks and AC72's check (every verdict file under reviews/<n>/,
      // names starting `_` and README.md not read) and AC70's reasons (the answer record each boundary
      // decision line names: the gate word that sent the work back).
      for (const path of [...tree.keys()].sort()) if (REVIEW_VERDICT_RE.test(path)) opt(path);
      // J13 (2026-10-17): each of the Chief of Staff's session files, a small blob read once per sha.
      for (const path of [...tree.keys()].sort()) if (SESSION_PATH_RE.test(path)) opt(path);
      for (const path of [...tree.keys()].filter((x) => LOG_RE.test(x)).sort()) {
        const log = records.get(path);
        for (const row of (log && log.rows) || []) {
          if (!row || typeof row !== 'object' || typeof row.record !== 'string' || Object.prototype.hasOwnProperty.call(row, 'route')) continue;
          if ((BOUNDARY_WORDS[row.gate] || []).includes(row.word) && parseAnswerPath(row.record)) opt(row.record);
        }
      }
      // Work ahead (AC24; J4, J14, J15), in the planning project only: the current plan (never an
      // earlier one), the estimates, the later-work list, and each later-work answer's line 1.
      if (project.planning === true) {
        const { current } = planFiles(tree);
        if (current) opt(planPath(current));
        opt(ESTIMATES_PATH);
        opt(LATER_WORK_PATH);
        // J25 (VT1, AC97): one more small optional blob, read once per device and again only when its sha changes (A3).
        opt(VALUE_CHECKS_PATH);
        for (const path of [...tree.keys()].sort()) {
          const m = LATER_Q_RE.exec(path);
          if (m && m[1]) opt(path);
        }
      }
      // AC52's "Done today" and AC55's "Your last action": the owner's rulings, newest first by their
      // oldest commit, read until one older than a day and a half is known to be the owner's.
      const rulings = [...tree.keys()].filter((p) => questionAnswerName(p) && history.get(p) && history.get(p).oldest)
        .sort((a, b) => Date.parse(history.get(b).oldest) - Date.parse(history.get(a).oldest));
      for (const path of rulings) {
        const rec = records.get(path);
        if (!rec || rec.line1 === undefined) {
          opt(path);
          continue;
        }
        // AC66: a ruling's "Done today" link reads the Milestone: line of its question, when the tree still holds it.
        const qp = `questions/${questionAnswerName(path)}.md`;
        if (tree.has(qp)) opt(qp);
        if (isOwnerRuling(path, rec) && now - Date.parse(history.get(path).oldest) > 36 * 3600e3) break;
      }
    }
  } else {
    add(LEDGER_PATH);
    for (const path of tree.keys()) if (isSprintPath(path)) add(path);
  }
  // S-023 (AC1, AC3): the commit adding each hold card, one alone too, in a project of either model (round 2, finding 3).
  for (const p of holdPaths(tree)) if (!history.has(p) && !hist.includes(p) && !optHist.includes(p)) { optHist.push(p); dates.history.push(p); }
  // AC54 (the MD sandbox only): README.md's first paragraph, for every project, a v2.5 one too.
  // Optional like J11's other reads: it never holds a read back or makes it fail.
  if (ctx.j11) addTo(optBlobs, README_PATH);
  // J22 (2026-10-19, AC80): governance/risk-paths.toml, for every connected project, v3 or v2.5, an
  // optional blob read once per device and again only when its sha changes (A3).
  if (ctx.j11) addTo(optBlobs, RISK_PATHS_PATH);
  // J23 (stage 3; AC83's top line, reused by stage 6a's block): three small optional blobs per connected
  // project, registered for every project outside J11's v3-only block, each read once per device and
  // again only when its sha changes (A3): the model version, AGENTS.md's tier, and the root VERSION only
  // in the project whose J7 entry holds `"publishesModel": true`.
  if (ctx.j11) {
    addTo(optBlobs, MODEL_VERSION_PATH);
    addTo(optBlobs, AGENTS_PATH);
    if (project.publishesModel === true) addTo(optBlobs, ROOT_VERSION_PATH);
  }
  for (const q of openQuestions(tree, project.model)) {
    add(q.path);
    if (!hist.includes(q.path)) hist.push(q.path);
    // AC77 (2026-10-18): a v3 question asked in a session needs that session's file, for its end lines.
    const rec = records.get(q.path);
    const sid = project.model === 'v3' && rec && typeof rec.text === 'string' ? askedInSession(rec.text, 'v3') : null;
    if (sid) add(sessionPathOf(sid));
  }
  // `dates` (S-027 AC6): of the optional reads, the paths whose reads date what waits
  return { blobs: want, history: hist, compare, dates, optional: { blobs: optBlobs, history: optHist.filter((p) => !hist.includes(p)) } };
}

/** The Chief of Staff's session file for a session id (J13). */
export const sessionPathOf = (sid) => `sessions/chief-of-staff/${sid}.jsonl`;
export const ASKS_MERGE_PATH = '.github/workflows/asks-merge.yml';
/** AC77's words for a question being asked in a session, and for one whose answer is on its way. */
export const HELD_WORDS = 'Being asked in your session: answer there';
export const RECORDING_WORDS = 'Your answer is being recorded';
/** AC79's words for a pull request the asks-merge job may still merge itself (shown, not counted). */
export const BEING_RECORDED_WORDS = 'Being recorded by the automatic job';

/** Whether an open pull request can record an answer (J20): open, not a draft, into the default branch, from the project's own branches. */
export function canRecord(pr, project) {
  return Boolean(pr) && !pr.draft && pr.base === project.defaultBranch && typeof pr.headRepo === 'string'
    && pr.headRepo.toLowerCase() === String(project.repo).toLowerCase();
}

/**
 * The open questions whose answer an open pull request records (J20, AC77), from J20's file reads
 * kept by head sha: Map(name → pull request). files: Map(number → { headSha, changes }); a pull
 * request whose files were read at another head counts for nothing until read again.
 */
export function recordingAnswers(project, pulls, files) {
  const out = new Map();
  if (!files) return out;
  for (const pr of pulls || []) {
    if (!canRecord(pr, project)) continue;
    const f = files.get(pr.number);
    if (!f || !f.changes || (pr.headSha && f.headSha !== pr.headSha)) continue;
    for (const n of recordedAnswers(f.changes, project.model)) if (!out.has(n)) out.set(n, pr);
  }
  return out;
}

/**
 * AC77 (draft 7, finding 2b), on the page: what this device's record of a question says, beyond an
 * open pull request recording it now. { recording, over, pr }:
 * - its recorded pull request has left the open list: still "being recorded" (recording), with that
 *   pull request's link, until the single read finds it closed unmerged (then `ended`) or, merged,
 *   until the tree shows the answer (the question then is no longer open);
 * - that pull request still open but no longer recording it (a draft now, or files read at its new
 *   head without the answer): the hold is over (over), so it waits; files not yet read at a new head:
 *   still "being recorded";
 * - found closed unmerged (`ended`): the hold is over.
 */
function seenRecording(project, name, pulls, asking, recording) {
  const none = { recording: false, over: false, pr: null };
  if (recording.has(name)) return none;
  const num = asking.recorded ? asking.recorded.get(name) : undefined;
  if (Number.isInteger(num)) {
    const open = (pulls || []).find((p) => p.number === num);
    const link = { number: num, url: `https://github.com/${project.repo}/pull/${num}`, title: open ? open.title : null };
    if (!open) return { recording: true, over: false, pr: link };
    if (!canRecord(open, project)) return { recording: false, over: true, pr: null };
    const f = asking.files ? asking.files.get(num) : null;
    if (!f || (open.headSha && f.headSha !== open.headSha)) return { recording: true, over: false, pr: link };
    return { recording: false, over: true, pr: null };
  }
  return { recording: false, over: Boolean(asking.ended && asking.ended.has(name)), pr: null };
}

function blobUrl(project, path) {
  return `https://github.com/${project.repo}/blob/${encodeURIComponent(project.defaultBranch)}/${path.split('/').map(encodeURIComponent).join('/')}`;
}

/**
 * Build the project's read model.
 * input: { project, config, tree: Map|null, records: Map(path → parsed), history: Map(path →
 *   { oldest, newest }), pullPages, checkPages, checksState: 'ok'|'cant-read', now: Date,
 *   withdrawn: [path], asking? }
 * asking (the page only, AC77): { files: Map(number → { headSha, changes }) (J20), recorded:
 *   Map(name → number) (an answer's pull request was seen recording it), ended: Set(name) (one was
 *   found closed unmerged after it was raised, draft 7), hereInstead:
 *   Set(name) ("Answer it here instead" on this device), seen: Map(path → ms) (first seen here) }.
 *   With it, a question held or being recorded leaves `flagged` for `asking`; without it (the
 *   sender, which judges holds itself) every open question is flagged as before.
 * jobs (the page only, AC79): Map(number → { head, state: 'recording' | 'count', words }), the page's
 *   verdicts on the asks-merge job's candidates (src/lib/jobwatch.js). A pull request whose verdict at
 *   its current head is 'recording' leaves `flagged` for `beingRecorded` (and the activity), "Being
 *   recorded by the automatic job"; one counted with words keeps them (`leftWords`). Without it (the
 *   sender, which judges with J16 itself) every pull request is flagged as before.
 */
export function buildModel(input) {
  const { project, config, now } = input;
  const tz = config.ownerTimeZone;
  const t = (d) => whenText(d instanceof Date ? d : new Date(d), now, tz);
  const tree = input.tree || new Map();
  // AC89 (h): a record note says "not found" only for a file the read of the tree reached; before any tree is read, "not read".
  const absent = input.tree != null ? 'not found' : 'not read';
  const records = input.records || new Map();
  const history = input.history || new Map();
  const notes = [];
  const flagged = [];
  const activity = [];
  const isV3 = project.model === 'v3';

  // --- Pull requests (AC2)
  const { pulls, notes: pullNotes } = parsePulls(input.pullPages || []);
  notes.push(...pullNotes);
  const otherPulls = [];
  for (const pr of pulls) {
    const c = classifyPull(pr, project);
    const who = pr.login === config.ownerLogin ? 'yours' : `opened by ${pr.login}`;
    const row = { ...pr, who, why: c.why, raisedAt: pr.createdAt ? new Date(pr.createdAt) : null };
    if (c.flagged) {
      flagged.push({ kind: 'pr', key: `pr:${pr.number}`, title: `PR #${pr.number}: ${pr.title}`, link: pr.url,
        raisedAt: row.raisedAt, words: `${who}, opened ${row.raisedAt ? t(row.raisedAt) : NOT_RECORDED}`, pr: row });
    } else {
      otherPulls.push(row);
      activity.push({ kind: 'pr', text: `PR #${pr.number} (${c.why}): ${pr.title}`, link: pr.url });
    }
  }

  // --- CI (J1, AC29): the workflow runs of the default-branch head
  let ci;
  let governance = null; // the latest governance run on the head, or null (unknown or none)
  let ciKnown = false;
  let ciRun = null; // AC89 (k): the run the state comes from, for the v2.5 page's CI row
  let ciCounts = null; // AC92 (c), from G5: the counted workflows, { x, y, z }, for Details' CI line (null until the runs are read)
  if (input.checksState === 'cant-read') ci = CI_CANT_READ;
  else if (input.checkPages == null) ci = 'not read yet';
  else {
    const { runs, notes: ciNotes } = parseWorkflowRuns(input.checkPages);
    notes.push(...ciNotes);
    const red = reduceWorkflowRuns(runs);
    ci = red.ci;
    ciRun = red.ciRun || null;
    ciCounts = red.counts || null;
    governance = red.governance;
    ciKnown = true;
    for (const a of red.activity) activity.push({ kind: 'run', text: a.text, link: a.url || undefined });
  }
  if (ci === 'failing') activity.push({ kind: 'ci', text: `CI failing on ${project.defaultBranch}'s head` });

  // --- Deploys (AC52, from 2026-10-18): in a v3 project J7 marks `deploysNeedOwner`, a run in J1's
  // lists waiting for an environment approval needs the owner: counted, in the pill and Quiet.
  if (project.model === 'v3' && project.deploysNeedOwner === true && ciKnown) {
    const seenRuns = new Set();
    for (const r of parseWorkflowRuns(input.checkPages).runs) {
      if (r.status !== 'waiting') continue;
      const key = `deploy:${r.path}:${r.runNumber}`;
      if (seenRuns.has(key)) continue;
      seenRuns.add(key);
      flagged.push({ kind: 'deploy', key, title: `${r.title || r.name}: waiting for your approval`, link: r.url, raisedAt: null,
        words: `run ${r.runNumber}; its approver: ${NOT_RECORDED}`,
        deploy: { id: r.id, path: r.path, runNumber: r.runNumber, title: r.title || r.name, name: r.name, url: r.url } });
    }
  }

  // --- Owner questions (both models; AC3, AC12), and AC77's holds on the page
  const questions = [];
  const asking = input.asking || null;
  const askingRows = [];
  const recording = asking ? recordingAnswers(project, pulls, asking.files) : new Map();
  const nowMs0 = now.getTime();
  for (const q of openQuestions(tree, project.model)) {
    const rec = records.get(q.path);
    const h = history.get(q.path);
    const raisedAt = h && h.oldest ? new Date(h.oldest) : null;
    const title = rec ? rec.title : q.name;
    const row = { ...q, title, parsed: rec || null, raisedAt, link: blobUrl(project, q.path) };
    questions.push(row);
    if (asking) {
      const text = rec && typeof rec.text === 'string' ? rec.text : '';
      const sid = askedInSession(text, project.model);
      const sessionFile = sid && project.model === 'v3' ? records.get(sessionPathOf(sid)) || null : null;
      const seenMs = asking.seen ? asking.seen.get(q.path) : null;
      const seenRec = seenRecording(project, q.name, pulls, asking, recording);
      let hold = questionHold({ model: project.model, text, raisedMs: raisedAt ? raisedAt.getTime() : null, seenMs, sessionFile,
        nowMs: nowMs0, recording: recording.has(q.name) || seenRec.recording, recordedBefore: seenRec.over });
      if (hold.state === 'held' && asking.hereInstead && asking.hereInstead.has(q.name)) hold = { state: 'open', session: hold.session };
      if (hold.state !== 'open') {
        const pr = recording.get(q.name) || seenRec.pr || null;
        askingRows.push({ ...row, state: hold.state, session: hold.session, words: hold.state === 'held' ? HELD_WORDS : RECORDING_WORDS,
          pr: pr ? { number: pr.number, url: pr.url, title: pr.title } : null });
        continue;
      }
    }
    flagged.push({ kind: 'question', key: `q:${q.name}`, title: `Question: ${title}`, link: row.link, raisedAt,
      words: `raised ${raisedAt ? t(raisedAt) : NOT_RECORDED}`, question: row });
  }
  // AC77: an answer record's own pull request says whose answer it records, "Your answer to <question>"
  // (from 2026-10-19, AC79: counted, or "Being recorded by the automatic job" while the job may merge it).
  if (recording.size) {
    for (const f of flagged) {
      if (f.kind !== 'pr') continue;
      const names = [...recording].filter(([, pr]) => pr.number === f.pr.number).map(([n]) => n);
      if (!names.length) continue;
      const titles = names.map((n) => (questions.find((x) => x.name === n) || { title: n }).title);
      f.answerTo = names.map((n, i) => ({ name: n, title: titles[i] }));
      f.answerWords = titles.map((x) => `Your answer to ${x}`).join(' · ');
      f.words = `${f.words} · ${f.answerWords}`;
    }
  }
  // AC79 (2026-10-19): the asks-merge job's pull requests it may still merge: shown, not counted.
  const beingRecorded = [];
  if (input.jobs instanceof Map && input.jobs.size) {
    for (let i = flagged.length - 1; i >= 0; i--) {
      const f = flagged[i];
      if (f.kind !== 'pr') continue;
      const v = input.jobs.get(f.pr.number);
      if (!v || v.head !== f.pr.headSha) continue;
      if (v.state === 'recording') {
        flagged.splice(i, 1);
        beingRecorded.unshift({ ...f, kind: 'pr-recording', recordingWords: BEING_RECORDED_WORDS });
      } else if (v.state === 'count' && v.words) {
        f.leftWords = v.words;
        f.words = `${f.words} · ${v.words}`;
      }
    }
    for (const r of beingRecorded) {
      activity.push({ kind: 'pr-recording', text: `PR #${r.pr.number}: ${r.pr.title} · ${BEING_RECORDED_WORDS}${r.answerWords ? ` · ${r.answerWords}` : ''}`,
        link: r.link, recording: true, number: r.pr.number });
    }
  }

  // --- Queue paths (J2)
  for (const path of tree.keys()) {
    const c = classifyQueuePath(path);
    if (!c || !isV3) continue;
    if (c.kind === 'merge-note') activity.push({ kind: 'merge-note', text: `merge-gate note: ${path}`, link: blobUrl(project, path) });
    if (c.kind === 'unparsed') activity.push({ kind: 'unparsed', text: `can't parse: ${path}`, link: blobUrl(project, path) });
  }
  for (const path of input.withdrawn || []) activity.push({ kind: 'withdrawn', text: `withdrawn: ${path}` });

  if (!isV3) {
    return finishV25({ project, records, tree, absent, flagged, activity, notes, ci, ciKnown, ciRun, ciCounts, questions, otherPulls, pulls, t, history, now, askingRows, recording, beingRecorded });
  }

  // --- Dispatch log (J9)
  const entries = [];
  let logFound = 0;
  // B1: the log months on main have all been read. Until then the cards' times are unknown, and
  // AC20's and AC21's figures say so instead of counting nothing.
  let logLoaded = input.tree != null;
  for (const m of logMonths(now)) {
    const path = `dispatch-log/${m}.jsonl`;
    const rec = records.get(path);
    if (!tree.has(path)) continue;
    logFound++;
    if (!rec) {
      logLoaded = false;
      continue;
    }
    entries.push(...rec.entries);
    notes.push(...rec.notes);
  }
  if (logFound === 0) notes.push(`dispatch log: ${absent}`);
  markRetries(entries);
  const cardTimes = new Map();
  const decisions = new Map();
  const outcomeSessions = new Set();
  const lastByItem = new Map();
  for (const e of entries) {
    if (e.shape === 'card') cardTimes.set(`${e.item}/${e.gate}-${e.card}`, new Date(e.time));
    if (e.shape === 'decision') decisions.set(e.record, e);
    if (e.shape === 'outcome') outcomeSessions.add(e.session);
    if (e.item) lastByItem.set(e.item, new Date(e.time));
  }
  const last = entries.length ? entries[entries.length - 1] : null;
  const headline = last ? { text: entryWords(last, t(new Date(last.time))) } : { text: NOT_RECORDED };

  // --- Status files (J9, AC9)
  const routingRec = records.get(ROUTING_PATH);
  if (!tree.has(ROUTING_PATH)) notes.push(`governance/ROUTING.toml: ${absent}`);
  const items = [];
  const statusByItem = new Map();
  for (const path of [...tree.keys()].sort()) {
    const m = STATUS_RE.exec(path);
    if (!m) continue;
    const id = m[1];
    const rec = records.get(path);
    const item = { id, path, link: blobUrl(project, path), asOf: lastByItem.get(id) || null };
    if (!rec) {
      item.loading = true;
      items.push(item);
      continue;
    }
    statusByItem.set(id, rec);
    notes.push(...rec.notes); // AC31: skipped lines and fields are named in the project's notes
    if (!rec.ok) {
      item.unreadable = true;
      item.notes = rec.notes;
      items.push(item);
      activity.push({ kind: 'status', text: `${id}: can't read status`, link: item.link });
      continue;
    }
    const f = rec.fields;
    item.kind = f.kind ?? NOT_RECORDED;
    item.stage = f.stage != null ? stageName(f.stage) : NOT_RECORDED;
    item.state = f.state;
    item.notes = rec.notes;
    if (f.state === 'dispatched') {
      const since = f.dispatched_at ? new Date(f.dispatched_at) : null;
      const lim = timeLimitMinutes(routingRec || null, f.role);
      const elapsed = since ? now - since : NaN;
      item.running = { role: f.role ?? NOT_RECORDED, since, elapsed: since ? durationText(elapsed) : NOT_RECORDED,
        pastLimit: since ? elapsed > lim.minutes * 60e3 : false };
      if (item.running.pastLimit) {
        activity.push({ kind: 'overrun', text: `${id}: ${f.role} running for ${durationText(elapsed)}, past its limit` });
      }
      notes.push(...lim.notes.map((n) => `${id}: ${n}`));
    }
    if (f.state === 'waiting-owner' && (f.gate == null || f.card == null)) {
      // AC31: the gate or card was skipped (or missing), so the card can't be named. A skipped
      // field never un-flags anything: the item's open card files are flagged through J2 below;
      // with none, the safety net flags the status itself.
      item.waiting = { gate: f.gate ?? NOT_RECORDED, card: f.card ?? NOT_RECORDED, path: null, link: null, answered: false };
      const anyOpen = openCards(tree).some((c) => c.item === id);
      if (!anyOpen) {
        flagged.push({ kind: 'status-card', key: `status:${id}`, link: item.link, raisedAt: null,
          title: `${id}: waiting on you: card ${f.gate ?? NOT_RECORDED}-${f.card ?? NOT_RECORDED} (card file not found)`,
          words: 'from its status file' });
      }
    } else if (f.state === 'waiting-owner') {
      const cardPath = `queue/${id}-${f.gate}-${f.card}.md`;
      const answerPath = `decisions/${id}/${f.gate}-${f.card}.md`;
      item.waiting = { gate: f.gate ?? NOT_RECORDED, card: f.card ?? NOT_RECORDED, path: cardPath,
        link: blobUrl(project, cardPath), answered: tree.has(answerPath) };
      if (!tree.has(cardPath) && !tree.has(answerPath)) {
        flagged.push({ kind: 'status-card', key: `status:${id}`, link: item.link, raisedAt: null,
          title: `${id}: waiting on you: card ${f.gate}-${f.card} (card file not found)`, words: 'from its status file' });
      }
      if (tree.has(answerPath)) {
        const d = decisions.get(answerPath);
        const ans = records.get(answerPath);
        item.waiting.verdict = d ? d.word : (ans && ans.verdict) || null;
        item.waiting.recording = !d;
      }
    }
    if (f.state === 'ready') item.next = `next: ${f.role ?? NOT_RECORDED} (${item.stage.replace(/^[0-9]+ /, '')})`;
    if (f.state === 'returned') {
      item.next = `next: the Orchestrator routes the ${f.role ?? NOT_RECORDED}'s return (verdict ${f.last_verdict ?? NOT_RECORDED})`;
    }
    if (f.state === 'done') item.finished = 'done';
    if (f.state === 'closed') item.finished = `closed: ${f.outcome ?? NOT_RECORDED}`;
    items.push(item);
  }

  // --- Cards (J2, AC1, AC7, AC11); a decision card only as S-014's rule lists it, with its notes' word (AC2-AC8, AC16, AC17)
  const dstates = decisionStates({ tree, records, now, queueRead: input.queueRead !== false });
  for (const card of openCards(tree)) {
    const ds = dstates.cards.get(card.path);
    if (DECISION_GATES.includes(card.gate) && (!ds || ds.state === 'held')) continue;
    const rec = records.get(card.path);
    const raisedAt = cardTimes.get(`${card.item}/${card.gate}-${card.n}`) || null;
    const row = { ...card, parsed: rec || null, raisedAt, link: blobUrl(project, card.path), cantParse: null, cos: ds ? { word: ds.word } : undefined };
    if (rec) {
      const problems = [...rec.notes];
      if (rec.answerPath && rec.answerPath !== card.answerPath) {
        problems.push(`its answer line names ${rec.answerPath}, not ${card.answerPath}`);
      }
      if (problems.length) {
        row.cantParse = problems.join('; ');
        activity.push({ kind: 'unparsed', text: `can't parse ${card.path}: ${row.cantParse}`, link: row.link });
      }
    }
    const title = rec && rec.title ? rec.title : `card ${card.gate}-${card.n}`;
    flagged.push({ kind: 'card', key: `card:${card.path}`, title: `${card.item} ${card.gate}-${card.n}: ${title}`,
      link: row.link, raisedAt, words: `raised ${raisedAt ? t(raisedAt) : NOT_RECORDED}`, card: row });
  }

  // --- Hold cards (J2, AC46): only the newest counts; it is open until the latest governance run on
  // the head (J1's 3a and 3b) concluded success. Unknown CI (not read, or no Actions: read) keeps it
  // flagged (review N2 on the amendment).
  const hold = newestHold(tree, history);
  const holdFlag = (path, why) => {
    const rec = records.get(path) || null;
    const link = blobUrl(project, path);
    if (rec && rec.notes.length) notes.push(...rec.notes.map((n) => `${path}: ${n}`));
    flagged.push({ kind: 'hold', key: `hold:${path}`, link, raisedAt: null,
      title: rec && rec.title ? rec.title : "Hold card — the default branch's governance run is not green",
      words: why, hold: { path, link, parsed: rec, actionsLink: `https://github.com/${project.repo}/actions/workflows/governance.yml` } });
  };
  const governanceGreen = ciKnown && governance && governance.status === 'completed' && governance.conclusion === 'success';
  if (hold.newest) {
    if (governanceGreen) activity.push({ kind: 'hold', text: `hold card cleared — governance passed on the head: ${hold.newest}`, link: blobUrl(project, hold.newest) });
    else {
      const why = !ciKnown ? `the default branch's governance run is not green (governance on the head: ${ci})`
        : `the default branch's governance run is not green (latest on the head: ${governance ? (governance.status === 'completed' ? governance.conclusion : governance.status) : 'none'})`;
      holdFlag(hold.newest, why);
    }
    for (const p of hold.older) activity.push({ kind: 'hold', text: `replaced by a newer hold card: ${p}`, link: blobUrl(project, p) });
  }
  // While the hold cards' creation times are still being read, each one is flagged (it errs
  // towards flagging); the project isn't read successfully until they arrive.
  if (!governanceGreen) for (const p of hold.unknown) holdFlag(p, "the default branch's governance run is not green (finding the newest hold card)");

  // --- Merge cards (J2, AC47)
  const mergesRec = records.get(MERGES_PATH);
  if (mergesRec && mergesRec.notes.length) notes.push(...mergesRec.notes);
  const compare = input.compare || new Map();
  for (const path of [...tree.keys()].sort()) {
    const card = parseMergeCardPath(path);
    if (!card) continue;
    const rec = records.get(path) || null;
    const st = mergeCardState(card, rec, records, (mergesRec && mergesRec.merges) || [], compare);
    const link = blobUrl(project, path);
    const step = card.step === 'conflict' ? 'merge conflict' : 'merge by hand';
    if (!st.open) {
      activity.push({ kind: 'merge-card', text: `${card.item} ${step}: no longer waiting (${st.why})`, link });
      continue;
    }
    if (rec && rec.notes.length) notes.push(...rec.notes.map((n) => `${path}: ${n}`));
    const asked = rec && rec.tip ? compare.get(rec.tip) : undefined;
    flagged.push({ kind: 'merge', key: `merge:${path}`, link, raisedAt: null,
      title: `${card.item}: ${step}`,
      words: rec && rec.tip ? `item tip ${rec.tip.slice(0, 12)}${asked === 'failed' ? " (couldn't ask GitHub whether it is merged)" : ''}`
        : 'item tip not recorded',
      merge: { ...card, stepWords: step, link, parsed: rec,
        branchLink: `https://github.com/${project.repo}/tree/item/${encodeURIComponent(card.item)}` } });
  }

  // --- Recent dispatch-log events as activity (AC6)
  const statusDispatch = new Map();
  for (const [id, rec] of statusByItem) {
    if (rec.ok && rec.fields.state === 'dispatched') statusDispatch.set(id, rec.fields.dispatched_at);
  }
  for (const e of entries.slice(-15).reverse()) {
    let text = entryWords(e, t(new Date(e.time)));
    if (e.retry) text += ' — retry';
    if (e.shape === 'anomaly') text += `: ${e.error}`;
    if (e.shape === 'dispatch' && !outcomeSessions.has(`${e.item}:${e.route}:${e.time}`)
        && statusDispatch.get(e.item) !== e.time) text += ' — no outcome recorded';
    activity.push({ kind: 'log', text, at: new Date(e.time) });
  }

  // --- Answered cards and rulings, for "already answered" (AC16, AC19)
  const answeredCards = {};
  for (const path of tree.keys()) {
    const card = parseCardPath(path);
    if (!card || !tree.has(card.answerPath)) continue;
    const d = decisions.get(card.answerPath);
    const ans = records.get(card.answerPath);
    answeredCards[path] = { verdict: (d && typeof d.word === 'string' ? d.word : null) || (ans && ans.verdict) || null };
  }
  const rulings = {};
  for (const path of tree.keys()) {
    const name = questionAnswerName(path);
    if (!name) continue;
    const rec = records.get(path);
    rulings[name] = { ruling: (rec && rec.ruling) || null, line1: rec && typeof rec.line1 === 'string' ? rec.line1 : null };
  }

  // --- Time asked (AC20), V5 (AC21), agents and usage (AC22, AC23)
  const nowMs = now.getTime();
  const askedCards = cardRows(entries, tree, nowMs);
  const qr = questionRows('v3', tree, records, history, nowMs);
  const timeAsked = { cards: askedCards, cardsText: null, summary: cardSummary(askedCards, nowMs),
    questions: qr.rows, questionsPending: qr.pending, answeredText: null, ready: logLoaded };
  const outcomesRec = records.get(OUTCOMES_PATH);
  if (outcomesRec) notes.push(...outcomesRec.notes);
  else if (!tree.has(OUTCOMES_PATH)) notes.push(`${OUTCOMES_PATH}: ${absent}`);
  const sessions = sessionRows(entries, outcomesRec ? outcomesRec.bySession : null, statusDispatch, nowMs);

  const openItems = items.filter((i) => !i.finished);
  return {
    name: project.name, model: project.model, repo: project.repo, defaultBranch: project.defaultBranch,
    flagged, activity, notes, ci, ciCounts, headline, items, openItems, questions, pulls, otherPulls, asking: askingRows,
    recording: [...recording.keys()], beingRecorded,
    sprint: null, answeredCards, rulings, timeAsked, logLoaded, v5Waits: v5Waits(askedCards, nowMs, config),
    sessions, timelines: timelines(sessions, askedCards, nowMs),
    allEntries: entries, // the two log months' entries, in order (the MD sandbox's tracker and Done today, AC52)
    decisions: dstates, // S-014: the rule's list (AC13, J6) and its flags, and their lines for the queue and Home (AC16, AC17)
    decisionLines: [...dstates.notRead.map((k) => DECISION_LINES[k]), ...(dstates.withoutNotes ? [DECISION_LINES.log] : [])],
  };
}

function finishV25({ project, records, tree, absent = 'not found', flagged, activity, notes, ci, ciKnown = false, ciRun = null, ciCounts = null, questions, otherPulls, pulls, t, history, now, askingRows, recording, beingRecorded }) {
  const open = [];
  let sprintFiles = 0;
  for (const path of [...tree.keys()].sort()) {
    if (!isSprintPath(path)) continue;
    sprintFiles++;
    const rec = records.get(path);
    if (rec && rec.open) open.push({ path, title: rec.title || path });
  }
  let sprint;
  // `open` and `path` (from 2026-10-18, AC24's v2.5 group): how many sprint files say open, and the one's path.
  if (open.length === 1) sprint = { title: open[0].title, note: null, open: 1, path: open[0].path };
  else if (sprintFiles === 0) sprint = { title: null, note: `sprint: ${absent}`, open: 0, path: null };
  else sprint = { title: null, note: 'sprint unclear', open: open.length, path: null };
  const ledger = records.get(LEDGER_PATH);
  let headline;
  if (!tree.has(LEDGER_PATH)) {
    headline = { text: NOT_RECORDED, next: NOT_RECORDED, asOf: null };
    notes.push(`docs/LEDGER.md: ${absent}`);
  } else if (!ledger) {
    headline = { text: 'loading…', next: null, asOf: null };
  } else {
    headline = { text: ledger.title ? `${ledger.id} — ${ledger.title}` : NOT_RECORDED,
      next: ledger.next || NOT_RECORDED, asOf: ledger.date || NOT_RECORDED };
  }
  return {
    name: project.name, model: project.model, repo: project.repo, defaultBranch: project.defaultBranch,
    flagged, activity, notes, ci, ciKnown, ciRun, ciCounts, headline, items: null, openItems: null, questions, pulls, otherPulls, asking: askingRows,
    recording: [...recording.keys()], beingRecorded: beingRecorded || [],
    sprint, itemsText: V25_NOT_RECORDED, runningText: V25_NOT_RECORDED,
    answeredCards: {}, rulings: {}, v5Waits: [], sessions: null, timelines: [], allEntries: [],
    logLoaded: true,
    timeAsked: { cards: null, cardsText: V25_NO_CARDS, summary: null, ready: true,
      questions: questionRows('v2.5', tree, records, history, now.getTime()).rows, questionsPending: 0, answeredText: V25_ANSWERED },
  };
}
