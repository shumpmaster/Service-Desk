*Recorded verbatim by the Orchestrator from the helper's return (builder-mainline-11), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Round 11 is done: commit **35106a22** sits on top of 3449d1fc and is pushed to build/builder/S-020-mainline. A phone that saw a freeze arrive as a one-commit push now keeps it across a merge, as a fresh device shows it. All tests pass, and the locked runners give the same results as at 3449d1fc.

**1. What changed**
Files: /tmp/claude-0/s/249873984055/scratchpad/wt-mainline/src/lib/scheduler.js, copied byte for byte to src/public/lib/scheduler.js, and tests/desk/s020-mainline-kept.test.mjs.
- **The code.** In `takeTree`, a move that is not one single-parent commit on the tree last taken (a merge, several commits, a gap) now checks each push record first. A record whose `at` is the tree last taken is folded into the held spec history with `singleParentChanges(p) || pushedChanges(p)`, the same fold a later one-commit change would make, and `grown` is set to the tree last taken. Then every record is dropped. A record that is not current is dropped unfolded, as before. `frozenBy` is not touched.
- **New test 22 (route V):** draft X1, freeze X2 seen as a one-commit push, merge M (with side commit Y) leaving the spec alone, a two-commit push P2, then a one-commit body edit B.
  - The kept device equals the fresh device, which gives X2, at M, at P2 and at B. This holds across keep/restore at each step and in one session.
  - A record with a stale `at` at the merge is dropped unfolded and gives no event.
- **Tests 12 and 16** had their held-history assertion changed from `[H]` to `[P1, H]`. P1 is current at their two-commit move, so it is now folded there. Their event answers (no event, never P1) are unchanged and still pass: `heldHolds`' date check refuses the hidden commits.
- Round 9's (a) and (b) are unchanged and remain L-0112 limit tests. Every other test is unchanged.

**2. Why.** This is the Design reviewer's round 7, finding 1, under L-0112 and L-0113. At 3449d1fc the push record was dropped at the merge without being folded, so the row was lost on that phone and did not come back.

**3. What I verified**
- `S018_CLONES=… npm --prefix src test`: 2006 tests, 2006 pass, 0 fail, 0 skipped.
- Build: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: identical.
- `surface_guard.py diff --range 3449d1fc..HEAD --branch build/builder/S-020-mainline`: `OK: 1 commit(s) … checked`, rc=0.
- The kept-device test file passes 22 of 22.
- Revert check: on a throwaway worktree with 3449d1fc's scheduler.js, tests 12, 16 and 22 fail; 12 and 16 fail only on the held-history assertion. With test 22's held-history check removed, it still fails on the event itself: the kept device gives `[]` where the fresh device gives `S-040.md@abab…` (X2).
- Locked runners at 3449d1fc and at 35106a22 (S-025 not run):

| Runner | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| S-020 | 518 | 333 | 106 | 79 |
| S-023 | 525 | 347 | 98 | 80 |
| S-024 | 533 | 356 | 97 | 80 |

  The counts are the same at both commits. Names, pass/fail status and failure messages are identical after removing paths, durations and stack frames. Every runner exits 1 at both commits, because of those failures.
- The scratch worktrees are removed and the TMPDIR is empty. I started no background processes.

**4. Limits that remain**
- **L-0112:** a hidden change-and-restore inside one move is not seen. A kept device can then show a date a fresh device does not; round 9's (a) and (b) tests show it.
- The day rule in `frozenBy` is unchanged (the Design reviewer's finding 2, its own item).
- A recorded merge that froze the spec folds as before.

The Outcome trailer claims only route V's behaviour and names the L-0112 limit.

**5. Needed outside my lane.** None.

**6. Open questions.** None.

Nothing new to save to memory.
