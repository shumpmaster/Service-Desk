Verdict: FAIL

*The Critic's plan review of S-016, round 4 (draft 4, fc580e6f), recorded verbatim by the Orchestrator (session_01QBwHGMumkGccqsZYqqubbL), 1 December 2026. A fresh Critic, read-only, briefed without the writer's brief or return. S-016's second failed round (rounds 1 and 2 passed, round 3 failed); a third FAIL fires the plan stop rule. Round 3's verdict moved, unchanged, to reviews/S-016/_plan-review-round3.md. Below the rule, the return as given, its first line above.*

---

*The Critic's plan review of S-016, round 4 (draft 4, fc580e6f on orch/P-005-S016-d2, item P-005). I am a fresh Critic and read-only. Rounds 1 and 2 passed and round 3 failed, so if this round is recorded as a FAIL it is the spec's second failed round. The stop rule fires at the third. Route: plan-fail, to the Definer.*

**In plain words.** This review fails again, on one point, and the point is a narrower form of last round's main problem. Your answer was "an experiment's checks make no event of their own". Draft 4 now applies it only to experiment checks, and it correctly turns the Critic's cold readings of your questions and the Critic's views of gate cases into timeline events, because the design draws them. But the test the spec uses to recognise an experiment's folder is too loose. Once this project's own records reach the main branch, its gate views would be read as experiment checks and dropped. That includes the design's own example of "The Critic's view of a gate case". The suggestion behind that test was mine, made last round, so this miss is partly mine. The fix is small, and you do not need to make a new choice. I also found five smaller points, two of them on the two new questions that will go to you:
- One of them says some older failed spec reviews are already handled when they are not.
- The other leaves out six older failed reviews with no log entry.
- The fix for "one failure shown twice" holds, but how it numbers rounds could attach the wrong review file.
- The waiting-time experiment's fixed output has no place for the untimed session-only questions it now lists.

The check that the records hold everything the screens need is unchanged: every one of your rulings has its place, and it still waits on the read key's trial and your acceptance of M6. Nothing here is irreversible.

## Findings

**(1) Round 3's findings A to G**
- **A: mostly fixed; not fully, see finding H.**
  - J1 (iii) (:256) now covers only a folder named for a registration in experiments/ on main. It says how the reader tells one, and it handles reviews/P-005-E2/.
  - The wrong examples are corrected in J1 (iii) and in the Owner's rulings on 20 (:470).
  - (v) and (vi) make cold readings and gate views events. I checked the design rows: "The Critic reads a card cold", rolled up, real example reviews/P-004-widget-next-step/critic.md (cards/README.md:122, :274). "The Critic's view of a gate case", rolled up, real example reviews/P-005/_design-gate-2-critic.md (:112, :261).
  - I checked (v)'s list against main. The 18 P-00x folders plus check-run-tree-limit each have a file of their name in decisions/questions/, and P-003-stop-6 has queue/P-003-stop-6.md. Every other critic.md folder on main goes to (iii) (EXP-007, EXP-008) or to (vii)/Q22(c) (P-003-build-lines, P-003-m4-line, P-004-brief, Q-016 to Q-021).
  - Earlier rounds go in Records. That matches the design's "Each round, verbatim" and "The Critic's view, verbatim".
  - Nothing else is decided for the owner: milestone plan and stage reviews go to (vii) and Q22, with no event meanwhile. But (iii)'s name test still reaches files the owner did not rule on (H).
- **B: fixed in substance.** (iv) names the outcome line and its fields, which match dispatch-log/2026-11.jsonl:496. It makes one event per failed line, folds the last line into (ii)'s plan.md event, says what Records hold, and sends a line-less round to new Q23. Gaps: finding J.
- **C: fixed.** The words "except under (b)'s `Proxy:` mark" are now at :126, J1 :265 and Risks :419. No other sentence still says it never takes who decided from the commit's author; :32 is draft 1's change history.
- **D: fixed.** E1:30 is added and J11 (:288) and its test check it. Gap: finding L.
- **E: fixed in coverage.** Q22 (:480) now groups (a) to (e). I listed reviews/ on main and found no folder it leaves out except reviews/P-005-E2/ (finding I). Choice (iii)'s note is true: no dispatch-log line names any reviews/<number>/ file, and I searched both months. The interim is named as choice (i)'s outcome. Accuracy gaps: finding I.
- **F: fixed** (:307).
- **G: fixed in what counts as a record of the merge** (:263), and the test has all three cases (:278). Gap: finding M.

**(2) "What changed in draft 4" (:95-110), line by line.** Each line matches the text:
- :98 → (iii)
- :99 → (v), (vi) and the `_`-file sentence
- :100 → (vii)
- :101 → (iv)
- :102 → the merge line
- :103 → the three C sentences
- :104 → the J1 test; I checked each listed case
- :105 → row 5
- :106 → J11
- :107 → :398, :464, :470, :438
- :108 → Q22, Q23
- :109 → :116
- :110 → E1

Every change of meaning is declared. One detail is not named in the change lines: (vi)'s state `unknown` and its `rolls_into`. They are inside the declared (vi) change and follow AC5, so this is not an undeclared change.

**(3) experiments/P-005-E1.md line 30.** It says what AC40's owner-question line says, and line 29 is blank. Line 3 still reads "nothing has been run", so the change comes before the run. See L on the output form. Separately, line 26 still cites "S-015 AC40", a stale pointer that J11 does not test.

**(4) Open questions 22 and 23.** Both can be answered as written. Each names the design's place, says what each answer changes, and carries no recommendation. Both state facts about the records that are wrong or incomplete (finding I).

**(5) The Definer's own open questions.** I found none raised in the spec's text on gate views' verdicts or on (iv)'s round numbering. My reading of each:
- Gate views' state: `unknown` (:256, (vi)) follows AC5. A view has no verdict line by its charter, and reading the recommendation line would be reading prose. It is sound as written. Showing the recommendation would be a revision, and is not needed.
- Round numbering: not sound as written; see J.

---

**H (BLOCKING; route: the Definer; D-050 flag): J1 (iii)'s name test reads this project's own gate-view folder as an experiment's check.**
- The test (:256): reviews/<D>/ is an experiment's check where main holds a registration "named `<D>.md` or whose name starts `<D>-`".
- On item/P-005, which the desk reads once it lands on main, experiments/ holds P-005-E1.md and P-005-E2.md. Both start "P-005-". reviews/P-005/ (wt-orch-S016) holds _design-gate-1-critic.md and _design-gate-2-critic.md. The second is the design's real example of "The Critic's view of a gate case" (cards/README.md:261).
- Under (iii), every file in that folder "is offered only as a record", which makes no event. (vi) says such a file is an event. Nothing says which rule wins, and the J1 test (:278) has no case of an item's folder beside an `<item>-E<n>` registration.
- This is finding A again in narrower form: 20(a) would be applied to files the owner did not rule on, and drop an event the design draws. Every later item that registers `<item>-E<n>` experiments hits it too.
- Fix:
  - Tighten the match, for example to the registration's own id rather than any name prefix, or exclude a folder named for an item id.
  - Or state that (vi) and (v) are tried before (iii).
  - Add the case to J1's test.
- D-050: my round 3 fix suggested "one named for a registered experiment in experiments/", and Triage repeated it. That suggestion led to this test, so this finding implicates my own earlier check.

**I (non-blocking; route: the Definer, with a note to the Chief of Staff; fix before Q22 and Q23 go to the owner): both questions misstate the records.**
- Q22(e) (:480) says the failed rounds in reviews/S-009/_plan-rounds-1-5.md and reviews/S-014/_plan-rounds-1-5.md that have an outcome line are "already" placed by J1 (iv). No dispatch-log line names S-009 or S-014; I searched for them. Each file holds three FAILs (S-009 at lines 7, 132, 249; S-014 at 9, 88, 306), so (iv) places none of them.
- Q23 (:481) gives S-015 and S-016 as the cases with no line. It leaves out these six rounds of P-003's specs, which are Q23's case as well. So the same rounds sit under both questions, and Q22(ii) and Q23(ii) could be answered differently for them.
- J1 (iv)'s example "as reviews/S-014/_plan-rounds-1-5.md is named" points at a file that (iv) never reaches.
- reviews/P-005-E2/ (on main, all `_` files) falls under (vii) "while open question 22 is open" (:256), but Q22 does not list it.
- Fix:
  - Correct Q22(e) and widen Q23's examples.
  - Say which question governs a failed round inside a several-round `_` file.
  - Name reviews/P-005-E2/ in Q22, or say that (vii) holds it only until its registration reaches main.
- This is the same kind of error as A's root: a question put to the owner must not describe the records wrongly.

**J (non-blocking; route: the Definer; before freeze; D-050 flag): J1 (iv)'s round numbering and fallback Records.**
- (iv) takes "the k-th [outcome line] being round k" in log order. That holds only if every round of a spec has a line and the lines sit in round order.
  - S-015's and S-016's rounds so far have none. If S-016's later rounds are logged, its first line would be numbered round 1 and matched to _plan-review-round1.md, a different round's PASS.
  - Q23's choice (iii) back-fills lines. The log is append-only and hash-chained (each line's `prev`), so back-filled lines come after later ones, and "the answer reads them unchanged" (:481) is not true for the numbering.
- The fallback "plan.md as it stood at the first main-line commit holding the line" may name nothing on main.
  - On main today, reviews/ has no S-002 to S-008 or S-010 to S-013 folder, and reviews/S-001/ has no plan.md.
  - The design says these findings "are on the working branch" (cards/README.md:118).
- The test "plan.md's verdict is FAIL" goes by verdict alone. A later hand-run FAIL in plan.md, with no line of its own, would be folded into an earlier logged failure.
- Fix:
  - Number rounds by something the files hold, or give Records only the outcome line wherever the numbering cannot be confirmed.
  - Say that the outcome line is always the event's `source` and in its Records, and that a plan.md not on main is not offered (AC13).
- D-050: my round 3 fix proposed "plan.md at the commit the line follows".

**K (non-blocking; route: the Definer; before freeze): (vi)'s `rolls_into` is not pinned for either gate view on main.**
- (vi) rolls the view into "the event of that gate's case n". J1's gate kind is "a `dor`, `criteria` or `launch` card, its gate case and its ruling record", and RolledUp says the Critic's read of a gate case rolls "into the ruling it served" (RolledUp/README.md:5).
- On main there is no launch card for P-001 or P-003 (queue/ listed):
  - P-001's case is docs/gates/P-001/launch-gate-1-case.md, and its ruling is decisions/questions/P-001-graduation.md (row I's question answered under another name).
  - P-003's case sits inside questions/P-003-launch-gate.md, by the view's own line 1, and is answered in decisions/questions/P-003-launch-gate.md.
- As written, the reader has no rule for the target, so it either guesses (against AC1) or leaves the view unrolled (against the design).
- Fix: name the target, which is the ruling the view served (a gate event, or the question's decision event where the gate was put as a question), and add a case to the test.

**L (non-blocking; route: the Definer; before E1 runs): E1's fixed output has no place for what line 30 lists.**
- Output (E1:33): each entry needs "start", "start_record" and "wait_hours", and the reasons list is "every kind the records could not time". An owner question is a kind the records can time.
- Draft 4 says the output form does not change (:110). Fix: add an untimed-waits list with its reason to the output before the run, as E1:5 allows, or say where these entries go.
- Also re-point E1:26's "S-015 AC40".

**M (non-blocking; route: the Definer): "a session line ... that names the merge, by its pull request's number or its merge commit" (:263) names no field.**
- A session's lines hold `start` (with free-text `doing`), `helper` and `end` lines (sessions/chief-of-staff/session_01QBwHGLJhqD3tRfLqA4zdvm.jsonl:1-5). No field names a merge. Matching a number in `doing`, for example "the plan's pull request 7", would read prose and could name a session that worked on the pull request rather than one that merged it.
- Also, the closing line (:268) still offers "a pull request body's session link" generically. The merge line's "and no others" governs, but the two should agree.
- Fix: name the field, or say that today no session line names a merge, so such a merge is `not recorded` unless its merge commit carries a trailer.

**Did draft 4 make a choice left to the owner?** No choice is written in. Finding H applies the owner's answer beyond its class through a name test. That is a drafting fault, not a new choice.

## Join-up row 5 (records)
- **State:** blocking for closing Design. It does not decide this review, which fails on H.
- **Places for your rulings:** every AC46 row is filled.
  - Rows C and F come from earlier rulings.
  - Rows A, B, D, E, G, H and I come from P-005-s016-choices.md, each naming its choice (:192-200).
  - The row's text now reads "12 to 18 fill the rows; the record changes are 15's and 19's (19 is not an AC46 row)" (:307), so F is fixed.
- **Needed changes to the records** (:309) lists both record changes (15 and 19), each with what reads it and what the desk shows until it is made, plus the key trial's items and S-042's mark.
- **What still blocks it:**
  - The read key's trial on deployments, run approvals, pull-request timelines and a status's creator, after the owner adds Commit statuses and Deployments read (:307, :399).
  - M6's acceptance under AC46.
  - Whether this review closes Design (open question 1 below).
- If Q23 is answered (iii), its log back-fill joins "Needed changes" (:481).

## Open questions
1. For the Orchestrator (carried from rounds 1 to 3): is this the plan review that closes Design (JOIN_UP_REVIEW.md:5-6)? If it is, row 5's blocking rating also fails it until the key trial runs and M6 is accepted.
2. For the Orchestrator: round 3's open question 2 is closed. decisions/questions/P-005-s016-choices.md is on main, though its line 3 still says "#489 (open)", which is history.
3. For the Chief of Staff: when Q22 and Q23 go to the owner after finding I is fixed, put them in Triage's plain form (triage/P-005-S-016-round3.md, part 2). Q22 as drafted is too dense for a scenario card. Name only the classes each question actually offers.
4. For the Orchestrator: if this FAIL is recorded, it is S-016's second failed round, so the next FAIL fires the stop rule. Triage's point on hand-run rounds missing from the dispatch log (part 4) also bears on finding J.

## Files read
- /home/user/Service-Desk/AGENTS.md; /home/user/Service-Desk/.claude/agents/critic.md
- /home/user/wt-orch-S016/specs/S-016.md (whole); /home/user/wt-orch-S016/reviews/S-016/plan.md; /home/user/wt-orch-S016/experiments/P-005-E1.md; /home/user/wt-orch-S016/experiments/ (listed); /home/user/wt-orch-S016/reviews/P-005*/ (listed)
- /home/user/Service-Desk/triage/P-005-S-016-round3.md; /home/user/Service-Desk/decisions/questions/P-005-s016-choices.md
- /home/user/Service-Desk/docs/design/cards/README.md:100-129, :255-279; docs/design/library/components/RolledUp/README.md
- /home/user/Service-Desk/governance/checks/review_check.py:50-159
- /home/user/Service-Desk/dispatch-log/ (searched: outcome lines naming plan.md; reviews/<number>; S-009, S-014, S-015, S-016)
- /home/user/Service-Desk/reviews/ (listed by pattern); reviews/P-003-stop-6/critic.md:1-5; reviews/P-001/_launch-gate-1-critic.md:1-12; reviews/P-003/_launch-gate-1-critic.md:1-6; verdict lines searched in reviews/S-009/, S-014/, P-001/, P-003/, P-003-stop-6/
- /home/user/Service-Desk/experiments/, queue/P-00[13]-*, docs/gates/P-001/ and P-003/, decisions/questions/ (by name) (listed)
- /home/user/Service-Desk/sessions/chief-of-staff/session_01QBwHGLJhqD3tRfLqA4zdvm.jsonl

Not read: docs/briefs/, docs/reports/ and every -notes.md file (outside my pack); draft 3 (I compared draft 4 against its own change lines and round 3's citations); commit ids (I have no shell).

Token use: not known exactly; I estimate about 150,000.
