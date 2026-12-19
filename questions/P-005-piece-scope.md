# Pieces 10 and 12 change shared code their plan names, but the scope check misreads it: a ledger entry, as for S-023?

Milestone: M7

## In plain words
- The idea: every change to the desk's code stays inside the files its frozen plan names, and a check enforces that before work joins the timeline's branch.
- Established: S-020 names the whole shared-code folder with a list of examples in brackets on the same line, and the automatic check reads the brackets as part of the name. So it flags piece 10's changes to shared code (13 flags across its commits, in files such as the scheduler and the page's drawing code) and piece 12's (7 flags). The plan's words cover every one of them. This is the same misreading you settled for S-023 with a ledger entry. I may not widen a plan's scope myself.
- Left open: the check's misreading itself, which goes to the checks' owner as a tooling fault.
- Next: with your yes, a ledger entry on the timeline's branch names the flagged files for these commits, and each piece joins once its reviews pass.
- Heading: pieces 10 and 12 join the timeline's branch.
- Outlook: Plan adjusted, Late.

WHY: Widening a plan's scope, even to what its words already say, needs your answer (your answer on S-023's scope).
OPTIONS:
  A. Ledger entry (revise) — Brings: the reviewed commits join unchanged, with the files named on the record. Asks of you: one entry like L-0088's. Costs: nothing more.
  B. Remake the commits (revise) — Brings: the commits remade under a plan whose areas the check reads correctly; both reviews run again. Asks of you: accept the delay. Costs: a day or more of helpers' time.
RECOMMENDATION: A. The plan's words cover the files; only the check misreads them, as with S-023. Sure: high. Would change it: a reading of S-020 that does not cover the shared-code folder.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the timeline's branch only
DEFAULT: none   TIMEOUT: none

## Context
- The scope check flags 13 shared-code changes in piece 10's commits against S-020 and S-023 (source: reviews/S-020-pieces/_reviewer-page-round3.md)
- The scope check flags piece 12's shared-code changes, covered by S-020's Areas (source: reviews/S-020-pieces/_reviewer-sheets-round5.md)
- The owner settled the same misreading for S-023 by a ledger entry (source: decisions/questions/P-005-s023-scope.md)
