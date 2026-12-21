*Recorded verbatim by the Orchestrator from the helper's return (builder-mainline-10), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Round 10 is done: commit **3449d1fc** sits on top of 907ccd2c and is pushed to build/builder/S-020-mainline. A kept device keeps "A spec is frozen" after a merge again, as the owner chose (L-0112). All tests pass, and the locked runners give the same results as at 907ccd2c.

**1. What changed**
Files: /tmp/claude-0/s/249873984055/scratchpad/wt-mainline/src/lib/scheduler.js, copied byte for byte to src/public/lib/scheduler.js, and tests/desk/s020-mainline-kept.test.mjs.
- **The code.** Round 9's fault-1 block in `takeTree` is gone. That block dropped every held history at a move that is not one single-parent commit on the tree last taken. A comment citing L-0112 and naming the limit takes its place. `changes`, `grown` and `histFirst` are kept across a merge, a multi-commit push or a gap, as at 8ede4500. Push records are still dropped at such a move.
- **What stays from earlier rounds.** Store version 3 (`<project>#page-v3`) with the v2 name deleted stays, as does round 8's restore rule. Rounds 6–8's handling of single commits is unchanged. The code now differs from 8ede4500 only by the store version and this comment.
- **Tests 11, 12 and 16** are back to their 8ede4500 assertions: the held history stays `[H]`.
- **Round 9 (a) is now a known-limit test** asserting today's answer, with a comment citing L-0112. With the history read whole at X2 and kept there, the kept device gives X2 at R2 and at X4, where a fresh device gives R2. With X2 as a recorded push instead, it still gives no event.
- **Round 9 (b) is now a known-limit test:** the kept device gives H, where a fresh device gives X3.
- **Round 9's third test** (half-read history read again from page 1) is removed, because that behaviour was taken out.
- **New round 10 test:** a frozen spec read whole at H, then a merge M bringing a side commit that leaves it alone. The kept device gives H, equal to a fresh device, also after keep/restore. A later one-commit body edit and a two-commit push that leaves it alone give the same result on both devices.

**2. Why.** This follows the owner's answer "Keep the date (Recommended)" (L-0112, questions/P-005-kept-freeze.md).

**3. What I verified**
- `S018_CLONES=… npm --prefix src test`: 2005 tests, 2005 pass, 0 fail, 0 skipped.
- Build: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: identical.
- `surface_guard.py diff --range 907ccd2c..HEAD --branch build/builder/S-020-mainline`: `OK: 1 commit(s) … checked`, rc=0.
- The kept-device test file passes 21 of 21.
- Revert check: on a throwaway worktree with 907ccd2c's scheduler.js, tests 11, 12, 16, 19, 20 and 21 fail, so each one tells the two behaviours apart. The other 15 pass.
- Locked runners at 907ccd2c and at 3449d1fc (S-025 not run):

| Runner | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| S-020 | 518 | 333 | 106 | 79 |
| S-023 | 525 | 347 | 98 | 80 |
| S-024 | 533 | 356 | 97 | 80 |

  The counts are the same at both commits. Names, pass/fail status and failure messages are identical after removing paths, durations and stack frames. Every runner exits 1 at both commits, because of those failures.
- The scratch worktrees are removed and the TMPDIR is empty. I started no background processes.

**4. Limits that remain**
- **L-0112:** a move of several commits, a merge or a gap that changes a spec and restores its exact text inside it is not seen. A kept device can then date the freeze at a commit a fresh device does not name; the round 9 (a) and (b) tests show it. The Outcome trailer names this limit.
- A recorded merge that froze the spec folds as before.
- `frozenBy`'s day rule is unchanged.

**5. Needed outside my lane.** None.

**6. Open questions.** None.

Nothing new to save to memory.
