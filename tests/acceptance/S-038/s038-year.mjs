// The year ahead's "newest" (S-037 AC2, S-038 AC1): "its newest steps, those the head holds (300 at most)", 9 in 10 of them
// confirmed within 30 seconds on weak. Not the newest two weeks, which today's length is timed by. Check author, 30 December
// 2026, from specs/S-037.md:53-57 and specs/S-038.md:23. Not a test file; s038-year.test.mjs tries it.
//   Counted: the head's steps of the list's last two weeks. Not counted, and said in every report: the older steps the head
// carries round those that wait on the owner; the newest they aren't.
//   The page shows only of a drawn row whether it is confirmed, and draws some 20 of the head's 305. Where 9 in 10 of the
// drawn ones come too late, that is called a miss, though of the 305 it is no proof. If they come in time, that proves nothing
// of the others: it is met only when 9 in 10 of all that the head holds stood confirmed in time, and else NOT PROVEN, and red.
//   S-055 AC2: the 30 seconds alone, missed or not proven, are reported and don't stop S-038's merge.
//   A step is confirmed from the draw in which its row is marked (`data-checked`), under the head or the whole list alike. One
// that loses its mark while anything is still grey isn't confirmed any more.
import { stepsOf, time } from '../S-032/s032-file.mjs';
import { judge, mid, time as took } from './s038-judge.mjs';

// On weak alone: S-037 AC2's 30 seconds, and S-032 AC2's 7 for the first rows ("within the same 7 seconds").
export const yearLimits = (signal) => (signal === 'weak' ? { rows: 7, newest: 30 } : { newest: Infinity });
export const olderOfHead = (head, at) => stepsOf(head).length - newestOfHead(head, at).length;
export const newestOfHead = (head, at) => stepsOf(head).filter((e) => !(time(e) < Date.parse(at) - 14 * 864e5)).map((e) => e.id);
// In the page, at each draw: `t.year` = { seen: { id: when first drawn }, done: { id: when confirmed } }. `over`: all is confirmed, and the marks are gone with the last grey.
export const headed = (ids) => {
  const mine = new Set(ids); window.__s038Year = (t, now, over) => { const y = t.year ||= { seen: {}, done: {} }; for (const r of document.querySelectorAll('[data-k="tl-list"] [data-event]')) { const id = r.dataset.event; if (!mine.has(id)) continue; y.seen[id] ||= now; if (r.hasAttribute('data-checked')) y.done[id] ||= now; else if (!over) delete y.done[id]; } };
};
// `held`: how many of them the head holds. { drawn, early: how many were confirmed before all was, at: when 9 in 10 of the drawn stood confirmed (null: not before all was), sure: when 9 in 10 of all held did, first: the first one, before: how many before the whole list }
export function yearOf(t, held = 0) {
  const y = t.year || { seen: {}, done: {} }; const drawn = Object.keys(y.seen).length; const l = Object.values(y.done).sort((a, b) => a - b); const nine = (n) => (n && l[Math.ceil(n * 0.9 - 1e-9) - 1]) || null; return { drawn, early: l.length, at: nine(drawn), sure: nine(Math.max(held, drawn)), first: l[0] || null, before: l.filter((x) => !t.whole || x < t.whole).length };
}
// What a year's openings say, for s038-measure.mjs and s038-turns.mjs alike: { bad, is, rows, share, last }. An opening's `year`:
// { held, older, drawn, sure }, `sure` in seconds. `every`: all openings that were made, those too that don't count. `other`:
// what else went wrong in the run. S-055 excuses the 30 seconds and nothing else: not S-032's 7 seconds for the first rows,
// nor an opening whose rows, whole list or end of the grey never came, nor a timing that isn't true or is too short.
export function yearSays(list, signal, { other = [], every = list, faults = [] } = {}) {
  const weak = signal === 'weak'; const limits = yearLimits(signal); const j = judge(list, { limits }); const good = list.filter((g) => !g.untrue); const s = (v) => (Number.isFinite(v) ? `${v.toFixed(2)} s` : 'none');
  const h = good.map((g) => g.year || {}); const sure = mid(good.map((g, i) => (h[i].sure ?? Infinity) + ((g.short || {}).newest || 0))); const few = h.filter((y) => !((y.sure ?? Infinity) <= limits.newest)); const n = (v) => v ?? 'an unknown number'; const of = (k) => [...new Set(h.map((y) => n(y[k])))].join(' or ');
  const share = `Counted: the ${of('held')} newest steps the head holds. Left out: ${of('older')} older ones it carries round what waits on the owner.${good.length && (few.length || !weak) ? ` Share of the head's steps not proven${weak ? ` in ${few.length} of ${h.length} openings` : ''}: ${[...new Set((weak ? few : h).map((y) => `${n(y.drawn)} of ${n(y.held)} drawn`))].join(', ')}` : ''}`;
  const never = [['rows', 'the first rows'], ['whole', 'the whole list'], ['all', 'the end of the grey']].map(([k, what]) => [what, every.filter((g) => !Number.isFinite(took(g, k))).length]).filter(([, l]) => l).map(([what, l]) => `${what} never came in ${l} of ${every.length} openings`); if (faults.length) never.push(`its run ended by itself ${faults.length} time${faults.length > 1 ? 's' : ''}`); const wrong = [...other, ...j.notes];
  if (!weak) return { bad: 1, is: 'no limit', share, last: `THE YEAR AHEAD on a normal signal: the plans set no limit there, so this is a record only, and ends with 1.${never.length ? ` FAULT: ${never.join('; ')}.` : ''}` };
  const [x, r] = [j.what.newest, j.what.rows]; const is = !good.length ? 'NONE TRUE' : x.is === 'MISSED' ? 'MISSED' : x.is === 'met' && sure <= limits.newest ? 'met' : 'NOT PROVEN'; const stop = [...(never.length ? ['a page that doesn\'t finish'] : []), ...(r.is === 'met' || !good.length ? [] : [`the first rows, ${r.is}`]), ...(wrong.length ? ['a timing that doesn\'t count'] : [])];
  const judged = `first rows within ${limits.rows} s (S-032 AC2): ${r.is}, median ${s(r.median)}; rows, whole list and end of the grey come in every opening: ${never.length ? `FAULT, ${never.join('; ')}` : every.length ? 'yes' : 'no opening'}; 9 in 10 of the head's newest steps confirmed within ${limits.newest} s (S-037 AC2): ${is}${wrong.length ? `; NO TIMING THAT COUNTS: ${wrong.join('; ')}` : ''}`;
  const then = stop.length ? ` STOPS THE WORK: ${stop.join('; ')}. S-055 AC2 excuses the ${limits.newest} seconds and nothing else.` : is === 'met' ? ' All of it is met.' : ` By S-055 AC2 the ${limits.newest} seconds alone don't stop S-038's merge: ${is === 'MISSED' ? 'the miss goes' : 'that they aren\'t proven goes'} into the report, and to the owner with the merge. All else judged here is met; the limits at today's length aren't judged here, and still stop the work.`;
  return { bad: stop.length || is !== 'met' ? 1 : 0, is, rows: r.is, share, last: `THE YEAR AHEAD on weak. Judged here: ${judged}.${then}` };
}
