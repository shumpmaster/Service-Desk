# Brief: Check author, two corrections to locked tests (P-005, S-020, M7)

*Written by the Chief of Staff (session_01QBwHGHzHFPtpDwprjqJr9A), 21 December 2026.*

Worktree /tmp/claude-0/s/833008158648/scratchpad/c1, branch build/check-author/S-020-m7-tests, from item/P-005. Do not read or open the builders' work (any other build/ branch or worktree under /tmp/claude-0/s/833008158648/scratchpad). Commit as `git -c user.name=check-author -c user.email=check-author@agents.invalid commit`, one trailer paragraph: `Outcome:`, `Agent-Session: session_01QBwHGHzHFPtpDwprjqJr9A/check-author-1`, `Spec: S-020`. No model names. Your surface only. Follow the form earlier corrections took (L-0100; build/check-author/S-018-fix) on where a corrected copy goes and what the ledgers and supersede tables must hold.

The owner answered questions/P-005-m7-red-checks.md (#599):
1. Words: "Design stands, fix test (Recommended)" ("Words stays as frozen. The test writer stops the test asking for the four names, and a Critic checks the change."). The AC53 test (red check 76 in /tmp/claude-0/s/833008158648/scratchpad/fails.json: "each thing that waits has one kind and one name...") asks the Words sheet for "Question", "Design gate", "Failure card" and "Deploy", which v56's frozen list does not hold (docs/design/library/components/Glossary/README.md; docs/design/mockups/timeline-v56-craft.html:12019-12048). Stop it asking Words for those four names only. It must still check Words for the kinds v56 does name, and every other place it checks, unchanged.
2. The faulty test: "Correct the test (Recommended)" ("The test writer makes it skip entries with no id, and nothing else. A Critic checks it still catches the real fault."). tests/acceptance/S-020/s020-j13-addresses.test.mjs:164 and :176 (red check 85) crash on S-024's copy of the case, which adds a `{ "kind": "hold" }` entry with no id. The fault it must still catch: an answered step's address opens no sheet.

Verify with the S-025 runner's hooks on the files you touch and the ledger tests, S018_CLONES=/tmp/claude-0/s/833008158648/scratchpad/clones and a TMPDIR of your own, before and after, by test name and message; not the whole runner. Show that each corrected test still fails for the right reason on item/P-005 as it stands, and with a stand-in desk that breaks what it checks. Run surface_guard diff on your range.

**Return** the six-part contract: changed (by file) · why · verified (command + output) · undone · needed outside your surface · open questions. Do not end your turn waiting for runs.
