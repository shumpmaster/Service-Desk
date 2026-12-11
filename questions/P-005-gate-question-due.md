# Ruling needed: from when does a gate or a question count as waiting on the timeline's Needs you list

Milestone: M7

## In plain words
- The idea: each step on the Needs you list shows "waiting since" a time taken from a record. For gates and questions the timeline's frozen plan (S-020) gives two readings and never chose.
- Established: the follow-on plan S-023 (draft 1) picked one; its Critic failed it because the choice is yours. Decoded, the two readings:
  - A. From when the desk first lists it: a gate from the commit that adds its card to the queue; a question from the commit that brings its file to main. Same rule as hold, merge and portfolio cards; every record is always on main.
  - B. From when the wait officially starts (AC40, the same start the "5-minute" measure V8 uses): a gate from when its gate case was filed; a question from when its pull request opened (or, with no pull request, the commit holding its file).
  - The two differ by minutes for a gate (dor-2: 14 minutes) and by as long as a question's pull request stays open for a question, possibly days.
  - Either way the 5-minute measure (V8) keeps its own start, unchanged.
- Left open: which reading.
- Next: the Definer writes your choice into S-023 draft 2, a Critic reviews it, and it comes to you to freeze.
- Heading: M7 built with tests true to its plan, then the Build gate.
- Outlook: Plan adjusted, Late.

WHY: S-023 cannot pass review, and the Needs you times cannot be built, until one reading is chosen.
OPTIONS:
  A. When the desk first lists it (approve) — Brings: one rule for every kind; the list's times match the rows' order on main. Asks of you: nothing more. Costs: a question's time can be later than when its pull request opened.
  B. When the wait officially starts (revise) — Brings: the list's times match the 5-minute measure's. Asks of you: nothing more. Costs: more records to read and one more test case to complete.
RECOMMENDATION: A. "Due" is defined in the plan as when the desk first lists a step (S-020:409); the locked step samples already date gates and questions that way; and it needs no extra reads. Sure: medium. Would change it: you want "waiting since" to match the 5-minute measure.
RISK CLASS: R2 (a spec)   REVERSIBILITY: reversible   BLAST RADIUS: the "waiting since" time and order of gates and questions on the timeline; nothing on the desk's main branch until the Build gate
DEFAULT: none   TIMEOUT: none

## Context
- The Critic's round 1 verdict on S-023, blocking finding B1 (source: reviews/S-023/_plan-review-round1-critic.md)
- S-023 draft 1 (source: build/definer/S-023 at a2762e1c)
- S-020 holds both readings; its locked README says "J4's check accepts either" (source: tests/acceptance/S-018/d3-README.md:148)
