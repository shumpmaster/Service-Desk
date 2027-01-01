*Recorded verbatim by the Orchestrator from the helper's return (builder-mainline-4), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

## Builder return: main-line dating round 4, the freezing push on a kept device (P-005, S-020)

A device that kept its read before a spec drafted on main was frozen now shows "A spec is frozen" at the push that froze it, the same as a fresh device. The rule only applies when that push is one commit on main's first-parent line. All checks passed and the commit is pushed: **397501c9** on build/builder/S-020-mainline (parent 7c3ecee5).

**1. What changed**
- `/tmp/claude-0/s/249873984055/scratchpad/wt-mainline/src/lib/scheduler.js` (and its copy `src/public/lib/scheduler.js`, identical by `cmp`):
  - **New stored field.** The page reader keeps a new map, `pushed`: for each affected spec, the push commit `{ sha, was }`, where `was` is the spec's blob before that commit. `keep()` saves it, `restore()` loads it (only alongside `grown`), and it is cleared everywhere `grown` is: on a rewrite, a removed file, a dropped partial history, and a history read finishing.
  - **When it is recorded (`takeTree`).** A spec changed by an ahead push is recorded in `pushed` when all of these hold:
    - the head's first parent is the tree last taken, so the push is exactly one first-parent commit;
    - the spec's held history is whole (it is newly marked `grown`);
    - the old blob's text is held.
  - **`pushedChanges(p)`.** When the old text does not read `status: frozen` on line 3 and the new text does, the push commit is the freeze commit (S-020 :120). The function then returns the held history with the push commit added. That is the history a fresh device reads at the head, so recordevents' `frozenBy` dates the event exactly as a fresh device does. `form()` uses this result first and falls back to `heldHolds` as before.
  - **A later push that changes the spec again.** The settled freeze is first merged into the held history, so the existing `heldHolds` rule then keeps the event where it was.
  - No history read is made (S-025 AC4). Every other case still gives no event.
- `/tmp/claude-0/s/249873984055/scratchpad/wt-mainline/tests/desk/s020-mainline-kept.test.mjs`: two new tests (round 4).
  - **Test 5, the Reviewer's reproduction.** Drafted at H, push H2 freezes it, then H3.
    - The kept device shows the event at H2 after H2, and still after keep, restore and H3.
    - A fresh device at H3 shows it at H2 too.
    - With `frozen_at` naming H2, and with no `frozen_at`, the kept and fresh devices agree.
    - A later push that changes the frozen spec's body keeps the event at H2.
  - **Test 6, the guards.** A two-commit push that freezes the spec gives no event on the kept device. A one-commit push that leaves the spec drafted gives none either.

**2. Why**
This is the Reviewer's round 2, finding 4's remaining case (S-020 AC47). The brief's rule: a one-commit first-parent push that changes the spec is its last main-line change, and if it moves line 3 from not frozen to `status: frozen`, it is the freeze commit.

**3. What I verified (commands and results)**
- `S018_CLONES=/tmp/claude-0/s/249873984055/scratchpad/clones npm --prefix src test`: 1990 tests, 1990 pass, 0 fail, 0 skipped (1988 before, plus 2 new).
- `npm --prefix src run build`: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: identical. It is the only lib file touched.
- **Revert on a copy** (scheduler.js back to 7c3ecee5): test 5 fails. Tests 1 to 4 and test 6 pass, as test 6 is a guard.
- **Locked runners at 7c3ecee5 and 397501c9** (detached worktree at the base), compared per test name and by failure message:

| Runner | Tests | Pass | Fail | Skipped | Changes |
|---|---|---|---|---|---|
| S-020 | 518 | 333 | 106 | 79 | 0 status, 0 message |
| S-023 | 525 | 347 | 98 | 80 | 0 status, 0 message |
| S-024 | 533 | 356 | 97 | 80 | 0 status, 0 message |

  S-025 was not run, as the brief says.
- `python3 governance/checks/surface_guard.py diff --range 7c3ecee5..HEAD --branch build/builder/S-020-mainline`: OK, 1 commit.
- The commit's author is `builder <builder@agents.invalid>`. It has one trailer paragraph (`Outcome:`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-4`, `Spec: S-020`), no model names and no co-author line.
- Pushed: `7c3ecee5..397501c9`.
- Outputs are in `/tmp/claude-0/s/249873984055/scratchpad/bm4-out/`. The base worktree is removed, the TMPDIR `/tmp/claude-0/s/249873984055/scratchpad/bm4-tmp` is empty, and no process I started is still running.

**4. What is undone: limits for the Chief of Staff to record**
These cases still give no event on a kept device, where a fresh device may show one:
- A push of several first-parent commits. Tested.
- An old text that is not held. This has no test of its own: it is hard to build with the reader's API, and the code only records `pushed` when `texts.has(was)`.
- A second push that changes the spec before the freezing push's new text is read.
- A freezing push that is a merge whose `frozen_at` names a commit on the merged branch. The kept device holds only the merge, so it finds no named commit.

**5. Needed outside my lane**
- The Chief of Staff to record the limits in part 4 against S-020 AC47.
- A Reviewer run on 397501c9, including S-025 in a job of its own if wanted.

**6. Open questions**
- **What the event is dated by.** I date it through the history (held history plus the push commit, then `frozenBy`) rather than forcing it to the push commit, so the kept device always gives what a fresh device gives (AC47). The two differ in one case: a `frozen_at` day earlier than the push commit's committer day. There both devices give the last earlier change, not the push, because that is `frozenBy`'s day rule. If S-020 :120 should win over `frozen_at` there, that is a change to `frozenBy` for both devices, and needs a ruling.
- **Memory.** Nothing came from memory, and I have nothing new to suggest saving.
