# Ruling needed: the timeline spec's locked checks failed their last review in two of three parts; how to go on

Milestone: M6, M7, M8

## In plain words
- The idea: one view of everything the AI team does across your four projects, with what needs you first; the tests are written before any building, so the build is judged against the spec and not against itself.
- Established: the locked checks for the timeline spec (S-018) are written in three parts, 395 tests. With no build, every test that needs one fails as "does not exist yet", and the two M6 checks pass on the real records: E2's result table (AC46) and the census check (AC61). Part 3 (what waits on you, alerts, counts, limits) passed its third review. Parts 1 (the event record) and 2 (the timeline) failed theirs, the last the review allows.
- Left open: four blocking findings, each with a small fix. One is a single disagreement between parts 1 and 2: whether a pull request's title, and a review verdict file's Outcome line, are an event's plain title and outcome (AGENTS.md section 4 says they are; part 2 forbids them, part 1 only allows them). The other three are in part 2: milestone order is never truly tested, because no real record orders milestones apart from their codes; and the summary line check rejects "Nothing waits on you", which the spec allows.
- Next: on A, the Chief of Staff gives both Check authors one reading of the title rule; they fix the four findings; one fresh Critic per part checks only those fixes; then M6's build can start. On B, the checks are kept as they stand and the four faults are written into the build's brief. On C, the title rule goes into a new spec superseding S-018 first.
- Heading: the records milestone (M6), then the one timeline (M7), then the alerts (M8).
- Outlook: Plan adjusted, Late.

WHY: No build can start until its locked checks pass review. As they stand, the checks would pass a desk that shows "not recorded" for a pull request's title and fail one that follows the operating model, so no build could pass both parts. The review allows three rounds; this was the third.
OPTIONS:
  S. **The checks after their third review.**
    A. Fix the four findings and allow one focused confirmation review, of those fixes only (focused-review). Brings: checks no correct build can fail, with the build starting after one short round. Asks of you: one round beyond the three the review allows. Costs: about an hour; a failure there comes back to you.
    B. Accept the checks as they stand, the four faults noted for the Builder (accept-noted). Brings: the build can start at once. Asks of you: accepting that part 2 fails a correct desk on pull-request titles until fixed. Costs: a known fault in the contract.
    C. Re-specify the title rule in a new spec superseding S-018, then rewrite and review those checks (re-specify). Brings: the rule settled in the spec itself. Costs: a definer round, a plan review and new checks; days.
  T. **When a pull request's title and a verdict file's Outcome line count as an event's plain title and outcome** (AGENTS.md section 4, T11).
    A. Required in both parts: a pull request carrying the batch 1 form (its own "## Purpose" section) gives its title as the plain title and its outcome sentence as the outcome; a verdict file's Outcome line is its review's outcome; anything without the form is "not recorded" (required). Brings: the desk follows the operating model on every record; #497 and the verdict on #490 are the real cases. Costs: nothing beyond option S.
    B. Commits only: pull requests and verdict files stay "not recorded" until a spec says otherwise (commits-only). Brings: the smallest change. Costs: the desk shows "not recorded" where the record exists, against AC55.
  M. **Made-up cases for milestone order.** No real record on the four repositories lists milestones in an order that differs from their codes.
    A. Allow two altered cases, each saying what was changed (altered). Brings: a desk that sorts by code fails. Costs: nothing.
    B. Leave milestone order to the screen review (rubric). Brings: no made-up record. Costs: a wrong order could pass the code checks.
RECOMMENDATION: SA, TA, MA. Each finding is small and the reviewers named the fix; part 3 and the M6 checks already pass on real records; option A of T is what the operating model already says. Sure: high on S and T, medium on M. Would change it: on S, wanting the build to start today; on T, wanting pull-request titles left off the timeline.
RISK CLASS: R1   REVERSIBILITY: reversible (locked checks change before the build by a new review round; after it by a new spec)   BLAST RADIUS: the timeline spec (S-018), its checks and its build
DEFAULT: none (asked in the session; the build waits on the owner)   TIMEOUT: none

## Context
- Round 3's verdicts: part 1 FAIL (C1-R), part 2 FAIL (C2-AE, C2-AF, C2-AG), part 3 PASS (source: reviews/S-018/_critic-checks.md on orch/P-005-S018-locked).
- With no build, 395 tests: 22 pass, 371 fail, all "does not exist yet", 2 skipped; every join of the frozen spec has a marked test (source: the Chief of Staff's run at 7f80f8be).
- AGENTS.md section 4, "Titles, outcomes and purposes (model 3.8 batch 1, L-0164)", defines the commit, pull-request and verdict-file forms; the desk took them by L-0062 at d4b8f1bd (source: AGENTS.md:74; docs/LEDGER.md).
- The Chief of Staff settles three smaller points unless you say otherwise: a title or outcome counts only on records made after the desk took the form (d4b8f1bd), as spec line 128 says; an agent commit with no Outcome: line shows its plain title "not recorded"; a commit is matched by its sha's first seven characters or more (source: reviews/S-018/_critic-checks.md, C1-S, C1-U).
- Spec gaps the checks hold with an interim reading, for a later card: the preview run's approval (J1), deployment "waiting" protection rules, whether "p002" names P-002, Ruling A as J8's approval, the pull-request listing rule (d3-7), S-009's flags (d3-21) and others listed in the three READMEs (source: tests/acceptance/S-018/README.md, d2-README.md, d3-README.md).
- The precedent for a third failed round is S-009's stop card (source: decisions/questions on main).
