*Recorded verbatim by the Orchestrator from the helper's return (builder-mainline-13), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Round 13 is done: commit **ce8525c9** sits on top of bc401d22 and is pushed to build/builder/S-020-mainline. A spec removed and added back no longer shows a frozen date from before the removal. All tests pass, and the locked runners give the same results as at bc401d22.

**1. What changed**
Files: /tmp/claude-0/s/249873984055/scratchpad/wt-mainline/src/lib/scheduler.js, copied byte for byte to src/public/lib/scheduler.js, and tests/desk/s020-mainline-kept.test.mjs.
- **Fault 1.** In `takeTree`, a file that leaves the tree now also drops `changes`, `grown`, `dirty` and `histFirst`, with `files`, `adding`, `histLast` and `pushed` as before. Added back, it holds no history until that is read again, so the kept device gives no event.
- **Fault 2.** At restore, a `grown` spec whose `dirty` entry is missing or malformed now gets `[[grown, filesAt]]`, the same safe default as a store with no `dirty` at all. Before, it got `[]`.
- **New test 25:** the Reviewer's probe in both forms. Both forms run on 2026-12-20, ending with one-commit pushes R (removes the spec) and A (adds the same text back), with the desk holding the adding commit, so no history is read.
  - Folded form: draft X1, freeze X2 as a one-commit push, same-day merge M, then R and A.
  - Older form: the history read whole at X2, then M, R and A.
  - In both, the held history leaves with the file, and at A the kept device gives no event, also after restore. A fresh device gives A.
- **New test 26:** a store whose steps lack the spec, or hold one of three malformed values, restores as `[[grown, Q]]`. With the same-day Q inside that range, it gives no event. With its steps kept intact it gives X2.
- The commit keeps this branch's form: one trailer paragraph with Outcome, Agent-Session and Spec.

**2. Why.** These are the Reviewer's round 9, findings 1 and 2.

**3. What I verified**
- `S018_CLONES=… npm --prefix src test`: 2010 tests, 2010 pass, 0 fail, 0 skipped.
- Build: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: identical.
- `surface_guard.py diff --range bc401d22..HEAD --branch build/builder/S-020-mainline`: `OK: 1 commit(s) … checked`, rc=0.
- The kept-device test file passes 26 of 26.
- Revert check: on a throwaway worktree with bc401d22's scheduler.js, tests 25 and 26 fail and the other 24 pass.
  - With test 25's state checks removed, it still fails on the event itself: the kept device gives `S-040.md@f2f2…` (X2) where it should give none.
  - Test 26 fails because the restored steps are `[]`.
- Locked runners at bc401d22 and at ce8525c9 (S-025 not run):

| Runner | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| S-020 | 518 | 333 | 106 | 79 |
| S-023 | 525 | 347 | 98 | 80 |
| S-024 | 533 | 356 | 97 | 80 |

  The counts are the same at both commits. Names, pass/fail status and failure messages are identical after removing paths, durations and stack frames. Every runner exits 1 at both commits, because of those failures.
- The scratch worktrees are removed and the TMPDIR is empty. I started no background processes.

**4. Limits that remain**
- Where the desk's own read holds a re-added spec's adding commit, nothing reads its history again. The kept device then shows no frozen event for it, while a fresh device may show one.
- L-0112/L-0113 and the same-day day-rule limit stand as in round 12.
- A recorded merge that froze the spec folds as before.

The Outcome trailer claims only these behaviours.

**5. Needed outside my lane.** None.

**6. Open questions.** None.

Nothing new to save to memory.
