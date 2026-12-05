Ruling: after S-019's draft 8 review failed on one locked rubric line outside the sweep's search, the Definer names it as moving, searches every locked file in tests/acceptance/S-018/ and checks/S-018/ again, and a fresh Critic checks only that change; on a PASS, S-019 freezes with no question to the owner
Recorded: the owner's own answer (the owner answered in the session by the question tool, verbatim; the Chief of Staff wrote it down)
Milestone: M7, M8

Question: questions/P-005-s019-draft8-stop.md, filed and pushed on claude/chief-of-staff-p005-816qgy before it was put, and put to the owner in the Chief of Staff's session session_01QBwHGLxL1Y4CMTUWrrEXuK on 5 December 2026, by the question tool. Recorded in the same pull request; the leftover question file is deleted in a pull request of its own once both are on main.

## The owner's words, verbatim
- "S-019's draft 8 review failed on one point. The sweep by search worked where it looked: every trace of the weekly count in the spec and the locked tests is moved or noted, every kept test still loads, and nothing was added. But the reviewers' written checklist is in a folder the sweep wasn't told to search, and one line there still fails the build unless the notes explain the weekly count, which S-019 no longer builds. It is the only trace in that folder. How do we go on? (Card: questions/P-005-s019-draft8-stop.md)" Options: "Name it, confirm, freeze (Recommended)"; "Hold for now". Answer: "Name it, confirm, freeze (Recommended)"

## What it means for S-019
The Definer writes draft 9: checks/S-018/review-rubric-d3.md:29 (D3-R12)'s "and AC41's" counts named as moving with the count, in the locked-check list and "Stand unchanged, by file"; d3-README.md:27 moved with :41 and :80 (the review's note 3); a search for every name of the count over tests/acceptance/S-018/ and checks/S-018/, its output given; adding nothing. A fresh Critic checks only that change and the wider search; a PASS is recorded as reviews/S-019/plan.md and S-019 freezes at draft 9; a FAIL goes back to the owner.
