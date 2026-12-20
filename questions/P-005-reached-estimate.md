# A reached milestone: keep "No estimate yet" beside "Reached", or leave the estimate off?

Milestone: M7

## In plain words
- The idea: each milestone's card and its row in Ahead say roughly when it will finish. Until the operating model writes that estimate (its record T31), the plan says the place reads "No estimate yet" (S-020 AC55; the locked check J17).
- Established: a milestone already reached shows "Reached · 22 Nov" and, beside it, "No estimate yet". The plan's words and the locked check ask for exactly this, for every milestone. The sweep first dropped the words from reached milestones, the locked check caught it, and they were put back.
- Decoded: the words look odd on a milestone that is already done, but they are what the plan says. Leaving them off reached milestones changes the plan's words and one locked check, so it is yours.
- Left open: when T31 lands, the place shows the recorded estimate instead, reached or not.
- Next: with A, nothing changes. With B, a one-line extension of the plan, the Check author corrects the one locked check, a Critic passes it, then a small build round with both reviews.
- Heading: the Build gate, your acceptance of M7, then the merge to main and the deploy.
- Outlook: Plan adjusted, Late.

WHY: the words are the frozen plan's and a locked check's, so changing them is a change of meaning (L-0070).
OPTIONS:
  A. Keep the plan's words (keep) — Brings: what the plan and its locked check say, with no more rounds. Asks of you: accept "No estimate yet" beside "Reached" until estimates are recorded. Costs: none; it is built and passed.
  B. Leave it off reached milestones (revise) — Brings: a reached milestone reads cleaner. Asks of you: a small change to the plan's words and one locked check. Costs: an extension spec, a check correction, a build round and their reviews; a few days.
RECOMMENDATION: A. It is honest (no estimate was ever recorded) and costs nothing; T31 replaces it when it lands. Sure: medium. Would change it: if the words would mislead you into thinking a reached milestone is not done.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the words on reached milestones' cards and Ahead rows
DEFAULT: none   TIMEOUT: none

## Context
- The Reviewer found the Ahead row and the card differed on a reached milestone and asked whether a ruling is needed (source: reviews/S-020-pieces/_reviewer-sweep-round1.md, finding 5)
- The locked check asks every milestone's sheet for "No estimate yet" (source: tests/acceptance/S-018/d2-j17-not-recorded.test.mjs:232 on item/P-005)
- The sweep's Builder put the words back on reached rows, as AC55 says (source: docs/reports/P-005-S-020-builder-sweep-2.md:20)
