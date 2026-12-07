Ruling: Where it is shown, and by item, role and route — a line folded into another event's row is numbered inside the row that holds it, its own milestone field unchanged; a step's ending record is the first result line after it for the same item, role and route, whatever the time in its session
Recorded: the owner's own answers, given in the Chief of Staff's session by the question tool on 7 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y)
Milestone: M7

Questions, as put:
  1. "In the timeline's list, a commit can be folded into the row of the step it served. If that commit's own record names no milestone, where should its number come from? (Card in #544: questions/P-005-s022-choices.md)"
     Options: "Where it is shown (Recommended)": "Numbered inside the row that holds it (e.g. 2.1.2 beside 2.1.1). The locked numbering test and the current build already do this. Its own milestone field stays 'not recorded'." / "By its own record": "Numbered 5, 6 and on at the project level, away from the row it's folded into. A locked numbering test changes too, and unfolded lines carry numbers from elsewhere in the list."
  2. "The pipeline's log ties a finished step to its result. For three research steps (Q-006, Q-013, Q-028), the time stamp on the result line is a few minutes off the step's own. How should a step be tied to its result? (Card in #544)"
     Options: "Item, role and route (Recommended)": "The next result for the same work, role and route ends the step even if the time stamp differs. The three show finished; only the 7 Dec 01:21 check run, which never reported back, shows 'stalled'." / "Exact time only": "The strict reading the build uses today. The three finished research steps show 'stalled' for good."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-07 by the session's question tool, after the question file was filed in #544 and before #544 merged. A first asking was cut off by a restart of the session's worker before any answer; it was asked again, unchanged but for one word ("the time stamp on the result line" for "the result line's time stamp").

## The owner's words, verbatim
1. "Where it is shown (Recommended)"
2. "Item, role and route (Recommended)"

## How it is carried out
- The Definer writes both into S-022 draft 3 as the rule; a fresh Critic reviews it (round 2); the owner freezes it.
- Choice 1 reverses the Definer's earlier reading of rolled-up numbering (docs/reports/P-005-S-020-definer-questions.md, point 6), which was reported to the owner as a build fix; that fix is dropped, and the build keeps numbering a rolled-up event inside its host's parent.
