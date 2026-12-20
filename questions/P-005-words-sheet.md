# The Words sheet: correct its locked test to the frozen design?

Milestone: M7

## In plain words
- The idea: the Words sheet explains the desk's words (strike, tests, automatic checks, the stop card, who does the work). The plan, S-020 AC53, says it follows "the card map's order (v56, B3)" and "says that the workers are AI sessions".
- Established: three sources disagree.
  - The order: the locked test wants Strike, Tests, Automatic checks, Stop card, Who does the work; the card map lists Tests and Automatic checks before Strike and the stop card; mockup v56, which the build follows, puts Who does the work first, then Strike, Stop card, Tests, Automatic checks.
  - "AI sessions": v56's words are "The workers are AI … an AI assistant (a Claude session)"; the test looks for the exact words "AI sessions".
  - "Orchestrator": v56 and the build name the scheduler "Scheduler (the Orchestrator)"; the test fails any screen whose words say "Orchestrator".
- Decoded: the build shows exactly what the approved design shows. The test asks for an order no source gives and for words the design does not use. Its parts for the waiting kinds' names already reach only the six kinds S-018 named, by your earlier answer to open question 34.
- Left open: nothing else in the Words sheet.
- Next: with A, the Check author corrects the test to v56's order and words (the scheduler entry may name the Orchestrator in brackets, as v56 does), a Critic checks it, and it joins item/P-005. With B, the Builder reorders the sheet and rewords two entries, a change to the frozen design, and the test is still corrected for its order.
- Heading: the Build gate, your acceptance of M7, the merge to main and the deploy.
- Outlook: Plan adjusted, Late.

WHY: AC53's words point two ways (the card map and v56), and its locked test disagrees with both, so which one stands is a frozen plan's meaning (L-0070).
OPTIONS:
  A. The design stands; correct the test (revise) — Brings: the sheet stays as the approved mockup draws it; the test checks v56's order and words. Asks of you: read AC53's order as v56's. Costs: one Check author round and a Critic.
  B. The card map's order and words (revise) — Brings: the sheet matches the card map's list and says "AI sessions" outright, with no "Orchestrator". Asks of you: a change to the frozen design. Costs: a design note, a build round with two reviews, and the test corrected anyway.
RECOMMENDATION: A. The build already matches the design you approved; only the test is off. Sure: medium. Would change it: a wish that the Words sheet read in the card map's order.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the Words sheet and one locked test
DEFAULT: none   TIMEOUT: none

## Context
- The locked test's order and its "AI sessions" and "Orchestrator" checks (source: tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs:105-125 on item/P-005)
- AC53 asks for the card map's order and cites v56 (source: specs/S-020.md:450 on item/P-005)
- The card map's glossary order (source: docs/design/cards/README.md:45-69)
- v56's Words sheet (source: docs/design/mockups/timeline-v56-craft.html:8666-8668, :12019-12048)
- The sheets Builder raised it and built to v56 (source: docs/reports/P-005-S-020-builder-sheets.md:63-69)
