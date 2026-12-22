# The live timeline shows no checks or deploys: add them before M7, or as the next item after?

Milestone: M7

## In plain words
- The idea: M7's goal is one timeline showing "every recorded event". Two of its kinds are the automatic checks that run on each change, and deploys, which put a version live.
- Established: neither ever appears in the live list, in any project. The locked tests did not catch it, because they hand the page records that the live desk never reads. The plan for fast page opening does not name these reads, so adding them means changing that frozen plan and its tests.
- Decoded: you would not see a failed check, or who approved a deploy, as a row on the timeline. GitHub still shows both. Three smaller gaps go the same way: library facts being filed (210 in Service-Desk), the separate commits on branches not yet merged (the branch itself shows), and home's two-week strip for a project you have not opened on that device.
- Left open: how many checks and deploys there are. The reviewer could not count them.
- Next: with A, the gaps go in the ledger by name, and the timeline's key says checks and deploys are not shown yet. With B, the plan is revised and comes back to you to freeze before anything is built.
- Heading: M7's last pieces and their reviews, then your verdict and merge into main, the preview and your acceptance of M7.
- Outlook: Plan adjusted, Late.

WHY: leaving out two kinds of event changes what you agreed for M7, so it is yours to decide. The plainer faults found with this one are being fixed now and are not part of this question.
OPTIONS:
  A. Next item after M7 (Recommended) — Brings: the timeline sooner, with a key that says plainly what is not shown yet. Asks of you: accept M7 without checks, deploys and the three smaller gaps. Costs: nothing now.
  B. Checks and deploys before M7 — Brings: both kinds on the timeline from the first day; the three smaller gaps still come after. Asks of you: freeze a revised plan. Costs: a plan revision and its review, new locked tests, a builder round, two reviews and another full test run.
  C. All of it before M7 — Brings: nothing named as missing from these. Asks of you: the same as B. Costs: more than B; library facts alone use most of the reads the plan leaves spare.
RECOMMENDATION: A. The timeline's other kinds are built, and using it will show how much checks and deploys matter to you. Sure: medium. Would change it: you wanting the timeline mainly to watch checks and deploys.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the project pages and home on the timeline
DEFAULT: none   TIMEOUT: none

## Context
- M7 is done when the timeline "shows every recorded event by kind, state and who" (source: docs/projects/P-005.md:73)
- The plan names workflow runs, commit statuses and deploys among the records the timeline reads (source: specs/S-020.md:553, :616, :655 and :691 on item/P-005)
- The plan for fast opening lists the parts of a project's page, and these are not among them (source: specs/S-025.md:19 on item/P-005)
- You chose to have the desk's key read deploys and pass-or-fail marks (source: decisions/questions/P-005-reading.md)
- The Reviewer found these gaps by running the live desk's own code (source: the Reviewer's return on what the live timeline leaves out)
