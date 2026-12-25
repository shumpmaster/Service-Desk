*Recorded verbatim by the Orchestrator from the helper's return (builder-mainline-15), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Round 15 is done: commit **819b9cf0** sits on top of 6b1fe908 and is pushed to build/builder/S-020-mainline. The Reviewer's p2 case now gives no event instead of A. All tests pass, the locked runners give the same results as at 6b1fe908, and the Reviewer's sweep finds no wrong date where the fresh device is right. Two things differ from the brief's letter: I check only the head the history was read at, not `grown`'s base, and I kept the store at v4 (see 4).

**1. What changed**
Files: /tmp/claude-0/s/249873984055/scratchpad/wt-mainline/src/lib/scheduler.js, copied byte for byte to src/public/lib/scheduler.js, and tests/desk/s020-mainline-kept.test.mjs.
- **New state `readAt`:** the head each held history was read at. It is set when a history read completes, kept with the read, and cleared with the history on a rewrite or a removal.
- **New check `readWhole(p)`:** true only when that head is known and has at most one parent.
- **In `takeTree`:** when a spec with a held history changes and `readWhole` is false, its `changes`, `grown`, `pushed`, `dirty` and `readAt` are dropped, as a removal drops them. The spec then gives no event until its history is read again. A spec that is not changed keeps its history and event across later merges.
- **Restore:**
  - `readAt` is restored for held histories. A v4 store without it (written by round 14's build) is treated as read at a merge, so its history is dropped at the next change.
  - Finding 3 is taken: `adding` and `histLast` for a path not in the kept `files` are dropped.
- **New tests 28–31:**
  - **28, the Reviewer's p2:** a fresh device at M2 gives F. The kept device gives no event, never A, in one session, across keep and after restore.
  - **29:** a spec read at merge M1 and left alone keeps its frozen row across a later merge M3, equal to a fresh device and after restore.
  - **30:** a history read at a single-parent head is still extended across a body edit (the event at H holds). The same store without `readAt` drops the history at that edit.
  - **31:** finding 3's restore drop.

**2. Why.** This is the Reviewer's round 11, findings 1 and 3. A history read at a merge can leave out first-parent changes, including the freeze, because GitHub's path history follows the parent whose text the merge equals.

**3. What I verified**
- `S018_CLONES=… npm --prefix src test`: 2015 tests, 2015 pass, 0 fail, 0 skipped.
- Build: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: identical.
- `surface_guard.py diff --range 6b1fe908..HEAD --branch build/builder/S-020-mainline`: `OK: 1 commit(s) … checked`, rc=0.
- The kept-device test file passes 31 of 31.
- Revert check: on a throwaway worktree with 6b1fe908's scheduler.js, tests 28–31 fail and the other 27 pass.
  - With test 28's state check removed, it still fails on the event itself: the kept device gives `S-040.md@a1a1…` (A).
  - 29–31 fail there because `readAt` does not exist.
- Reviewer's p2.mjs: 6b1fe908 gives `kept at M2 ["a1a1"]`; my head gives `kept at M2 []`, restored `[]`; a fresh device gives `["f1f1"]`.
- Reviewer's sweep5.mjs at my head, seeds 1–5, N=200 each:

| Seed | Steps compared | Wrong | No event (`none`) |
|---|---|---|---|
| 1 | 849 | 2 | 458 |
| 2 | 832 | 6 | 450 |
| 3 | 857 | 4 | 470 |
| 4 | 863 | 4 | 432 |
| 5 | 848 | 4 | 440 |

  - `wrong` counts steps where the kept device and the fresh device disagree. Every one is classed `kept=truth`: the kept device matches the first-parent truth and the fresh device does not, so none is a wrong date on the kept device. The script printed no bad examples, and there were no errors.
  - At 6b1fe908, seeds 1–3 give the same wrong counts (2, 6, 4, all `kept=truth`), with `none` at 406, 406 and 424. So this change costs about 45–50 more no-event steps per seed of about 850 steps.
- Locked runners at 6b1fe908 and at 819b9cf0 (S-025 not run):

| Runner | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| S-020 | 518 | 333 | 106 | 79 |
| S-023 | 525 | 347 | 98 | 80 |
| S-024 | 533 | 356 | 97 | 80 |

  The counts are the same at both commits. Names, pass/fail status and failure messages are identical after removing paths, durations and stack frames. Every runner exits 1 at both commits, because of those failures.
- The scratch worktrees are removed and the TMPDIR is empty. I started no background processes.

**4. Where I departed from the brief**
- **`grown`'s base.** I check only the head the history was read at, not also `grown`'s base. `grown`'s base is only where a later change was taken, never where a history was read. Checking it would drop a spec's history at the second edit after any merge that left it alone. That is a common case on Service-Desk, and it does not cause p2.
- **Store version.** I kept v4. A v4 store has no `readAt`, and that is handled conservatively (treated as read at a merge) rather than by discarding the store.

**5. Limits that remain**
- A spec whose history was read at a merge gives no frozen event after its next change until its history is read again. Nothing reads it again while its adding commit is kept; this is the higher `none` count above.
- L-0112/L-0113, the same-day day rule, and the round 13 re-add limit stand.

The Outcome trailer claims only these behaviours.

**6. Needed outside my lane.** None.

**7. Open question.** Do you accept the two departures in 4? If you want `grown`'s base checked as written, it is a one-line addition, at the cost described there.

Nothing new to save to memory.
