# Ruling needed: accept the records milestone (M6), and clear the way to build the timeline (M7, M8)

Milestone: M6, M7, M8

## In plain words
- The idea: one view of everything the AI team does across your four projects, with what needs you first; the tests are written before any building, so the build is judged against the spec and not against itself.
- Established: the tests for the timeline are written, accepted and on the item branch. The two tests for the records milestone pass on today's records, re-run in this session: every kind of event has a record of its time and who, and each field the records lack or piece together already has your ruling beside it. Every other test fails only because nothing is built yet (374 of 398), as it should.
- Left open: (M) whether you accept the records milestone. (L) The item branch still runs the operating model's older version, 3.7.2; your own order says building starts only after the desk takes 3.8's first batch, which the main line did on 1 December. Bringing the main line in clashes on one ledger number: both lines used 62 for different entries. (R) The Builder's reading of the desk's code, which re-sizes the build before you set its ceiling at the Build gate.
- Next: on M, the records milestone is marked accepted. On L, the main line is merged into the item branch; the item's own clashing entry moves from 62 to 68, the next number neither line has used, and the main line numbers its next entries past it; then it is pushed to the item branch. On R, a Builder on a different model from the one that wrote the tests reads the code, writes nothing, and re-sizes the build; then the Build gate case comes to you with the ceiling.
- Heading: the records milestone (M6), then the one timeline (M7), then what needs you first, with alerts (M8).
- Outlook: Plan adjusted, Late.

WHY: the build cannot start until the records milestone is accepted, the item branch has taken the model version your order names, and you have set a ceiling at the Build gate. Leaving these unruled holds the whole build.
OPTIONS:
  M. **The records milestone.**
    A. Accept it (accept-m6). Brings: Design's last milestone done; the Build gate can be put. Asks of you: accepting that some fields show "not recorded" or "pieced together", as you already ruled field by field. Costs: none.
    B. Not yet (hold-m6). Brings: time to look at the result table yourself. Costs: the Build gate waits.
  L. **Bringing the main line's model version into the item branch.**
    A. Merge it in and push it to the item branch, moving the item's clashing ledger entry from 62 to 68 (merge-in). Brings: the version your order requires before building; the item branch then lands on the main line later without a ledger clash. Asks of you: one exception to the never-edit rule for the ledger, on the item branch only, recorded by its own ledger entry; nothing anywhere cites the item's entry 62. Costs: minutes. In a trial merge in this session, only the ledger and its two generated summaries clashed, the ledger check passed against the main line, and the timeline's 398 tests gave the same results before and after.
    B. Hold the item branch as it is (hold-item). Costs: the build cannot start, by your own order.
  R. **The Builder's reading of the code.**
    A. Read and re-size now (read-now). Brings: a measured size for the Build gate's ceiling, in place of the spec's estimate of 3,500 to 6,000 lines of code and 160 to 260 tests, with a ceiling proposed at twice the upper end. Costs: one Builder run, read only.
    B. Wait until I ask (read-later). Costs: the Build gate waits for it.
RECOMMENDATION: MA, LA, RA. M6's two tests pass on today's records and every field already carries your ruling; the merge was tried and changes no test result. Sure: high. Would change it: a field in the result table you want shown differently, or a wish to land the item branch some other way.
RISK CLASS: R0   REVERSIBILITY: reversible (the ledger move can be undone until the item branch lands on the main line)   BLAST RADIUS: the timeline (P-005), its item branch and its build
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- The records milestone's two tests pass on the main line at d95b8454, re-run in this session: 6 of 6, AC46 and AC61 (source: tests/acceptance/S-018/s018-ac46-e2-coverage.test.mjs and s018-ac61-census.test.mjs on item/P-005, 6094aace).
- Every row of the spec's ruling table for M6, A to I, already names a ruling record of yours (source: specs/S-018.md, AC46, on item/P-005).
- The milestone is done when each field the records lack has a record change you approved or your acceptance (source: docs/projects/P-005.md, line 70, on item/P-005).
- The acceptance of M6 to M10 is yours (source: docs/projects/P-005.md, line 110, on item/P-005).
- Building M7 and M8 starts only once 3.8's first batch is in force and the desk has taken it by its own ledger entry (source: specs/S-018.md, "Stop rule, rollback, cost"; decisions/questions/P-005-workflows-plan.md, line 11).
- The main line took versions 3.7.4 to 3.9.0 by ledger entry 62; the item branch's version file reads 3.7.2 and its own entry 62 is "S-013 superseded" (source: docs/LEDGER.md on main, line 805; governance/OPERATING_MODEL_VERSION and docs/LEDGER.md on item/P-005, line 716).
- The check run's copy of an item branch already lays the main line's ledger first and the item's own entries after it, moving any clashing number above both (source: decisions/questions/P-003-build-blocked.md, "How it is carried out").
- A trial merge of the main line into item/P-005 in this session clashed only on docs/LEDGER.md, docs/DIGEST.md and digest/project.md; the composed ledger passed the ledger check against the main line; S-018's 398 tests gave 22 passes and 374 "does not exist yet" failures before and after (source: governance/checks/ledger_check.py and node --test tests/acceptance/S-018/, run in this session).
- The build's ceiling is set by you at the Build gate, after the Builder re-sizes from its reading of the code (source: specs/S-018.md, "Stop rule, rollback, cost", and its brief's budget line).
- The Builder must run on a different model from the Check author and the Reviewer (source: .claude/agents/builder.md, line 44).
