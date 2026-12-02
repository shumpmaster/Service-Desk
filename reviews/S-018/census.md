Verdict: FAIL
Outcome: Failed because one Personal-Org-Operating-Model review file records three specs' plan reviews and their builds' reviews round by round, eight of those rounds failed, and the census counts the file as one passed build review.

*For the Orchestrator to record verbatim at reviews/S-018/census.md (round 3 kept as _census-round3.md). Brief: docs/briefs/P-005-S-018-census-critic-4.md, Round 4. Reviewed: specs/S-018-census.md, revision 4, in /home/user/wt-orch-S018. This review counts no plan round against S-018.*

*Recorded by the Orchestrator (session_01QBwHGKkV6dkCqU6DEjHngF), 2 December 2026, word for word as returned by a fresh Critic: the census's fourth review (rounds 1 to 3 at _census-round1.md to _census-round3.md). Reviewed: 4ea70507. Reported: 280,763 tokens, 93 tool uses, 454,726 ms. Checked by the Chief of Staff: Personal-Org-Operating-Model reviews/20/reviewer.md :1 `Verdict: PASS`, :3 `Reviewed: PR #20 at b5f0dfd: specs S-017, S-018 and S-019 with their builds.`, :4 to :6 the per-spec list lines with "FAIL rounds 1 to 4, PASS round 5" and the rest; the census's line 2147 gives the file "PASS", spec rows "no", build rows "yes".*

For the owner, in plain words: this fourth version fixes the specific problems the last review found. It now counts the rounds inside review files from how each file is laid out. It gives each round its verdict, or says the verdict is only in prose or missing. It also moves the model lab's two missed checks of a spec under "the spec passes or fails its review". When I checked these by reading the files, they hold. One serious gap is left, and it is the same kind of problem as before. In your operating-model project, the review file for pull request #20 lists three specs. For each it gives the plan-review rounds and the build-review rounds with their results: "FAIL rounds 1 to 4, PASS round 5", and so on. The census counts that file as a single passed build review. A timeline built from it would leave out seven failed spec reviews and one failed build review. Four of those failed spec reviews belong to one spec, enough to set off the stop rule. No other fixed record holds them. The model lab's own research had already read this file as several rounds. Several smaller points are untidy: some counts are left over from the last version, and a few labels disagree with each other. Nothing here is irreversible.

How this check was run: I had only Read, Grep and Glob. I ran no git command and not the census's self-check, so "every file placed once" rests on spot counts, not a full placement. I read origin/main and origin/item/P-005 from the clone's refs: 821406df and ea30b88d, matching the census. There is no .git/shallow file. I could not compute the 6aa6ef9e merge base. I re-took counts with my own searches, not the census's patterns.

## New findings

**EA (blocking). A verdict file that keeps plan-review and build-review rounds for three specs in fixed list lines is counted as one passed build review. This is DA's and DB's class, still open in Personal-Org-Operating-Model.**
- File: Personal-Org-Operating-Model reviews/20/reviewer.md.
  - :3 `Reviewed: PR #20 at b5f0dfd: specs S-017, S-018 and S-019 with their builds.`
  - :4 `- S-017 plan review: FAIL rounds 1 to 4, PASS round 5 (frozen fb6d0c8, L-0121). Build review: round 1 FAIL …; round 2 PASS at 5f8e9b1 …`
  - :5 `- S-018 plan review: FAIL rounds 1 and 2 …, PASS round 3 … Build review: PASS at b5f0dfd …`
  - :6 `- S-019 plan review: FAIL round 1, PASS round 2 … Build review: PASS at 08fead0 …`
- That is 14 rounds: 10 plan-review rounds (7 FAIL) and 4 build-review rounds (1 FAIL), with line 1 a copy.
- Census text affected:
  - specs/S-018-census.md:2147 gives the file "PASS", spec rows "no", build rows "yes".
  - :1179-:1180 (PO-F08: 72 rounds, FAIL 9) and :128 count it as one round.
  - :76's round rule has no structure for these list lines.
  - Item 17 (:1651) does not name the file.
  - Rows :117 to :119 (:1493-:1495) do not name PO-F08.
- Nothing else holds these rounds in a fixed field:
  - specs/S-017-loop-and-alerts.md has no PASS or FAIL.
  - docs/LEDGER.md:1737 (L-0121) says only, in prose, "frozen at five rounds of plan review (round 5 PASS)".
  - No reviews/S-017/ to S-019/ folders exist (PO-F14 covers S-007 to S-016 and PO-F12 starts at S-022).
- Model-Lab's own records already read this line as rounds: reviews/Q-018/_critic-verbatim.md:27 and reviews/Q-018-rules/_critic-verbatim.md:95 ("One line can report two kinds of check").
- What goes wrong: an S-018 written from the census would draw one passed build review for PR #20. It would drop S-017's four failed plan reviews (a third failure, row :119, and the stop rule), S-018's two, S-019's one, and S-017's failed build round.
- Fix:
  - Add a round structure for list lines `- S-<nnn> plan review: FAIL|PASS round(s) …` and `Build review: round <k> FAIL|PASS …`.
  - Count this file's rounds per spec and per kind, each with its verdict, and line 1 as a copy.
  - Put its plan-review rounds under :117 to :119 and in the spec table, and name the file in item 17 and item 16.
  - Correct PO-F08's totals and the copy total.
  - While there: reviews/2/reviewer.md:4-:5 gives two parts (`brief 1 … — PASS`, `brief 2 … — PASS`) whose returns are PO-F30. Name them as parts.

**EB (non-blocking). DC is not fixed: ML-F20's and ML-F45's entries still carry revision 3's counts, and two related figures are stale.**
- ML-F20:
  - :920 `Count: 14 files`, against 7 at :921 and in the table at :117.
  - :923 `Reviewed: line in 7 of 14 (commit 3, question 5, research 6, spec 7 …)`, while :921 says the 7 files have no `Reviewed:` line.
- ML-F45:
  - :1118 `Count: 10 files` and :1121 `10 of 10`, against 17 at :1119 and :127. I count 17 files with `^Reviewed:.*S-\d{3}` in Model-Lab reviews/*/critic.md.
  - :1120's file breakdown is garbled ("rounds by heading, line 1 (the latest round 1").
- :1613 says "ML-F17 to ML-F20 (85 checks)". Those four forms hold 68 (21+29+11+7); 85 includes ML-F45's 17.
- :1122 says ML-F45 bears on :144, but :144 is not in its row list, and the :144 row (:1520) lacks ML-F45.
- Fix: re-take these lines from the current groups.

**EC (non-blocking). Five verdict files whose `Reviewed:` line also gives round 2's verdict are labelled inconsistently.**
- The files: Service-Desk reviews/10/, 11/, 14/, 27/reviewer.md:3 and Personal-Org-Operating-Model reviews/18/reviewer.md:3. Each says "Round 1 at <sha>: FAIL …. Round 2: PASS".
- The Rounds lines (:283 "a verdict no round below repeats 4"; :1180, 1 more) say line 1 repeats no round. Yet:
  - the table (:83, :128) and item 20 (:1654, "6 files") leave them out;
  - :1664-:1666, :1669 and :1958 count line 1 as round 2 with no copy.
- Line 1 is the copy of the round 2 the `Reviewed:` line gives. The rule at :76 misses it only because "Round 2" has no commit.
- Also, :282 says "12 files hold more than one round". The file table gives 11: 10, 11, 14, 27, 220 ×2, 37, 44, 49, 52, 429.
- Fix: give round 2 from the `Reviewed:` line and count line 1 as a copy (copy total 263), or list the five in item 20. Make :282 say 11.

**ED (non-blocking). ML-F22's file breakdown marks two rounds "none" that the file's own header gives in prose.**
- Model-Lab reviews/S-001/_critic-checks.md:3: "rounds 1 and 2 were FAIL, round 3 PASS and round 4 FAIL".
- :1943 gives :79 (round 2) and :159 (round 3) as "none".
- :939 cites that header as the prose for ML-F22's "prose 5".
- Fix: give rounds 2 and 3 as "prose (header :3)", or say at :76 that a recorder's header above round 1 is not counted, and say so in item 17.

**EE (non-blocking). The 293 spec-naming files include two that are not on origin/main.**
- reviews/S-015/plan.md (:2000) and reviews/S-015/_plan-review-round1.md (:2003) exist only on item/P-005. Service-Desk's main checkout holds reviews/S-014/ but no S-015/.
- Against origin/main the figure is 291. My own sweep of fixed `Reviewed:` lines naming a spec gives Service-Desk 16, Model-Lab 18 and Personal-Org-Operating-Model 11, which matches the table.
- Fix: mark the two rows "(item/P-005)" and give 291 on main plus 2.

**EF (non-blocking). Review files with no fixed verdict are counted as zero rounds, against the rule at :76.**
- :76 says "otherwise the file itself is one round", with verdict "prose" or "none".
- The table counts 0 rounds for files with no verdict: SD-F18 2, SD-F37 3 (the picture reviews), SD-F55 11, SD-F73 1, ML-F38 1, PO-F09 1, PO-F20 2, ML-F06 1.
- ML-F06 (:810) gives "no verdict 1" while :809 gives its label-line PASS. decisions/questions/P-001-milestones-m2-runs-critic.md:3 says it is the M2 part of round 2 of reviews/P-001-brief/critic.md, which makes it a copy, not a missing verdict.
- Fix: either count each such file as one round with "none", or state the exception at :76. Call ML-F06 a copy of a part.

**EG (non-blocking). SD-F76's line numbers disagree between sections.**
- :738 and :1408-:1410 give `Verdict:` lines :25, :11 and :10.
- :1870-:1873 give :24, :9 and :9, which are heading lines.
- My reads: reviews/M3D/_stage-2-review-r2-verbatim.md has :24 heading and :25 verdict; _stage-4-review-r2-verbatim.md has :9 heading and :11 verdict; _stage-4-review-r3-verbatim.md has :9 heading and :10 verdict.
- Fix: use one convention.

**EH (non-blocking). A place where round verdicts are written is not named.**
- 25 Personal-Org-Operating-Model specs (PO-F24) hold a `## Plan review` section listing each round with its verdict.
  - Example: specs/S-037-short-history.md:68 and :73, `- **Round 1 (e5338ec, FAIL: …)**` and `- **Round 2 (881540b, PASS …)**`.
  - specs/S-024-phase-gates.md:395 also has "rounds 1 to 6 FAIL, round 7 PASS".
- In the specs I checked, these repeat rounds kept as `_plan-review…` files, so nothing is dropped. But it is a further way a round's verdict is written (brief item 4), like ML-F43.
- Fix: name it in PO-F24 and in Open for S-018 beside item 1 or item 19.

## Round 3's findings
- DA: fixed for the files and forms it named, but the class is not closed (EA).
  - I re-read Service-Desk reviews/37/, 44/, 49/, 52/, 220/ ×2, 429/; Model-Lab reviews/S-001/_critic-checks.md, -settled, _reviewer-build.md and the ML-F19 files; and Personal-Org-Operating-Model reviews/4/, 5/, 18/, 21/, 24/, 26/, 27/.
  - Their rounds and copies match :1662-:1964, apart from EC and ED.
- DB: fixed. Q-018-recode-3 and -recode-4 are in ML-F45 under :117 to :119. Their verbatim returns are ML-F23, with :117 and :118. Item 16 names the checks that judge a spec change together with another subject. EA is the same class in another project.
- DC: not fixed (EB).

## Six-part contract
- **Changed:** nothing. I am read-only.
- **Why:** brief /home/user/Service-Desk/docs/briefs/P-005-S-018-census-critic-4.md (items 1 to 10, Round 4), reviewing /home/user/wt-orch-S018/specs/S-018-census.md revision 4. Earlier reviews: /home/user/wt-orch-S018/reviews/S-018/_census-round1.md, _census-round2.md and census.md (round 3).
- **Verified (Grep, Glob and Read, with results):**
  - Refs: origin/main = 821406df and origin/item/P-005 = ea30b88d, both matching :25 and :29. No .git/shallow.
  - Model-Lab counts:
    - decisions/questions/: 68 files = ML-F01 4 + F02 13 + F03 1 + F04 1 + F05 48 + F06 1. The 13 stops are as listed.
    - 18 intake requests (no Q-008, and no Q-018 request), 18 research questions, 21 source checks (9 + 2 + 10).
    - 85 subject-folder checks (21 + 29 + 11 + 7 + 17) and 18 pull request verdict files (17 + 1).
    - 6 `Milestone: Design-6` files.
  - `^Reviewed:` lines naming a spec: Service-Desk 16 (SD-F19 13, SD-F33 3), Model-Lab 18 (ML-F45 17, ML-F22 1), Personal-Org-Operating-Model 11. All match the spec table.
  - Round headings checked against the census's rounds for every Model-Lab file holding them (117 files), including S-001/plan.md (10 rounds, FAIL 6) and S-002/plan.md (8, FAIL 4), and for Service-Desk reviews/ (71 files).
  - Item 9: 20+ files the census had not named before, across three projects (portfolio holds no review form):
    - Service-Desk: reviews/192/design-reviewer.md, 227/reviewer.md, 257/reviewer.md.
    - Model-Lab: reviews/P-002-trial-gates/, P-002-value-target/critic.md; research/Q-012-, Q-014-source-check.md.
    - Personal-Org-Operating-Model: reviews/2/, 20/, 37/, 43/, 44/, 47/, 48/, 49/, 50/, 58/, 60/reviewer.md; 65/_reviewer-round2.md; S-023 rounds 14 and 15; S-026 rounds 1 and 2; S-035's five plan-review files; S-039's four.
    - All agree with the census but reviews/20/reviewer.md (EA).
  - No column-0 `Verdict:`, `Ruling:` or `Decision:` line in any not-drawn group I searched (Service-Desk outside the record folders, Model-Lab outside reviews/decisions/research/triage/briefs, and Personal-Org-Operating-Model outside reviews/), except template, example or handoff copies.
- **Undone:**
  - I did not run the self-check or any git command, so the placement of all 6,454 files rests on the census's table and my spot counts.
  - I did not compute the 6aa6ef9e merge base.
  - I did not re-take every Service-Desk form count or every row of "Row by row".
  - I read no docs/reports/ or -notes.md file.
- **Needed outside my surface:**
  - The Orchestrator records this text verbatim at reviews/S-018/census.md and keeps round 3 as _census-round3.md.
  - The Orchestrator should run the self-check with git.
  - The census goes back to the Definer; no plan round counts against S-018. This was the last revision the owner allowed (decisions/P-005/census-round3.md), so what happens next is for the owner.
- **Open questions:**
  1. EA: should rounds summarised by the recorder in a fixed list line (rather than kept verbatim) count as rounds, or be flagged as "summary"? The census should give the facts. S-018 decides how they are read.
