# Ruling needed: write one more follow-on plan (S-024) that completes the rest of the timeline's short test cases, and whether four of them get the check run that really happened

Milestone: M7

## In plain words
- The idea: on the timeline's Needs you list, every step shows when it started waiting, always taken from a record, never guessed (your answer "Write S-023 (Recommended)").
- Established: S-023 completed six test cases, but its list came from counting failing tests, not from checking every case. The Definer and the Check author have now each checked every case, separately, read-only:
  - About 20 more case files are short. They list a step (mostly a "hold" card, which stops the pipeline after a failed check) without the commit that shows when it started waiting. A desk that never guesses cannot pass them.
  - Three cases S-023's reviewer thought short are fine.
  - Every missing record exists on GitHub and can be fetched now.
  - Locked tests change only through a new frozen plan, as with S-022 and S-023.
- Left open: two things. First, whether to write that plan. Second, one choice of meaning. Four cases (13, 17 and 18 November) leave out a check run that had in fact passed before the moment the case shows. With no run in the case, the desk rightly lists the hold card as still waiting. With the real run, the hold card is already over and is not listed. One older test (alerts for a fifth project) currently expects that hold card to be sent as an alert.
- Next: the Definer writes S-024 with your choice, a Critic reviews it, and it comes back to you to freeze. The test writer then completes the cases, and a Critic checks them. Meanwhile the Builder carries on; these tests stay red and are reported as a known gap, not a build fault.
- Heading: M7 built with tests true to its plan and to GitHub, then the Build gate.
- Outlook: Plan adjusted, Late.

WHY: Until these cases hold their records, about 20 case files keep their Needs you tests red whatever the build does, and the Build gate cannot pass. The four-case choice decides what those tests expect, so it is yours.
OPTIONS:
  A. Write S-024, and give the four cases their real runs (approve, real runs) — Brings: every case true to GitHub, and four more checks that a hold card leaves once its run passes. Asks of you: the alert test for the fifth project stops expecting that hold card; you approve that at the freeze. Costs: a Definer, a Critic, a Check author and a Critic on the checks, about $15.
  B. Write S-024, and keep the four cases without the run (approve, keep as read) — Brings: no older expectation changes; the cases are marked as altered and the hold card is dated from its commit. Asks of you: accept four cases that hold a read GitHub never gave. Costs: the same, about $15.
  C. Not yet (hold) — Brings: nothing. Asks of you: an answer later. Costs: about 20 case files stay red at the Build gate.
RECOMMENDATION: A. The timeline exists to show what the records say; a test case that leaves out a run that really happened teaches the desk to show a closed hold as open. The Check author recommends A; the Definer recommends B, to avoid changing a locked expectation. Sure: medium. Would change it: the alert test having nothing else to send; it does (a stop card, a readiness card and questions, in its case file).
RISK CLASS: R2 (a spec)   REVERSIBILITY: reversible   BLAST RADIUS: the timeline's tests and its Needs you times; nothing on the desk's main branch until the Build gate
DEFAULT: none   TIMEOUT: none

## Context
- S-023's checks' Critic found listed steps whose due record no case holds (source: reviews/S-023/_critic-checks.md, finding 1)
- The Definer's read-only audit of every case, with the route and its recommendation of B (source: docs/reports/P-005-short-j4-cases-definer.md)
- The Check author's read-only audit of every case, with the records and its recommendation of A (source: docs/reports/P-005-short-j4-cases-check-author.md)
- Both found S-023's three merge copies not short: each holds a passing run (source: docs/reports/P-005-short-j4-cases-definer.md, section 1)
