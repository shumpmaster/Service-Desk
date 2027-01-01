// A project's list as rows (tl-page.js draws it): its phases, milestones and sprints, what stands in each and in which order, and which
// neighbours stand on one pull request's card. Apart from the page, as the newest steps' check asks the same of a list (newest.js, in the
// page's worker). Pure: no DOM, no clock.
import { pullOf } from './pullof.js';
import { STANDARD_MILESTONES } from './timeline.js';
import { planMilestones } from './eventnumbers.js';
import { SESSION_ITEMS, listedEvents, sessionIdOf as sessionOf } from './sessionevents.js';

export const NR = 'not recorded';
const ms = (t) => (typeof t === 'string' ? Date.parse(t.replace(/-00:00$/, 'Z')) : typeof t === 'number' ? t : NaN);
const list = (v) => (Array.isArray(v) ? v : []);
export const PHASES = ['Discovery', 'Design', 'Build', 'Launch'];
export const partsOf = (num) => (typeof num === 'string' && /^\d+(\.\d+)*$/.test(num) ? num.split('.').map(Number) : null);
export const cmpNum = (a, b) => {
  const x = partsOf(a) || [];
  const y = partsOf(b) || [];
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) {
    if ((x[i] ?? -1) !== (y[i] ?? -1)) return (x[i] ?? -1) - (y[i] ?? -1);
  }
  return 0;
};
/** An event's place in time (J3): `occurred_at`, else `recorded_at`, else none. */
export function timeOf(e) {
  const a = e && e.occurred_at !== NR ? ms(e.occurred_at) : NaN;
  if (Number.isFinite(a)) return a;
  const b = e && e.recorded_at !== NR ? ms(e.recorded_at) : NaN;
  return Number.isFinite(b) ? b : null;
}

// ---------- the names of things ----------
const STANDARD = new Map(STANDARD_MILESTONES.map(([id, phase, name]) => [id, { phase, name }]));

/** Each of a project's own milestones its plans name: id -> { name, phase, order } (plan section 3). */
export function planNames(files) {
  const out = new Map();
  const f = files && typeof files === 'object' ? files : {};
  const placed = planMilestones(f);
  for (const path of Object.keys(f).filter((x) => /^docs\/projects\/[^/]+\.md$/.test(x) && !/_TEMPLATE/.test(x)).sort()) {
    const text = String(f[path]);
    const a = text.indexOf('## 3.');
    if (a < 0) continue;
    const b = text.indexOf('## 4.', a + 1);
    for (const m of text.slice(a, b < 0 ? undefined : b).matchAll(/^- (.*?) \((M[0-9A-Z]+)\) · (.*)$/gm)) {
      if (out.has(m[2]) || / · dropped\b/.test(m[3])) continue;
      const p = placed.get(m[2]);
      // reached, where the plan's line says so ("· reached: 2026-12-12"), as Ahead reads it (tl-ahead.js planOf)
      const re = / · reached: (\d{4}-\d{2}-\d{2})\b/.exec(m[3]);
      out.set(m[2], { name: m[1].trim(), phase: p ? p.phase : null, order: p ? p.order : Infinity, ...(re ? { reached: re[1] } : {}) });
    }
  }
  return out;
}

/** A milestone's plain name and the code drawn after it in grey: a project's own id (M6), a standard one's hidden (PlainTitle). */
export function milestoneTitle(code, plans) {
  if (code && STANDARD.has(code)) return { title: STANDARD.get(code).name, code: null };
  const p = code ? plans.get(code) : null;
  return { title: p ? p.name : code ? `Milestone ${code}` : NR, code: code || null };
}

export const recordTitle = (e) => (e.plain_title && e.plain_title !== NR ? e.plain_title : e.title);

/**
 * The project's list, whole, before folding and paging: [{ item, number, code, title, …, children }] in reading
 * order (ReadingOrder). `events` are this project's (J1); `levels` the reader's level rows for it (eventnumbers.js).
 * `facts` (S-032 J1; ready-head.js) where the list is only the head of a longer one: each level then carries `count`, how
 * many steps the whole list holds there, and `gaps`, the places among its rows where others are missing.
 */
export function listTree({ events, levels = [], plans = new Map(), sessions = [], facts = null }) {
  // AC51: a session's items only where they are placed, by the rule the bell reads too (sessionevents.js); a head says
  // which of its own the whole list leaves out (S-032)
  const evs = facts ? list(events).filter((e) => !list(facts.unlisted).includes(e.id)) : listedEvents(events, sessions);
  const ids = new Set(evs.map((e) => e.id));
  const rolled = new Map(); // host id -> [rolled events], in number order
  const own = [];
  for (const e of evs) {
    // a pull request, or anything that waits on the owner, keeps its own row: it is never hidden in a rolled line (AC8)
    if (e.rolls_into && ids.has(e.rolls_into) && e.kind !== 'pull request' && e.waits_on_owner !== true) {
      if (!rolled.has(e.rolls_into)) rolled.set(e.rolls_into, []);
      rolled.get(e.rolls_into).push(e);
    } else own.push(e);
  }
  for (const r of rolled.values()) r.sort((a, b) => cmpNum(a.number, b.number) || ((timeOf(a) ?? Infinity) - (timeOf(b) ?? Infinity)));
  const byNumber = new Map(list(levels).map((l) => [l.number, l]));
  const eventRow = (e) => ({ item: SESSION_ITEMS.has(e.kind) ? e.kind : 'event', event: e, number: e.number ?? null, time: timeOf(e),
    rolled: rolled.get(e.id) || [] });
  // the level rows the numbers make: phase n, milestone n.m, sprint n.m.s, each holding its children
  const phases = new Map();
  const levelOf = (parts) => {
    const pn = String(parts[0]);
    if (!phases.has(pn)) {
      const l = byNumber.get(pn);
      phases.set(pn, { item: 'phase', number: pn, phase: (l && l.phase) || PHASES[parts[0] - 1] || NR, children: new Map(), events: [] });
    }
    const ph = phases.get(pn);
    if (parts.length < 2) return ph;
    const mn = `${pn}.${parts[1]}`;
    if (!ph.children.has(mn)) {
      const l = byNumber.get(mn);
      ph.children.set(mn, { item: 'milestone', number: mn, ...milestoneTitle(l ? l.code : null, plans), id: l ? l.code : null, children: new Map(), events: [] });
    }
    const m = ph.children.get(mn);
    if (parts.length < 3) return m;
    const sn = `${mn}.${parts[2]}`;
    if (!m.children.has(sn)) {
      const l = byNumber.get(sn);
      m.children.set(sn, { item: 'sprint', number: sn, code: l ? l.code : null, children: new Map(), events: [] });
    }
    return m.children.get(sn);
  };
  const projectLevel = [];
  const sessionItems = [];
  for (const e of own) {
    const p = partsOf(e.number);
    if (SESSION_ITEMS.has(e.kind) && !p) { sessionItems.push(eventRow(e)); continue; }
    if (!p || (p.length === 1 && p[0] > PHASES.length)) { projectLevel.push(eventRow(e)); continue; }
    // an event row is counted inside the row that holds it: the parts before its own (AC47)
    levelOf(p.slice(0, -1)).events.push(eventRow(e));
  }
  // every level the reader made, an empty one included (a phase's milestones as rows, AC11)
  for (const l of list(levels)) if (partsOf(l.number)) levelOf(partsOf(l.number));
  // a sprint's name: its pull request's own title where the read holds it, its code after it in grey (LevelRails v44)
  const sprintTitle = (s) => {
    const pr = /^PR #(\d+)$/.exec(s.code || '');
    const e = pr ? evs.find((x) => x.kind === 'pull request' && new RegExp(`/pull/${pr[1]}$`).test(String(x.source))) : null;
    return e ? recordTitle(e) : s.code ? 'Sprint' : NR;
  };
  // milestones not begun of a phase drawn: rows after the begun ones, in their plan's section 3 order (AC47, AC11)
  for (const ph of phases.values()) {
    const begun = new Set([...ph.children.values()].map((m) => m.id).filter(Boolean));
    const later = [...plans].filter(([id, p]) => p.phase === ph.phase && !begun.has(id)).sort((a, b) => a[1].order - b[1].order);
    let k = ph.children.size;
    for (const [id] of later) {
      k += 1;
      const mn = `${ph.number}.${k}`;
      ph.children.set(mn, { item: 'milestone', number: mn, ...milestoneTitle(id, plans), id, children: new Map(), events: [], planned: true,
        reached: plans.get(id).reached || null });
    }
  }
  const partial = (num) => (facts ? { count: facts.counts[num], gaps: list(facts.gaps[num]) } : null);
  const flatten = (node) => {
    const kids = [...node.children.values()].map((c) => ({ kind: 'level', number: c.number, node: c }));
    const evRows = node.events.map((r) => ({ kind: 'event', number: r.number, row: r }));
    const all = [...kids, ...evRows].sort((a, b) => cmpNum(a.number, b.number));
    const out = [];
    for (const k of all) {
      if (k.kind === 'event') out.push(k.row);
      else {
        const c = k.node;
        const head = c.item === 'sprint' ? { ...c, title: sprintTitle(c) } : c;
        out.push({ item: c.item, number: c.number, title: head.title || (c.item === 'phase' ? c.phase : NR), code: c.item === 'phase' ? null : (c.item === 'milestone' ? c.code : c.code),
          planned: c.planned === true, ...(c.planned === true ? { reached: c.reached || null } : {}),
          id: c.item === 'milestone' ? c.id || null : undefined, ...partial(c.number), children: flatten(c) });
      }
    }
    return out;
  };
  const tree = [...phases.values()].sort((a, b) => cmpNum(a.number, b.number))
    .map((ph) => ({ item: 'phase', number: ph.number, title: ph.phase, code: null, ...partial(ph.number), children: flatten(ph) }));
  // AC51: a session's items stand among the events of the sprint it worked in: the innermost level that holds all its own
  // commits the list numbers (the start's support, where its commits placed it); at the project's own level where they
  // share none, or no commit of its own is numbered in a phase
  const levelOfSession = sessionLevels(evs);
  const nodeOf = (num) => {
    let at = { children: tree };
    for (let k = 1; at && k <= num.length; k += 1) at = at.children.find((c) => c.children && c.number === num.slice(0, k).join('.'));
    return at;
  };
  const inLevels = new Set();
  if (facts) return seated(tree, projectLevel, sessionItems, facts.seats, nodeOf);
  for (const s of sessionItems.sort((a, b) => (a.time ?? Infinity) - (b.time ?? Infinity))) {
    const num = levelOfSession(s.event);
    const node = num.length ? nodeOf(num) : null;
    if (!node) continue;
    inLevels.add(s);
    const at = s.time == null ? -1 : node.children.findIndex((r) => { const t = rowTime(r); return t != null && t > s.time; });
    if (at < 0) node.children.push(s);
    else node.children.splice(at, 0, s);
  }
  // the project's own level (S-022 AC2): its rows by number; the session items at their times among them (AC51), one
  // with no time at the end
  const pl = projectLevel.sort((a, b) => cmpNum(a.number, b.number) || ((a.time ?? Infinity) - (b.time ?? Infinity)));
  for (const s of sessionItems) {
    if (inLevels.has(s)) continue;
    const at = s.time == null ? -1 : pl.findIndex((r) => r.time != null && r.time > s.time);
    if (at < 0) pl.push(s);
    else pl.splice(at, 0, s);
  }
  return [...tree, ...pl];
}

/** A head's rows (S-032 J1): each session item at the level and the place among the rows there that the whole list gives it. */
function seated(tree, projectLevel, items, seats, nodeOf) {
  const root = [...tree, ...projectLevel.sort((a, b) => cmpNum(a.number, b.number) || ((a.time ?? Infinity) - (b.time ?? Infinity)))];
  const seat = (s) => list(seats[s.event.id]);
  for (const s of items.sort((a, b) => (seat(a)[1] ?? Infinity) - (seat(b)[1] ?? Infinity))) {
    const [num, at] = seat(s);
    const node = num ? nodeOf(num.split('.')) : null;
    const rows = node ? node.children : root;
    rows.splice(at ?? rows.length, 0, s);
  }
  return root;
}

/** The time a row starts at: an event row's own, a level's first event's; null where none is recorded. */
function rowTime(r) {
  if (!r.children) return r.time;
  const ts = r.children.map(rowTime).filter((t) => t != null);
  return ts.length ? ts.reduce((a, t) => Math.min(a, t)) : null;
}

/** The level each session item stands in, by its event: the number's parts, [] for the project's own level (AC51). */
function sessionLevels(evs) {
  const bySha = new Map();
  const bySession = new Map();
  const starts = new Map();
  for (const e of evs) {
    if (e.kind === 'session start') starts.set(sessionOf(e), e);
    if (e.kind !== 'commit') continue;
    bySha.set(e.source, e);
    const sid = sessionOf(e);
    if (!sid) continue;
    if (!bySession.has(sid)) bySession.set(sid, []);
    bySession.get(sid).push(e);
  }
  const memo = new Map();
  return (item) => {
    const sid = sessionOf(item);
    if (memo.has(sid)) return memo.get(sid);
    const start = starts.get(sid);
    const own = start && start.reconstructed === true ? list(start.supported_by).map((x) => bySha.get(x)).filter(Boolean) : bySession.get(sid) || [];
    const levels = own.map((e) => partsOf(e.number)).filter((p) => p && p.length > 1).map((p) => p.slice(0, -1));
    const v = levels.length ? levels.reduce((a, b) => { let k = 0; while (k < a.length && k < b.length && a[k] === b[k]) k += 1; return a.slice(0, k); }) : [];
    memo.set(sid, v);
    return v;
  };
}

/**
 * What is drawn at one level of the list, in its order, each `{ event }` for a step's row and anything else for what ends
 * a card (a level, a line): [{ pull, items }], the neighbours of one pull request together, any other item alone (`pull` null).
 */
export function cardsOf(items, events) {
  const out = [];
  for (const x of items) {
    const pull = x.event ? pullOf(x.event, events) : null;
    const last = out[out.length - 1];
    if (pull && last && last.pull === pull) last.items.push(x);
    else out.push({ pull, items: [x] });
  }
  return out;
}
