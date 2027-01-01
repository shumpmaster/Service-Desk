*Recorded verbatim by the Orchestrator from the helper's return (builder-mainline-6), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

The fix is committed and pushed as **eba056dd** on build/builder/S-020-mainline (parent f67bfe74). Both hidden change-and-restore flows now give no event on the kept device, never P1. One older assertion no longer holds: tests 1–11 all pass, but test 5's last assertion had to change to the new answer, explained under 4 below.

**1. What changed** (src/lib/scheduler.js, copied byte for byte to src/public/lib/scheduler.js; tests/desk/s020-mainline-kept.test.mjs)
- In `takeTree`, a recorded push now folds only where the history is provably whole to the new push's parent: the new push is one first-parent commit and its parent is the recorded push's own commit (`x.sha === s.filesAt && onePush`). This one rule covers edit pushes and freezing pushes.
- Otherwise `pushed` is dropped and `grown` is not moved up. The held history then claims to be whole only up to the head it was already marked with. `form()` gives an event only where `heldHolds` gives one, and no event otherwise.
- New: a recorded push is also dropped at a later tree where the spec's blob is unchanged, unless that tree is one single-parent commit past the last. Without this, `pushedChanges` still dated the stale P1 at R2, before Z. The brief's second flow showed it: at R2 a fresh device gives R2 and the kept device gave P1.
- Three tests added (12–14): the two reproductions from the brief, each checked across keep/restore and in one session, and a check that a push still folds where the next push's one commit sits directly on it.

**2. Why.** This is the Reviewer's round 4, finding 1. f67bfe74 moved `grown` up past commits it never saw: a multi-commit push that changed the spec and then restored its exact text leaves the tree unchanged.

**3. What I verified**
- `S018_CLONES=… npm --prefix src test`: 1998 tests, 1998 pass, 0 fail, 0 skipped. Without S018_CLONES one test is skipped, as expected.
- `npm --prefix src run build`: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: identical.
- `surface_guard.py diff --range f67bfe74..HEAD --branch build/builder/S-020-mainline`: `OK: 1 commit(s) … checked`, rc=0.
- Revert check: on a throwaway worktree with f67bfe74's scheduler.js and the new tests, tests 12 and 13 fail. Test 13 returns `S-040.md@7777…` (P1). Test 12 fails on its `pushed.size` check. Test 5 also fails there, because it now asserts the new answer. Test 14 passes on both, as intended.
- Locked runners S-020, S-023 and S-024 at f67bfe74 and at eba056dd:
  - S-020: 518 tests, 333 pass, 106 fail, 79 skipped, at both commits.
  - S-023: 525 tests, 347 pass, 98 fail, 80 skipped, at both commits.
  - S-024: 533 tests, 356 pass, 97 fail, 80 skipped, at both commits.
  - Test names and pass/fail status are identical per name. Failure messages are identical once paths, durations and node-internal stack frames are removed (S-020 differed only in internal stack frames).
- The runners' exit 1 is those failures, which were already there at f67bfe74. S-025 was not run.
- The scratch worktrees are removed and the TMPDIR is empty. I started no background processes.

**4. What is undone, or now a limit**
- **Test 5's last assertion changed in meaning.** The flow: H2 freezes the spec, H3 is a one-commit push that leaves it alone, then E edits the body. A fresh device gives H2 (the test now asserts that too); the kept device now gives none, where it used to give H2. H3 sits between H2 and E, so the brief's rule "no commit between them, seen or unseen" forbids the fold.
- A recorded merge that froze the spec folds as before; I did not change that.
- `heldHolds` walks only the first-parent line.
- The Outcome trailer claims only "no event instead of a wrong one", not the fresh device's date.

**5. Needed outside my lane.** None.

**6. Open question.** The brief's rule is stricter than it needs to be. A single-parent commit whose blob for the spec is unchanged did not touch the spec. The record is already kept across such steps at form time, so test 5's "still at H2 after H3" still passes. Letting the fold also pass over such commits would be equally sound and would restore test 5's original last case. Should that be allowed, or should the strict rule stand?

Nothing new to save to memory.
