# Ruling needed: what number the timeline gives an event that belongs to no milestone

Milestone: M7

## In plain words
- The idea: on the timeline, every phase, milestone and event carries a number, counted inside the level above (phase 2, milestone 2.2, event 2.2.10), and the same records always give the same numbers.
- Established: the timeline's reader is built, reviewed and on the timeline's branch. Most events name their milestone, and those number cleanly. Some events name none (a ruling made outside any milestone, a session's own record, an early commit). The plan says every event shown has a number, but not where an event with no milestone is counted. Your 3 December ruling covered events outside a sprint, not events outside a milestone.
- Left open: where such an event is counted.
- Next: I brief the Builder's next piece to number them your way, and the Reviewer checks it against your words. On B nothing changes in the code.
- Heading: M7 built and through the Build gate, then M8 and M11.
- Outlook: Plan adjusted

WHY: the Builder had to pick a reading to finish the piece, and its pick can shift a phase's number: if an event with no milestone started before the Design phase, Design shows as 3, not 2. Left unruled, the numbers you see on the timeline follow a choice nobody made on purpose.
OPTIONS:
  A. Count them after the phases (after) — Brings: phases always keep their fixed numbers (Discovery 1, Design 2, Build 3, Launch 4); an event with no milestone is numbered 5, 6 and on, in time order, at the end of the project's list. Asks of you: nothing more. Costs: a small change in the next piece.
  B. Count them among the phases by time (among) — Brings: the list reads strictly in the order things happened, as the Builder built it. Asks of you: accept that a phase's number can differ between projects when such an event comes first. Costs: none.
  C. Show them with no number (none) — Brings: numbers mean milestone work only. Asks of you: a change to the frozen plan, since it says every event shown carries its number. Costs: a plan revision and a fresh check of the locked tests.
RECOMMENDATION: A. It keeps phase numbers the same in every project, which is what the plan's "a phase by the operating model's order" means, and costs one small change. Sure: medium. Would change it: you wanting the list strictly in time order above all.
RISK CLASS: R1 (what a number on the desk shows)   REVERSIBILITY: reversible   BLAST RADIUS: the numbers on the timeline's list; no record changes
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- AC47 says each level is counted inside the one above, "a phase by the operating model's order of phases", "an event by its time", and every phase, milestone, sprint or event shown carries its number (source: specs/S-020.md:444 on item/P-005)
- The reader counts an event whose record names no milestone "in the project's own list beside its phases, in the order things started" (source: src/lib/eventnumbers.js:18 on item/P-005, 62549637)
- The Builder asked this as its first open question: "AC47 does not say where such an event is counted" (source: docs/reports/P-005-S-020-builder-reader.md, section 6)
- The 3 December ruling C accepted "either numbering for an event outside a sprint" (source: decisions/questions/P-005-s018-spec-gaps.md)
- The reader passed its third review round and was merged into the timeline's branch on 7 December (source: reviews/S-020-pieces/_reviewer-reader-round3.md)
