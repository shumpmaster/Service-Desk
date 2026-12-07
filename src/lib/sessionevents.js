// The reader of the Chief of Staff's session lines and the handovers (spec S-020, J16 :720 and J1's
// session start and handover kinds, :554 and :704; AC49, AC51, AC59). Pure: it reads only the files a
// read got (sessions/chief-of-staff/<session id>.jsonl and docs/handoff/*.md on main).
//
// What it hands on per session is J16's object, every field present; the fields the batch 1 records
// will hold (`name` from S1, `projects`, `started_from`, `handover_needed`, `context_share`, `tokens`)
// are `not recorded` until those records exist (J17): no field is guessed (AC1).
//  - A start line with no end line: the session is at work, `ended_at` null; a session with an end line
//    and no handover file: no handover event (J1, awkward cases).
//  - A handover is joined to its session by the session id the file names as its writer on line 3
//    ("Written by the Chief of Staff (<session id>) …"; README open point 14). A handover file no
//    session's lines name is an event only where its path names the item (J16's awkward case), its piece
//    of work that item (README open point 11: `p002` names P-002).
//  - `helpers` are the session's `helper` lines as they record them; none recorded is an empty list.

import { NR, map, list, makeEvent, commitIndex, commitInfo, writtenBy, fileSource, itemOfPath } from './eventbase.js';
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

/** `{ events, sessions }` for the session lines and handovers of every project of a read. */
export function readSessions(input) {
  const events = [];
  const sessions = [];
  for (const p of (input && input.projects) || []) {
    const r = readProjectSessions(p);
    events.push(...r.events);
    sessions.push(...r.sessions);
  }
  return { events, sessions };
}

function readProjectSessions(p) {
  const repo = p.project; // J1's `project`: the repository as the read names it (`<owner>/<repo>`)
  const files = map(p.files);
  const idx = commitIndex(p);
  const events = [];
  const sessions = [];
  const handovers = Object.keys(files).filter((k) => /^docs\/handoff\/[^/]+\.md$/.test(k)).sort()
    .map((path) => ({ path, writer: handoverWriter(files[path]) }));
  const lineFiles = Object.keys(files).filter((k) => /^sessions\/chief-of-staff\/[^/]+\.jsonl$/.test(k)).sort();
  const named = new Set();

  for (const path of lineFiles) {
    const ls = jsonLines(files[path]);
    const start = ls.find((l) => l.event === 'start');
    if (!start || !start.session) continue;
    const id = String(start.session);
    named.add(id);
    const end = ls.filter((l) => l.event === 'end' && l.session === id).pop() || null;
    const helpers = ls.filter((l) => l.event === 'helper').map((l) => ({
      role: l.role === undefined ? NR : l.role,
      started: l.started || NR,
      ended: l.ended || NR,
      reported: l.reported && typeof l.reported === 'object' ? l.reported : NR,
    }));
    const mine = handovers.filter((h) => h.writer === id);
    const usage = end && end.usage && typeof end.usage === 'object' ? end.usage : null;
    // tokens and context share only where the usage fields hold numbers (AC1): blank fields are not recorded.
    const tok = usage ? ['input_tokens', 'output_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens'].map((k) => num(usage[k])) : [];
    const tokens = tok.length && tok.every((x) => x !== null) ? tok.reduce((a, b) => a + b, 0) : NR;
    const peak = usage ? num(usage.context_peak) : null;
    const windowSize = usage ? num(usage.context_window) : null;
    sessions.push({
      session: id,
      role: SESSION_ROLE,
      started_at: start.time || NR,
      ended_at: end ? (end.time || NR) : null,
      doing: typeof start.doing === 'string' && start.doing.trim() ? start.doing : NR, // a blank `doing` is not recorded (AC1)
      name: NR, // the batch 1 record for S1, which does not exist yet (J17)
      projects: NR, // the batch 1 record for T32, which does not exist yet; the start event carries AC51's placement
      started_from: NR,
      handover: mine.length ? mine[mine.length - 1].path : null,
      handover_needed: NR,
      context_share: peak !== null && windowSize ? peak / windowSize : NR,
      tokens,
      helpers,
    });
    const w = writtenBy(idx.addedBy(path));
    // AC51 (specs/S-020.md:448), AC2: until a session's own record names its project, it is placed in a
    // project only where its own commits (by their `Agent-Session:` trailer) touch that project's piece of
    // work, marked reconstructed with those commits as its support; its own session lines and handovers
    // are no piece of work.
    const own = idx.all().filter((c) => {
      const i = commitInfo(c);
      return String(i.tr['Agent-Session'] || '').trim().split('/')[0] === id
        && list(c.files).some((f) => f && workItem(f.filename));
    });
    const items = [...new Set(own.flatMap((c) => list(c.files).map((f) => f && workItem(f.filename)).filter(Boolean)))].sort();
    events.push(makeEvent(repo, {
      kind: 'session start', sourceId: id, source: fileSource(p, path, start._line),
      title: typeof start.doing === 'string' && start.doing.trim() ? start.doing : NR,
      state: end ? 'done' : 'running', word: stateWord(end ? 'done' : 'running'),
      who: ROLE_ID, writer: `agent ${ROLE_ID}`,
      occurred_at: start.time || NR, recorded_at: w.recorded_at,
      session: { id, from: 'session lines' },
      piece: items.length === 1 ? items[0] : NR,
      reconstructed: own.length > 0,
      supported_by: own.map((c) => `https://github.com/${repo}/commit/${c.sha}`),
      links: mine.map((h) => fileSource(p, h.path)),
    }));
  }

  for (const h of handovers) {
    const item = handoverItem(h.path);
    if (!(h.writer && named.has(h.writer)) && !item) continue; // J16: named by no session's lines and no item in its path
    const w = writtenBy(idx.addedBy(h.path));
    const title = (String(files[h.path]).split('\n')[0] || '').replace(/^#+\s*/, '');
    events.push(makeEvent(repo, {
      kind: 'handover', sourceId: h.path, source: fileSource(p, h.path), title,
      state: 'done', word: stateWord('done'),
      who: ROLE_ID, writer: `agent ${ROLE_ID}`,
      recorded_at: w.recorded_at, piece: item || NR,
      session: h.writer ? { id: h.writer, from: 'session lines' } : NR,
    }));
  }
  return { events, sessions };
}
