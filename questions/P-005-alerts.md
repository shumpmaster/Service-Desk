# Ruling needed: how the timeline's phone alerts work, given that the desk's repository is public

Milestone: M8

## In plain words
- The idea: what needs you reaches your phone, each thing on its own, one tap from done.
- Established: the frozen spec has the alert job write, in its run log in the clear, a line for each step it notified, with its name, and read back what it sent from those logs. It names every step, never only a count; uses two urgency levels; and covers all four projects. Today's alert job does almost the opposite, on purpose. It keeps its memory sealed and its log to counts and scrambled keys, groups three or more steps into one "3 things need you" notice, uses one urgency, and covers only the desk's own repository.
- Left open: which way the new spec goes. The catch is that the desk's repository is public, and its run logs can be read by anyone. Two of your projects, the operating model and the portfolio, are private, so logging their step names in the clear there would publish them.
- Next: the superseding spec writes the alerts your way. The alert job's code is a protected area: each change there still needs your verdict, as CI requires.
- Heading: the one timeline (M7), then what needs you first, with alerts (M8).
- Outlook: Plan adjusted, Late.

WHY: this is the one contradiction the Builder found that changes what you get and what is exposed, so it is yours to set before the spec is drafted.
OPTIONS:
  A. Keep the sealed memory, and change the rest (sealed). One notice per step, named on your phone, never grouped; two urgency levels; all four projects. What was sent is kept sealed and out of the logs, as today. Brings: everything the spec promised on your phone, with nothing of your private projects in public logs. Asks of you: a verdict on each change to the alert job. Costs: the largest change to the alert job, about 400 to 800 lines (the Builder's estimate).
  B. Build it as the frozen spec says (in-clear logs). Brings: a simpler job whose record anyone, the desk included, can read back. Asks of you: step names from your private projects appear in a public repository's run logs. Can't be undone once a log is published and copied.
  C. Keep today's alert job as it is (as-is). Brings: no alert work in this build. Costs: grouped notices, one project, one urgency; M8's "each single thing reaches your phone" is not met as written and would be narrowed.
RECOMMENDATION: A. It delivers what you asked for without publishing your private projects' work. Sure: high. Would change it: moving the alert job to a private repository, where clear logs would be safe.
RISK CLASS: R3   REVERSIBILITY: costly (A and C can be undone; B cannot once a log is public)   BLAST RADIUS: the alert job (src/notify), your phone, and what the desk's public logs show
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- J5 has the alert job log each notified step's id and its name in the clear, and read what it sent from those logs only (source: specs/S-018.md, J5, line 422, on item/P-005).
- Today's alert job keeps its memory sealed, logs counts, reasons and keyed hashes only, groups three or more steps into one count, uses one urgency and runs for its own repository only (source: docs/reports/P-005-S-018-builder-sizing.md, 3.4 item 1; src/notify/state.mjs, lines 1-5).
- Service-Desk and Model-Lab are public repositories; Personal-Org-Operating-Model and portfolio are private (source: GitHub's repository settings, read in this session).
- M8 is done when each single thing that needs the owner reaches their phone (source: docs/projects/P-005.md, line 72, on item/P-005).
- src/notify/** is an R3 path: each change needs the Reviewer's verdict and the owner's (source: governance/risk-paths.toml, lines 20 and 36).
- The owner asked for the alerts to be put to them (source: decisions/questions/P-005-pace.md).
