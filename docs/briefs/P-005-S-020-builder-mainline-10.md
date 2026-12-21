# Brief: Builder, main-line dating round 10, keep held histories across a merge (P-005, S-020)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 21 December 2026, under the owner's answer "Keep the date (Recommended)" (questions/P-005-kept-freeze.md, #588; ledger L-0112 on item/P-005).*

**Where.** /tmp/claude-0/s/249873984055/scratchpad/wt-mainline, on build/builder/S-020-mainline at 907ccd2c. Touch only src/** and tests/desk/**.

**The change.** Take out round 9's dropping of every held spec history at a move that is not one single-parent commit on the tree last taken (4ff22c83, fault 1): held histories, `grown` and `changes` are kept across such a move as at 8ede4500, so "A spec is frozen" stays on a kept device after a merge. Keep the rest of round 9: PAGE_STORE_VERSION 3 with `<project>#page-v3` and the v2 name deleted, and round 8's restore rule; push records are still dropped at such a move, as at 8ede4500. Rounds 6–8's behaviour for single commits stays. Adjust round 9's tests: the (a) and (b) cases become known-limit tests, asserting today's answer with a comment citing L-0112 (the hidden change-and-restore inside one move); tests 11, 12 and 16 go back to their 8ede4500 assertions; add a test that a kept device still shows a frozen spec's event after a merge that does not touch it, equal to a fresh device. The Outcome must claim no more than holds and name the limit.

**Identity, run, return.** As round 9, with `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-10`, TMPDIR under /tmp/claude-0/s/249873984055/scratchpad/bm10-tmp, surface_guard over 907ccd2c..HEAD, the locked runners S-020, S-023, S-024 at 907ccd2c and at your head, a revert check. Never amend or force. Return the six-part contract.
