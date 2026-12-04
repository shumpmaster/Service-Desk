# Ruling needed: eight timeline checks reject a correct desk that writes a project by its short name

Milestone: M6, M7, M8

## In plain words
- The idea: one view of everything the AI team does across your four projects, with what needs you first; the tests are written before any building, so the build is judged against the spec and not against itself.
- Established: the line-only re-check you allowed passed, so every part of the locked checks has passed review. Then a check by the Check author's own stand-in desk, one that writes each project the spec's short way ("Service-Desk"), found eight part 2 tests that still fail it. Each builds an address, or looks up a count, with the long name "shumpmaster/Service-Desk" taken from the test's own data rather than from what the desk returns.
- Left open: how to settle the project's written form, the same small question behind the last two rounds' findings.
- Next: on A, part 2's author makes the eight tests take the project from the desk's own output (the class fix part 2's notes already describe); one fresh Critic checks only those lines; on a pass, the push to item/P-005 is asked. On B, the checks' contract says the desk writes a project as "shumpmaster/Service-Desk"; no test changes; the Builder follows that line.
- Heading: the records milestone (M6), then the one timeline (M7), then the alerts (M8).
- Outlook: Plan adjusted, Late.

WHY: As they stand, a desk that follows the spec's "<repo>" literally cannot pass part 2, so M7's build could not pass. M6's own checks are not affected.
OPTIONS:
  S. **The project's written form.**
    A. Fix the eight tests to take the project from the desk, and re-check those lines (fix-eight). Brings: the checks accept either form, as part 1 already does. Asks of you: one more short round. Costs: under an hour.
    B. Fix the form in the contract as "shumpmaster/Service-Desk" (owner/repo), no test change (contract-form). Brings: no more review. Costs: the contract narrows the spec's "<repo>", a choice the spec leaves to the Builder.
RECOMMENDATION: SA. It is a mechanical fix of one kind, the checks' own notes already call for it, and it keeps the contract to what the spec says. Sure: high. Would change it: wanting the review closed now, at the cost of a narrower contract.
RISK CLASS: R1   REVERSIBILITY: reversible (before the build by a review round)   BLAST RADIUS: the timeline spec (S-018), its checks and its build
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- Round 5 passed the changed lines (source: reviews/S-018/_critic-checks.md on orch/P-005-S018-locked, 2508cac5).
- The stand-in run: with every project written short, 8 part 2 tests fail, each at a line that takes the project from the case file (AC16, J13 two, J14, J15, J17 two, J3); with no titles or outcomes drawn as well, the title test also fails, as it should (source: the Check author's report, docs/reports/P-005-S-018-check-author-2e-shortname.md).
- The owner's earlier rulings on the checks (source: decisions/questions/P-005-s018-checks-stop.md and -stop-2.md)
