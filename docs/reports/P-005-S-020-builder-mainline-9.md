*Recorded verbatim by the Orchestrator from the helper's return (builder-mainline-9), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Round 9 is done and pushed to build/builder/S-020-mainline as two commits on top of 8ede4500: **4ff22c83** (the fixes and tests) and **907ccd2c** (one more test). Both of the Reviewer's cases now give no event instead of a wrong one, and old stores from this branch are discarded. The cost is that a kept device now drops every held spec history after any push longer than one commit (see 4).

The second commit exists because my first test for case (a) did not reproduce it: it also passed at 8ede4500. Case (a) needs the history read whole at X2 itself. I added that shape as a new commit rather than amending.

**1. What changed**
Files: /tmp/claude-0/s/249873984055/scratchpad/wt-mainline/src/lib/scheduler.js, copied byte for byte to src/public/lib/scheduler.js, and tests/desk/s020-mainline-kept.test.mjs.
- **Fault 1.** In `takeTree`, a move from a taken tree that is not one single-parent commit on that tree now drops every held spec history. That covers several commits, a merge or a gap. All `changes`, `grown` and `pushed` entries go. A history whose first page is held but whose last page is not yet read also goes, and it is read again from page 1 at the new head.
- **Fault 2.** `PAGE_STORE_VERSION` is now 3, with the store name `<project>#page-v3`. `oldPageStoreNames` now also lists `<project>#page-v2`, so the v2 store is deleted at load and never restored. Round 8's restore rule is kept. `frozenBy` is not touched.
- **Tests added:**
  - **Round 9 (a):** both shapes give no event, never X2: the whole history read at X2, and X2 as a recorded push. A fresh device gives R2. Each shape is checked across keep/restore and in one session.
  - **Round 9 (b):** kept at the draft at H, then X2+X3 freeze and revert, then X4 refreezes. No event, never H; a fresh device gives X3.
  - A one-commit push that leaves the spec alone keeps the held history, and a half-read history is read again from page 1 after a two-commit push.
- The store-name test (test 4) now expects version 3. It also checks that a v2 store is not restored, its name is deleted, and the frozen event is read afresh.

**2. Why.** These are the Reviewer's round 6 findings 1 and 2.

**3. What I verified**
- `S018_CLONES=… npm --prefix src test`: 2005 tests, 2005 pass, 0 fail, 0 skipped.
- Build: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: identical.
- `surface_guard.py diff --range 8ede4500..HEAD --branch build/builder/S-020-mainline`: `OK: 2 commit(s) … checked`, rc=0.
- The kept-device test file passes 21 of 21.
- Revert check: on a throwaway worktree with 8ede4500's scheduler.js, tests 4, 11, 12, 16, 19, 20 and 21 fail. With the state checks removed, (a) and (b) still fail on the event itself: (a) gives `@abab…` (X2), and (b) gives `@aaaa…` (H).
- Locked runners at 8ede4500 and at 907ccd2c (S-025 not run):

| Runner | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| S-020 | 518 | 333 | 106 | 79 |
| S-023 | 525 | 347 | 98 | 80 |
| S-024 | 533 | 356 | 97 | 80 |

  The counts are the same at both commits. Names, pass/fail status and failure messages are identical after removing paths, durations and stack frames. Every runner exits 1 at both commits, because of those failures.
- The scratch worktrees are removed and the TMPDIR is empty. I started no background processes.

**Earlier kept-device tests that changed.** No earlier test changed its event answer. Four had assertions changed:
- **Test 4:** the store version is now 3, and the v2 case was added.
- **Tests 11, 12 and 16:** each asserted that the held history stayed `[H]` after a multi-commit push. They now assert it is dropped, because fault 1's fix drops every held history at such a move. Their event assertions (no event) are unchanged.

**4. Limits that remain**
- After any multi-commit push or merge, a kept device gives no "A spec is frozen" event for any spec until that spec's history is read again. Nothing reads it again while its adding commit is kept, so this includes frozen specs whose date the held history would have given soundly through `heldHolds`.
- A recorded merge that froze the spec folds as before.
- `frozenBy`'s day rule is unchanged.

The Outcome trailers claim only these behaviours.

**5. Needed outside my lane.** None.

**6. Open question.** Should a kept spec whose history was dropped be read again at the new head? That would bring back the events the first limit loses. It costs one history request per spec after a multi-commit push, which is a tension with S-025 AC4's "no history read".

Nothing new to save to memory.
