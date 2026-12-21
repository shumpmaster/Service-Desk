# Brief: Design reviewer, the whole-desk audit at M7's acceptance (P-005)

*Written by the Chief of Staff (session_01QBwHGHzHFPtpDwprjqJr9A), 21 December 2026.*

M7 is the timeline's build. Its every piece is joined on item/P-005 and was passed by you piece by piece (reviews/S-020-pieces/_design-*.md). Before the owner accepts M7 and merges it into main by hand, your charter's periodic audit applies: audit the whole desk, every screen and every project it shows, in the form your design domain pack names, as it will look once merged.

The tree to audit is `orch/P-005-merge-main` (worktree /tmp/claude-0/s/833008158648/scratchpad/merge; do not change it): item/P-005 with main merged in. main brings no change under src/ or tests/, so the desk's code is item/P-005's. Make your own detached worktree of it under /tmp/claude-0/s/833008158648/scratchpad/dr-audit if you need to build or take shots (`npm --prefix src ci && npm --prefix src run build`; the shot tools are in tests/desk/tools/), and remove it after.

**Audit against:** the frozen design (mockups v56 and v57 as committed in docs/design/mockups/, the Desk Element Library, docs/design/cards/), S-020 to S-026 as frozen, and the owner's answers recorded in decisions/questions/P-005-*.md. Cover, at a phone's width and at desktop width, in light and dark: home (priority list, phase, live label), Needs you, each project's page with its timeline, branch map, wait sheet and sheets, the bell and the reader, for every project the desk shows (P-001 to P-005 and the portfolio). Include the hand checks that can be judged without a real phone: the live label on home (S-025 S25-2) and the main-line dating of rows (the Critic's N3, now under S-020 rule (x)), on the fixture records the shot tools use. Say plainly which checks need a real phone and live records (AC5's five-second first open), and what you would look for there.

Mark each finding blocking (it breaks a frozen design line, a ruling or a criterion: cite it) or not (a polish note). Known and recorded, not findings: IBM Plex not rendering in this container; the limits in L-0112 to L-0116.

**Return.** One plain-English paragraph first. Then `Verdict: PASS` or `Verdict: FAIL` on its own line, then `Outcome: <one plain sentence>`, then the audit in your pack's form with file:line citations and the screenshots' paths under /tmp/claude-0/s/833008158648/scratchpad/dr-audit-shots. Do not repeat the verdict line anywhere else. Edit nothing in the repository; stop only processes you start. Never put model names in any file. Do not end your turn waiting for runs.
