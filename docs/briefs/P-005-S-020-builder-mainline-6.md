# Brief: Builder, main-line dating round 6, a hidden change-and-restore between pushes (P-005, S-020)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 21 December 2026.*

**Where.** /tmp/claude-0/s/249873984055/scratchpad/wt-mainline, on build/builder/S-020-mainline at f67bfe74. Touch only src/** and tests/desk/**.

**The fault (the Reviewer's round 4, finding 1, blocking).** The fold assumes held history plus a recorded push is whole up to the tree last taken. That is false when a later multi-commit push changes the spec and then restores its exact text: the tree is unchanged, so the kept device never sees those commits, yet `grown` moves up past them. Reproduction: drafted at H (11-14), read and kept; P1 (11-15), a one-commit push, edits the draft; one push of two commits, R1 (11-16) freezes and R2 (11-16) restores P1's text; Z (11-17), a one-commit push, freezes with `frozen_at: 2026-11-16`. Fresh device: the event at R2. Kept device at f67bfe74: the event at P1, a wrong date where 397501c9 gave none. The same flaw was already there at 397501c9 for a freezing push (P1 freezes with `frozen_at` 11-15; R1 and R2 on 11-15 edit and restore the body; Z edits the body: kept P1, fresh R2).

**The fix.** Fold a recorded push only where the history is provably whole to the new push's parent: the new push is one first-parent commit whose parent is the recorded push's own commit (no commit between them, seen or unseen). Otherwise drop `pushed` and the held history's claim to be whole for that spec, so the kept device gives no event rather than a guess, until history is read again as now. Cover both cases (edit pushes and freezing pushes) in this one round. Add tests for the two hidden change-and-restore flows above (kept gives no event, never P1) and keep tests 1–11 passing, or say plainly which no longer can and why. The new commit's Outcome must claim no more than holds, naming the limits that remain.

**Identity.** `git -c user.name=builder -c user.email=builder@agents.invalid commit`; plain subject; ONE trailer paragraph: `Outcome: …`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-6`, `Spec: S-020`. No model names, no co-author lines. Never amend or force; push with `git push origin build/builder/S-020-mainline`.

**Run.** As round 5: `S018_CLONES=/tmp/claude-0/s/249873984055/scratchpad/clones`, a TMPDIR of your own under /tmp/claude-0/s/249873984055/scratchpad/bm6-tmp, emptied after each run; stop only processes you start. `npm --prefix src test`, the build, `cmp` of src/lib against src/public/lib for each touched file, surface_guard over f67bfe74..HEAD, a revert of the fix on a copy showing the new tests fail, and the locked runners S-020, S-023 and S-024 at f67bfe74 and at your head, compared per test name and by failure messages. Not S-025. Do not end your turn waiting for runs.

Return the six-part contract.
