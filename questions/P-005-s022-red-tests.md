# Two old locked tests that contradict a later frozen plan: correct them?

Milestone: M7

## In plain words
- The idea: the timeline's locked tests check that the build does what the frozen plans say. A test locked earlier (S-018's) can disagree with a plan frozen later (S-022) that changed what the desk draws.
- Established: two S-018 tests have been red since piece 10, and the build follows S-022 in both:
  - the numbering test's "plan order" case swaps M9 and M10, two milestones not yet begun in a phase not yet reached, and expects the list to compare them; S-022 AC1 says a phase not reached stays in Ahead and is not drawn in the list, so there is nothing to compare;
  - the words test says the owner's commit, naming no spec, must not be drawn "under M4"; S-022 AC2 draws such events at project level after the last phase row, so M4's row is always somewhere above it and the test reads that as "under M4".
- Decoded: the tests ask for what S-022 later ruled out. S-022's list of locked-check changes did not name these two. No ruling covers them yet. A red test the plan contradicts cannot pass, and the Build gate needs the tests passing.
- Left open: nothing else; no other criterion changes.
- Next: with A, the Check author corrects the two tests to S-022 (the plan-order case compares two milestones the list does draw; the words test looks for the event's own milestone, not the nearest row above), a Critic checks the correction, and it joins item/P-005. With B, the Builder changes the list, which S-022's frozen words forbid.
- Heading: the Build gate, your acceptance of M7, the merge to main and the deploy.
- Outlook: Plan adjusted, Late.

WHY: a locked test is frozen with its plan; correcting one changes a frozen check, which is yours (L-0070), as with the Research cut's test (#569).
OPTIONS:
  A. Correct the two tests to S-022 (revise) — Brings: the tests check what the plan says; the Build gate's red list shrinks. Asks of you: nothing more. Costs: one Check author round and a Critic, about a day.
  B. Leave them red (keep) — Brings: no change to locked tests. Asks of you: accept two red tests at the Build gate, explained in its case. Costs: none now; the gate case carries them.
  Not offered: changing the build to the tests, since S-022's frozen words forbid it.
RECOMMENDATION: A. The tests ask for what a later frozen plan ruled out. Sure: high. Would change it: finding that S-022 meant to keep these two as they are.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: two locked tests in tests/acceptance/S-018
DEFAULT: none   TIMEOUT: none

## Context
- The plan-order case swaps M9 and M10 and asks the test to compare them (source: tests/acceptance/S-018/d2-ac47-numbers.test.mjs:195-201 on item/P-005)
- The words test reads the nearest milestone row above the owner's commit (source: tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs:26-38 on item/P-005)
- S-022 keeps a phase not reached out of the list and draws unplaced events at project level (source: specs/S-022.md:42-43 on item/P-005)
- S-022's list of locked-check changes names neither test (source: specs/S-022.md:90-122 on item/P-005)
- The piece 10 Builder stopped on both and built to S-022 (source: docs/reports/P-005-S-020-builder-page.md:93-101)
