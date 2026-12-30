// The year ahead's "newest" (S-037 AC2, S-038 AC1): "its newest steps, those the head holds (300 at most)", 9 in 10 of them
// confirmed within 30 seconds on weak. Not the newest two weeks, which today's length is timed by. Check author, 30 December
// 2026, from specs/S-037.md:53-57 and specs/S-038.md:23. Not a test file; s038-year.test.mjs tries it.
//   Counted: the head's steps of the list's last two weeks, as far as the page draws them as rows (what is folded in another
// has none). Not counted: the older steps the head carries round those that wait on the owner; the newest they aren't.
//   A step is confirmed from the draw in which its row is marked (`data-checked`), under the head or the whole list alike. One
// that loses its mark while anything is still grey isn't confirmed any more.
import { stepsOf, time } from '../S-032/s032-file.mjs';

export const yearLimits = (signal) => ({ newest: signal === 'weak' ? 30 : Infinity });
export const newestOfHead = (head, at) => stepsOf(head).filter((e) => !(time(e) < Date.parse(at) - 14 * 864e5)).map((e) => e.id);
// In the page, at each draw: `t.year` = { seen: { id: when first drawn }, done: { id: when confirmed } }. `over`: all is confirmed, and the marks are gone with the last grey.
export const headed = (ids) => {
  const mine = new Set(ids); window.__s038Year = (t, now, over) => { const y = t.year ||= { seen: {}, done: {} }; for (const r of document.querySelectorAll('[data-k="tl-list"] [data-event]')) { const id = r.dataset.event; if (!mine.has(id)) continue; y.seen[id] ||= now; if (r.hasAttribute('data-checked')) y.done[id] ||= now; else if (!over) delete y.done[id]; } };
};
// { drawn, early: how many were confirmed before all was, at: when 9 in 10 stood confirmed (null: not before all was), first: the first one, before: how many before the whole list }
export function yearOf(t) {
  const y = t.year || { seen: {}, done: {} }; const drawn = Object.keys(y.seen).length; const l = Object.values(y.done).sort((a, b) => a - b); return { drawn, early: l.length, at: (drawn && l[Math.ceil(drawn * 0.9 - 1e-9) - 1]) || null, first: l[0] || null, before: l.filter((x) => !t.whole || x < t.whole).length };
}
