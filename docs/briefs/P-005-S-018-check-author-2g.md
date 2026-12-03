# Brief: the Check author widens the one too-strict line (C2-AR)

*Written by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ), 3 December 2026. Sent to part 2's Check author. Follows briefs 2b to 2f. The owner ruled (decisions/questions/P-005-s018-checks-stop-4.md): fix it; the Chief of Staff confirms by runs, no further review.*

Round 6's Critic found (C2-AR): d2-j17-not-recorded.test.mjs:166-168 and :176, `check(r, 'project name', { anyOf: [short, p] }, …)` with `p = deskProject(...)`. When the desk records the short name, both options are "Service-Desk", so a desk showing "shumpmaster/Service-Desk" on the page fails, though spec line 170 and d2-README row 11 allow `<repo>` or `<owner>/<repo>`. Do:
1. Accept the drawn name when `repoName(got) === short` and `got` is either `short` or `<owner>/short`; keep the failure for any other name, the plan's id, or "not recorded". Change nothing else.
2. Add a correct stand-in variant `short-record-long-name-ok` (records short, page shows "shumpmaster/Service-Desk") and a break `wrong-project-name` (shows another name). Run the whole d2 suite: correct fake, short-project-ok and short-record-long-name-ok must fail nothing; short-project-nr and wrong-project-name must fail. Wait for these runs before returning; do not re-run the full break set.
3. Same branch, same identity, `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-2g`. Return briefly with the diff and the five runs' results.
