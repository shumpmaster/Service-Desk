# Ruling needed: the timeline spec's locked checks failed the focused review you allowed, on three small faults in part 2

Milestone: M6, M7, M8

## In plain words
- The idea: one view of everything the AI team does across your four projects, with what needs you first; the tests are written before any building, so the build is judged against the spec and not against itself.
- Established: your title-and-outcome reading is now in both parts, and the reviewers confirmed both expect the same values on every real record they share (#497, the verdict on #490, and #44, #407 and #483 as "not recorded"). The summary-line and milestone-order findings are fixed. Part 3 passed in round 3. The two M6 checks (E2's result table, AC46, and the census, AC61) pass on the real records. Part 2's author ran 57 deliberate breaks; each fails a test.
- Left open: three faults in part 2's new lines, each a line or two. Part 2 knows the desk's project only by its full name "shumpmaster/Service-Desk", where the spec gives the short "Service-Desk", so a correct desk using the short name passes part 1 and fails part 2. In one made-up milestone case a "Spec:" line sits on the commit's title line, where git does not read it. And the check that other projects show "not recorded" runs on a pull request that lacks the form, so it cannot fail, though Personal-Org-Operating-Model's #65 and #66 would test it.
- Next: on A, part 2's author fixes the three faults (and part 1 adds #66); one fresh Critic checks only those lines; on a pass the checks go to item/P-005, with your say. On B, the checks are kept as they stand and the three faults go into the M7 Builder's brief.
- Heading: the records milestone (M6), then the one timeline (M7), then the alerts (M8).
- Outlook: Plan adjusted, Late.

WHY: As they stand, no build that writes a project the spec's short way can pass both parts, so M7's build could not pass. M6's own checks are not affected.
OPTIONS:
  S. **The checks after the focused review.**
    A. Fix the three faults and re-check those lines only, by one fresh Critic (line-check). Brings: checks a correct build can pass. Asks of you: one more short round. Costs: under an hour; a failure there comes back to you.
    B. Accept the checks as they stand, the three faults written into the M7 Builder's brief (accept-noted). Brings: no more review now. Costs: known faults in the contract until fixed.
RECOMMENDATION: SA. Each fault is a line or two, the reviewers named each fix, and the round found nothing wrong with your reading or with the fixes already made. Sure: medium (each round so far has turned up new small faults in the lines just written). Would change it: wanting the review closed now.
RISK CLASS: R1   REVERSIBILITY: reversible (locked checks change before the build by a review round; after it by a new spec)   BLAST RADIUS: the timeline spec (S-018), its checks and its build
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- Round 4 verdicts: part 1 FAIL (C1-V, in part 2's code), part 2 FAIL (C2-AL, C2-AM, C2-AN) (source: reviews/S-018/_critic-checks.md on orch/P-005-S018-locked).
- The Chief of Staff settles C2-AL unless you say otherwise: both parts compare a project by its repository name, as the spec's "<repo>" and part 1 already do (source: specs/S-018.md, J1 line 266; tests/acceptance/S-018/s018-ac1-8-event-record.test.mjs:51-54 on item/P-005)
- With no build: 395 tests; 22 pass, 371 fail, all "does not exist yet", 2 skipped (source: the Chief of Staff's run at d23036c1).
- The owner's earlier ruling on the checks (source: decisions/questions/P-005-s018-checks-stop.md)
