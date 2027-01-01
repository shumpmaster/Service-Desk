# Brief: Builder, main-line dating round 11, a freeze seen live keeps across a merge (P-005, S-020)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 21 December 2026, under L-0112 ("Keep the date (Recommended)") and L-0113.*

**Where.** /tmp/claude-0/s/249873984055/scratchpad/wt-mainline, on build/builder/S-020-mainline at 3449d1fc. Touch only src/** and tests/desk/**.

**The gap (the Design reviewer's round 7, finding 1; the Reviewer passed 3449d1fc).** L-0112 says a kept phone keeps a spec's frozen date after a merge or a push of several commits. That holds where the spec's history was read whole, but a phone that saw the freeze arrive as a one-commit push holds it only in its push record, and push records are dropped at such a move (src/lib/scheduler.js:2409). The row is lost at the merge and does not come back, while a fresh device shows it. Reproduction (dr-ml7, route V): draft X1, freeze X2 seen as a one-commit push, then merge M leaving the spec alone, then a two-commit push P2, then a one-commit body edit B.

**The fix.** At a move that is not one single-parent commit on the tree last taken, a push record that is current (its `at` is the tree last taken) is first folded into the held history, exactly as a later single-commit change would fold it, and only then dropped. That is sound: up to the tree last taken the history is whole by the record's own rule; what the move hides is L-0112's ruled limit. A record that is not current is dropped unfolded as now. Add a test for route V (kept equals fresh at M and P2, also across keep/restore), keep every other test, and keep round 9 (a)/(b) as L-0112 limit tests. Do not change `frozenBy`'s day rule (the Design reviewer's finding 2 is that rule; it is its own item). The Outcome must claim no more than holds.

**Identity, run, return.** As round 10, with `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-11`, TMPDIR under /tmp/claude-0/s/249873984055/scratchpad/bm11-tmp, surface_guard over 3449d1fc..HEAD, the locked runners S-020, S-023, S-024 at 3449d1fc and at your head, a revert check. Never amend or force. Return the six-part contract.
