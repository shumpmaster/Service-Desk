# Brief: the Check author answers round 2's findings on part 2 of S-018's locked checks

*Written by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ), 3 December 2026. Sent to part 2's Check author, resumed. Follows docs/briefs/P-005-S-018-check-author.md and -2b.md; every rule there holds.*

Round 2 failed part 2 on C2-Q to C2-T. The Critic's return, verbatim: /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/critic-p2-r2.md. Read it whole. **The next review is round 3, the last: a third failed round goes to the owner.** So close each class completely now.

1. **C2-Q, by enumeration, not by example.** Make one table in d2-README, "AC55's places": one row for every place spec lines 170 to 176 name (every component, line and value named there, each once), giving for each the `places` name, the case it is checked on (one that holds the thing the place describes) and the exact expected words, or an open point saying why no real record or fixed form exists for it, with the search. Then make the tests check every row that has a case. Put each place on a case where it can exist; never expect "not recorded" from a place that draws nothing (contract: null).
2. **C2-R**: add the handover sample, as the Critic says; AC59's reading is spec text (line 193), not part 3's.
3. **C2-S**: check the order of phases, milestones and sprints on S018-D2-levels, as the Critic says.
4. **C2-T**: number an event row as its enclosing row's number plus `.k` at whatever depth, so both readings pass; keep D2-17 as an open point for the owner.
5. **Non-blocking C2-U to C2-AC**: fix all you can without changing a criterion's reading (the Critic gives fixes); say why for any you leave. C2-AD stays with part 3's d3-7.
6. Re-run the suite and your fakes, with a fake for each fix.

Same branch (build/check-author/S-018-d2), same identity, `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-2c`. Return the six-part contract with each finding's fix by file:line.
