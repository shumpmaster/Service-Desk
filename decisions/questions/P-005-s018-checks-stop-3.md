Ruling: fix the eight part 2 tests of S-018's locked checks to take the project from the desk's own output, and re-check those lines only
Recorded: the owner's own answer (the owner answered in the session by the question tool, verbatim; the Chief of Staff wrote it down)
Milestone: M6, M7, M8

Question: questions/P-005-s018-checks-stop-3.md, filed at 056f48fc on the records branch before it was put, and put to the owner in the Chief of Staff's session session_01QBwHGLvA3CDc4eWNRUY8GQ on 3 December 2026, by the question tool. Recorded in the same pull request as its question (AGENTS.md §5), as this session can push one branch only.

## The owner's words, verbatim
Put as one question:
- "Stop card 3: after the line-only re-check passed, a stand-in desk that writes each project the spec's short way ('Service-Desk') still fails 8 part 2 tests, because each takes the long name 'shumpmaster/Service-Desk' from its own test data instead of from the desk. M6's own checks are not affected. How should the project's written form be settled?" Options: "Fix the eight, re-check (Recommended)"; "Fix the form in the contract".

S. "Fix the eight, re-check (Recommended)"

## What it means for S-018
The contract keeps the spec's "<repo>": a desk may write a project as "Service-Desk" or "shumpmaster/Service-Desk". Part 2's Check author changes the eight tests (AC16, J13 tests 62 and 63, J14, J15 awkward, J17 no-plan and plans, J3 awkward) to take the project from the desk's own output or compare by repository name, with the short-name and long-name stand-ins both passing. One fresh Critic checks only those lines. On a pass, pushing the checks to item/P-005 is asked again.
