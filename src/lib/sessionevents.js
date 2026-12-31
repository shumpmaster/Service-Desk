// The reader of the Chief of Staff's session lines and the handovers (spec S-020, J16 :720 and J1's
// session start and handover kinds, :554 and :704; AC49, AC51, AC59). Pure: it reads only the files a
// read got (sessions/chief-of-staff/<session id>.jsonl and docs/handoff/*.md on main).
//
// What it hands on per session is J16's object, every field present. Batch 1's keys of the session lines (model S-040
// AC3; governance/checks/v3_checks.py SESSION_OPTIONAL, SESSION_TYPES, SNAPSHOT_KEYS) are read where a line holds them
// in their fixed form: the start line's `name`, `project` and `from_handover`, the check-in and end lines'
// `context_used`, and the end line's `handover_required`, `handover` and `snapshot`. A key absent, or present in a form
// the desk's own check refuses, is `not recorded` (J17): no field is guessed and none is read in part (AC1).
//  - S-036 AC1: a session's last start or end says whether it has ended (`ended_at`, else null: no end is made up). One with
//    no end is at work ("Running") only while it recorded something in the last 24 hours, by the read's own time: a line of
//    its own, or a commit whose `Agent-Session:` trailer names it, on main or on a branch (`last_work_at`). After that it
//    reads "Handed over, no end recorded" where a handover of its own is on record, else "No end recorded". `sittings`
//    are its starts, each with the end that followed it. A session with an end line and no handover file: no handover
//    event (J1, awkward cases).
//  - A handover is joined to its session by the session id the file names as its writer on line 3
//    ("Written by the Chief of Staff (<session id>) …"; README open point 14). A handover file no
//    session's lines name is an event only where its path names the item (J16's awkward case), its piece
//    of work that item (README open point 11: `p002` names P-002).
//  - `sessions_held` (S-027): a session whose lines are on main and not read yet on this device, as an earlier list of the
//    project held it ({ path, line, session: J16's object }): its start, and the handovers it wrote, are told from that until
//    its lines are read. A path the read holds wins over it.
//  - `helpers` are the session's `helper` lines as they record them; none recorded is an empty list.

import { NR, ms, list, makeEvent, commitIndex, commitInfo, writtenBy, fileSource, itemOfPath, filesOf } from './eventbase.js';
import { stateWord } from './states.js';

export const SESSION_ROLE = 'Chief of Staff';
const ROLE_ID = 'chief-of-staff';

function jsonLines(text) {
  const out = [];
  String(text || '').replace(/\r\n?/g, '\n').split('\n').forEach((raw, i) => {
    if (!raw.trim()) return;
    try {
      const o = JSON.parse(raw);
      if (o && typeof o === 'object') out.push({ ...o, _line: i + 1 });
    } catch { /* a line that is not JSON is no session line */ }
  });
  return out;
}

/** The session a handover names as its writer (its line 3), or null. */
export function handoverWriter(text) {
  const l = String(text || '').replace(/\r\n?/g, '\n').split('\n').slice(0, 6).join('\n');
  const m = /Written by the Chief of Staff \((session_[A-Za-z0-9]+)\)/.exec(l);
  return m ? m[1] : null;
}

/** The item a handover's path names (`…-p002-27.md` names P-002), or null. */
export function handoverItem(path) {
  const m = /-([pq])(\d{3})(?:-\d+)?\.md$/i.exec(String(path));
  return m ? `${m[1].toUpperCase()}-${m[2]}` : null;
}

/** The piece of work a changed path belongs to, if it is one (never the session lines or a handover). */
const workItem = (path) => (/^(sessions|docs\/handoff)\//.test(String(path)) ? null : itemOfPath(path));

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

// ---------- batch 1's keys, each in the form the desk's own check fixes (v3_checks.py SESSION_TYPES) ----------
const ITEM_ID = /^[PQE]-\d{3,}$/;
const NAME_CODE = /\b(?:[SDPQE]-\d{3,}|L-\d{4,}|AC\d+|J\d+|V\d+|M\d[0-9A-Z]{0,6})\b/;
const text = (v) => typeof v === 'string' && v.trim() !== '';
export const OUTLOOKS = ['On plan', 'Plan adjusted', 'Rethinking', 'Ended', "Can't say yet"];
export const MARKS = ['Late', 'Process fault', 'Steps waived'];
const SNAPSHOT_KEYS = ['project', 'idea', 'established', 'left_open', 'next', 'heading', 'outlook', 'marks'];
/** A session's plain name (S1): at most 80 characters, no code and no backtick. */
export const nameOk = (v) => text(v) && v.length <= 80 && !v.includes('`') && !NAME_CODE.test(v);
const itemsOk = (v) => Array.isArray(v) && v.length > 0 && new Set(v).size === v.length && v.every((x) => typeof x === 'string' && ITEM_ID.test(x));
const shareOk = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1;
const flagOk = (v) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 1 && text(v.reason);
/** The end line's `snapshot` (S3): every entry in its fixed form, or none of it. */
export function snapshotOk(v) {
  if (!Array.isArray(v)) return false;
  const seen = new Set();
  for (const o of v) {
    if (!o || typeof o !== 'object' || Array.isArray(o) || Object.keys(o).sort().join() !== [...SNAPSHOT_KEYS].sort().join()) return false;
    if (!SNAPSHOT_KEYS.slice(0, 7).every((k) => typeof o[k] === 'string') || !ITEM_ID.test(o.project) || seen.has(o.project)) return false;
    seen.add(o.project);
    if (!OUTLOOKS.includes(o.outlook)) return false;
    if (!(Array.isArray(o.marks) && o.marks.every((x) => MARKS.includes(x)) && new Set(o.marks).size === o.marks.length)) return false;
  }
  return true;
}
const has = (o, k) => Boolean(o) && Object.prototype.hasOwnProperty.call(o, k);

export const SILENT_MS = 24 * 3600_000; // S-036 AC1
export const NO_END = 'No end recorded';
export const HANDED_NO_END = 'Handed over, no end recorded';
/** What a session (J16's object) reads as at `at` (milliseconds or a written time): { state, word, at_work, turns } , `turns` the moment a running one no longer does. */
export function sessionState(s, at) {
  const now = typeof at === 'number' ? at : ms(at);
  if (s.ended_at !== null) return { state: 'done', word: stateWord('done'), at_work: false, turns: null };
  const last = ms(s.last_work_at);
  const running = !Number.isFinite(now) || !Number.isFinite(last) || now - last <= SILENT_MS;
  if (running) return { state: 'running', word: stateWord('running'), at_work: true, turns: Number.isFinite(last) ? last + SILENT_MS : null };
  return { state: 'other', word: stateWord('other', s.handover ? HANDED_NO_END : NO_END), at_work: false, turns: null };
}

/** The handovers a session's file names it as the writer of, by path. */
const handoversOf = (door, id) => door.ask(`s ${id}`, 'f').filter((f) => /^docs\/handoff\/[^/]+\.md$/.test(f.path) && handoverWriter(f.text) === id).map((f) => f.path).sort().map((path) => ({ path }));
const SESSION_LINES = /^sessions\/chief-of-staff\/[^/]+\.jsonl$/;
/** J16's session of a file of session lines ({ session, start, items }), or null: worked out once, with its notes. */
const sessionIn = (door, path) => door.work(`the session of ${path}`, () => sessionFrom(door, path));
/** The sessions whose lines are kept under an id, by file. */
export const sessionsNamed = (door, id) => door.ask(`s ${id}`, 'f').filter((f) => SESSION_LINES.test(f.path)).map((f) => f.path).sort().map((path) => sessionIn(door, path)).filter((x) => x && x.session.session === id);
/** The sessions whose lines name a handover, as theirs or as the one they started from, by file. */
export const sessionsOfHandover = (door, handover) => door.ask(`hs ${handover}`, 'f').map((f) => f.path).sort().map((path) => sessionIn(door, path)).filter(Boolean);

/** The time of a session's last recorded work: the latest of `times` (its lines') and of its own commits, as UTC; or `not recorded`. */
function lastWork(door, id, times) {
  const all = [...times.map(ms), ...door.ask(`s ${id}`, 'c').map((c) => ms(commitInfo(c).committerDate))].filter(Number.isFinite);
  return all.length ? new Date(all.reduce((a, b) => Math.max(a, b))).toISOString().replace(/\.000Z$/, 'Z') : NR;
}

function sessionFrom(door, path) {
  const ls = jsonLines(door.text(path));
  const start = ls.find((l) => l.event === 'start');
  if (!start || !start.session) return null;
  const id = String(start.session);
  const end = ls.filter((l) => l.event === 'end' && l.session === id).pop() || null;
  const turnsOf = ls.filter((l) => (l.event === 'start' || l.event === 'end') && l.session === id);
  const over = turnsOf[turnsOf.length - 1].event === 'end';
  const sittings = [];
  for (const l of turnsOf) {
    if (l.event === 'start') sittings.push({ started_at: l.time || NR, ended_at: null });
    else if (sittings.length && sittings[sittings.length - 1].ended_at === null) sittings[sittings.length - 1].ended_at = l.time || NR;
  }
  const written = ls.filter((l) => l.session === undefined || l.session === id).flatMap((l) => [l.time, l.started, l.ended]);
  const helpers = ls.filter((l) => l.event === 'helper').map((l) => ({
    role: l.role === undefined ? NR : l.role,
    started: l.started || NR,
    ended: l.ended || NR,
    reported: l.reported && typeof l.reported === 'object' ? l.reported : NR,
  }));
  const mine = handoversOf(door, id);
  const usage = end && end.usage && typeof end.usage === 'object' ? end.usage : null;
  // tokens and context share only where the usage fields hold numbers (AC1): blank fields are not recorded.
  const tok = usage ? ['input_tokens', 'output_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens'].map((k) => num(usage[k])) : [];
  const tokens = tok.length && tok.every((x) => x !== null) ? tok.reduce((a, b) => a + b, 0) : NR;
  const peak = usage ? num(usage.context_peak) : null;
  const windowSize = usage ? num(usage.context_window) : null;
  // batch 1's keys (J17): the start line's name, projects and handover it started from; the latest share of the context
  // a check-in or the end line records; the end line's flag, handover and snapshot
  const items = [...new Set([start, end].filter((l) => l && has(l, 'project') && itemsOk(l.project)).flatMap((l) => l.project))];
  const shares = ls.filter((l) => (l.event === 'checkin' || l.event === 'end') && l.session === id && has(l, 'context_used'));
  const lastShare = shares.length ? shares[shares.length - 1].context_used : undefined;
  const flagLine = [...ls].reverse().find((l) => (l.event === 'end' || l.event === 'checkin') && l.session === id && has(l, 'handover_required'));
  const session = {
    session: id,
    role: SESSION_ROLE,
    started_at: start.time || NR,
    ended_at: over ? (end.time || NR) : null,
    sittings,
    last_work_at: lastWork(door, id, written),
    doing: typeof start.doing === 'string' && start.doing.trim() ? start.doing : NR, // a blank `doing` is not recorded (AC1)
    name: nameOk(start.name) ? start.name : NR,
    projects: items.length ? items.map((project) => ({ project, part: NR })) : NR,
    started_from: text(start.from_handover) ? start.from_handover : NR,
    // the handover it wrote: its end line's, else the file naming it as its writer
    handover: end && text(end.handover) ? end.handover : mine.length ? mine[mine.length - 1].path : null,
    handover_needed: !flagLine ? NR : flagLine.handover_required === null ? null : flagOk(flagLine.handover_required) ? { reason: flagLine.handover_required.reason } : NR,
    context_share: lastShare !== undefined ? (shareOk(lastShare) ? lastShare : NR) : peak !== null && windowSize ? peak / windowSize : NR,
    tokens,
    helpers,
    snapshot: end && has(end, 'snapshot') && snapshotOk(end.snapshot) ? end.snapshot : NR,
  };
  return { session, from: { path, line: start._line, doing: start.doing, time: start.time, items } };
}

/** `{ events, sessions }` for the session lines and handovers of the project behind the door. */
export function readSessions(door, input, options = {}) {
  const repo = door.project;
  const now = ms((input && input.now) || options.now); const { turns = null } = options;
  const idx = commitIndex(door);
  const events = [];
  const sessions = [];
  const itemsOf = (fs) => fs.map((f) => f && workItem(f.filename)).filter(Boolean);

  door.each('f', SESSION_LINES, ({ path }) => {
    const x = sessionIn(door, path); if (!x) return;
    sessions.push(x.session); startOf({ s: x.session, ...x.from, mine: handoversOf(door, x.session.session) });
  });

  const held = new Set();
  door.place(() => {
    for (const { path, line, session: s } of door.earlierSessions()) {
      if (held.has(s.session) || sessionsNamed(door, s.session).length) continue;
      held.add(s.session);
      const mine = handoversOf(door, s.session);
      const as = { ...s, handover: s.handover === null && mine.length ? mine[mine.length - 1].path : s.handover, last_work_at: lastWork(door, s.session, [s.last_work_at, s.started_at, s.ended_at]) };
      sessions.push(as);
      startOf({ s: as, path, line, doing: s.doing, time: s.started_at, items: list(s.projects).map((x) => x.project), mine });
    }
  });

  /** A session's start, placed by its own record or by its commits. */
  function startOf({ s, path, line, doing, time, items, mine }) {
    const id = s.session;
    const w = writtenBy(idx.addedBy(path));
    // AC51 (specs/S-020.md:448), AC2: until a session's own record names its project, it is placed in a
    // project only where its own commits (by their `Agent-Session:` trailer) touch that project's piece of
    // work, marked reconstructed with those commits as its support; its own session lines and handovers
    // are no piece of work.
    // The files a commit is known to touch are GitHub's own list where a read holds it; the desk's page reads hold the
    // commit that added each record file (S-025 AC1), which touched that file, so they place a session too.
    const mineC = door.ask(`s ${id}`, 'c');
    const touched = (c) => itemsOf(filesOf(c));
    const own = mineC.filter((c) => touched(c).length);
    const worked = [...new Set(own.flatMap(touched))].sort();
    // its own record names its piece of work (batch 1's `project`): placed by that record, not reconstructed (AC51)
    const byRecord = items.length > 0;
    const pieces = byRecord ? items : worked;
    const st = sessionState(s, now);
    if (Array.isArray(turns) && st.turns !== null) turns.push({ id: `${repo}/session start/${id}`, after: new Date(st.turns).toISOString() });
    events.push(makeEvent(door, {
      kind: 'session start', sourceId: id, source: fileSource(door, path, line),
      title: typeof doing === 'string' && doing.trim() ? doing : NR,
      state: st.state, word: st.word,
      who: ROLE_ID, writer: `agent ${ROLE_ID}`,
      occurred_at: time || NR, recorded_at: w.recorded_at,
      session: { id, from: 'session lines' },
      piece: pieces.length === 1 ? pieces[0] : NR,
      reconstructed: !byRecord && own.length > 0,
      supported_by: own.map((c) => `https://github.com/${repo}/commit/${c.sha}`),
      links: mine.map((h) => fileSource(door, h.path)),
    }));
  }

  door.each('f', /^docs\/handoff\/[^/]+\.md$/, ({ path, text: words }) => {
    const h = { path, writer: handoverWriter(words) };
    const item = handoverItem(h.path);
    // where only an earlier list's sessions name its writer, the step rests on those, and says so (door.earlierSessions)
    if (!(h.writer && (sessionsNamed(door, h.writer).length || door.earlierSessions().some((x) => x.session.session === h.writer))) && !item) return; // J16: named by no session's lines and no item in its path
    const by = idx.addedBy(h.path);
    const w = writtenBy(by);
    // A handover is a finished record, so it stands where its path names the item, or where the commit that added it or its
    // session's own commits touch a piece of work, whether or not that session has ended (AC51): marked reconstructed with
    // those commits as its support (AC2)
    const own = item ? [] : [...new Set([by, ...(h.writer ? door.ask(`s ${h.writer}`, 'c') : [])])].filter((c) => c && itemsOf(filesOf(c)).length);
    const title = (String(words).split('\n')[0] || '').replace(/^#+\s*/, '');
    events.push(makeEvent(door, {
      kind: 'handover', sourceId: h.path, source: fileSource(door, h.path), title,
      state: 'done', word: stateWord('done'),
      who: ROLE_ID, writer: `agent ${ROLE_ID}`,
      recorded_at: w.recorded_at, piece: item || NR,
      session: h.writer ? { id: h.writer, from: 'session lines' } : NR,
      reconstructed: own.length > 0, supported_by: own.map((c) => `https://github.com/${repo}/commit/${c.sha}`),
    }));
  });
  return { events, sessions };
}

// ---------- the sessions a list drawn earlier holds, by their files (S-027) ----------
const byFile = new WeakMap(); // a built list -> its sessions by file
/** The sessions a built list ({ events, sessions or sessionsSoFar }) holds: path -> { path, line, session }, as `sessions_held` takes them. */
export function sessionFilesOf(value) {
  if (!value || !Array.isArray(value.events)) return new Map();
  if (byFile.has(value)) return byFile.get(value);
  const held = new Map((value.sessions || value.sessionsSoFar || []).map((s) => [s.session, s]));
  const out = new Map();
  for (const e of value.events) {
    const session = e.kind === 'session start' && e.session ? held.get(e.session.id) : null;
    const at = session ? /^(.+):(\d+)@/.exec(e.source) : null;
    if (at) out.set(at[1], { path: at[1], line: Number(at[2]), session });
  }
  byFile.set(value, out);
  return out;
}
/**
 * Whether a list says of a session file, not read on this device, all there is to say: its session had ended, and the file on
 * main (`tree`) is still the one the list's ready-made set was made from (`shas`, path -> fingerprint, from main's tree at
 * the set's commit). One still open, changed since (it may have been opened again) or new is to be read.
 */
export function endedInList(value, shas, tree, path) {
  const h = shas ? sessionFilesOf(value).get(path) : null;
  const e = h ? tree.get(path) : null;
  return Boolean(e && e.sha && e.sha === shas[path] && h.session.ended_at !== null);
}

// ---------- what a project's list holds (AC50, AC51): one rule for the list and the bell ----------
const list_ = (v) => (Array.isArray(v) ? v : []);
export const SESSION_ITEMS = new Set(['session start', 'handover']);
export const sessionIdOf = (e) => (e && e.session && e.session !== NR ? e.session.id : null);
/** The sessions placed in this project (AC51): a start item placed by its commits, or a session whose own record names it. */
export function placedSessions(events, sessions) {
  const evs = list_(events);
  const project = evs.length ? evs[0].project : null;
  const short = (r) => String(r).slice(String(r).lastIndexOf('/') + 1);
  const out = new Set(evs.filter((e) => e.kind === 'session start' && e.reconstructed === true).map(sessionIdOf).filter(Boolean));
  // a session whose own record names its piece of work (J16's `projects`, batch 1's `project`) is placed in the project
  // its lines are kept in, the one its start belongs to
  const named = new Set(list_(sessions).filter((s) => s && Array.isArray(s.projects) && s.projects.length).map((s) => s.session));
  for (const e of evs) if (e.kind === 'session start' && named.has(sessionIdOf(e))) out.add(sessionIdOf(e));
  for (const s of list_(sessions)) {
    if (s && Array.isArray(s.projects) && project && s.projects.some((x) => typeof x === 'string' && short(x) === short(project))) out.add(s.session);
  }
  return out;
}
const listed = new WeakMap(); // an events list -> { sessions, value }, so a minute's redraw does not work it out again
/**
 * A project's events its list holds: every one but a session's start that is placed in no project (AC51: "otherwise in no
 * project's list"; an open session's, S-025 AC8) and a handover nothing places. The bell lists and counts these alone, so
 * a tap on an entry lands on its row (AC50).
 */
export function listedEvents(events, sessions) {
  if (!Array.isArray(events)) return [];
  const hit = listed.get(events);
  if (hit && hit.sessions === sessions) return hit.value;
  const placed = placedSessions(events, sessions);
  const value = events.filter((e) => e && (!SESSION_ITEMS.has(e.kind) || e.reconstructed === true || placed.has(sessionIdOf(e))
    || (e.kind === 'handover' && e.piece !== NR)));
  listed.set(events, { sessions, value });
  return value;
}
