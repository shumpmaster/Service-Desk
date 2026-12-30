// The year ahead's "newest" (S-037 AC2, S-038 AC1): "its newest steps, those the head holds (300 at most)", 9 in 10 of them
// confirmed within 30 seconds on weak. Not the newest two weeks, which today's length is timed by. Check author, 30 December
// 2026, from specs/S-037.md:53-57 and specs/S-038.md:23. Not a test file; s038-year.test.mjs tries it.
//   Counted: the head's steps of the list's last two weeks. Not counted, and said in every report: the older steps the head
// carries round those that wait on the owner; the newest they aren't.
//   The page shows only of a drawn row whether it is confirmed, and draws some 20 of the head's 305. If 9 in 10 of the drawn
// ones come late, the limit is missed. If they come in time, that proves nothing of the others: it is met only when 9 in 10
// of all that the head holds stood confirmed in time, and else NOT PROVEN, and red.
//   S-055 AC2: a miss here is reported and doesn't stop S-038's merge. Every other limit does, and so does a timing that isn't true.
//   A step is confirmed from the draw in which its row is marked (`data-checked`), under the head or the whole list alike. One
// that loses its mark while anything is still grey isn't confirmed any more.
import { stepsOf, time } from '../S-032/s032-file.mjs';
import { judge, mid } from './s038-judge.mjs';

export const yearLimits = (signal) => ({ newest: signal === 'weak' ? 30 : Infinity });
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
// What a year's openings say, for s038-measure.mjs and s038-turns.mjs alike: { bad, share, last }. An opening's `head`: { held, older,
// drawn, sure }, `sure` in seconds. `other`: what else went wrong in the run, which S-055 doesn't excuse.
export function yearSays(list, signal, other = []) {
  const weak = signal === 'weak'; const limits = yearLimits(signal); const j = judge(list, { limits }); const good = list.filter((g) => !g.untrue); const x = j.what.newest; const h = good.map((g) => g.year || {}); const sure = mid(good.map((g, i) => (h[i].sure ?? Infinity) + ((g.short || {}).newest || 0))); const proven = good.length > 0 && sure <= limits.newest;
  const few = h.filter((y) => !((y.sure ?? Infinity) <= limits.newest)); const of = (k) => [...new Set(h.map((y) => y[k] ?? 'an unknown number'))].join(' or '); const share = `Counted: the ${of('held')} newest steps the head holds. Left out: ${of('older')} older ones it carries round what waits on the owner.${good.length && (few.length || !weak) ? ` Share of the head's steps not proven: ${[...new Set((few.length ? few : h).map((y) => `${y.drawn ?? 'an unknown number'} of ${y.held ?? 'an unknown number'} drawn`))].join(', ')}` : ''}`;
  const wrong = [...other, ...j.notes]; const is = !weak ? 'no limit on this signal, a record only' : wrong.length ? `NO TIMING THAT COUNTS (${wrong.join('; ')})${x.is === 'MISSED' ? ', and what there is misses it' : ''}` : x.is === 'MISSED' ? 'MISSED' : x.is === 'met' && proven ? 'met' : 'NOT PROVEN';
  const then = !weak ? '' : wrong.length ? '. S-055 excuses a miss, not a timing that isn\'t there' : is === 'met' ? '' : '. By S-055 AC2 this alone doesn\'t stop S-038\'s merge: it goes into the report, and to the owner with the merge. Every other limit still stops the work';
  return { bad: is === 'met' ? 0 : 1, is, share, last: `THE YEAR AHEAD, 9 in 10 of the head's newest steps confirmed within 30 s on weak: ${is}${then}.` };
}
