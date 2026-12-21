*Recorded verbatim by the Orchestrator from the helper's return (builder-mainline-7), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Round 7 is done: commit **f1dc6f43** sits on top of eba056dd and is pushed to build/builder/S-020-mainline. A kept device now dates a freeze across one-commit pushes that leave the spec alone. All tests pass, and the locked runners give the same results as at eba056dd.

**1. What changed**
Files: /tmp/claude-0/s/249873984055/scratchpad/wt-mainline/src/lib/scheduler.js, copied byte for byte to src/public/lib/scheduler.js, and tests/desk/s020-mainline-kept.test.mjs.
- **New field.** A recorded push now holds `{ sha, was, at }`. `at` is the last tree taken up to which no commit after `sha` touched the spec. It starts as `sha` itself.
- **Moving `at` on.** In `takeTree`, `at` moves to the new tree for a spec whose blob is unchanged only when all of these hold:
  - the head is one single-parent commit;
  - that commit sits directly on the tree last taken;
  - `x.at` equals the tree last taken.
  Any other step drops the record: several commits, a merge, a gap, a rewrite or a removal.
- **Folding.** At the spec's next change, the recorded push folds only if `oneStep && x.at === s.filesAt`. So the change itself must also be one single-parent commit on the tree last taken. In round 6 a merge could also do this; now it cannot.
- **Older kept reads.** A kept record without `at` restores with `at` set to its own commit, which is the round-6 rule.
- **Tests.**
  - Test 5's original last assertion is restored: after H3 and then E, the kept device gives H2.
  - New test 15: an edit push P1, then a one-commit push Q that leaves the spec alone, then a freezing push Z. The kept device dates the freeze at Z, as a fresh device does, both across keep/restore and in one session. Folded history is `[P1, H]`.
  - New test 16: a two-commit push that leaves the spec alone, or a merge that does, sits between P1 and Z. Either drops the record, and the kept device gives no event.

**2. Why.** This is the round-7 brief's answer to my round-6 question. A single-parent commit sitting on the tree last taken whose blob for the spec is unchanged provably did not touch the spec.

**3. What I verified**
- `S018_CLONES=… npm --prefix src test`: 2000 tests, 2000 pass, 0 fail, 0 skipped.
- Build: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: identical.
- `surface_guard.py diff --range eba056dd..HEAD --branch build/builder/S-020-mainline`: `OK: 1 commit(s) … checked`, rc=0.
- The kept-device test file passes 16 of 16, so tests 12–14 still pass.
- Revert check: on a throwaway worktree with eba056dd's scheduler.js and the new tests, test 5 and test 15 fail and 14 pass. Test 16 passes there too, because it guards behaviour round 6 already had.
- Locked runners at eba056dd and at f1dc6f43 (S-025 not run):

| Runner | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| S-020 | 518 | 333 | 106 | 79 |
| S-023 | 525 | 347 | 98 | 80 |
| S-024 | 533 | 356 | 97 | 80 |

  The counts are the same at both commits, and names with their pass/fail status are identical per name. Every runner exits 1 at both commits, because of those failures. Failure messages are identical. The only differences are one extra file:// stack frame line in S-020 (s020-j5-alerts) and one in S-023 (s023-node-test), not message text.
- The scratch worktrees are removed and the TMPDIR is empty. I started no background processes.

**4. Limits that remain**
- A multi-commit push or a merge that leaves the spec alone still drops the record. A later freeze then gives no event on the kept device where a fresh device gives one; test 16 asserts this.
- A recorded merge that froze the spec folds as before, only now behind the stricter fold condition.
- `heldHolds` walks only the first-parent line.
- The Outcome trailer claims only the one-commit pass-over and the unchanged change-and-restore behaviour.

**5. Needed outside my lane.** None.

**6. Open questions.** None.

Nothing new to save to memory.
