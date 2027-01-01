// S-038: a project's steps, each with all its row draws from beside it, so that two readings can be held against each other
// (specs/S-038.md, AC3). Made through the door, so its notes say what the row rests on; or from a list already built. Pure.
//
// A drawn step is { e, place, session, listed, off, opens, said }: the step; its phase, milestone and sprint by name; the
// session behind a session's start or a handover; whether it has a row; whether a merge went into another branch; the text its
// card opens; and the owner's own words.
import { readProject } from './eventreader.js';
import { listedEvents, sessionsNamed, sessionsOfHandover } from './sessionevents.js';
import { handoverOf, ownerWordsOf } from './recordwords.js';

const SESSION_ITEMS = new Set(['session start', 'handover']);
/** The latest of a step's times, in ms; 0 where it has none. */
export const lastTimeOf = (e) => Math.max(...[e.occurred_at, e.recorded_at].map((x) => Date.parse(x)).filter(Number.isFinite), 0);

/** The name a milestone has in the first of some plans that gives it one (tl-page.js planNames), or null. */
const NAMES = new WeakMap(); // by the plans they stand in, which one list's steps share
function milestoneName(files, code) {
  if (NAMES.has(files)) return NAMES.get(files).get(code) ?? null;
  const names = new Map(); NAMES.set(files, names);
  for (const path of Object.keys(files).sort()) {
    const text = String(files[path]); const a = text.indexOf('## 3.'); if (a < 0) continue; const b = text.indexOf('## 4.', a + 1);
    for (const m of text.slice(a, b < 0 ? undefined : b).matchAll(/^- (.*?) \((M[0-9A-Z]+)\) · (.*)$/gm)) if (!names.has(m[2]) && !/ · dropped\b/.test(m[3])) names.set(m[2], m[1].trim());
  }
  return names.get(code) ?? null;
}
/** Where a step stands, by the levels its number names: { phase, milestone, sprint }, a milestone and a sprint by their codes. */
function placer(levels) {
  const by = new Map(levels.map((l) => [l.number, l]));
  return (e) => {
    const parts = e.number == null ? [] : String(e.number).split('.'); const out = { phase: null, milestone: null, sprint: null };
    for (let i = 1; i < parts.length; i += 1) { const l = by.get(parts.slice(0, i).join('.')); if (l) out[l.item] = l.item === 'phase' ? l.phase : l.code; }
    return out;
  };
}

/** The steps behind a door, by id, in the reader's order: `now` in ms. With `turns`, those that change with time alone are named in it. */
export function drawnThrough(door, now, turns = null) {
  const levels = []; const offMain = [];
  const r = readProject(door, { now: new Date(now).toISOString() }, { levels, offMain, ...(turns ? { turns } : {}) });
  const off = new Set(offMain); const place = placer(levels); const out = new Map();
  const files = new Proxy({}, { get: (_, path) => door.text(path) });
  for (const e of r.events) {
    const x = { e, place: place(e), session: null, listed: true, off: off.has(e.id), opens: null, said: null };
    door.on(e, () => {
      const id = e.session && e.session.id ? e.session.id : null; const named = id && SESSION_ITEMS.has(e.kind) ? sessionsNamed(door, id).map((s) => s.session) : [];
      if (e.kind === 'session start') x.session = named[0] || null;
      if (SESSION_ITEMS.has(e.kind)) { const start = e.kind === 'handover' && id ? door.stepOf(`${door.project}/session start/${id}`) : null; x.listed = listedEvents([start, e].filter(Boolean), named).includes(e); }
      if (e.kind === 'handover') { const h = handoverOf(e, named.length ? named : sessionsOfHandover(door, e.source.slice(0, e.source.lastIndexOf('@'))).map((s) => s.session)); x.session = h.session; x.opens = h.path ? files[h.path] ?? null : null; }
      if (x.place.milestone) x.place.name = milestoneName(Object.fromEntries(door.ask(`ms ${x.place.milestone}`, 'f').map((f) => [f.path, f.text])), x.place.milestone);
      x.said = ownerWordsOf(e, files);
    });
    out.set(e.id, x);
  }
  return Object.assign(out, { events: r.events, sessions: r.sessions, levels, offMain });
}

/** The same from a list as built (`value`: { events, sessions, levels, offMain, plans }); what a card opens and the owner's words only where `files` holds the text; of the steps `only` alone, where it is given. */
export function drawnIn(value, files = {}, only = null) {
  const plans = value.plans || {};
  const off = new Set(value.offMain); const place = placer(value.levels); const sessions = value.sessions || value.sessionsSoFar || []; const shown = new Set(listedEvents(value.events, sessions)); const out = new Map();
  for (const e of value.events) {
    if (only && !only.has(e.id)) continue;
    const x = { e, place: place(e), session: null, listed: SESSION_ITEMS.has(e.kind) ? shown.has(e) : true, off: off.has(e.id), opens: null, said: ownerWordsOf(e, files) };
    if (e.kind === 'session start') x.session = sessions.find((s) => s.session === e.session.id) || null;
    if (e.kind === 'handover') { const h = handoverOf(e, sessions); x.session = h.session; x.opens = h.path ? files[h.path] ?? null : null; }
    if (x.place.milestone) x.place.name = milestoneName(plans, x.place.milestone);
    out.set(e.id, x);
  }
  return out;
}

/** A drawn step's words, marks and place, without its number and with main's commit taken out of its addresses; `opens` and `said` apart, as a list alone has no texts. */
export function wordsOf(x, main) {
  const { number, ...e } = x.e; const { place, session, listed, off } = x;
  return JSON.stringify([e, place, session, listed, off]).split(`@${main}`).join('@MAIN').split(`/blob/${main}/`).join('/blob/MAIN/');
}
/** The files whose texts a row or its card takes from beside the step: the step's own record, and the handover its card opens. */
export function textsOf(x) {
  const path = (s) => (typeof s !== 'string' || s.startsWith('https://') ? null : s.slice(0, s.lastIndexOf('@')).replace(/#.*$/, '').replace(/:\d+(-\d+)?$/, ''));
  return [path(x.e.source), x.e.kind === 'handover' && x.session ? x.session.handover : null].filter((p) => typeof p === 'string');
}

/**
 * A list with the newer steps built beside it (`newer`: drawn steps, newest.js): each under the part of its name, after what
 * stands there, for the part's own numbers are only right in the whole reading. A part the list lacks comes last in its own.
 */
export function withNewer(value, steps) {
  // one of a part whose name the list has otherwise, or that has no row, waits for the whole reading
  const newer = steps.filter((x) => x.listed && (!x.place.milestone || milestoneName(value.plans || {}, x.place.milestone) === (x.place.name ?? null)));
  if (!newer.length) return value;
  const levels = [...value.levels]; const parts = (s) => String(s).split('.'); const top = new Map(); // a part's number -> the last one used in it
  const use = (num) => { const p = parts(num); const at = p.slice(0, -1).join('.'); top.set(at, Math.max(top.get(at) || 0, Number(p[p.length - 1]))); };
  for (const l of levels) use(l.number); for (const e of value.events) if (e.number != null) use(e.number);
  const next = (at) => { top.set(at, (top.get(at) || (at ? 0 : 4)) + 1); return `${at ? `${at}.` : ''}${top.get(at)}`; }; // the four phases' numbers are theirs
  const events = newer.map(({ e, place }) => {
    if (e.number == null) return e; const depth = parts(e.number).length; const project = e.project; let at = '';
    const under = (item, code, more) => {
      let l = levels.find((x) => x.item === item && x.number.startsWith(at ? `${at}.` : '') && parts(x.number).length === (at ? parts(at).length : 0) + 1 && (item === 'phase' ? x.phase : x.code) === code);
      if (!l) { l = { project, item, number: item === 'phase' ? parts(e.number)[0] : next(at), phase: place.phase, code: item === 'phase' ? null : code, ...more }; levels.push(l); }
      at = l.number;
    };
    if (depth > 1) under('phase', place.phase); if (depth > 2) under('milestone', place.milestone); if (depth > 3) under('sprint', place.sprint, { milestone: place.milestone });
    return { ...e, number: next(at) };
  });
  const said = new Map(newer.filter((x) => x.session).map((x) => [x.session.session, x.session])); const whole = value.sessions || value.sessionsSoFar || [];
  const sessions = said.size ? [...whole.map((s) => said.get(s.session) || s), ...[...said.values()].filter((s) => !whole.some((x) => x.session === s.session))] : whole;
  return { ...value, levels, events: [...value.events, ...events], offMain: [...value.offMain, ...newer.filter((x) => x.off).map((x) => x.e.id)], ...(value.sessions ? { sessions } : { sessionsSoFar: sessions }) };
}
/** Which of the steps `ok`, drawn early from `was`, the whole reading `is` has otherwise or lacks: their ids. `heads`: main's commits an early row may name, and the reading's own. */
export function putRight(ok, was, is, heads, head) {
  const [a, b] = [drawnIn(was, {}, ok), drawnIn(is, {}, ok)]; const say = (x) => heads.reduce((s, h) => s.split(`@${h}`).join('@MAIN').split(`/blob/${h}/`).join('/blob/MAIN/'), wordsOf(x, head));
  return [...ok].filter((id) => a.has(id) && (!b.has(id) || say(a.get(id)) !== say(b.get(id))));
}
