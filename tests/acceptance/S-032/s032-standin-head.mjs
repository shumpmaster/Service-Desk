// The proof's head: what S-032 J1 says it holds, made from a whole list, in the plainest way, and the same with one
// fault. Used by the proof's maker, its weekly script and its page. Check author. No model for the build. Not a test
// file.
import zlib from 'node:zlib';

export const FAULTS = {
  nine: 'nine rows on each side of a waiting step, not ten', 'no-waits': 'nothing older is taken along', 'no-marks': 'the ten marks on the map on each side of it are not', 'no-folded': 'a row comes without its folded steps', 'two-hundred': 'the newest 200 steps', 'false-count': 'a count is one too high', 'false-lane': 'a lane is one row off', retold: 'a step is told in other words',
  always: 'every list gets a head', 'at-120': 'one of 120 KB does', 'too-big': 'nothing holds the head under 200 KB', 'no-fewer': 'too large for 300 steps, it gives up at once', 'no-floor': 'a newest row with 300 steps in it is all it takes', 'lanes-unproven': 'the job doesn\'t compare the lanes\' rows', 'height-unproven': 'nor the map\'s height', 'prints-only': 'it says so, but not in the job\'s summary', unproven: 'the job doesn\'t compare the head with the list', quiet: 'it leaves the head out and says nothing', dies: 'it ends the job instead', against: 'the maker\'s comparison passes over the head',
  // of the page (s032-standin-page.mjs)
  'no-head': 'the page waits for the whole list', 'silent-gap': 'no line says that steps are missing', 'silent-fold': 'none says so in a milestone', 'false-gap': 'one says so where nothing is missing', 'part-count': 'counts are of the steps that are there', 'short-map': 'the map is as tall as the head makes it', 'map-nobreak': 'the map has no break', 'lane-off': 'marks stand a row off', 'offline-words': 'the line says "loading" with no connection', filter: 'the filter is there at once', 'no-filter': 'it doesn\'t come with the whole list either', pale: 'a head\'s rows look other than the whole list\'s', 'ungreys-late': 'the rows lose their grey 25 seconds later, the file still not in', ungreys: 'the head\'s rows are not greyed',
  lost: 'a step not loaded yet "could not be found"', unnamed: 'the line doesn\'t name the step', 'no-card': 'a step with a card gets the line', 'lands-now': 'the asked-for step never takes the pointer', grabs: 'it takes it though the owner has scrolled', 'pill-dead': 'a phase tapped goes nowhere', 'no-ahead': 'what lies ahead is not there', 'plan-whole': 'a plan opened says nothing of the rest', 'none-worked': 'the sessions sheet says none has worked here', 'empty-lie': 'a milestone whose steps are still loading says it has none', 'needs-from-file': 'what waits is counted from the head', 'sessions-whole': 'the sessions sheet says nothing of the rest',
  'bell-counts': 'the bell counts from a head', 'home-counts': 'home does', 'marks-all': 'Mark as seen marks this project too', 'reads-wait': 'the desk\'s own reads wait for the whole file', 'reads-first': 'they don\'t wait for the first rows',
  'two-draws': 'the whole list lands in two draws', 'jumps-land': 'the row at the pointer moves as it lands', shuts: 'folds shut as it lands', 'shuts-sheet': 'an open sheet goes as it lands', 'map-slips': 'the map goes back to its start as it lands',
  'head-names': 'a head\'s names are not checked', again: 'a head is drawn more than once', 'stop-blind': 'the stop record is not looked at', 'keeps-bad': 'a refused file\'s rows stay', sixty: 'unchecked rows go after 60 seconds', 'no-limit': 'they never go', 'limit-offline': 'time with no connection isn\'t counted', 'limit-hidden': 'time hidden is', 'gives-up': 'the file is let go when the 90 seconds end', 'early-reading': 'today\'s reading starts after 30 seconds though a head is drawn', 'keeps-head': 'a head is kept on the device', 'log-whole': 'the log gives the whole list\'s time', 'stall-blank': 'the rows go when the file stalls', 'no-reason': 'the page\'s line doesn\'t say why', 'newest-lost': 'when the set is gone the newest is not asked for',
  'wk-blind': 'the weekly check is shown the true file, whatever is on the release', 'cut-rest': 'the rest of the file lacks a step', 'no-break': 'no line break', 'late-names': 'the names come after the head', 'two-breaks': 'more than one line break',
};
const F = process.env.S032_DESK;
export const time = (e) => (Date.parse(e.occurred_at) || Date.parse(e.recorded_at)); const say = (e) => e.id;
export const order = (events) => [...events].sort((a, b) => time(b) - time(a) || (say(a) < say(b) ? 1 : -1)); // newest first
const LEVEL = /^\d+(\.\d+){0,2}(?=\.\d+$)/;
export const levelOf = (e) => { const m = String(e.number).match(LEVEL); return m ? m[0] : null; };
export const phaseOf = (e) => (/^\d+\.\d+\./.test(String(e.number)) ? String(e.number).split('.')[0] : null); // only what stands under a phase is on its map
// What each step is folded into: the merge that brought it, or the step its number stands under.
export function parents(events) { const ids = new Set(events.map((e) => e.id)); const no = new Map(events.map((e) => [String(e.number), e.id])); return new Map(events.map((e) => { const p = ids.has(e.rolls_into) ? e.rolls_into : no.get(String(e.number).replace(/\.\d+$/, '')); return [e.id, p && p !== e.id ? p : null]; })); }
// The whole list's own facts, which no part of it can tell.
export function facts(v) {
  const P = parents(v.events); const counts = {}; for (const e of v.events) for (let l = levelOf(e); l; l = l.includes('.') ? l.replace(/\.\d+$/, '') : null) counts[l] = (counts[l] || 0) + 1; const rows = order(v.events.filter((e) => !P.get(e.id))); return { counts, height: 40 + 30 * Object.keys(counts).length, lanes: Object.fromEntries(Object.keys(counts).sort().map((l, i) => [l, i])), total: rows.length, sizes: rows.reduce((o, e) => { const b = boxOf(e); o[b] = (o[b] || 0) + 1; return o; }, {}) }; }
// Where a row stands in the list: in its milestone, or outside all. Its seat there, from the oldest.
export const boxOf = (e) => (phaseOf(e) ? levelOf(e) : 'top');
export function seatsOf(rows) { const n = {}; return Object.fromEntries([...rows].reverse().map((e) => { const b = boxOf(e); n[b] = (n[b] || 0) + 1; return [e.id, n[b] - 1]; })); }
export function headOf(list, newest = 300) {
  if (F === 'two-hundred') newest = Math.min(newest, 200);
  const v = list.built.value; const P = parents(v.events); const rows = order(v.events.filter((e) => !P.get(e.id))); const at = new Map(rows.map((e, i) => [e.id, i])); const under = new Map(); for (const e of v.events) { const p = P.get(e.id); if (p) { if (!under.has(p)) under.set(p, []); under.get(p).push(e); } } const keep = new Set(); const side = F === 'nine' ? 9 : 10;
  const size = (e) => 1 + (under.get(e.id) || []).reduce((n, x) => n + size(x), 0); for (let i = 0, n = 0; i < rows.length && (n < newest || (i < 20 && F !== 'no-floor')); i += 1) { keep.add(i); n += size(rows[i]); } if (F !== 'no-waits') for (const e of rows) if (e.waits_on_owner) for (let i = Math.max(0, at.get(e.id) - side); i <= Math.min(rows.length - 1, at.get(e.id) + side); i += 1) keep.add(i);
  if (F !== 'no-waits' && F !== 'no-marks') { const ph = rows.map((e, i) => [phaseOf(e), i]).filter(([p]) => p); const by = {}; for (const [p, i] of ph) (by[p] ||= []).push(i); for (const e of rows) if (e.waits_on_owner && phaseOf(e)) { const l = by[phaseOf(e)]; const k = l.indexOf(at.get(e.id)); for (const i of l.slice(Math.max(0, k - 10), k + 11)) keep.add(i); } }
  const events = []; const add = (e) => { events.push(e); if (F !== 'no-folded') for (const x of under.get(e.id) || []) add(x); }; const idx = [...keep].sort((a, b) => a - b); for (const i of idx) add(rows[i]);
  const spans = []; for (const i of idx) { const l = spans.at(-1); if (l && l[1] === i - 1) l[1] = i; else spans.push([i, i]); }
  const plans = Object.fromEntries(Object.entries(v.plans).map(([k, t]) => [k, (t.match(/^# .*\n|^## 3\.[\s\S]*?(?=^## 4\.)/gm) || []).join('')])); const f = facts(v); if (F === 'false-count') for (const k of Object.keys(f.counts)) f.counts[k] += 1; if (F === 'false-lane') for (const k of Object.keys(f.lanes)) f.lanes[k] += 1;
  if (F === 'retold') events[4] = { ...events[4], title: `${events[4].title}.` };
  const ids = new Set(events.map((e) => e.id)); const used = new Set(events.map((e) => e.session && e.session.id)); const last = [...v.sessions].sort((a, b) => Date.parse(b.ended_at) - Date.parse(a.ended_at))[0]; const sessions = v.sessions.filter((x) => used.has(x.session) || x === last || !Date.parse(x.ended_at)); const offMain = (v.offMain || []).filter((x) => ids.has(x));
  return { built: { value: { ...v, events, plans, sessions, offMain } }, later: list.later, facts: { ...f, spans, marks: order(v.events.filter(phaseOf)).reverse().map((e, i) => (ids.has(e.id) ? i : -1)).filter((i) => i >= 0), seats: Object.fromEntries(Object.entries(seatsOf(rows)).filter(([id]) => ids.has(id))) } };
}
// Whether a head says what its list says: the job's own proof, before a file goes up.
const J0 = JSON.stringify;
export function proven(head, list) {
  const v = list.built.value; const P = parents(v.events); const all = new Map(v.events.map((e) => [e.id, JSON.stringify(e)])); const got = new Set(head.built.value.events.map((e) => e.id)); const J = JSON.stringify; const f = facts(v); const rows = order(v.events.filter((e) => !P.get(e.id)));
  if (head.built.value.events.some((e) => all.get(e.id) !== J(e))) return false; const { spans, seats, marks, ...rest } = head.facts; const S = seatsOf(rows); const M = order(v.events.filter(phaseOf)).reverse().map((e) => e.id); const mine = order(head.built.value.events.filter(phaseOf)).reverse().map((e) => e.id); if (J0(marks.map((i) => M[i])) !== J0(mine)) return false; if (Object.keys(seats).some((id) => seats[id] !== S[id])) return false; if (F === 'lanes-unproven') rest.lanes = f.lanes; if (F === 'height-unproven') rest.height = f.height; if (J(rest) !== J(f)) return false; if (v.events.some((e) => got.has(P.get(e.id)) && !got.has(e.id))) return false;
  const want = spans.flatMap(([a, b]) => rows.slice(a, b + 1).map((e) => e.id)); return J(want) === J(head.built.value.events.filter((e) => !P.get(e.id)).map((e) => e.id));
}
export const NAMES = ['kind', 'project', 'version', 'commit', 'made_at', 'run', 'part'];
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
