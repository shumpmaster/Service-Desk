# Brief: Reviewer, Design reviewer and Critic, the pieces that finish M7 (P-005, S-020)

*Written by the Chief of Staff (session_01QBwHGHzHFPtpDwprjqJr9A), 21 December 2026.*

Your prompt names the piece, its branch, base and head. Work read-only, in a detached worktree of your own under /tmp/claude-0/s/833008158648/scratchpad, removed after. The builders' worktrees (b1, b3 to b7, c1) are not yours to change. The piece's brief is docs/briefs/P-005-m7-<piece>-builder.md, or -m7-tests-check-author.md (/home/user/Service-Desk). The faults it answers: /tmp/claude-0/s/833008158648/scratchpad/ret/reviewer-red.md, with the numbered failures in /tmp/claude-0/s/833008158648/scratchpad/fails.json. The owner's rulings: decisions/questions/P-005-m7-red-checks.md, P-005-portfolio-page.md, P-005-s018-spec-gaps.md, P-005-bell-unread.md.

**Reviewer:** try to refute the piece against S-020 as frozen and the owner's records. Does the live desk do the thing, or only the adapter? Can the change show something false on unread, unreadable, stale or unusual records? Do its new tests fail when the fix is reverted? Compare the locked files it can reach at base and head, by test name and failure message, with S018_CLONES=/tmp/claude-0/s/833008158648/scratchpad/clones and a TMPDIR of your own. Run the desk suite once, surface_guard and v3_checks scope. Do not run the whole S-025 runner.

**Design reviewer:** judge the drawn screens the piece changes against v56, the library, S-020 and your pack, at 360, 414 and 1280, light and dark, with the harness in /tmp/claude-0/s/833008158648/scratchpad/dr-audit-tools.

**Critic:** for the two test corrections, confirm each does only what the owner allowed, that nothing else a test checks was loosened, and that the J13 test still catches an answered step whose address opens no sheet.

**Return.** First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line. Edit nothing; stop only processes you start. No model names. Do not end your turn waiting for runs.
