# Ruling needed: one line of the timeline checks is too strict on a project's drawn name; and where this session's work is kept

Milestone: M6, M7, M8

## In plain words
- The idea: one view of everything the AI team does across your four projects, with what needs you first; the tests are written before any building, so the build is judged against the spec and not against itself.
- Established: the eight tests now take a project from the desk itself and accept either form of its name; the re-check confirmed each still catches a broken desk, and that no other test compares test data's names with the desk's. Every other part of the checks has passed review. M6's own checks (AC46, AC61) pass on the real records.
- Left open: one changed line, in the "project with no plan" test, now accepts only the exact name the desk uses in its records, so a desk that records "Service-Desk" but shows "shumpmaster/Service-Desk" on the page fails, though the spec allows it. And this session's work, the checks and all its records, sits only on local branches in a container that will be reclaimed.
- Next: on A, part 2's author widens that one line; the Chief of Staff confirms it by running the stand-in desks both ways and shows you the diff, with no further review round; then the checks go to item/P-005 if you allow. On B, one more fresh Critic checks the line first.
- Heading: the records milestone (M6), then the one timeline (M7), then the alerts (M8).
- Outlook: Plan adjusted, Late.

WHY: each review round since the third has found one or two new small faults in the lines just written; the cost now is rounds, not risk. The work must also be pushed before the container goes.
OPTIONS:
  S. **The one line.**
    A. Fix it; the Chief of Staff confirms by the stand-in runs and the diff, no further review (confirm-by-run). Brings: the checks done today. Asks of you: accepting a one-line fix checked by runs, not by a reviewer. Costs: minutes.
    B. Fix it and have one more fresh Critic check the line (re-check). Brings: review on every line. Costs: about half an hour; a failure comes back to you.
  P. **Pushing the checks.**
    A. Push them, with all six rounds' verdicts, to item/P-005 once the line is fixed (push-item). Brings: the checks kept and ready for M6's build. Costs: none.
    B. Hold them local (hold). Costs: the next session must rebuild them from records if the container goes.
RECOMMENDATION: SA, PA. The fault is one comparison, too strict, and the stand-in desks test exactly it both ways. Sure: high. Would change it: wanting a reviewer on every line however small.
RISK CLASS: R1   REVERSIBILITY: reversible (before the build by a review round)   BLAST RADIUS: the timeline spec (S-018), its checks and its build
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- Round 6 verdict: FAIL on C2-AR, d2-j17-not-recorded.test.mjs:176 (source: reviews/S-018/_critic-checks.md on orch/P-005-S018-locked, 678d54de).
- Earlier rulings: decisions/questions/P-005-s018-checks-stop.md, -stop-2.md, -stop-3.md.
- The records branch (orch/P-005-S018-checks) waits on pull request #498, still open; it will be brought onto the session's push branch for a records pull request.
