Verdict: FAIL
Outcome: S-022 stays within the owner's three answers and names M7, but it fails for four reasons: its new project-level numbering breaks a locked test it says stands unchanged, it leaves the rolled-up numbering clash unresolved and makes it worse, it gives the Check author open-ended changes to a locked case, and its fact about the four old steps is wrong.

*The Critic's plan review of specs/S-022.md draft 1 (dd0b4a70, build/definer/S-022), round 1, verbatim (dispatched by the Chief of Staff, session_01QBwHGMqJcjZ5yHMTcjdg5Y, 7 December 2026, 03:48 to 03:52 UTC). Kept on main until S-022 lands on item/P-005.*

Files read: specs/S-022.md and specs/S-020.md, the test files and cases under tests/acceptance/S-018/, and docs/projects/P-005.md, all in /tmp/claude-0/s/954784658202/scratchpad/wt-critic. Also read in /home/user/Service-Desk: questions/P-005-s020-followon.md, decisions/questions/P-005-ac47-unplaced-events.md and dispatch-log/2026-1{0,1,2}.jsonl.

**Blocking**

1. **AC2 breaks d2-j3-screens.test.mjs:73-83, and nothing in the spec changes that test.** That test walks the whole list and requires the event rows within one level never to go back in time. Only a phase, milestone, sprint or "earlier" row starts a new run (:75). AC2 (S-022.md:22) draws the unplaced events after the last phase and everything inside it, ordered by their own time, with no heading row in between. So the first unplaced event is checked against the last event of the last phase. Unplaced events are typically early ones: the ruling's own example is "an early commit" (P-005-ac47-unplaced-events.md:7), and research with no milestone counts too (S-020 T29). Such an event comes before that last phase event in time, so the test fails with "drawn after a later event". The test runs on S018-D2-history (60 real commits) and on every part 1 j1 case (d2-j3-screens.test.mjs:98-104). Even so, AC13 (S-022.md:39) says every other locked check "stands and passes", and the list of locked-check changes (:43-51) does not touch this file. Fix: add a locked-check item that starts a new run where the project-level events begin, keeping the meaning. Or have AC2 say how that run is marked. Then check d2-j3 against the cases again.

2. **The rolled-up numbering clash is left open, and S-022's own rules make it worse.** The spec contradicts itself:
   - J1's awkward cases (S-022.md:54) state the rule as "a rolled-up event (numbered inside the same parent as its host, d2-ac47-numbers.test.mjs:145, unchanged)".
   - AC13 (:39) keeps "numbering a rolled-up event by its host's milestone (DQ 6)" as a wrong build reading. The fix is to number it by its own record (S-020:554, "`number` is AC47's").
   - When the two readings disagree, :145 fails. That is exactly the Definer's flagged risk (:73).

   Beyond that, AC2 says every unplaced event "is drawn at project level" and numbered from 5. It does not say what happens to an unplaced event that rolls into a host inside a phase, for example a commit with no milestone rolled into a step that has one. Under AC2 that commit gets a number of 5 or more with parent `''`, outside its host's parent, so :145 fails. That case is new: S-022 itself creates it. AC2 also says such an event "is drawn" at project level, which conflicts with rolling it up (S-020 AC4; d2-j3-screens.test.mjs:58).

   The mitigation, "check it on the cases before the Build gate; a contradiction is a stop to the owner", puts off a question this follow-on exists to settle. It also guarantees another owner round and another spec if the clash turns up. Before freezing, the spec must do one of two things:
   - (a) State the rule for a rolled-up event whose own record places it outside its host's parent, unplaced ones included, and say how :145 and item 4's count treat it.
   - (b) Show from the locked cases that no such event occurs, with evidence, and make AC2 exclude rolled-up events.

   If the rule changes S-020's meaning, it is a question for the owner now. It must not be "Open questions: None" (:83).

3. **Item 1 changes a locked case beyond what the owner approved, and leaves the Check author open-ended latitude (S-022.md:45).**
   - The owner approved "two narrowed to the event they mean" (card, Question 1 A). Adding `"source_has": "round3-verbatim"` does that. The match goes through s018-lib.mjs:171, and of the case's files only reviews/S-022/…round3-verbatim.md and reviews/S-023/…round3-verbatim.md (S018-J1-project-rounds.json:65, :95) carry that string.
   - Item 1 then also adds 15 real-record files "for faithfulness" to S018-J1-project-rounds.json, and lets the Check author add "an expectation for them only where one is needed to keep the case honest". That is an unlisted, open-ended change to a locked file. It contradicts the spec's own line 60 ("any other change to a locked file is a stop").
   - Risk 3 (:74) admits that the narrowing alone makes entry 4 true.
   - Fix: drop the added files, or list each added file and each added expectation exactly and say why the owner's answer covers them.

4. **The fact about the "four old steps" is wrong, and the spec does not state it plainly (S-022.md:68, :72).** The log in the main checkout shows:
   - 2026-12.jsonl:61 (P-005, definer-freeze, 19:50:01Z) has an ending record at :62, whose session is `P-005:ready-dispatch:2026-12-06T19:50:01Z`.
   - 2026-12.jsonl:77 is a `checks` step (`run-checks`, 2026-12-07T01:21:50Z) with no outcome line. That contradicts "none is a `checks` step". Under AC5 it becomes an event that reads `stalled`, and it is the very check run the card cites.
   - The other three (2026-10.jsonl:119 Q-006, :258 Q-013; 2026-11.jsonl:456 Q-028) did finish. Each has its memo or source-check outcome on the next line (:120, :259, :457). They have "no ending record" only because each outcome's `session` time differs from its dispatch line's time: 01:25:01 against 01:28:40, 21:36:11 against 21:42:17, and 05:54:17 against 05:56:59.

   The owner should be told plainly that finished research steps will read `stalled` because of mismatched log times. "Old steps with no ending record … read stalled for good" says neither that nor the cause. "For good" is also inexact: AC4 itself says any later record for the item sets the step back to running. Re-read the log on main at a stated commit, correct the list, and say in plain words which steps will read `stalled` and why.

**Non-blocking (file:line)**

5. specs/S-022.md:47 (item 3): "no phase row may follow it" is weaker than AC2's "after the last phase row and everything inside it". At :138 the test keeps `stack[1..3]` open, so a milestone row, sprint row or in-phase event row that follows a project-level event would still pass. Say: "no phase, milestone, sprint or phase-level event row follows it".
6. specs/S-022.md:27 and :67: the checks step is cited as dispatch-log/2026-11.jsonl:264, and the step with its ending as :264-265. The `run-checks` dispatch line is :263, its outcome is :264, and :265 is a builder dispatch.
7. specs/S-022.md:21 (AC1): S-020 AC9 (S-020.md:435, "every phase kept with its milestones and sprints") and AC11 (:437, "every phase stays in its page's list") are not named as read by AC1's "only phases with events". Name them beside AC13's "read as this spec's criteria settle them" (S-022.md:4), so the Builder and the Reviewer are not left with two texts.
8. specs/S-022.md:35-36 (AC11, AC12): the card offered "five clarifications" (questions/P-005-s020-followon.md:17, :42), which are AC6 to AC10. AC11 (DQ 7, CA 4) and AC12 (DQ 7) go beyond those five. Both read as restatements of S-020:415 and :579. Say so in each line ("restates, adds nothing"), or drop them. AC13 already sends DQ 7's ledger-date reading back as a build fix.
9. specs/S-022.md:48 (item 4): "rolled-up events counted as :141-147 counts them" at parent `''` depends on finding 2's rule. Restate it once that rule is fixed.
10. specs/S-022.md:50 (item 6): the four new ac8 cases are only described. Add one checks-step case with an outcome line, so it can be tested that the dispatch line then "makes no event of its own" (AC5).

**Plan review checks**
- Header: `milestones: M7` (S-022.md:7). M7 is in section 3 of the item's plan, docs/projects/P-005.md:73. Pass.
- Owner's answers: Q1 "Write the follow-on", Q2 "Only phases with events" (AC1, AC2) and Q3 "Restart, checks too" (AC4, AC5) are carried word for word (:80). The extra scope is in findings 3 and 8.
- Item 2 (who-decided-b-after.json:2379-2381; b-no-uptake.json:2373-2375): adding `"kind": "decision"` to `match` keeps the meaning. Each entry's `fields` already requires `kind: decision`. Sound.
- Item 5 (d2-README.md:211, D2-17): sound.

**Join-up review (Critic, end of Design):** S-022 adds no screen, word, component or colour; the design stays v56. Two drawn parts change: phase rows now have gaps, and project-level events are drawn after the phases. One difference is rated blocking (finding 1): the project-level run has no row marking where it starts, so the list's oldest-first reading and its locked check do not join. No other difference was found.

This review does not implicate any earlier check of mine.
