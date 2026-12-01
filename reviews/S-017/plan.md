*The Critic's plan review of S-017, round 2 (draft 2, 331100aa on orch/P-005-S017-d2), recorded verbatim by the Orchestrator (session_01QBwHGJTEVEMPRRr7Q4zaEP), 1 December 2026. A fresh Critic, read-only, briefed without the writer's brief or return, and asked for the full pass of every card-map row before round 1's findings. S-017's second failed round: plan-fail, back to the Definer; a third failed round stops it (the plan stop rule). Round 1 is kept as _plan-review-round1.md. Checked by the Chief of Staff: reviews/M3D/_stage-4-review-r3-verbatim.md:9-10 (stage 4, column-0 PASS) and :44-45 (stage 6a, column-0 FAIL), and the column-0 verdict lines of M3D's _stage-2-review-r2 (three PASS) and _stage-4-review-r2 (two PASS), as finding AA states. Below the rule, the return as given, except that each verdict marker it quoted mid-line is written out as "[verdict marker]", so the record stays readable to `review_check lint`.*

---

*The Critic's plan review of S-017, round 2 (draft 2, 331100aa on orch/P-005-S017-d2, item P-005). I am a fresh Critic and read-only, briefed without the writer's brief or return. Round 1 failed, so a FAIL here is S-017's second. Route: the Definer for AA to AE.*

**In plain words.** This review fails on one point, and it is the same kind of fault as the earlier failed rounds. The design shows each independent review of a build, both passing and failing ones. Some of the old build reviews are kept with two or three reviews in one record. The spec reads only the first verdict in such a record and treats the rest as if they were not there. In one of these records the first review passed and the second failed. The desk would show you a pass, and the failure would appear nowhere. Four reviews the design draws are lost this way: three passes and that one failure. Two smaller faults should be fixed before the questions reach you. First, the spec counts nine "failed for the third time" reviews as ordinary failures in its own tally. The rule itself places them correctly. Second, the question about reviews whose verdict cannot be read gives the wrong reason for about half of them. Their verdict is written plainly, but a later sentence quotes the word the reader looks for. The change you would be offered would not fix those records. Everything else round 1 asked for is fixed. Nothing here is irreversible. The other two questions could be put to you in plainer words, and the third can be once its reason is corrected.

Verdict: FAIL
Outcome: Failed because the new rule for review rounds kept in other folders reads only the first verdict of a record that holds several reviews, so it drops a failed build review the design draws and shows that record as passed.

## Findings

**AA: blocking. Route: the Definer (J1 (ix)(h), its test, and table lines :131 and :132).** "One file is one round" drops build reviews that the design draws.
- The rule:
  - (ix)(h) at S-017.md:207 says "one file is one round, even where its heading names more than one stage (reviews/M3D/_stage-2-review-r2-verbatim.md:1)".
  - The verdict comes from the first deciding line.
- What the records hold. Three M3D files each hold more than one Reviewer's verdict, each in its own headed part:
  - reviews/M3D/_stage-4-review-r3-verbatim.md:1 is headed "the Reviewer's round 3, with stage 6a round 3". It holds two parts:
    - :9-10: "## D. Stage 4, round 2 …", then [verdict marker] PASS.
    - :44-45: "## E. Stage 6a confirmation …", then [verdict marker] FAIL.
    - Its opening (:7) reads "D passes. E fails on one blocking finding".
    - J1 makes one :131 event (PASS) from this file. Stage 6a's round-3 failure, a :132 event ("The reviewer's verdict"), shows nowhere. The event shown says the file passed.
  - reviews/M3D/_stage-2-review-r2-verbatim.md holds three PASS parts (:10, :25, :47): stage 2 round 2, stage 6a round 2 and stage 6b round 1. J1 makes one event, so two :131 events are lost.
  - reviews/M3D/_stage-4-review-r2-verbatim.md holds two parts (:9 "# A. Stage 4, round 2", :11 PASS; :40 "# B. Stage 5", :42 PASS). One :131 event is lost.
- Why it fails:
  - Each part is a Reviewer's verdict with a column-0 verdict line, the record that :131 and :132 name.
  - J1 already splits several-round files by part for (iv) and (ix)(a) and (b) (`## Round <k>`).
  - Dropping these parts is the "next event the design draws that J1 drops" (Triage, part 2). Showing a file holding a FAIL as one PASS also breaks AC1.
- The counts this changes:
  - :131's 26 and :132's 15, and the 46 of "Review rounds J1 (ix)(h) places" (:560-562).
  - M3D has 14 passing and 4 failing rounds by part, not 11 and 3.
- Fix:
  - Either read each headed part with its own verdict line as a round, or send a file whose parts carry different rounds to open question 24 with the reason.
  - Add a several-part file holding PASS then FAIL to (ix)(h)'s test (:333).
  - The J1-rows test cannot catch this, because it checks rows, not sources.

**AB: not blocking. Route: the Definer (table lines :118 and :119; (iv)).** Nine logged failures are third failures, not one.
- Table line :118 gives "Main: 26 FAIL lines, 2026-10.jsonl:180 to 2026-11.jsonl:504". The count of 26 is right.
- By (iv), though, nine of those lines are followed for their item by a `third-fail` dispatch line. That makes them :119's events, not :118's:
  - 2026-10.jsonl:188 → :189 (S-001);
  - 2026-11.jsonl:143 → :144, :159 → :160, :175 → :176, :237 → :238, :415 → :417 (:416 is Q-026's), :472 → :473, :488 → :489, :504 → :505.
- Line :119 cites only :504/:505.
- (iv)'s sentence citing "2026-10.jsonl:180, :184, :188" for specs with "no directory" on main also misleads. Those lines name reviews/S-001/plan.md, and reviews/S-001/ is on main without a plan.md.
- The rule places all nine correctly. Only the "Main:" text and the counts are wrong (:118 has 17, :119 has 9).
- **D-050:** this implicates round 1's full pass ("Every cited dispatch-log line holds what is claimed", reviews/S-017/plan.md:82). That was not my check.

**AC: not blocking, but fix before open question 24 goes out. Route: the Definer (open question 24, the 14-round item; :565).** The stated cause is wrong for 8 of the 14 rounds whose verdict cannot be read.
- Open question 24 (:545) says the 14 "hold a verdict line the verdict rule cannot read ([verdict marker] PASS with notes …)".
- That is true for 6 of them:
  - S-001-job-prs-recorded/_critic-round2, _critic-round3 and _plan-review-round3;
  - S-001-m3a/_plan-review-round3;
  - S-001-notifications/_build-review-round2-desk;
  - M3G/_plan-critic-r7, whose :7 has words after PASS.
- For the other 8, the verdict line itself is clean ([verdict marker] FAIL). Each file is malformed only because a later line quotes the verdict marker mid-line:
  - S-001-desk-v2/_critic-round3-verbatim.md:7 and :75; _plan-review-round2:7 and :67; _plan-review-round3:7 and :29;
  - S-001-lab/_plan-review-round1:1 and :10;
  - S-001-trial-view-1/_plan-review-round1:8 and _plan-review-round2:10-11;
  - S-001-trial-view-2/_build-review-round1:36-40;
  - md-sandbox/_build-review-round1:45.
- J1's sorting is a faithful use of review_check's rule. But the question tells the owner the wrong cause.
- Choice (ii)'s record change, "a verdict line the rule reads", would not fix these 8. Six of them are failed spec rounds with no line: by their own verdict lines, they belong to question 23's class.
- Fix: state both causes and what each choice does to each.

**AD: not blocking. Route: the Definer (J1 (ix)(h)).** A headed round that names neither class has no stated place.
- (ix)(h) at :207 says "Otherwise, it is a build's review round where … and it is a spec's review round where …". It gives no "else" for a headed round that meets neither test. Examples:
  - reviews/cs24/_review-round1-verbatim.md:1, "Setup CS24 …: the Reviewer's round-1 report";
  - reviews/j18-leak-scan/_review-round1-verbatim.md:1;
  - reviews/P-004-brief/_critic-r1-verbatim.md:1.
- Open question 22(b) and (c) put these under (vii). The change line :43 says a round "that does not say what it reviews" goes to open question 24.
- Fix: state that such a round is (vii)'s, so the rule and :43 agree. The rule's word lists are fitted to today's headings (the whole words `line` and `checks` exclude a round). The test should keep one heading per excluding word, as :333 does.

**AE: not blocking; a readiness note on open question 24.** The 88 rounds that name no spec:
- AC1 (:84) shows any field no record holds as "not recorded".
- (ix)(a) draws round 3 of reviews/S-014/_plan-rounds-1-5.md with its piece of work `not recorded`.
- Open question 24 instead withholds the 88 rounds until the owner answers, offering drawing as choice (iii).
- In plain words, the question should say why AC1 does not already draw them: here the spec itself is unknown, not only its piece of work. Then the owner sees what (i) and (iii) differ on.
- This is no recommendation.

**Round 1's findings, as each states its fix**
- **R: fixed.**
  - (ix)(h) takes the plan-review, Critic plan-review and build/stage-review rounds out of question 22.
  - Passing rounds become :117 and :131 events, and failing build rounds :132 events.
  - Failed spec rounds go to question 23, and rounds that name no spec to question 24, as R's fix allowed ("a question-24-type ask").
  - Design reviews, security reviews, `_control/` files, notes and the log stay in question 22.
  - Its D-050 note is fixed in substance: the "milestone plan reviews" that earlier checks sent to question 22 are now placed, and the owner's-rulings note under answer 20 (:530) says so.
- **S: fixed.**
  - Rule (R) names :119's exception, answer 20(b) (:209).
  - :115 is the card's (:229).
  - :126 is not drawn from the log and is in question 24 (:240).
- **T: fixed.**
  - The join uses the card's `trigger` = `outcome:` + `session`. I checked it on the log:
    - 2026-10.jsonl:85 ← :84 and :118 ← :116;
    - 2026-11.jsonl:119 ← :118, :125 ← :123, :126 ← :124, :437 ← :436.
  - 2026-10.jsonl:162 → :163, :164 (session `P-001:third-fail:2026-10-05T16:01:20Z`) and :165 (whose trigger names it) is joined by fields.
  - The test has the three layouts (:333).
- **U: fixed.**
  - (ix)'s opening reads the heading: S-014 rounds 1 to 3 are S-013's (S-014/_plan-rounds-1-5.md:7, :86, :150).
  - S-013's line 2026-11.jsonl:512 is a PASS.
  - (iv)'s claim is corrected, and questions 23 (8) and (9) now give the true reason.
  - Its D-050 note (round 5's finding I) is now carried.
- **V: fixed.** Table line :138 lists ten triage files. All ten are on main.
- **W: fixed.**
  - :174 and :187 are drawn from the ledger's `type` field, as :167 is.
  - docs/LEDGER.md:11-12 list the types. There are 58 `type:` entries, none of them incident, postmortem or correction.
- **X: fixed.**
  - :140 tells the two kinds of stop card by `route`.
  - All 28 stop `card` lines hold `triage-return`.
  - orchestrator.py:472-475 raises the budget card with the step's own route.
- **Y: fixed.** The join-up headings inside specs/S-009.md:183 and S-014.md:183 draw no :123 event. docs/design/JOIN_UP_REVIEW.md:5-7 puts the section in the checker's review.
- **Z: fixed.**
  - experiments/P-005-E2.md:3 now says E2 has run: "run since, on 2026-11-30, run 2 of 2".
  - docs/handover/experiments/P-005-E2-result.md:4 agrees.
  - Its question, rule, pass mark and output form are unchanged.

**J1 (ix)(h) applied by hand (brief item 3)**
- **To :117.**
  - S-001-after-glance/_plan-critic-r3-verbatim.md:1: "S-001 after the glance audit: the Critic's round 3". It names S-001 and the Critic, no stage, and PASS at :7. An event: right.
  - S-001-desk-v2/_confirmation-draft4-verbatim.md:1 names S-001, the Reviewer and `draft`, PASS. An event: right.
- **To :131.**
  - M3D/_stage-1-review-r1:1 (S-001, the Reviewer, stage, PASS): right.
  - S-001-desk-v2: 15 PASS and 12 FAIL by heading. Both counts are right.
- **To :132.**
  - S-001-desk-v2/_build-1a-review-round1:1, :7 FAIL: right.
  - M3D/_stage-4-review-r3 is wrong: finding AA.
- **To question 23.**
  - M3B/_plan-critic-r1:1 "M3B plan: the Critic's round 1 (FAIL)" names no spec. It goes to 23 and 24: right.
  - M3C/_plan-review-r1 has no heading and a `_plan-review-` name, FAIL at :1: right.
  - All 46 sum (8+3+6+4+4+2+3+1+3+2+3+3+1+3). 14 name S-001 (after-glance 4, after-md3 4, desk-v2 3, job-prs-recorded 3) and 32 name none.
- **To question 24.**
  - M3E stage rounds name no spec: 29, right.
  - S-001-m3a/_plan-review-round3:1 "PASS with notes": right.
  - LA1/_review-r1 has no heading and a `_review-` name: right.
  - 88 + 14 + 26 = 128 add up, file by file.
- **Staying in question 22.**
  - M3B/_plan-design-r1 names the Design reviewer.
  - S-001-desk-v2/_build-1b-review-round1:1 names `security`.
  - P-005-dor-dry-run/_critic-dry-run-1:1 names `dry run`.
  - cs24/_review-round1 names neither class: AD.
- **Who acted.** The rule reads only the heading line (or, with none, the file name), the record's statement of its subject. It never sets who from it: `who` is `not recorded` ("the heading's role words … are never shown as who acted"). It does match role words (`Critic`, `Reviewer`) inside that statement to sort what kind of round it is. That is a reading of the subject, not of who acted, so it is allowed. It reads no other prose. M3B's prose naming specs/S-001.md (:9) is rightly not read.

## Readiness of each open question
- **22: ready to put, once restated in plain words** (as written it is dense with paths and row numbers).
  - It holds only files no row's record names. Groups (a) to (f) held on every directory I checked.
  - Its counts add up: 93 + 23 + 59 + 4 + 170 + 5 = 354, in 70 directories by my count.
  - It no longer overlaps 23: no spec-review or tests-review round is left in it.
  - It has no recommendation.
- **23: ready to put, once restated in plain words.**
  - It holds only failed rounds with no line, which no row or ruling settles.
  - 57 = 10 + 46 + 1, and 14 + 32 = 46.
  - It does not overlap 22. Its overlap with 24 (the 32) is stated, with the different thing each asks.
  - Note for the owner: 6 more failed spec rounds sit in 24 only, because their files are malformed (AC).
- **24: not ready.**
  - Its row items (:102, :126, :153-155, :156, :157, :172, :182, :183, :184) are open, and their facts hold:
    - no result on main holds a verdict line;
    - every ledger entry is `ruling` or `delegation`.
  - Its counts add up (8 rows, and 128 = 88 + 14 + 26).
  - What must change first:
    - Its 14-round item gives the wrong cause and fix for 8 rounds (AC).
    - It should say plainly why AC1 does not settle the 88 (AE).
    - Finding AA may add several-part files to it.

## Join-up row 5 (records)
**Blocking this round.**
- AC46's condition and the needed changes (answers 15(ii) and 19(ii)) are stated correctly.
- Findings R and S are fixed.
- But J1 still does not draw every event the design shows from records that exist: the several-part build reviews in finding AA.
- Rows 1 to 4 are unchanged and carried as risks.

## The full pass (no sampling)
- **Rows checked:** 98 (:99 to :196). There is one table line each, in order, family and kind matching.
- **The tally:**
  - 66 sourced, 8 to open question 24 (:102, :126, :156, :157, :172, :182, :183, :184), and 24 not drawn (16 whose cell names a rule, form, route, playbook or design; 8 whose records the design says hold no such event or are not read: :160, :161, :164, :173, :185, :188, :189, :193).
  - :153 to :155 are sourced, with which of the three each result draws in question 24.
  - :180 is counted as sourced although it makes no J1 event (AC41's count). That is unchanged since S-016, and I note it only.
- **Not drawn:** every such line quotes its row's "Record missing" cell word for word.
- **Every "Main:" record I checked is on main, and says what is claimed. The exceptions are AA and AB.** I checked:
  - intake/requests/P-005.toml and Q-028.toml; decisions/questions/P-005-route.md, P-001-m2-accept.md, P-001-graduation.md, P-003-launch-gate.md, P-004-widget-next-step.md, P-003-baseline-runner.md, P-005-design-round-9.md and P-005-groundwork-shortlist.md;
  - docs/gates/P-005/design-gate-2-case.md, P-003/build-gate-3-case.md and P-001/launch-gate-1-case.md;
  - queue/'s six dor-fail cards, P-001-stop-3, P-005-stop-4 and P-001-failure-5, with their decisions/;
  - decisions/P-003/criteria-8.md and stop-16.md;
  - reviews/P-001/ and P-003/ gate views, and S-001/ and S-009/ reviewer.md;
  - reviews/S-009/plan.md:9 and S-014/plan.md:9 (PASS), and the `_critic-checks.md` rounds and lines;
  - all ten triage files;
  - specs/S-001.md (design_id P-001 at :4), S-009.md and S-014.md (S-013 is not on main);
  - experiments/EXP-001 to EXP-008, and EXP-007-result.md:5 (`run:`);
  - Model-Lab's two problem pre-mortems and research/Q-017-source-check.md;
  - the dispatch-log lines at 2026-10 :84, :85, :116, :118, :162 to :165 and :168, and at 2026-11 :118, :119, :123 to :126, :129, :213, :217, :221, :222, :260, :264, :270, :282, :298, :436, :437, :442, :504, :505 and :512;
  - no line in either log names a directory that (ix)(h) reads.

## Open questions
- For the Definer: under AA, are the parts headed `## D.`/`## E.` and `# A.`/`# B.` read as rounds? Or are such files open question 24's?
- No question needs the owner from this review.

## Files read
- /home/user/Service-Desk/AGENTS.md; /home/user/Service-Desk/.claude/agents/critic.md
- /home/user/wt-orch-S017/specs/S-017.md:1-70, :204-370, :500-569; /home/user/wt-orch-S017/experiments/P-005-E2.md:1-8; /home/user/wt-orch-S017/reviews/S-017/plan.md; /home/user/wt-orch-S017/docs/handover/experiments/P-005-E2-result.md (searched)
- /home/user/Service-Desk/docs/design/cards/README.md:90-199, :238-382; /home/user/Service-Desk/docs/design/JOIN_UP_REVIEW.md
- /home/user/Service-Desk/dispatch-log/2026-10.jsonl:176-189, plus searches (dor, third-fail, stop cards, plan.md FAIL lines); /home/user/Service-Desk/dispatch-log/2026-11.jsonl:416, :509-513, plus searches
- /home/user/Service-Desk/governance/checks/orchestrator.py:460-481; /home/user/Service-Desk/docs/LEDGER.md (type lines); /home/user/Service-Desk/specs/S-001.md:4
- /home/user/Service-Desk/reviews/M3D/_stage-4-review-r3-verbatim.md:1-50. I also searched the headings and column-0 verdict lines of reviews/M3B/, M3C/, M3D/, M3E/, M3G/, HD1/, LA1/, LA2/, md-sandbox/, cs24/, design-reviewer-setup/, j18-leak-scan/, P-003-build-lines/, P-003-m4-line/, P-004-brief/, P-005-dor-dry-run/, S-001/, S-009/, S-014/, every S-001-* directory and the pull-request directories 287 to 490, and the mid-line verdict markers in S-001-desk-v2/, S-001-lab/, S-001-trial-view-1/, S-001-trial-view-2/, md-sandbox/ and S-001-notifications/. I also counted column-0 verdict lines per `_` file under reviews/.
- Listings: /home/user/Service-Desk/queue/, decisions/P-001/, P-003/, P-005/, decisions/questions/P-00*, triage/, experiments/, docs/handover/experiments/, docs/gates/, status/, specs/, reviews/{P-001,P-003,P-004,S-001,EXP-007,EXP-008}/; /home/user/Model-Lab/reviews/*problem-premortem/ and research/Q-017-source-check.md
