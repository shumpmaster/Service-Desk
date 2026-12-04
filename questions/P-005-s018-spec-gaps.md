# Ruling needed: the 27 places the timeline spec is silent, which its tests had to read one way

Milestone: M7, M8

## In plain words
- The idea: one view of everything the AI team does across your four projects, with what needs you first; the tests are written before any building, so the build is judged against the spec and not against itself.
- Established: while writing the tests, the test writers found 27 places where the spec says nothing, or two things, and the tests took a reading for each. The reviewer passed those readings. You have now accepted the records milestone, and the build is being sized.
- Left open: (K) 14 of the readings are the plain one, and confirming them changes nothing the spec means. (C) 11 are real forks in what you would see; each has a recommendation below. (S) 2 cannot be closed without adding meaning to the spec, which only a new spec can do now that it is frozen.
- Next: on K and C, each reading is recorded as your ruling beside the spec, and the Builder and the reviewer use it. On S, the two are checked by the reviewer's judgement in the build and carried into the next spec (the one for M9 and M10), or a superseding spec is written first, before building.
- Heading: the one timeline (M7), then what needs you first, with alerts (M8).
- Outlook: Plan adjusted, Late.

WHY: without a ruling, the Builder meets each gap with no guidance, and a reading the reviewer later disagrees with costs a build round. With three build rounds before work stops, settling them now protects the build.
OPTIONS:
  K. **The 14 plain readings.** (See "The 14 plain readings" below.)
    A. Keep all 14 as read (keep-14). Brings: the build starts with them settled. Costs: none.
    B. Go through them one by one first (each-14). Costs: a longer card.
  C. **The 11 choices.** (See "The 11 choices" below, each with its recommendation.)
    A. Take all 11 as recommended (as-recommended). Brings: each fork settled; none needs a new spec. Costs: none.
    B. Go through them one by one (each-11). Costs: a longer card.
  S. **The 2 that need a new spec.**
    A. Build with them checked by the reviewer's judgement, and carry them into the next spec (carry). Brings: no delay. Asks of you: accepting that two counts are judged by a reviewer, not a test, until the next spec. Costs: none now.
    B. Write a superseding spec first (supersede). Brings: both tested. Costs: a Definer draft, a plan review and a new set of tests before building; days.
RECOMMENDATION: KA, CA, SA. The reviewer already passed every reading; the choices below keep the locked tests as they are, and the two open counts touch no decision of yours. Sure: medium-high. Would change it: a choice below that would change what you want to see on the desk.
RISK CLASS: R0   REVERSIBILITY: reversible (a later spec can change any reading)   BLAST RADIUS: the timeline's build (M7, M8)
DEFAULT: none (asked in the session)   TIMEOUT: none

## The 14 plain readings (K)
1. A deploy the spec gives as its example of "no approval" does have your approval on record; the rule is unchanged, and the tests use a deploy that truly has none.
2. A handover file whose name holds "p002" is counted as P-002's.
3. A handover belongs to the session named on its own third line.
4. Records whose form the operating model has not fixed yet are tested only when missing, shown "not recorded".
5. A handover's summary line under each heading is the first line there; a multi-project handover shows the session's own project.
6. A rare kind of title, made before the desk took the form or in another project, is judged by the reviewer, not a test.
7. A milestone not yet begun is drawn as a numbered row, in plan order.
8. The desk's own labels never say "plan review"; a record's own title may still hold the old words.
9. A question's due time may be its file reaching the main line or its pull request opening; either is accepted.
10. The waiting-deploy case is tested on a copy given the waiting state (none was waiting when read); the no-required-reviewer case is untested.
11. A question filed in one pull request and landed by another may start its wait from either.
12. "Run" on a headless run opens that run's page on GitHub.
13. A question asked only in a session counts in the window where its answer landed.
14. The flags today's desk shows on waiting items still show, checked by the reviewer.

## The 11 choices (C), each with its recommendation
1. Whether a deploy waits on you needs each environment's protection rules, which the spec does not read. Recommended: leave it untested, judged by the reviewer (reading the rules would need a new spec and a new read permission).
2. Whether your copying-job ruling (Ruling A, 13 November) is the approval the spec waits for before using lasting copies. Recommended: yes, it is; the copy test is written once the copying job lands.
3. Two old ways of writing review rounds, found only inside pull-request verdict files, cannot be seen by a test. Recommended: leave them to the reviewer.
4. How an event outside any sprint is numbered (inside its milestone or its phase). Recommended: accept either, as the tests do.
5. Whether Service-Desk's own status files count as the shared form for the phase pill and the plan ahead. Recommended: leave it to the reviewer's judgement.
6. A phase-only event drawn after a milestone's rows looks as if it belongs to that milestone. Recommended: the build must not draw it there, as the tests read it.
7. When a card's own "Milestone:" line disagrees with its spec's milestones, which decides what it holds up. Recommended: the card's or question's own line wins (the tests assert neither, so they stand).
8. Whether the test writer may be shown the desk's current rule for which pull requests wait on you. Recommended: no; the tests ask the code itself, as now.
9. A card answered before the desk would have shown it: a wait of no length, or no wait. Recommended: no wait, listed with its reason, so it does not pull your median down.
10. An agent commit with no "Outcome:" line: its title shown, or "not recorded". Recommended: "not recorded", as the locked tests require, in line with your ruling "Required in both parts (Recommended)".
11. A pull request with a "Purpose" section but no "What this means for you" paragraph: what its outcome shows. Recommended: "not recorded".

## The 2 that need a new spec (S)
1. What a step took (its sessions, rounds and time): the spec gives no rule for counting them from the dispatch log.
2. The unseen count's cause "the record showed up late": none of its inputs says when a record showed up.

## Context
- The tests' open points, with the reading each took (source: tests/acceptance/S-018/README.md, d2-README.md and d3-README.md, "Open points", on item/P-005).
- C2-AQ, C1-U and C5-A were raised by the reviewer in rounds 3 to 5 (source: reviews/S-018/_critic-checks.md on item/P-005).
- The checks pin "not recorded" for anything that is not one of the three titled forms (source: tests/acceptance/S-018/README.md, open point 17, on item/P-005).
- Ruling A approved a daily copying job in all four repositories (source: decisions/questions/P-005-copying-job.md).
- The lasting copies are used only once the owner approves the records change that writes them (source: specs/S-018.md, J8, on item/P-005).
- The spec is frozen; a change of meaning needs a superseding spec (source: AGENTS.md §1).
- The plan holds three build rounds before work stops (source: specs/S-018.md, "Stop rule, rollback, cost", on item/P-005).
