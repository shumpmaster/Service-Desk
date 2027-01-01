*Recorded verbatim by the Orchestrator from the helper's return (builder-mainline-5), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

## Builder return: P-005 S-020, main-line dating round 5

I fixed the case where a spec is edited by one push and frozen by the next. A device that kept its read now shows "A spec is frozen" where a fresh device does, in one session and across keep and restore. All the brief's checks pass. The work is one commit, **f67bfe74**, on build/builder/S-020-mainline (parent 397501c9), and it is pushed.

**1. What changed**
- **`src/lib/scheduler.js`**, copied unchanged to **`src/public/lib/scheduler.js`**:
  - A new function, `singleParentChanges(p)`. It folds a recorded push into the held history (push commit plus held history) when four things hold:
    - `pushed`, `grown` and `changes` all hold the spec;
    - the push commit is held;
    - the push commit has exactly one parent;
    - that parent is `grown`'s base.
  - It does not look at the spec's text, and it never feeds `form()`. It only folds.
  - In `takeTree`, when the spec changes, `settled = singleParentChanges(p) || pushedChanges(p)`. So:
    - a single-parent push folds whether or not it froze the spec;
    - a merge still folds only when it froze the spec, as before.
  - The new push is then recorded as before. The `s.texts.has(was)` condition on recording `pushed` is gone.
  - `pushedChanges`, `heldHolds` and `form()` are unchanged, so the freezing push is still dated only when its old text is held and not frozen and its new text is frozen. `frozenBy`'s day rule is not touched.
  - Also unchanged: no history read is made; a multi-commit push records no `pushed`, so nothing folds; `pushed` is kept, restored and cleared with `grown` (store, restore, rewrite, removal, history read).
- **`tests/desk/s020-mainline-kept.test.mjs`**: five new tests (7–11).
  - **7, edit then freeze.** Drafted at H, H2 edits, H3 freezes. Run for `frozen_at` as H3's day, as H3's sha, and with none. The kept device equals a fresh device at H3 in one session, across keep/restore before each push, and after restoring again at H3. The held history after H3 is [H2, H].
  - **8, edit, edit, freeze** (H2, H3, H4): kept equals fresh at H4, also after a further keep/restore.
  - **9, removed limit: a second push before the freezing text is read.** H2 freezes; H3 edits before H2's text is read. Kept equals fresh (event at H2), for `frozen_at` as a day and as a sha, across keep/restore.
  - **10, removed limit: an old text not held, for an earlier push.** H2 edits and its text is never read; H3 edits; H4 freezes. Kept equals fresh (event at H4).
  - **11, the guards.**
    - A freezing push whose own old text was never read still gives no event, but the earlier push is folded all the same.
    - A two-commit edit push records no `pushed` and folds nothing, and a later freezing push then gives no event.

**2. Why**
This is the Reviewer's round 3, finding 1, which was blocking. At H3, `pushedChanges` returned null because H2 froze nothing. `pushed` was then deleted, and since `grown` still held the path, no `pushed` was recorded for H3. For a single-parent push, the held history plus the push commit is the whole history at its head, so it can always be folded.

**Which round-4 limits this removes**
- **Removed (test 9): a second push before the freezing text is read**, for single-parent pushes. The freezing push now folds without its text, and `heldHolds` answers from the history, which is whole to that push.
- **Partly removed (test 10): an old text not held.**
  - Removed: an earlier push whose old or new text was never read no longer stops the history from folding, so a later freezing push is dated.
  - Remains (test 11): a freezing push whose own old text is not held. `pushedChanges` still needs that text to see that the push froze the spec, so the kept device gives no event, while a fresh device at H3 gives one.
- **Unchanged:** a multi-commit push gives no event. A freezing merge whose `frozen_at` names a commit on the merged branch is also unchanged.

**3. What I verified (commands and results)**
- **Unit tests:** `S018_CLONES=/tmp/claude-0/s/249873984055/scratchpad/clones npm --prefix src test` with my own TMPDIR: 1995 tests, 1995 pass, 0 fail, 0 skipped (1990 before, plus 5 new).
- **Build:** `npm --prefix src run build` gives `build: PASS (3 connected projects; 58 page modules in step)`.
- **Mirror copy:** `cmp src/lib/scheduler.js src/public/lib/scheduler.js` reports them identical. It is the only lib file touched.
- **Revert check:** on a detached copy at 397501c9 with the new test file, tests 1–6 pass and 7–11 fail:
  - 7 fails first at "one session";
  - 8–10 fail on the frozen-event comparison;
  - 11 fails at "H2 is folded all the same".
- **Surface guard:** `python3 governance/checks/surface_guard.py diff --range 397501c9..HEAD --branch build/builder/S-020-mainline` gives "OK: 1 commit(s) … checked", exit 0.
- **Locked runners at 397501c9 and at head** (detached worktree at the base), compared per test name and by failure message:

| Runner | Tests | Pass | Fail | Skipped | Differences |
|---|---|---|---|---|---|
| S-020 | 518 | 333 | 106 | 79 | 0 status, 0 message |
| S-023 | 525 | 347 | 98 | 80 | 0 status, 0 message |
| S-024 | 533 | 356 | 97 | 80 | 0 status, 0 message |

  - Comparing the full TAP with durations, test numbers and worktree paths stripped: S-023 and S-024 are identical line for line. S-020 differs in 10 lines, all Node runtime stack frames of one test's location, not failure messages.
  - S-025 was not run, as the brief says.
- **Commit:** author and committer are `builder <builder@agents.invalid>`. There is one trailer paragraph (Outcome, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-5`, `Spec: S-020`), checked with `git interpret-trailers --parse`. No model names and no co-author line.
- **Push and cleanup:** pushed `397501c9..f67bfe74`. The base worktree and the revert copy are removed, `bm5-tmp` is empty, and no process I started is still running.
- **Outputs:** /tmp/claude-0/s/249873984055/scratchpad/bm5-out/ (unit.txt, build.txt, S-0{20,23,24}-{base,head}.tap).

**4. What is undone**
- **The Outcome line claims a little more than holds.** It says the kept device matches "after a drafted spec is edited by one-commit pushes and then frozen by one". That holds only when the last edit's text was read before the freezing push arrived (the case left in test 11). I did not amend, as the brief forbids. Please carry this in the record.
- **Limits still to record:**
  - a freezing push whose own old text is not held;
  - a multi-commit push;
  - a freezing merge whose `frozen_at` names a branch commit.
- **Fault carried over, not touched here:** `frozenBy`'s day rule (the Reviewer's round 3, 4e).

**5. What is needed outside my lane**
- The Reviewer's round 5 on f67bfe74.
- A Design reviewer pass, since src/public/lib changed.
- The Chief of Staff to update the limits record.

**6. Open questions**
1. Should `form()` also use the folded history plus a single-parent push when that push's old text is not held? That would remove the last "old text not held" case. It would also change test 2's "frozen_at on the push's own day" case from no event to the fresh device's answer. The brief said "keep every other rule" and "folding … makes no event by itself", so I did not do it.

Nothing in this report comes from memory; the memory index was empty.
