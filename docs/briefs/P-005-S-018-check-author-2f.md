# Brief: the Check author makes part 2's tests take the project from the desk (the owner's third ruling)

*Written by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ), 3 December 2026. Sent to part 2's Check author, resumed. Follows briefs 2b to 2e; every rule there holds. The owner ruled (decisions/questions/P-005-s018-checks-stop-3.md): "Fix the eight, re-check (Recommended)".*

The contract keeps the spec's "<repo>": a desk may write a project as "Service-Desk" or "shumpmaster/Service-Desk". Do:
1. Fix the eight tests your short-name run found (your report: docs/reports/P-005-S-018-check-author-2e-shortname.md; tests 48, 62, 63, 68, 75, 77, 78, 111) as one class: take the project from the desk's own output (its events, `projects`, J4's `project`, the bell's keys) or compare by repository name, as d2-README D2-2 says. Then search every d2- test for any other place that uses a case file's project name against the desk's output, and fix those too.
2. Keep the short-name stand-in fully consistent. Run the whole d2 suite with your fake three ways: the correct fake (long names), short-project-ok (both must fail nothing), and short-project-nr (must fail). Re-run your earlier breaks; each must still fail.
3. Same branch, same identity, `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-2f`. Wait for your runs to finish before you return. Return the six-part contract with each fix by file:line.
