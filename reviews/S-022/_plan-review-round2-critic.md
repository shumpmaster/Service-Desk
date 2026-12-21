Verdict: FAIL
Outcome: Draft 3 fixes all ten round-1 findings and carries exactly the owner's answers, and its locked-check changes and log facts hold up on reading, but its design library change (AC14) is incomplete: it edits a generated file and not its source, and it leaves the TabBar component's own text saying the selected tab is drawn in `accent`.

*The Critic's plan review of specs/S-022.md draft 3 (709b879a, build/definer/S-022), round 2, verbatim (dispatched by the Chief of Staff, session_01QBwHGMqJcjZ5yHMTcjdg5Y, 7 December 2026, 15:04 to 15:09 UTC). Kept on main until S-022 lands on item/P-005.*

Files read: specs/S-022.md, specs/S-020.md, tests/acceptance/S-018/{d2-ac47-numbers.test.mjs, d2-j3-screens.test.mjs, d2-README.md, s018-lib.mjs, s018-ac1-8-event-record.test.mjs}, cases/j1/{S018-J1-project-rounds, -who-decided-b-after, -b-no-uptake}.json, cases/d2/S018-D2-levels.json and docs/projects/P-005.md, all in /tmp/claude-0/s/954784658202/scratchpad/wt-critic2. In /home/user/Service-Desk I read the round-1 verdict, decisions/questions/P-005-s020-followon.md (the answer record, now on main), decisions/questions/P-005-ac47-unplaced-events.md, questions/P-005-s022-choices.md, questions/P-005-dark-tab-contrast.md, reviews/S-020-pieces/_design-shell-round1.md, dispatch-log/2026-1{0,1,2}.jsonl and docs/design/library/**.

**Blocking**

1. **AC14's library change does not list every file it must touch (specs/S-022.md:77).**
   - The bundle.css lines are correct. source/bundle.css:120 and components/bundle.css:120 both hold `.dk-tab[aria-current="true"] { … color: var(--accent); … }`. The two dark forms at source/bundle.css:689 and :691 are as cited. Both dark selectors (`:root:not([data-theme="light"])` inside the media query, and `:root[data-theme="dark"]`) leave light mode alone. The change is confined to dark mode.
   - My arithmetic confirms the figures: #6cb4ff on #3a3a3c is 5.19:1, and #0a6cff on #3a3a3c is 2.49:1.
   - **tokens.json is a generated file.** docs/design/library/source/README.md:6 says "`tokens.py` writes `../tokens.json`". The usage notes the spec corrects at tokens.json:269 and :293 come from source/tokens.py:36 and :39. The spec changes only the output, so the next rebuild of the library reverts the correction.
   - **The TabBar component still says the old thing.** components/TabBar/README.md:6 reads "switches to its filled icon in `accent`". It is generated from source/comps.py:76 ("`comps.py` writes `../components/<Element>/`"). The spec changes neither file. The library would then contradict itself, and the Design reviewer checks AC14 "against the library" (:79).
   - **The version location is not named.** "The library's version moves on by one" names no file. The version is stated at docs/design/library/README.md:8 ("Library version 71") and design-system.json:23.
   - Under the spec's own stop rule ("any change to the design" beyond what is named, :167; "only AC14's change", :127), the Chief of Staff must either stop or leave the library inconsistent.
   - Fix: list source/tokens.py:36 and :39 (with tokens.json rebuilt from them), source/comps.py:76 and components/TabBar/README.md:6, and the version lines. Also say that mockup v56, which draws #0a84ff, is not edited and that the library governs.

**Non-blocking (file:line)**

2. specs/S-022.md:9: the spec says the answer record "will be decisions/questions/P-005-s020-followon.md on main", and cites the card at questions/…. That record is now on main, in decisions/questions/. Cite it there.
3. specs/S-022.md:102 (item 7, S022-AC8-ended-session-time): the expectation runner (s018-lib.mjs:167-177, :220-238) cannot filter on state. "No event of state `stalled` or `running` at :119's source" is only expressible as `count: 0` on that source, or as a counted match with `state: {not_in: [...]}`. Say which, so the Check author does not have to choose.
4. specs/S-022.md:93 (item 4, ":162's order check stands"): for parent `''`, :162 checks a rolled-up line's number in row order, right after its host. Under AC3 ("in the order of their time"), a rolled-up line older than its host gets a lower number and is pushed after the host, which would fail :162. This is the same as S-020 already locks inside phases, so it is not new. But Facts (:139-146) show only that rolled-up lines are numbered inside their host's parent, not that :162 passes on S018-D2-levels and S018-D2-sprint. State that, or name it as a known limit.
5. specs/S-022.md:137-138: the evidence for item 5 covers the d2-j3 cases. Items 3 and 4 run on S018-D2-levels and S018-D2-sprint (ac47:116), and Facts gives no count of project-level events there. On reading, those two tests still pass: d2-j3-screens.test.mjs:89 allows only `at work` and `ahead` after Now, so no milestone row can follow AC2's rows, and item 3's ban holds. A count for those two cases would still close the gap.
6. specs/S-022.md:47 (AC4's match) adds "with no other step line for that item, role and route between them" to the card's words ("the result line that follows a step", P-005-s022-choices.md:23). This narrows the match and does not change the owner's choice. I accept it as stated.

**What I checked and found sound**
- **Round-1 findings:**
  - B1 is fixed by item 5 (:94). Resetting `last` at the first one-part event row matches how :75 treats each level.
  - B2 is fixed by AC3 (:42). It matches :141-147 and the owner's choice 1A.
  - B3 is fixed: item 1 now only adds `source_has` (:85). The match goes through s018-lib.mjs:171, and the lines are right at S018-J1-project-rounds.json:1173-1177.
  - B4 is fixed: Facts (:147-157) are corrected. N5 to N10 are all taken in.
- **The owner's answers:**
  - All six answers in the brief are quoted verbatim (:170-180), with the ruling "After the phases" (:175).
  - AC1 and AC2 match Q2's option text and the ac47 ruling. AC4 and AC5 match Q3. AC3 matches choice 1A, AC4's match matches choice 2A, and AC14 matches the dark-tab card's option A.
  - AC6 to AC10 are the "five wordings" of Q1, and AC11 and AC12 say they restate S-020 and add nothing. Nothing else was found.
- **Locked-check items:**
  - Item 2's lines (b-after.json:2379-2381, b-no-uptake.json:2373-2375) are right; each entry's `fields` already asks `kind: decision`.
  - Item 3: a one-part number has parent `''`, as written. Item 4 fits PHASES (ac47:108) and :198's mapping by title.
  - Item 6 is right: d2-README.md:211 is D2-17.
  - Item 7: s018-ac1-8-event-record.test.mjs:275 runs any case added to cases/ac8 unchanged.
  - AC47's other tests (:27, :43, :62, :82) are unaffected by fixed phase numbers and by AC2.
- **The dispatch log** (Service-Desk main):
  - 2026-10.jsonl:119/:120 (01:28:40 against 01:25:01), :258/:259 (21:42:17 against 21:36:11) and 2026-11.jsonl:456/:457 (05:56:59 against 05:54:17) are as stated. No step line carries any of those session times.
  - 2026-11.jsonl:263 is a `run-checks` step and :264 is its outcome.
  - 2026-12.jsonl:61 ends at :62. :75 ends at :76 with an error. :77 is the last line of the file and has no outcome.
  - So under AC4 only :77 reads `stalled`. I did not recount every step in the log.
- **Traces:** every criterion traces to V9 (P-005.md:141), and AC14 traces to V8, as S-020 AC17 does. Each criterion has a check: a locked case, the Builder's tests under tests/desk/**, or, for AC14, the Design reviewer.
- **Milestone:** `milestones: M7` (:7). M7 is at docs/projects/P-005.md:73, in this item's own plan. Pass.

**Join-up review (Critic, end of Design):** S-022 adds no screen, word or component. Three things drawn change:
- phases that have no events are not drawn in the list, and their numbers leave gaps;
- events with no milestone are drawn after the phases, from 5;
- the dark selected tab's icon colour changes.

The first two now join with the locked tests through items 3 to 5, so I rate no difference blocking. The colour change is complete in bundle.css but not in the library's own sources and component text (finding 1, already counted above).

This review does not implicate any earlier check of mine. Round 1's N5 wording came from a different Critic session; item 3 as written passes on reading (finding 5).
