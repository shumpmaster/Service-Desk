# Brief: Builder, main-line dating round 5, an edit push before the freezing push (P-005, S-020)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 21 December 2026.*

**Where.** /tmp/claude-0/s/249873984055/scratchpad/wt-mainline, on build/builder/S-020-mainline at 397501c9. Touch only src/** and tests/desk/**.

**The fault (the Reviewer's round 3, finding 1, blocking).** A spec is drafted at H, read and kept. Push H2 (one first-parent commit) edits its drafted body, and its text is read and kept. Push H3 (one first-parent commit) freezes it. The kept device shows no "A spec is frozen", in one session and across keep/restore, while a fresh device at H3 shows it at H3. The cause: at H3 `pushedChanges` returns null because H2's push froze nothing, `s.pushed.delete(p)` runs, and since `grown` still holds the path no `pushed` is recorded for H3 (src/lib/scheduler.js:2385-2391, :2707-2716). This is the usual way a spec is made.

**The fix.** For a single-parent push, held history plus the push commit is the whole history at the head whether or not the push froze anything. So fold a settled `pushed` into the held history on every later change of that spec, not only on a freezing one, then record the new push as now. Folding a non-freezing push makes no event by itself; the date still comes from `frozenBy`. Keep every other rule: no history read (S-025 AC4), a multi-commit push still gives no event, `pushed` stored, restored and cleared with `grown`. Say which of the round-4 limits (old text not held; a second push before the freezing text is read) this also removes, with a test for each one it removes. Add a test for the edit-then-freeze flow (kept device equals fresh device at H3, also across keep/restore), and for edit, edit, freeze. Do not change `frozenBy`'s day rule here.

**Identity.** `git -c user.name=builder -c user.email=builder@agents.invalid commit`; plain subject; ONE trailer paragraph: `Outcome: <one plain sentence that claims no more than holds>`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-5`, `Spec: S-020`. No model names, no co-author lines. Never amend or force; push with `git push origin build/builder/S-020-mainline`.

**Run.** `S018_CLONES=/tmp/claude-0/s/249873984055/scratchpad/clones`, a TMPDIR of your own under /tmp/claude-0/s/249873984055/scratchpad/bm5-tmp, emptied after each run ends; stop only processes you start, by id. `npm --prefix src test`, the build, `cmp` of every touched src/lib file against its src/public/lib copy, surface_guard over 397501c9..HEAD, a revert of the fix on a copy showing the new tests fail, and the locked runners S-020, S-023 and S-024 at 397501c9 and at your head, compared per test name and by failure messages. Not S-025. Do not end your turn waiting for runs.

Return the six-part contract.
