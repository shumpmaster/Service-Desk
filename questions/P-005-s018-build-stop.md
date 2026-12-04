# Ruling needed: the timeline's build is several times the spec's size, and five parts of the spec contradict the desk's code

Milestone: M7, M8

## In plain words
- The idea: one view of everything the AI team does across your four projects, with what needs you first; the tests are written before any building, so the build is judged against the spec and not against itself.
- Established: a Builder on a different model from the one that wrote the tests read the desk's code and wrote nothing. It sizes the build at about 14,500 to 26,500 lines of code and 550 to 1,100 tests. The spec estimated 3,500 to 6,000 lines and 160 to 260 tests, with a ceiling proposed at 12,000 lines, so even the low end passes it. The spec missed that the new screens are a second desk beside the first, and that the reader covers four projects' record forms.
- Left open: five parts of the frozen spec contradict the code, which the spec's own stop rule sends to you. (1) Phone alerts: the spec wants notices logged in the clear, every step named and two urgency levels, but today's sender keeps its memory encrypted, groups three or more steps into a count, and changing it is outside the spec's areas. (2) Waiting items: today's list has three kinds the spec's closed list of six has no place for (a held loop, a merge to do by hand, a card that went missing). (3) Addresses: the new home's address is the one the old home, which stays until M10, uses today. (4) Reading: the desk's server code must read much more than today, which the spec names as a stop. (5) The portfolio is read as a target, not a project, and changing that touches a protected settings file.
- Next: on A, the Definer writes a superseding spec that takes these five and the true size, each contradiction put to you as a choice in its draft; it is reviewed, the tests are added to only where the meaning changes, and the Build gate comes to you with a ceiling. On B, the same, but the phone alerts move to a later spec, so this build is smaller. On C, everything stays as it is until you decide.
- Heading: the one timeline (M7), then what needs you first, with alerts (M8).
- Outlook: Rethinking, Late.

WHY: building now would break the frozen spec in five places and pass the ceiling from the first piece; the stop rule exists for exactly this. Each week unruled holds the build.
OPTIONS:
  A. Re-specify: a superseding spec, M7 and M8 together (re-specify). Brings: a spec the code can meet, a true size and a ceiling you set knowingly. Asks of you: five choices in the draft. Costs: a Definer draft, a plan review and added tests; several days.
  B. Re-scope: a superseding spec for M7 and M8 without the phone alerts, which go to a later spec (re-scope). Brings: a smaller first build, with the hardest contradiction (the sender) set aside. Asks of you: four choices in the draft; alerts later. Costs: as A, a little less.
  C. Hold the timeline here (hold). Brings: nothing lost; every record stays. Costs: no progress on the timeline.
  D. Stop the timeline (drop). Brings: the effort goes elsewhere. Asks of you: giving up the one view. Can't be undone.
RECOMMENDATION: A. Every contradiction is one a draft can settle with your choice, and the alerts are what you asked the timeline for ("each single thing that needs them reaches their phone"). Sure: medium. Would change it: wanting a first, smaller version on your phone sooner (then B).
RISK CLASS: R0   REVERSIBILITY: reversible (A to C); D can't be undone   BLAST RADIUS: the timeline (P-005), its spec, tests and build
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- The Builder's read-only sizing and its five contradictions, each cited to the code (source: docs/reports/P-005-S-018-builder-sizing.md, sections 3.3 and 3.4).
- The spec's estimate and proposed ceiling (source: specs/S-018.md, "Stop rule, rollback, cost", on item/P-005).
- The stop rule sends to the owner a reading of the code that contradicts J1, J4, J5 or J13, a change the sender runs, or a build that passes the ceiling (source: specs/S-018.md, "Stop rule, rollback, cost", on item/P-005).
- M8 is done when each single thing that needs the owner reaches their phone (source: docs/projects/P-005.md, line 72, on item/P-005).
- A change of meaning to a frozen spec needs a superseding spec (source: AGENTS.md §1).
