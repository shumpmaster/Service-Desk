// A project's summary line, About this project and Ahead (S-020 AC52, with AC55's record for each part, AC57's decoded
// card and AC21's Change the order and Ask). Pure: it gives what each draws as a tree of plain nodes ({ tag, attrs,
// children } or a string), as tl-page.js and tl-sheets.js do. No DOM, no storage, no network, no clock.
//
// From the frozen design (docs/design/library/components/: ProjectSummary, AheadSection, AheadSheets, PlanAheadMap's
// line, GateRow, GateOpen, Gauge, ProjectStates; docs/design/mockups/timeline-v56-craft.html, ahead.js at :10802-11300):
//  - ProjectSummary's line (`summaryLine`): until the batch 1 record for T17 exists, only the project's phase from its
//    status file and what waits on the owner from the waiting list ("Design · 1 thing waits on you"), or the states of
//    AC14 ("Checking <project>…") and AC16 ("Can't read since <time> · tap for what to do"). The map card (MapCard,
//    piece 11) draws the same line from `summaryLine`; the page draws it in its own slot until then (`summaryNode`).
//  - About this project (`aboutSheet`): its purpose and where it stands (T12, T17: "not recorded" until they exist), its
//    decoded card (AC57: each part "not recorded" until T21's record exists, no outlook mark), its phases, and what waits
//    on the owner (Nothing, the count, or "Unknown while the desk can't read it", with Try again and Open on GitHub).
//  - Ahead (`aheadNode`): the rest of the current phase (the current milestone's row, the steps planned after Now only
//    where a record says so, which none does yet, and the phase's standard steps not yet started, folded); the owner's
//    next gate in the one blue, opening its sheet when it is open (GateRow, GateOpen); each milestone to come in the
//    plan's section 3 order (or the order changed on this phone, "Changed · not recorded") with its plain name, what it
//    delivers, Done when in the plan's own words, its state, "No estimate yet" and no outlook (T21's record is not
//    written yet); the later gates and phases; Not milestones yet; Change the order and Ask for something to become a
//    milestone (AC21: each says it cannot be recorded yet, since the batch 1 record for T31 has no place yet). A
//    project with no plan: "No plan on record yet" and Ask for its plan to be shown here.
//  - A milestone's sheet (`milestoneSheet`, AheadSheets): what it delivers, Done when, Roughly when ("No estimate yet"),
//    what it needs, the Gauge (criteria met of criteria: the dashed empty ring, no number, until T4's record exists), its
//    decoded card and its plan as a record.
// Nothing the mockup draws as an example is drawn (AC56): a part no record holds reads "not recorded" or the design's
// own words for it.

import { addressOf, place } from './tl-address.js';
import { clockWords, HOME_WORDS } from './tl-home.js';
import { STANDARD_MILESTONES } from './timeline.js';
import { readerAddress, sheetFrame, kindIcon, closeIcon } from './tl-sheets.js';

export const NR = 'not recorded';
export const PHASES = ['Discovery', 'Design', 'Build', 'Launch'];
// the gate that closes each phase (OPERATING_MODEL §4: the Design gate opens Design, and so on)
export const GATE_AFTER = { Discovery: 'Design gate', Design: 'Build gate', Build: 'Launch gate' };

export const AHEAD_WORDS = {
  ahead: 'Ahead',
  line: 'What’s planned from here, in your order. No rough finish is estimated yet; when your Chief of Staff makes one, it is an expectation, never a deadline.',
  noPlan: 'No plan on record yet',
  noPlanDim: 'Once its plan is on record, Ahead shows the rest of what is in progress, your next gate, each milestone to come in your order with what it delivers and when it is done, and a rough finish.',
  askPlan: 'Ask for its plan to be shown here',
  notYet: 'Not milestones yet',
  order: 'Change the order',
  ask: 'Ask for something to become a milestone',
  noEstimate: 'No estimate yet',
  nextGate: 'Your next gate',
  doneWhen: 'Done when',
  delivers: 'What it delivers',
  roughly: 'Roughly when',
  needs: 'What it needs',
  planned: 'Planned',
  inProgress: 'In progress',
  reached: 'Reached',
  passed: 'Passed its gate',
  dateNone: 'its date not recorded',
  noPhase: 'Not in a phase on record',
  waitsOnYou: 'waits on you',
  changed: 'Changed · not recorded',
  recordOrder: 'Record the order',
  fileQuestion: 'File the question',
  cantRecord: 'This can’t be recorded yet: the record it goes in has no place on GitHub yet, so the desk has nowhere to file it. Nothing is sent.',
  asRead: 'as last read',
  orderKept: 'Your order is kept on this phone only, in its own storage, and shows as “Changed · not recorded”.',
  estRule: 'Your Chief of Staff makes one rough estimate per milestone, when it is planned and again as work moves; it is an expectation, never a deadline (your ruling, 18 Oct).',
  about: 'About this project',
  purpose: 'What it is for',
  stands: 'Where it stands',
  phases: 'Its phases',
  waits: 'What waits on you',
  nothing: 'Nothing',
  checkingShort: 'Checking',
  gaugeNone: 'Criteria met: not on record yet, so the ring is empty',
  tapWhat: 'tap for what to do',
};

const n = (tag, attrs, ...children) => ({ tag, attrs: attrs || {}, children: children.flat(Infinity).filter((c) => c != null && c !== false && c !== '') });
const list = (v) => (Array.isArray(v) ? v : []);
const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;
const code = (s) => (s ? n('span', { class: 'code' }, s) : null);
const pageHref = (project, extra = {}) => addressOf(place('project', { project, ...extra }));
const line = (k, v) => n('p', { class: 'ln' }, n('b', {}, `${k}:`), ' ', v);
const CHEV = 'M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z';
const chev = () => n('svg', { class: 'cv', 'aria-hidden': 'true', focusable: 'false', viewBox: '0 0 256 256', fill: 'currentColor' }, n('path', { d: CHEV }));

// ---------- the order changed on this phone (AC21) ----------
// AC21's "the order kept on the phone only as 'Changed · not recorded'": the order the owner sets with Change the order is
// kept in the device's own storage, across reloads, as the place and the last look are (src/lib/store.js's guarded
// storage); it is never sent or committed. One entry: { "<project>": ["M3", "M2", …] }.
export const ORDER_KEY = 'desk-tl-order-v1';
const isOrder = (v) => Array.isArray(v) && v.length > 0 && v.length <= 200 && v.every((x) => typeof x === 'string' && /^[A-Za-z0-9-]{1,40}$/.test(x));
/** Every project's order kept on this device: { project: [ids] }, anything malformed left out; {} when none or unreadable. */
export function keptOrders(store) {
  let v = null;
  try { v = store && typeof store.getJSON === 'function' ? store.getJSON(ORDER_KEY, null) : null; } catch { v = null; }
  const out = {};
  if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k, ids] of Object.entries(v)) if (typeof k === 'string' && isOrder(ids)) out[k] = ids;
  return out;
}
/** Keeps a project's order on this device (false when the device's storage can't be written: it lasts this opening). */
export function keepOrder(store, project, ids) {
  if (!store || typeof store.setJSON !== 'function' || !isOrder(ids)) return false;
  try { return store.setJSON(ORDER_KEY, { ...keptOrders(store), [project]: [...ids] }) !== false; } catch { return false; }
}

// ---------- the plan, as its records hold it ----------
const STD = new Map(STANDARD_MILESTONES.map(([id, phase, name]) => [id, { phase, name }]));
const planPaths = (files) => Object.keys(files || {}).filter((x) => /^docs\/projects\/[^/]+\.md$/.test(x) && !/_TEMPLATE/.test(x)).sort();
const section3 = (text) => {
  const a = text.indexOf('## 3.');
  if (a < 0) return null;
  const b = text.indexOf('## 4.', a + 1);
  return text.slice(a, b < 0 ? undefined : b);
};

/**
 * A project's plan ahead from its plans' section 3 (the batch 1 record for T18 read in each repository, until it exists
 * the plans the desk already reads): { milestones: [{ id, name, phase, done, reached, order, file }], standard: Map(phase -> [{ id,
 * name, file }]) taken on, files: [plan paths] }. A dropped milestone is left out.
 */
export function planOf(files) {
  const f = files && typeof files === 'object' ? files : {};
  const milestones = [];
  const standard = new Map();
  const paths = [];
  let k = 0;
  for (const path of planPaths(f)) {
    const part = section3(String(f[path]));
    if (part == null) continue;
    paths.push(path);
    for (const m of part.matchAll(/^- (.*?) \((M[0-9A-Z]+)\) · (.*)$/gm)) {
      if (milestones.some((x) => x.id === m[2]) || / · dropped\b/.test(m[3])) continue;
      const ph = / · phase: (Discovery|Design|Build|Launch)\b/.exec(m[3]);
      const done = /^done when (.*?)(?: · phase:| · why:| · for:| · reached:|$)/.exec(m[3]);
      // reached, with its date, where the plan's line says so ("· reached: 2026-12-12"; Design 2)
      const re = / · reached: (\d{4}-\d{2}-\d{2})\b/.exec(m[3]);
      milestones.push({ id: m[2], name: m[1].trim(), phase: ph ? ph[1] : null, done: done ? done[1].trim() : null, reached: re ? re[1] : null, order: k += 1, file: path });
    }
    for (const m of part.matchAll(/^- ((Discovery|Design|Build|Launch)-\d+) \(standard\) · ([a-z ]+?)(?: · |$)/gm)) {
      if (!/^taken on$/.test(m[3].trim())) continue;
      if (!standard.has(m[2])) standard.set(m[2], []);
      if (!standard.get(m[2]).some((x) => x.id === m[1])) standard.get(m[2]).push({ id: m[1], name: STD.has(m[1]) ? STD.get(m[1]).name : m[1], file: path });
    }
  }
  return { milestones, standard, files: paths };
}

/**
 * What a project is for, in one line (the batch 1 record for T12: a plan's `purpose:` line, before its Part 1), or null
 * where no plan holds one. Only a project with one plan has its line here: where a repository keeps several plans, each
 * line is its own item's, and no record says which is the project's.
 */
export function purposeOf(files) {
  const paths = planPaths(files);
  if (paths.length !== 1) return null;
  const head = String(files[paths[0]]).split(/^#{1,2} (?:Part 1|1\.)/m)[0];
  const m = /^purpose:[ \t]*(\S.*?)\s*$/m.exec(head.replace(/\r\n?/g, '\n'));
  return m && !m[1].startsWith('<') ? m[1] : null; // the template's own `<one sentence…>` is no record
}

/**
 * Not milestones yet (T31; AC55): the items the records already hold that are not milestones, each with its record: a
 * plan's own `## Not milestones yet` list, and the desk's intake/later-work.md. [] when no record holds any.
 */
export function notYetOf(files) {
  const f = files && typeof files === 'object' ? files : {};
  const out = [];
  const take = (text, file) => {
    for (const m of String(text).matchAll(/^- (.+?)(?: \(([A-Z]+\d+)\))? · (.*?)(?: · from: (\S+))?\s*$/gm)) {
      out.push({ name: m[1].trim(), code: m[2] || null, what: m[3].trim(), file: m[4] || file, own: file });
    }
  };
  for (const path of planPaths(f)) {
    const text = String(f[path]);
    const a = text.search(/^## Not milestones yet\s*$/m);
    if (a < 0) continue;
    const rest = text.slice(a).replace(/^## .*\n/, '');
    const b = rest.search(/^## /m);
    take(b < 0 ? rest : rest.slice(0, b), path);
  }
  if (typeof f['intake/later-work.md'] === 'string') take(f['intake/later-work.md'], 'intake/later-work.md');
  return out;
}

// ---------- ProjectSummary's line ----------
/** The time the page's "Can't read since" names (AC16; L-0093: the time the list was last read whole). */
export function cantSinceOf(m) {
  const shown = m.state === 'error';
  // L-0093: while only the page's own reads fail (`read.page`), the time is the list's read (or the kept read's), never
  // the desk's: with neither, there is no time to give
  const at = (!shown && m.keptAt) || (m.read && !m.read.page && (m.read.ok || m.read.failed));
  return at ? clockWords(at, m.now, m.tz) : null;
}

/**
 * Whether the summary line, About and Ahead say "Checking <project>…": while the desk's own read of the project or its
 * list is unread (S-025 AC6). A page model gives `parts` and `line` (tl-page.js); a caller with no list of its own (the
 * map card) gives `state` alone, 'checking' while the desk's own read is unfinished.
 */
export const isChecking = (m) => m.state === 'checking' && (!m.parts || m.line === true || m.unfinished === true || m.parts.events === false);

/** The phase the page's own phase pill draws (tl-page.js: `m.phase.current`, once the list is read), or null. */
export const pagePhaseOf = (m) => (m.parts && m.parts.events === false ? null
  : m.phase && PHASES.includes(m.phase.current) ? m.phase.current : null);

/**
 * ProjectSummary's line for a page model `m`, or the same fields from the map card: { state, dot, long, short }. Its
 * states: "Checking <project>…" while the desk's own read or the list is unread; "Can't read since <time>" with L-0093's
 * held time (`cantSinceOf`); "Can't show this project"; else the phase the page's pill draws (`m.phase`) and what waits
 * on the owner there (`m.waiting`, J4's rows). The batch 1 record for T17 (the line the pipeline writes at each change
 * of state) has no fixed form yet (d2-README D2-1), so the line is AC52's interim one. `short` is its form below 380
 * points: never cut, never empty.
 */
export function summaryLine(m) {
  const name = m.name;
  if (m.state === 'cant') {
    const since = cantSinceOf(m);
    const short = since ? `Can’t read since ${since}` : 'Can’t read';
    return { state: 'cant', dot: 'bad', long: `${short} · ${AHEAD_WORDS.tapWhat}`, short };
  }
  if (m.state === 'error') return { state: 'error', dot: 'bad', long: `${HOME_WORDS.cantShow} · ${AHEAD_WORDS.tapWhat}`, short: HOME_WORDS.cantShow };
  if (isChecking(m)) return { state: 'checking', dot: 'reading', long: `Checking ${name}…`, short: `Checking ${name}…` };
  const k = list(m.waiting).length;
  const waits = k ? `${plural(k, 'thing waits', 'things wait')} on you` : 'Nothing waits on you';
  const phase = pagePhaseOf(m);
  const long = phase ? `${phase} · ${k ? waits : 'nothing waits on you'}` : waits;
  return { state: k ? 'waiting' : 'quiet', dot: k ? 'wait' : 'quiet', long, short: long };
}

/** A project's name in a sentence about a page that keeps no list: "the portfolio", another's own name. */
export const noListName = (m) => (m.name === 'portfolio' ? 'the portfolio' : m.name);

/** The address of About this project (J13: `/s/about/<project>`). */
export const aboutHref = (project) => pageHref(project, { sheet: { kind: 'about', id: project } });

/**
 * ProjectSummary's row: the dot, the line, a chevron; it opens About. Where the short form differs it is drawn too and
 * the row is marked `two`: only then does the long form give way below 380 points (timeline.css), so the line is never
 * empty (Design B1).
 */
export function summaryNode(m) {
  const s = summaryLine(m);
  const two = s.short !== s.long;
  return n('a', { class: `tl-sum ${s.dot}${two ? ' two' : ''}`, href: aboutHref(m.project), 'data-k': 'tl-summary', 'aria-label': `${AHEAD_WORDS.about}: ${s.long}. Open the summary` },
    n('i', { class: 'd', 'aria-hidden': 'true' }),
    n('span', { class: 'l long' }, s.long), two ? n('span', { class: 'l short' }, s.short) : null, chev());
}

/**
 * The room ProjectSummary's line takes in the map card, kept for it while the project is being read, so that nothing under
 * the card moves when the line comes (S-027 AC2): the line it would be from what is known so far, for its width and its
 * lines at any size of text. Its words are never shown, read out or part of the page's text: the page doesn't know them
 * yet. Null where the page is not being read.
 */
export function summaryRoom(m) {
  if (summaryLine(m).state !== 'checking') return null;
  const s = summaryLine({ ...m, state: 'ok', parts: { ...m.parts, events: m.parts && m.parts.main !== false } });
  return n('a', { class: 'tl-sum room', 'data-k': 'tl-summary-room', 'aria-hidden': 'true' }, n('i', { class: 'd' }), n('span', { class: 'l', 'data-room': s.long }), chev());
}

// ---------- the Gauge ----------
/**
 * A milestone's Gauge (criteria met of criteria): until the batch 1 record for T4 exists, the ring is dashed and empty,
 * with no number (Gauge v34; AC52). Returns { node, place }.
 */
export function gaugeOf() {
  return { place: 'empty ring', node: n('i', { class: 'tl-gauge none', role: 'img', 'aria-label': AHEAD_WORDS.gaugeNone }) };
}

// ---------- About this project ----------
/** What waits on the owner here, in About's words (AC52, AC16). */
function waitsWords(m) {
  if (m.state === 'cant') return HOME_WORDS.unknown;
  if (m.state === 'error') return HOME_WORDS.unknownShow;
  if (isChecking(m)) return `Checking ${m.name}…`;
  const k = list(m.waiting).length;
  return k ? `${plural(k, 'thing waits', 'things wait')} on you` : AHEAD_WORDS.nothing;
}

/** The phase About and Ahead treat as current: the one the page's own phase pill draws (Design B2). */
export const currentPhaseOf = pagePhaseOf;

/** About this project (ProjectSummary's sheet, v51): { node, places }. */
export function aboutSheet(m) {
  const closeHref = pageHref(m.project);
  const cur = currentPhaseOf(m);
  const reading = m.parts && m.parts.events === false;
  // "Checking <project>…" once on About's screen (S-025 AC6, Reviewer B1): said by What waits on you; its phases are
  // not drawn until the list is read
  const phases = reading ? (m.state === 'cant' || m.state === 'error' ? n('p', { class: 'by' }, HOME_WORDS.unknown) : null)
    : !cur ? n('p', { class: 'by' }, `${HOME_WORDS.noPhases}. ${m.noList ? `The desk reads no plan for ${noListName(m)}.` : 'When a plan is on record, its phases and gates show here.'}`)
      : n('ul', { class: 'tl-ab-ph', 'data-k': 'tl-about-phases' }, PHASES.map((p, i) => {
        const at = PHASES.indexOf(cur);
        // while the desk can't read the project, each is as it was last read (Design 4)
        const st = `${i < at ? AHEAD_WORDS.passed : i === at ? 'Now' : 'Not started'}${m.state === 'cant' ? ` · ${AHEAD_WORDS.asRead}` : ''}`;
        return n('li', { class: i < at ? 'done' : i === at ? 'now' : 'todo' }, n('i', { class: 'm', 'aria-hidden': 'true' }), n('span', {}, n('b', {}, p), ` · ${st}`));
      }));
  const cant = m.state === 'cant' || m.state === 'error';
  const k = list(m.waiting).length;
  const waits = waitsWords(m);
  const purpose = purposeOf(m.files) || NR;
  const node = sheetFrame(AHEAD_WORDS.about, closeHref, [
    n('p', { class: 'kd' }, AHEAD_WORDS.about),
    n('h2', {}, m.name),
    line(AHEAD_WORDS.purpose, purpose),
    line(AHEAD_WORDS.stands, NR),
    cant ? n('div', { class: 'tl-npacts' },
      n('button', { type: 'button', class: 'tl-npbtn main', 'data-again': m.project }, HOME_WORDS.tryAgain),
      n('a', { class: 'tl-npbtn', href: m.url, target: '_blank', rel: 'noopener' }, HOME_WORDS.github)) : null,
    // its decoded card (AC57): each part from the batch 1 record for T21, "not recorded" until it exists; no outlook mark
    n('div', { class: 'tl-dc', 'data-k': 'tl-decoded' },
      line('The idea', NR), line('Established', NR), line('Not yet', NR), line('Next', NR), line('Heading', NR)),
    phases ? [n('h3', {}, AHEAD_WORDS.phases), phases] : null,
    n('h3', {}, AHEAD_WORDS.waits),
    n('p', { class: 'ln', 'data-k': 'tl-about-waits' }, waits),
    !cant && k ? n('ul', { class: 'tl-recs' }, list(m.waiting).map((e) => n('li', {},
      n('a', { href: pageHref(m.project, { sheet: { kind: 'wait', id: e.id } }) }, n('span', { class: 't' }, e.title || e.name || e.id), n('span', { class: 'f' }, code(e.id)), chev())))) : null,
  ], 'tl-about');
  return { node, places: { purpose, 'where it stands': NR, 'what waits on you': waits, 'about outlook mark': null } };
}

// ---------- Ahead ----------
/**
 * Ahead's model for a page model `m`: { reading, hasPlan, current, rest, gate, later, notYet, changed } in the plan's
 * order (or `m.order`, changed on this phone). `m.plan` is planOf(files); `m.tree` the list (tl-page.js listTree).
 */
export function aheadModel(m) {
  const plan = m.plan || planOf(m.files);
  const reading = m.parts && m.parts.events === false;
  const notYet = notYetOf(m.files);
  if (reading || !plan.milestones.length) return { reading, hasPlan: false, plan, notYet, rest: null, gate: null, later: [], changed: false, current: null };
  // the milestones begun: those with a row of their own in the list that holds events (a planned row is not begun)
  const begun = new Map();
  const walk = (rows, ph) => {
    for (const r of list(rows)) {
      if (r.item === 'phase') walk(r.children, r.title);
      else if (r.item === 'milestone') {
        if (!r.planned && r.id) begun.set(r.id, { number: r.number, phase: ph, auto: m.auto && m.auto.has(r.number) });
      }
    }
  };
  walk(m.tree, null);
  const cur = currentPhaseOf(m) || plan.milestones.find((x) => PHASES.includes(x.phase))?.phase || null;
  const at = cur ? PHASES.indexOf(cur) : -1;
  // the order: the plan's section 3 order, or the one the owner changed on this phone (AC21: "Changed · not recorded")
  const own = Array.isArray(m.order) ? m.order.filter((id) => plan.milestones.some((x) => x.id === id)) : null;
  const ordered = own && own.length ? [...own.map((id) => plan.milestones.find((x) => x.id === id)), ...plan.milestones.filter((x) => !own.includes(x.id))] : plan.milestones;
  const waitsOn = (id) => list(m.waiting).some((e) => e.holds_up && typeof e.holds_up === 'object' && list(e.holds_up.milestones).includes(id));
  // while the desk can't read the project, each state is as it was last read (Reviewer N2)
  const asRead = m.state === 'cant' ? ` · ${AHEAD_WORDS.asRead}` : '';
  // a milestone the plan says is reached shows as reached, with its date (Design 2)
  const row = (x) => ({ ...x, begun: begun.has(x.id), state: `${x.reached ? reachedWords(x.reached)
    : begun.has(x.id) ? `${AHEAD_WORDS.inProgress}${waitsOn(x.id) ? ` · ${AHEAD_WORDS.waitsOnYou}` : ''}` : AHEAD_WORDS.planned}${asRead}` });
  // the current milestone: the begun one of the current phase whose fold holds the newest event, else the last begun
  const inCur = [...begun].filter(([, b]) => b.phase === cur);
  const curId = (inCur.find(([, b]) => b.auto) || inCur[inCur.length - 1] || [null])[0];
  // a standard milestone is named by its plain name, its id hidden (PlainTitle)
  const curMs = curId ? plan.milestones.find((x) => x.id === curId)
    || { id: curId, name: STD.has(curId) ? STD.get(curId).name : `Milestone ${curId}`, phase: cur, done: null, file: null, standard: STD.has(curId) } : null;
  const stdLeft = (ph) => list(plan.standard.get(ph)).filter((s) => !begun.has(s.id));
  const rest = cur ? {
    phase: cur,
    current: curMs ? row(curMs) : null,
    // the steps planned after Now: only where a record says what is meant to happen next (T31's `- next:`), none yet
    stepsNext: null,
    milestones: ordered.filter((x) => x.phase === cur && !begun.has(x.id)).map(row),
    standard: stdLeft(cur),
  } : null;
  const gateName = cur ? GATE_AFTER[cur] || null : null;
  const gateKind = { 'Design gate': 'dor', 'Build gate': 'criteria', 'Launch gate': 'launch' };
  const openGate = gateName ? list(m.waiting).find((e) => e.kind === 'gate' && new RegExp(`-${gateKind[gateName]}-\\d+$`).test(String(e.id))) || null : null;
  const gate = gateName ? { name: gateName, open: openGate } : null;
  const later = [];
  for (let i = at + 1; i >= 1 && i < PHASES.length; i += 1) {
    const ph = PHASES[i];
    if (i > at + 1) later.push({ kind: 'gate', name: GATE_AFTER[PHASES[i - 1]] });
    later.push({ kind: 'phase', phase: ph, when: `After the ${GATE_AFTER[PHASES[i - 1]]}`, milestones: ordered.filter((x) => x.phase === ph && !begun.has(x.id)).map(row), standard: stdLeft(ph) });
  }
  // a milestone not begun in a phase before the current one: under its own phase (Design 1)
  const earlier = [];
  for (let i = 0; i < at; i += 1) {
    const ms = ordered.filter((x) => x.phase === PHASES[i] && !begun.has(x.id)).map(row);
    // passed as last read, while the desk can't read the project (Reviewer N2's rule for each state)
    if (ms.length) earlier.push({ kind: 'phase', phase: PHASES[i], when: `${AHEAD_WORDS.passed}${asRead}`, milestones: ms });
  }
  // and one with no phase on record: in a group of its own that says so (Design 1)
  const placed = new Set([...(rest ? [rest.current && rest.current.id, ...rest.milestones.map((x) => x.id)] : []),
    ...[...earlier, ...later].flatMap((b) => list(b.milestones).map((x) => x.id))]);
  const loose = ordered.filter((x) => !placed.has(x.id) && !begun.has(x.id)).map(row);
  return { reading: false, hasPlan: true, plan, notYet, current: cur, earlier, rest, gate, later, loose, changed: Boolean(own && own.length), ordered: ordered.map((x) => x.id) };
}

const ring = (st) => n('i', { class: `tl-ah-ring ${st}`, 'aria-hidden': 'true' });
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** A plan's date in words: "2026-12-12" gives "12 Dec", as the list dates a day. */
function dayWords(d) {
  const x = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d));
  if (!x) return null;
  // a day the calendar has (not 2026-02-31 or 2026-13-01); any other is not a date the desk can say
  const t = new Date(Date.UTC(Number(x[1]), Number(x[2]) - 1, Number(x[3])));
  if (t.getUTCFullYear() !== Number(x[1]) || t.getUTCMonth() !== Number(x[2]) - 1 || t.getUTCDate() !== Number(x[3])) return null;
  return `${Number(x[3])} ${MONTHS[Number(x[2]) - 1]}`;
}
/** "Reached · 12 Dec", or, where the plan's date is not a real day, "Reached · its date not recorded" (never the raw text). */
function reachedWords(d) {
  const day = dayWords(d);
  return `${AHEAD_WORDS.reached} · ${day || AHEAD_WORDS.dateNone}`;
}
const msHref = (m, id) => pageHref(m.project, { sheet: { kind: 'milestone', id } });

/** A milestone to come (AheadSection): its ring, plain name and code, what it delivers, Done when, its state, the estimate. */
function msRow(m, x, { rest = false } = {}) {
  // its accessible name: the milestone and its state, opening its card (the row's long words are read inside it)
  const st = x.reached ? 'reached' : x.begun ? 'now' : 'planned';
  return n('a', { class: `tl-ah-ms${x.reached ? ' reached' : x.begun ? ' now' : ''}`, href: msHref(m, x.id), 'data-ahms': x.id, 'data-ahk': `ms:${x.id}`, 'aria-label': `${x.name}, ${x.state}: open its card` },
    ring(st),
    n('span', { class: 'bd' },
      n('span', { class: 't' }, n('b', {}, x.name), ' ', x.standard ? (rest ? code('the rest') : null) : code(rest ? `${x.id} · the rest` : x.id)),
      n('span', { class: 'w' }, n('b', {}, `${AHEAD_WORDS.delivers}:`), ` ${NR}`),
      n('span', { class: 'w' }, n('b', {}, AHEAD_WORDS.doneWhen), ` ${x.done || NR}`),
      n('span', { class: 'mt' }, n('span', { class: `tl-state ${x.reached ? 'ok' : x.begun ? (/waits/.test(x.state) ? 'wait' : 'moving') : 'q'}` }, x.state),
        // the rough finish reads "No estimate yet" on every milestone's row, a reached one's included, until the record
        // for T31 exists (AC55's AheadSection; piece 15 round 2, L-0070), as its card does
        n('span', { class: 'tl-ah-est' }, AHEAD_WORDS.noEstimate))),
    chev());
}

/** A phase's standard steps not yet started, folded to one line that opens them (AheadSection). */
function stdFold(ph, steps) {
  if (!steps.length) return null;
  return n('details', { class: 'tl-ah-std', 'data-ahstd': ph },
    n('summary', {}, n('span', {}, `${steps.length} of ${ph}’s standard steps not started`), chev()),
    // a standard milestone's id is hidden (PlainTitle)
    n('ul', {}, steps.map((s) => n('li', { 'data-ahstd-id': s.id }, ring('planned'), n('span', {}, s.name)))));
}

/** GateRow: the owner's next gate in the one blue, opening its sheet where one is open (GateOpen); a later gate quiet. */
function gateRow(m, g, next) {
  const body = [n('i', { class: 'gi', 'aria-hidden': 'true' }, kindIcon('gate')),
    n('span', { class: 'bd' },
      n('span', { class: 't' }, n('b', {}, g.name), next ? n('span', { class: 'tl-ah-next' }, AHEAD_WORDS.nextGate) : null),
      n('span', { class: 'w' }, `${g.open ? `Yours · open: ${g.open.title || g.open.name || g.open.id}` : 'Yours: Proceed, Hold, Recycle or Kill, ruled by you on GitHub · Not reached'}${m.state === 'cant' ? ` · ${AHEAD_WORDS.asRead}` : ''}`))];
  const ahk = `gate:${g.name.replace(/\s+/g, '-')}`;
  const cls = `tl-ah-gate${next ? ' mine' : ''}${g.open ? ' open' : ''}`;
  return g.open
    ? n('a', { class: cls, href: pageHref(m.project, { sheet: { kind: 'gate', id: g.open.id } }), 'data-ahgate': g.name, 'data-ahk': ahk, 'aria-label': `${g.name}, yours, open: open its sheet` }, body, chev())
    : n('div', { class: `${cls} still`, 'data-ahgate': g.name, 'data-ahk': ahk }, body);
}

/** A phase's heading in Ahead: the phase pill's menu goes to it by its id (TopPills v53). */
export const aheadHeadId = (ph) => `tl-ahph-${ph}`;
const phHead = (ph, ...kids) => n('div', { class: 'tl-ah-phh', id: aheadHeadId(ph), 'data-ahk': `ph:${ph}` }, kids);

function notYetNode(a) {
  return n('section', { class: 'tl-ah-card', 'data-ah': 'notyet', 'data-ahk': 'notyet', 'data-k': 'tl-ah-notyet' }, n('h3', { class: 'tl-ah-k' }, AHEAD_WORDS.notYet),
    a.notYet.length ? a.notYet.map((x) => n('div', { class: 'tl-ah-ny' }, n('b', {}, x.name), ' ', code(x.code), n('span', { class: 'w' }, x.what), n('span', { class: 'f' }, code(x.file))))
      : n('p', { class: 'tl-ah-p' }, NR));
}

/**
 * The order sheet, the ask sheet and the plan's ask (AheadSheets), opened by their buttons. What the owner did in them
 * in this opening is the page's view state (`m.aheadUi`: { open, ids, text, said }), so each is drawn as it was left:
 * open or closed, its rows in the order moved to and not yet recorded, its typed words, and what it said (Design B3).
 */
function askSheets(m, a) {
  const ui = m.aheadUi && typeof m.aheadUi === 'object' ? m.aheadUi : {};
  const said = ui.said && typeof ui.said === 'object' ? ui.said : {};
  const text = ui.text && typeof ui.text === 'object' ? ui.text : {};
  // the milestones to come, in the order being moved (`ui.ids`), else the one Ahead's model holds (the plan's, or the
  // one kept on this phone): a phase's own milestones stay under their phase in Ahead (v56), so a move across phases
  // shows here and in the order within each phase
  const rank = new Map(list(Array.isArray(ui.ids) ? ui.ids : a.ordered).map((id, i) => [id, i]));
  const cur = a.rest && a.rest.current ? a.rest.current : null;
  // a reached milestone is not to come, so it is not ordered
  const mine = (a.hasPlan ? [...list(a.earlier).flatMap((b) => list(b.milestones)), ...(a.rest ? a.rest.milestones : []), ...a.later.flatMap((b) => list(b.milestones)), ...list(a.loose)] : [])
    .filter((x) => !x.reached).map((x, i) => [x, rank.has(x.id) ? rank.get(x.id) : 1e6 + i]).sort((p, q) => p[1] - q[1]).map(([x]) => x);
  const keys = a.hasPlan ? ['order', 'ask'] : ['plan'];
  const open = keys.includes(ui.open) ? ui.open : null;
  const saidWords = (key) => [said[key] ? AHEAD_WORDS.cantRecord : null, said[key] === 'kept' ? AHEAD_WORDS.orderKept : null].filter(Boolean).join(' ');
  const frame = (key, title, body) => n('section', { class: 'tl-sheet tl-ks tl-ah-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, 'data-ahsheet': key, 'data-k': `tl-ah-sheet-${key}`, hidden: open !== key },
    n('i', { class: 'grab', 'aria-hidden': 'true' }),
    n('button', { type: 'button', class: 'tl-sheet-x', 'aria-label': 'Close', 'data-ahclose': key }, closeIcon()),
    n('p', { class: 'kd' }, `${AHEAD_WORDS.ahead} · ${m.name}`), n('h2', {}, title), body,
    n('p', { class: 'by tl-ah-said', 'aria-live': 'polite', 'data-ahsaid': key, 'data-ahcant': AHEAD_WORDS.cantRecord, 'data-ahkept': key === 'order' ? AHEAD_WORDS.orderKept : null }, saidWords(key)));
  const out = [n('button', { type: 'button', class: 'tl-ah-scrim', 'aria-label': 'Close the sheet', tabindex: '-1', 'data-ahclose': '*', 'data-k': 'tl-ah-scrim', hidden: !open })];
  if (a.hasPlan) {
    out.push(frame('order', AHEAD_WORDS.order, [
      n('p', { class: 'by' }, !mine.length ? 'No milestone is left to come in this plan.'
        : cur ? `The milestones to come, in the order you want them. ${cur.name} is in progress and stays first.` : 'The milestones to come, in the order you want them.'),
      // numbered after the one in progress, which keeps its place first
      mine.length ? n('ol', { class: `tl-ah-ord${cur ? ' after' : ''}`, 'data-k': 'tl-ah-order' }, mine.map((x) => n('li', { 'data-ahid': x.id },
        n('span', { class: 't' }, n('b', {}, x.name), n('span', { class: 'w' }, `${AHEAD_WORDS.needs}: ${NR}`)),
        n('button', { type: 'button', class: 'tl-ah-mv', 'data-ahmove': 'up', 'aria-label': `Move ${x.name} up` }, '↑'),
        n('button', { type: 'button', class: 'tl-ah-mv', 'data-ahmove': 'down', 'aria-label': `Move ${x.name} down` }, '↓')))) : null,
      n('p', { class: 'by' }, AHEAD_WORDS.orderKept),
      mine.length ? n('button', { type: 'button', class: 'tl-npbtn main', 'data-ahrecord': m.project }, AHEAD_WORDS.recordOrder) : null]));
    out.push(frame('ask', AHEAD_WORDS.ask, [
      n('p', { class: 'by' }, 'In your words, what you want to become a milestone. It is added only with your approval.'),
      n('textarea', { class: 'tl-ah-text', rows: '3', 'aria-label': 'What you want to become a milestone', 'data-ahtext': 'ask' }, typeof text.ask === 'string' ? text.ask : null),
      n('button', { type: 'button', class: 'tl-npbtn main', 'data-ahfile': 'ask' }, AHEAD_WORDS.fileQuestion)]));
  } else {
    out.push(frame('plan', AHEAD_WORDS.askPlan, [
      n('p', { class: 'by' }, `Ask for ${m.name}’s plan to be shown here: its phases, its milestones and what comes next.`),
      n('button', { type: 'button', class: 'tl-npbtn main', 'data-ahfile': 'plan' }, AHEAD_WORDS.fileQuestion)]));
  }
  return out;
}

/**
 * Ahead (AheadSection): { node, places }. S-025 AC5: made once for each list built and what it reads (the plans, the
 * waiting rows, the read state and the order), never because a minute passed.
 */
const aheadMemo = new WeakMap();
/**
 * S-027 AC2: while a later commit is read, Ahead stays as the list it goes with was last read whole (`m.lastWhole`: its
 * records and what waited on the owner then, never one read's with another's), and the page greys the two together
 * (timeline.css `.reading`) and says once that it is checking. So the owner reading the plan, or typing in its sheets, is
 * left where they are. With no such read it draws its divider and line only.
 */
const asLastWhole = (m) => (m.parts && m.parts.events === false && m.parts.main === true && m.lastWhole
  ? { ...m, state: m.state === 'checking' ? 'ok' : m.state, line: false, parts: { ...m.parts, events: true }, files: m.lastWhole.files, waiting: m.lastWhole.waiting, plan: null } : m);
export function aheadNode(page) {
  const m = asLastWhole(page);
  const key = m.tree && typeof m.tree === 'object' ? m.tree : null;
  const sig = JSON.stringify([m.project, m.name, m.state, m.parts && m.parts.events, m.line, m.phase && m.phase.current, m.order, m.aheadUi, m.state === 'cant' ? cantSinceOf(m) : null,
    list(m.waiting).map((e) => [e.id, e.kind, e.title, e.holds_up])]);
  const hit = key ? aheadMemo.get(key) : null;
  if (hit && hit.sig === sig && hit.files === m.files) return hit.value;
  const value = aheadBuild(m);
  if (key) aheadMemo.set(key, { sig, files: m.files, value });
  return value;
}
function aheadBuild(m) {
  const a = aheadModel(m);
  // `data-ahk`: each row's own key, which the pointer marks and the map past Now matches to its stations (FixedCentre
  // v53, PlanAheadMap; tl-planmap.js ahKey)
  const head = [n('p', { class: 'dv', 'data-ahk': 'div' }, AHEAD_WORDS.ahead), n('p', { class: 'l' }, a.hasPlan || a.reading ? AHEAD_WORDS.line : `What comes next for ${m.name}.`)];
  const places = { 'steps next': null, 'not milestones yet': a.notYet.length ? a.notYet.map((x) => `${x.name} · ${x.what}`).join('; ') : NR };
  if (a.reading) {
    // S-025 AC6: "Checking <project>…" is said once on the page, by ProjectStates above the list; Ahead draws its divider
    // and line, and nothing a record not read yet could change
    const node = n('div', { class: 'tl-ahead', 'data-row': 'ahead', 'data-k': 'tl-ahead' }, head);
    return { node, places: { ...places, 'not milestones yet': null }, model: a };
  }
  const body = [];
  if (!a.hasPlan) {
    body.push(n('section', { class: 'tl-ah-card', 'data-ah': 'noplan', 'data-ahk': 'noplan', 'data-k': 'tl-ah-noplan' }, n('h3', { class: 'tl-ah-k' }, AHEAD_WORDS.noPlan),
      // a page that keeps no list (the portfolio's) reads no plan: it says so, not that its records hold none, and promises nothing
      n('p', { class: 'tl-ah-p' }, m.noList ? `The desk reads no plan for ${noListName(m)}, so it shows none here rather than guess one.` : `The desk reads a project’s plan from its own records on GitHub, and ${m.name}’s hold none it can read, so it shows none here rather than guess one.`),
      m.noList ? null : n('p', { class: 'tl-ah-p dim' }, AHEAD_WORDS.noPlanDim),
      n('button', { type: 'button', class: 'tl-npbtn main', 'data-ahopen': 'plan' }, AHEAD_WORDS.askPlan)));
    body.push(notYetNode(a));
  } else {
    // a phase before the current one, for a milestone of it not begun (Design 1)
    for (const b of list(a.earlier)) {
      body.push(n('section', { class: 'tl-ah-ph', 'data-ahph': b.phase },
        phHead(b.phase, n('h3', {}, b.phase), n('span', { class: 'when' }, b.when)),
        n('div', { class: 'tl-ah-list' }, b.milestones.map((x) => msRow(m, x)))));
    }
    if (a.rest) {
      body.push(n('section', { class: 'tl-ah-ph', 'data-ahph': 'rest' },
        phHead('rest', n('h3', {}, `${a.rest.phase}, the rest`), a.gate ? n('span', { class: 'when' }, `Before the ${a.gate.name}`) : null),
        n('div', { class: 'tl-ah-list' }, a.rest.current ? msRow(m, a.rest.current, { rest: true }) : null, a.rest.milestones.map((x) => msRow(m, x)), stdFold(a.rest.phase, a.rest.standard))));
    }
    if (a.gate) body.push(gateRow(m, a.gate, true));
    for (const b of a.later) {
      if (b.kind === 'gate') { body.push(gateRow(m, { name: b.name, open: null }, false)); continue; }
      body.push(n('section', { class: 'tl-ah-ph', 'data-ahph': b.phase },
        phHead(b.phase, n('h3', {}, b.phase), n('span', { class: 'when' }, b.when), n('p', {}, `What it is: ${NR}`)),
        n('div', { class: 'tl-ah-list' }, b.milestones.map((x) => msRow(m, x)), stdFold(b.phase, b.standard))));
    }
    if (a.loose.length) {
      body.push(n('section', { class: 'tl-ah-ph', 'data-ahph': 'other' },
        phHead('other', n('h3', {}, AHEAD_WORDS.noPhase)), n('div', { class: 'tl-ah-list' }, a.loose.map((x) => msRow(m, x)))));
    }
    body.push(notYetNode(a));
    body.push(n('div', { class: 'tl-ah-acts', 'data-ah': 'foot', 'data-ahk': 'foot' },
      n('button', { type: 'button', class: 'tl-npbtn main', 'data-ahopen': 'order' }, AHEAD_WORDS.order),
      n('button', { type: 'button', class: 'tl-npbtn', 'data-ahopen': 'ask' }, AHEAD_WORDS.ask)));
    body.push(n('p', { class: 'tl-ah-foot' }, a.changed ? n('span', { class: 'tl-ktag', 'data-k': 'tl-ah-changed' }, AHEAD_WORDS.changed) : null, a.changed ? ' ' : null,
      `${a.changed ? 'In the order you set on this phone, not the plan’s own.' : 'In the plan’s own order.'} No rough finish is on record for these milestones. ${AHEAD_WORDS.estRule}`,
      a.plan.files.map((f) => [' ', code(f)])));
  }
  const node = n('div', { class: 'tl-ahead', 'data-row': 'ahead', 'data-k': 'tl-ahead' }, head, body, askSheets(m, a));
  return { node, places, model: a };
}

// ---------- a milestone's sheet (AheadSheets) ----------
/** A milestone's decoded card (AheadSheets): { node, places } or null when no plan names it. */
export function milestoneSheet(m, id) {
  const plan = m.plan || planOf(m.files);
  const own = plan.milestones.find((x) => x.id === id) || null;
  const std = STD.get(id) || null;
  if (!own && !std) return null;
  const name = own ? own.name : std.name;
  const phase = own ? own.phase : std.phase;
  const begun = (() => { let b = false; const w = (rows) => { for (const r of list(rows)) { if (r.item === 'milestone' && r.id === id && !r.planned) b = true; if (r.children) w(r.children); } }; w(m.tree); return b; })();
  const g = gaugeOf();
  const done = own && own.done ? own.done : NR;
  const node = sheetFrame(`Milestone: ${name}`, pageHref(m.project), [
    n('p', { class: 'kd' }, `Milestone${phase ? ` · ${phase}` : ''}`, ' ', own ? code(id) : null),
    n('h2', {}, name),
    n('p', { class: 'tl-ah-gl' }, g.node, n('span', {}, own && own.reached ? reachedWords(own.reached) : begun ? AHEAD_WORDS.inProgress : AHEAD_WORDS.planned, ' · ', AHEAD_WORDS.gaugeNone)),
    line(AHEAD_WORDS.delivers, NR),
    line(AHEAD_WORDS.doneWhen, done),
    // the finish reads "No estimate yet" on every milestone's card, a reached one's included, until the record for T31
    // exists (AC55's place "finish"; S-018 J17's locked check): the sweep leaves it beside Reached here, and says so
    line(AHEAD_WORDS.roughly, AHEAD_WORDS.noEstimate),
    n('p', { class: 'by' }, AHEAD_WORDS.estRule),
    line(AHEAD_WORDS.needs, NR),
    n('div', { class: 'tl-dc', 'data-k': 'tl-decoded' },
      line('The idea', NR), line('Established', NR), line('Not yet', NR), line('Next', NR), line('Heading', NR)),
    own && own.file ? [n('h3', {}, 'Records'), n('ul', { class: 'tl-recs', 'data-k': 'tl-records' }, n('li', {},
      n('a', { href: readerAddress(m.project, own.file), 'data-from': name, 'data-record': own.file }, n('span', { class: 't' }, 'Its plan'), n('span', { class: 'f' }, code(own.file)), chev())))] : null,
  ], 'tl-milestone');
  return { node, places: { delivers: NR, needs: NR, finish: AHEAD_WORDS.noEstimate, 'done when': done, gauge: g.place, 'outlook mark': null } };
}
