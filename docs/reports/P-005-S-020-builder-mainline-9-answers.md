*Recorded verbatim by the Orchestrator from the helper's return (builder-mainline-9-answers), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Answers to the round 9 questions, from reading the code (no commit made):

1. At 907ccd2c a kept device stops showing only "A spec is frozen". The held spec histories are the only input to `frozenBy` (recordevents.js:314-329, through `placedChanges`). The drafted, registered and filed events come from the adding commits, and those are kept across the move. Real main (f2c2d06c, 21 Dec) holds three specs. Two are frozen: S-009 (`frozen_at` 2026-11-13, 7 commits in its history) and S-014 (2026-11-19, 3 commits). The S018_CLONES copy at 805e9c64 holds the same three specs. So after one merge or multi-commit push, those 2 events disappear. Merges are common: since 1 December, main's first-parent line has 80 merges and 73 single-parent commits.

2. They come back only when the spec's history is read again, and the only place that sets it is the history answer (scheduler.js:2644-2645). A history read is planned only for a path whose adding commit is not held (:2503-2507). The adding commit is cleared only in these cases:
   - main is rewritten (:2357);
   - the spec is removed from the tree and added again (:2383);
   - the store is not restored: a version change (:2285), or a store lost or unreadable.

   So for an ordinary device they never come back on their own.

3. Re-reading only the frozen specs costs 2 counted requests per move today: 2 specs, 1 page each at 100 commits a page. That fits easily inside S-026's 100-request margin (S-026:5, :22). It is not in S-025 AC7's push figure, though. That figure is ⌈n/100⌉+t+2k+m+ℓ with no history re-reads (S-025:99), and S-025:64 says a changed file keeps its adding commit with only a blob read. So this option would need a spec change.

4. At 8ede4500, a kept device shows a wrong date when all four of these hold:
   - the spec's history is held with no `grown` mark, meaning it was read whole at the tree last taken;
   - one tree move of several commits, a merge, or a gap contains commits that change that spec;
   - after the move the spec's blob is exactly what it was before;
   - the hidden commits change `frozenBy`'s answer: for example, they fall on or before `frozen_at`'s day, or there is no `frozen_at` and the spec would otherwise have one change.

   A merge counts too, not only a multi-commit push. The wrong date shows at once, or after the spec's next change. Separately, a v2 store written by 397501c9 or f67bfe74 could already hold a wrongly folded history; the version bump at 907ccd2c discards those.

Nothing new to save to memory.
