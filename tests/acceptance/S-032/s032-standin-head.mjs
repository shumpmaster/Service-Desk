// The proof's head: what S-032 J1 says it holds, made from a whole list, in the plainest way, and the same with one
// fault. Used by the proof's maker, its weekly script and its page. Check author. No model for the build. Not a test
// file.
import zlib from 'node:zlib';

export const FAULTS = {
  nine: 'nine rows on each side of a waiting step, not ten', 'no-waits': 'nothing older is taken along', 'no-folded': 'a row comes without its folded steps', 'two-hundred': 'the newest 200 steps', 'false-count': 'a count is one too high', 'false-lane': 'a lane is one row off', retold: 'a step is told in other words',
  always: 'every list gets a head', 'at-120': 'one of 120 KB does', 'too-big': 'nothing holds the head under 200 KB', 'no-fewer': 'too large for 300 steps, it gives up at once', unproven: 'the job doesn\'t compare the head with the list', quiet: 'it leaves the head out and says nothing', dies: 'it ends the job instead', against: 'the maker\'s comparison passes over the head',
  'wk-blind': 'the weekly check is shown the true file, whatever is on the release', 'cut-rest': 'the rest of the file lacks a step', 'no-break': 'no line break', 'late-names': 'the names come after the head', 'two-breaks': 'more than one line break',
};
const F = globalThis.process ? process.env.S032_DESK : null;
export const time = (e) => (Date.parse(e.occurred_at) || Date.parse(e.recorded_at)); const say = (e) => e.id;
export const order = (events) => [...events].sort((a, b) => time(b) - time(a) || (say(a) < say(b) ? 1 : -1)); // newest first
const LEVEL = /^\d+(\.\d+){0,2}(?=\.\d+$)/;
export const levelOf = (e) => { const m = String(e.number).match(LEVEL); return m ? m[0] : null; };
// What each step is folded into: the merge that brought it, or the step its number stands under.
export function parents(events) { const ids = new Set(events.map((e) => e.id)); const no = new Map(events.map((e) => [String(e.number), e.id])); return new Map(events.map((e) => { const p = ids.has(e.rolls_into) ? e.rolls_into : no.get(String(e.number).replace(/\.\d+$/, '')); return [e.id, p && p !== e.id ? p : null]; })); }
// The whole list's own facts, which no part of it can tell.
export function facts(v) {
  const P = parents(v.events); const counts = {}; for (const e of v.events) for (let l = levelOf(e); l; l = l.includes('.') ? l.replace(/\.\d+$/, '') : null) counts[l] = (counts[l] || 0) + 1; const rows = order(v.events.filter((e) => !P.get(e.id))); return { counts, height: 40 + 30 * Object.keys(counts).length, lanes: Object.fromEntries(Object.keys(counts).sort().map((l, i) => [l, i])), total: rows.length }; }
export function headOf(list, newest = 300) {
  if (F === 'two-hundred') newest = Math.min(newest, 200);
  const v = list.built.value; const P = parents(v.events); const rows = order(v.events.filter((e) => !P.get(e.id))); const at = new Map(rows.map((e, i) => [e.id, i])); const under = new Map(); for (const e of v.events) { const p = P.get(e.id); if (p) { if (!under.has(p)) under.set(p, []); under.get(p).push(e); } } const keep = new Set(); const side = F === 'nine' ? 9 : 10;
  const size = (e) => 1 + (under.get(e.id) || []).reduce((n, x) => n + size(x), 0); for (let i = 0, n = 0; i < rows.length && (n < newest || i < 20); i += 1) { keep.add(i); n += size(rows[i]); } if (F !== 'no-waits') for (const e of rows) if (e.waits_on_owner) for (let i = Math.max(0, at.get(e.id) - side); i <= Math.min(rows.length - 1, at.get(e.id) + side); i += 1) keep.add(i);
  const events = []; const add = (e) => { events.push(e); if (F !== 'no-folded') for (const x of under.get(e.id) || []) add(x); }; const idx = [...keep].sort((a, b) => a - b); for (const i of idx) add(rows[i]);
  const spans = []; for (const i of idx) { const l = spans.at(-1); if (l && l[1] === i - 1) l[1] = i; else spans.push([i, i]); }
  const plans = Object.fromEntries(Object.entries(v.plans).map(([k, t]) => [k, (t.match(/^# .*\n|^## 3\.[\s\S]*?(?=^## 4\.)/gm) || []).join('')])); const f = facts(v); if (F === 'false-count') for (const k of Object.keys(f.counts)) f.counts[k] += 1; if (F === 'false-lane') for (const k of Object.keys(f.lanes)) f.lanes[k] += 1;
  if (F === 'retold') events[4] = { ...events[4], title: `${events[4].title}.` };
  const ids = new Set(events.map((e) => e.id)); const used = new Set(events.map((e) => e.session && e.session.id)); const last = [...v.sessions].sort((a, b) => Date.parse(b.ended_at) - Date.parse(a.ended_at))[0]; const sessions = v.sessions.filter((x) => used.has(x.session) || x === last || !Date.parse(x.ended_at)); const offMain = (v.offMain || []).filter((x) => ids.has(x));
  return { built: { value: { ...v, events, plans, sessions, offMain } }, later: list.later, facts: { ...f, spans } };
}
// Whether a head says what its list says: the job's own proof, before a file goes up.
export function proven(head, list) {
  const v = list.built.value; const P = parents(v.events); const all = new Map(v.events.map((e) => [e.id, JSON.stringify(e)])); const got = new Set(head.built.value.events.map((e) => e.id)); const J = JSON.stringify; const f = facts(v); const rows = order(v.events.filter((e) => !P.get(e.id)));
  if (head.built.value.events.some((e) => all.get(e.id) !== J(e))) return false; const { spans, ...rest } = head.facts; if (J(rest) !== J(f)) return false; if (v.events.some((e) => got.has(P.get(e.id)) && !got.has(e.id))) return false;
  const want = spans.flatMap(([a, b]) => rows.slice(a, b + 1).map((e) => e.id)); return J(want) === J(head.built.value.events.filter((e) => !P.get(e.id)).map((e) => e.id));
}
const NAMES = ['kind', 'project', 'version', 'commit', 'made_at', 'run', 'part'];
export const gz = (t) => zlib.gzipSync(t);
// The list's file, with its head where it needs one and it is proven. `make`: headOf, or the check's own fault over it.
export function file(list, make = headOf, tell = () => {}) {
  const plain = JSON.stringify(list); const whole = gz(plain); if (whole.length < (F === 'always' ? 0 : F === 'at-120' ? 120e3 : 150e3)) return whole; const names = Object.fromEntries(NAMES.filter((k) => k in list).map((k) => [k, list[k]]));
  for (const n of [300, 200, 120, 60, 40, 20]) {
    const head = make(list, n); const line = `${JSON.stringify(names).slice(0, -1)},"head":${JSON.stringify(head)}`; if (gz(line).length > (F === 'too-big' ? 1e9 : 200e3 - 500)) { if (F === 'no-fewer') break; continue; }
    if (!['unproven', 'no-folded', 'retold', 'false-count', 'false-lane'].includes(F) && !proven(head, list)) { if (F !== 'quiet') tell('The head differs from the whole list, so this file has none.'); if (F === 'dies') process.exit(1); return whole; }
    const rest = Object.fromEntries(Object.entries(list).filter(([k]) => !(k in names))); if (F === 'cut-rest') rest.built = { ...rest.built, value: { ...rest.built.value, events: rest.built.value.events.slice(0, -1) } };
    const t = F === 'no-break' ? `${line},${JSON.stringify(rest).slice(1)}` : F === 'late-names' ? `{"head":${JSON.stringify(head)},\n${JSON.stringify(list).slice(1)}` : F === 'two-breaks' ? `${line},\n${JSON.stringify(rest, null, 1).slice(1)}` : `${line},\n${JSON.stringify(rest).slice(1)}`; return gz(t);
  }
  if (F !== 'quiet') tell('The head would pass 200 KB, so this file has none.'); if (F === 'dies') process.exit(1); return whole;
}
