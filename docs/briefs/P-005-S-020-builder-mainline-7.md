# Brief: Builder, main-line dating round 7, passing over seen one-commit pushes that leave the spec alone (P-005, S-020)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 21 December 2026, answering the Builder's round 6 open question.*

**Where.** /tmp/claude-0/s/249873984055/scratchpad/wt-mainline, on build/builder/S-020-mainline at eba056dd. Touch only src/** and tests/desk/**.

**The answer.** Allow it, narrowly. The strict rule would almost never date a freeze on a real repository, where unrelated one-commit pushes land between a spec's edit and its freeze. A recorded push stays foldable across each tree the device takes whose head is ONE single-parent commit sitting directly on the tree last taken AND whose blob for the spec is unchanged. That commit provably did not touch the spec. Any other step for that spec drops `pushed` as now: a multi-commit push, a merge, a tree not taken (a gap), a rewrite, a removal, or a changed blob that is not itself a single-parent commit on the last taken tree. Restore test 5's original last assertion (the kept device gives H2 after H3, then E), keep tests 12–14 passing (the hidden change-and-restore flows still give no event, never P1), and add a test where a multi-commit push leaving the spec alone sits between the recorded push and the next change (no event). The Outcome must claim no more than holds.

**Identity, run, return.** As round 6, with `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-7`, TMPDIR under /tmp/claude-0/s/249873984055/scratchpad/bm7-tmp, surface_guard over eba056dd..HEAD, runners at eba056dd and your head. Never amend or force. Return the six-part contract.
