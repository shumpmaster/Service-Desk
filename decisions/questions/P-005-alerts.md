Ruling: A, with an addition: the alert job keeps its sealed memory and is changed to send one named notice per step, never grouped, at two urgency levels; and it covers every project the desk connects, now and in future, not only today's four
Recorded: the owner's own answer (the owner answered in the session by the question tool, in words of their own, verbatim; the Chief of Staff wrote it down)
Milestone: M8

Question: questions/P-005-alerts.md, filed at bf92a3ce in pull request #503 before it was put, and put to the owner in the Chief of Staff's session session_01QBwHGL5kDnagwPsJbcZjoK on 4 December 2026, by the question tool. Recorded in the same pull request as its question (AGENTS.md §5), as this session can push one branch only.

## The owner's words, verbatim
Put as one question:
- "Phone alerts. The frozen spec has the alert job write each step it sent to your phone, by name, into its run log in the clear, and read back from those logs what it already sent. It also names every step (never just '3 things need you'), uses two urgency levels, and covers all four projects. Today's job does the opposite on purpose: it keeps its memory sealed, logs only counts and scrambled keys, groups three or more steps, uses one urgency, and covers only the desk itself. The catch: the desk's repository is public, so anyone can read its run logs, and your operating model and portfolio are private, so clear logs would publish their step names. Changes to the alert job still need your verdict either way (CI requires it). Which way?" Options: "Sealed memory, rest changed (Recommended)"; "As the spec says: clear logs"; "Keep today's alerts as they are".

"I’m okay with the sealed memory, but I want to ensure that any project from here on out will get alerts associated - not only the 4 projects today."

## What it means for the superseding spec
- J5 is rewritten: what was notified is kept in the alert job's sealed memory, never in clear logs; one notice per step, named, never only counted (AC23); two urgency levels (AC25).
- Coverage follows the desk's connected projects, not a fixed list: a project the desk connects later gets alerts with no change to the alert job's code, and the spec's checks test a fifth, added project.
- Each change to src/notify/** still carries the Reviewer's verdict and the owner's (governance/risk-paths.toml).
