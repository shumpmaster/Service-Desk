Ruling: After the phases — on the timeline, an event whose record names no milestone is counted after the project's phases, which keep the operating model's fixed numbers (Discovery 1, Design 2, Build 3, Launch 4); such events are numbered 5, 6 and on, in the order of their time, at the end of the project's list
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 7 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGNEWNnDQPk2bek2tcZ)
Milestone: M7

Question, as put: "On the timeline, every phase, milestone and event gets a number (phase 2, milestone 2.2, event 2.2.10). Some events belong to no milestone: a ruling made outside one, or an early commit. The plan doesn't say where those are counted. The Builder counted them among the phases by time, so a phase's number can shift: Design could show as 3 instead of 2 in one project. Where should those events be counted?"

Options, as put:
  1. "After the phases (Recommended)": "Phases keep fixed numbers in every project (Discovery 1, Design 2, Build 3, Launch 4). Events with no milestone get 5, 6 and so on, in time order, at the end of the list. One small change in the next piece."
  2. "Among the phases by time": "Keep what the Builder built: the list reads strictly in the order things happened, but a phase's number can differ between projects. No change."
  3. "No number at all": "Numbers mean milestone work only. The frozen plan says every event shown has a number, so this needs a plan revision and a fresh check of the locked tests."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-07 by the session's question tool, after the question file was filed (commit 505c0e10 on claude/chief-of-staff-handoff-ctxknd).

## The owner's words, verbatim
"After the phases (Recommended)"

## How it is carried out
- The Builder's next piece changes src/lib/eventnumbers.js so phases keep their fixed numbers 1 to 4 and an event with no milestone (or whose milestone has no phase) is numbered from 5 on, in time order, after them; the Reviewer checks it against these words.
- This reads AC47 (specs/S-020.md:444, "a phase by the operating model's order of phases") and adds no criterion; the frozen plan is not revised.
