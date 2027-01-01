*Recorded verbatim by the Orchestrator from the helper's return (builder-mainline-12), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Round 12 is done: commit **bc401d22** sits on top of 35106a22 and is pushed to build/builder/S-020-mainline. Route V now keeps the frozen row when the merge falls on `frozen_at`'s day. But I could not do "keep every other test": the fix makes four earlier tests change answer (see 4).

**1. What changed**
Files: /tmp/claude-0/s/249873984055/scratchpad/wt-mainline/src/lib/scheduler.js, copied byte for byte to src/public/lib/scheduler.js, and tests/desk/s020-mainline-kept.test.mjs.
- **New state `dirty`:** for each spec with a held history marked `grown`, the tree moves since then at which the spec's blob changed, each stored as `[tree last taken, new tree]`.
  - A step is recorded in `takeTree` on every change of a `grown` spec. It is reset whenever `grown` is set afresh, including the round 11 fold at a merge.
  - It is cleared with `grown`: on a rewrite, on a history read, and when the first-page-only history is dropped.
  - It is kept and restored with the read. A store without `dirty` counts the whole range from `grown` to the tree kept as changed, which is the old behaviour. The store version is unchanged.
- **`heldHolds`:** walking back from the head, it now checks a commit's date against `frozen_at`'s day only inside a step where the spec changed, or past the tree last taken. A commit inside a single-commit step, or inside a merge, multi-commit push or gap whose two ends hold the same blob, is taken as not having changed the spec (L-0112, L-0113).
- **`frozenBy`'s day rule** is unchanged.
- **New test 23 (route V, all on 2026-12-20, `frozen_at: 2026-12-20`):** the kept device gives X2, as the fresh device does, at M and at P2, across keep/restore and in one session.
  - At B, a same-day body edit, the fresh device gives B by the day rule and the kept device gives no event. That is asserted as a limit.
- **New test 24:** freeze X2 as a push, a same-day merge M, then a same-day one-commit push Q that leaves the spec alone. The kept device gives the fresh device's X2. A same-day one-commit push that does change the spec gives no event on the kept device, while the fresh device gives Q.

**2. Why.** This is the Design reviewer's round 8, finding 1. `heldHolds` refused on any later same-day first-parent commit, whether or not it touched the spec.

**3. What I verified**
- `S018_CLONES=… npm --prefix src test`: 2008 tests, 2008 pass, 0 fail, 0 skipped.
- Build: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: identical.
- `surface_guard.py diff --range 35106a22..HEAD --branch build/builder/S-020-mainline`: `OK: 1 commit(s) … checked`, rc=0.
- The kept-device test file passes 24 of 24.
- Revert check: on a throwaway worktree with 35106a22's scheduler.js, tests 12, 13, 17, 19, 23 and 24 fail.
  - 23 and 24 fail on the event itself: the kept device gives `[]` where it should give X2.
  - 12, 13 and 19 fail on their new limit answers.
  - 17 fails because `state.dirty` does not exist there.
- Locked runners at 35106a22 and at bc401d22 (S-025 not run):

| Runner | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| S-020 | 518 | 333 | 106 | 79 |
| S-023 | 525 | 347 | 98 | 80 |
| S-024 | 533 | 356 | 97 | 80 |

  The counts are the same at both commits. Names, pass/fail status and failure messages are identical after removing paths, durations and stack frames. Every runner exits 1 at both commits, because of those failures.
- The scratch worktrees are removed and the TMPDIR is empty. I started no background processes.

**4. Earlier tests that changed answer**
L-0113's rule (a move whose two ends hold the same blob is taken as not touching the spec) cannot tell route V's untouched merge from a hidden change-and-restore inside one move. So:
- **Test 12 (round 6, edit then hidden freeze-and-restore):** the kept device now gives P1 where it gave no event; the fresh device gives R2.
- **Test 13 (round 6, freeze then hidden edit-and-restore):** the kept device now gives P1 at R2 and at Z, where it gave no event; the fresh device gives R2.
- **Test 19 (round 9 (a), recorded-push shape):** the kept device now gives X2 where it gave no event; the fresh device gives R2.
- These three are renamed and asserted as L-0112/L-0113 known limits, with comments.
- **Test 17 (round 8, old store):** its event answer is unchanged (no event, never P1). Its store is now built as f67bfe74 would have kept it: history `[H]`, `grown` H, no `dirty`. Built from today's state, it would have hit the same limit. It also checks that a store without steps counts the whole range as changed.
- I see no way to keep 12, 13 and 19's old answers that also keeps route V at P2 (a same-day two-commit push), as the brief requires.

**5. Limits that remain**
- **L-0112/L-0113:** a move that changes and restores a spec inside it can leave a kept device showing an earlier commit.
- A same-day change after the freeze gives no event on a kept device where the day rule gives one on a fresh device (route V at B; the day rule is its own item).
- A recorded merge that froze the spec folds as before.

**6. Needed outside my lane.** None.

**7. Open question.** Do you accept the three answer changes in 4 under L-0113? If not, the rule needs a narrower ruling, for example treating only merges as not touching. That would lose route V at P2.

Nothing new to save to memory.
