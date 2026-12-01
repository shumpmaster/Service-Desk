*The Critic's plan review of S-017, round 3 (draft 3, 903d8034 on orch/P-005-S017-d2), recorded verbatim by the Orchestrator (session_01QBwHGJTEVEMPRRr7Q4zaEP), 1 December 2026. A fresh Critic, read-only, briefed without the writer's briefs or returns, asked for the full row pass across every connected project. S-017's third failed round: the plan stop rule fires (Triage, then a stop card to the owner). Rounds 1 and 2 are kept as _plan-review-round1.md and _plan-review-round2.md. Checked by the Chief of Staff: Model-Lab origin/main 32f1010, decisions/questions/P-002-build-gate.md:1-2 (a gate ruling put as an owner question, line 2 `Proxy:`) and queue/ (README.md only), as AF states; research/Q-017-source-check.md, one column-0 verdict line (:1, PASS) and "The round's verdict was FAIL." at :7, :95, :164, as AI states; Personal-Org-Operating-Model origin/main ee16621, 136 files under reviews/ named `_plan-review…`, `_build-review…` or `_confirmation-review…` `-verbatim.md`, against open question 25 (d)'s 33, as AJ states. Below the rule, the return as given; it quoted no verdict marker mid-line except as "[verdict marker]".*

---

*The Critic's plan review of S-017, round 3 (draft 3, 903d8034 on orch/P-005-S017-d2, item P-005). I am a fresh Critic and read-only, briefed without the writer's brief or return. Rounds 1 and 2 failed, so a FAIL here is S-017's third, and the plan stop rule stops it with a stop card to the owner. Route: the Definer for AF to AK, then the Chief of Staff for questions 22 to 25 and the stop card.*

**In plain words.** This review fails, for the same kind of reason as the last two. Again, events the design shows are lost because the spec reads records too narrowly. This time the losses are in the other two projects the desk reads, which the earlier checks looked at only in part.

The model lab puts its phase gates and stop decisions to you as questions, not as cards. The spec shows them as ordinary answered questions, never as gates or stop decisions. The design itself names one of these as its example of each.

The operating model's own repository keeps more than a hundred spec and build reviews that no rule reads and no question names. In the model lab, many reviews keep every round in one file but give only the latest round a formal verdict. The spec cannot see the earlier rounds and never says so. That includes the design's own example of a source check that fails.

Some of the lab's readiness checks and question checks are filed as if no design card used them, which is not true. Two of the lab's research questions, and two of this desk's own, would never appear at all.

One gate check would be shown attached to a ruling that its own record says it did not serve.

Because this is the third failed round, the spec stops here. You will get a stop card asking how to go on. Nothing here is irreversible. The four open questions are not ready to put to you yet.

Verdict: FAIL
Outcome: Failed because J1 is written to this repository's record forms, so it misdraws or drops events the design shows in Model-Lab and Personal-Org-Operating-Model: gates and stop rulings put as owner questions, rounds kept with one verdict line, and over a hundred spec and build review rounds that no source reads.

## Findings

**AF: blocking. Route: the Definer (J1's gate and stop kinds; "Who decided" (c); table lines :101, :104, :105, :107, :108, :139).** The gate and stop kinds read only cards, but the design draws gates and stop rulings that were put as owner questions.
- **What the rules say.**
  - J1's gate kind is "a `dor`, `criteria` or `launch` card, its gate case and its ruling record". Its stop kind is "a `stop` card and its answer" (specs/S-017.md:232).
  - Table lines :104 and :105 read "a `dor` card" and "a `criteria` card" (:243-244). :139 reads "a `stop` card and its answer" (:278).
  - Only :107 allows a gate put as a question, and only through a graduation record (:246).
- **What the design names.**
  - :105's examples are "real: … (Model-Lab P-002)", and its sources name "Model-Lab decisions/questions/P-002-build-gate.md" (docs/design/cards/README.md:105, :254).
  - :139's example is Model-Lab P-002, and its sources name "Model-Lab decisions/questions/P-002-q017-memo-stop.md" (:139, :297).
- **What the records hold.**
  - Model-Lab has no cards: queue/ holds only README.md, and there is no dispatch log.
  - Its four gate rulings are owner-question answers: decisions/questions/P-001-design-gate.md:1, P-001-build-gate.md:1, P-002-design-gate.md:1 ("Part 1, A — proceed") and P-002-build-gate.md:1 ("A — proceed"). Their cases are in docs/gates/P-001/ and P-002/.
  - Its stop-rule choices are twelve answers named `*-stop*.md` (for example P-002-q017-memo-stop.md:1-4).
  - In this repository, decisions/questions/P-003-launch-gate.md is a launch gate put as a question ("Milestone: Launch-1, M4", :3; "A — proceed", :1). It is not a graduation record.
- **What J1 does.**
  - Each of these becomes a `decision` event, "Your ruling is recorded" (:165). None becomes :104, :105 or :107, :108 "A gate passed: proceed", or :139.
  - So the design's own named examples for :105 and :139 are drawn as the wrong row.
  - :101 is timed "by that ruling", the Design gate's ruling (:240). It therefore has no Model-Lab event.
- **A second effect.** "Who decided" (c) protects only "a `dor`, `criteria` or `launch` card's" ruling (S-017.md:101).
  - P-002-build-gate.md:2, P-002-design-gate.md:2 and P-003-launch-gate.md:2 carry the `Proxy:` line.
  - Once (b) is in force, these gate rulings would show By proxy. That contradicts GateOpen:10 ("A gate is never answered by proxy") and the question the owner answered: "(A gate always shows as yours either way.)" (S-017.md:542).
- **Not settled by any ruling.** The spec names none of these records and puts none of them to the owner.
- **Fix.**
  - Say how a gate or stop ruling put as an owner question is told by a field or by its name (as (vi)'s third step already uses `<item>-<gate>-gate`), and draw it as its row.
  - Or send it to open question 24 with the reason.
  - Widen "Who decided" (c) to match.
  - Add both forms to the test.

**AG: blocking (shares AF's fix). Route: the Definer (J1 (vi), its third step).** The rule "for n = 1, decisions/questions/<item id>-<gate>-gate.md" (S-017.md:232) assumes that an unnumbered answer record is gate 1's ruling. In Model-Lab it is the ruling on the last case.
- **A false join.**
  - decisions/questions/P-001-build-gate.md:5 ruled on "docs/gates/P-001/build-gate-4-case.md, with the gate Critic's view reviews/P-001/_build-gate-4-critic.md".
  - Under (vi), reviews/P-001/_build-gate-1-critic.md (n = 1) rolls into that ruling, which its record says it did not serve.
  - Meanwhile _build-gate-4-critic.md, which it did serve, gets `rolls_into` null.
- **The same pattern elsewhere.** Every ruled case's own view stands alone: P-001 design (ruled on case 3), P-002 design (case 2) and P-002 build (case 3). That is 8 of Model-Lab's 12 views.
- **Why it blocks.** This breaks AC1 and (vi)'s own promise: "never rolled into a ruling found by guess".

**AH: blocking. Route: the Definer (J1 (v), (vii), (viii)(a); table lines :114, :115, :122; "Files holding more than one verdict line" :611).** Rows whose record these files are have been put under (vii) as "no row's record". That is round 1's finding R again, this time by a folder-name test in Model-Lab.
- **Readiness checks.**
  - :114's record is "The scheduler's log line and the Critic's return", and :115's includes "the Critic's return" (card map :114-115). Model-Lab keeps no log.
  - Its readiness returns are verdict files:
    - reviews/P-001-ready/critic.md:3, "The Critic's definition-of-ready check of the whole project document". The file's deciding line is a PASS; round 1 was a FAIL.
    - reviews/P-002-brief/critic.md:3, "The Critic on P-002's brief … before the Design gate". Rounds 1 to 3 failed, then the stop decisions/questions/P-002-brief-stop.md and triage/P-002-brief-round-3.md.
- **Cold readings.**
  - :122's record is "Each round, verbatim". The following are cold readings by their own words, but (v)'s test is "a directory named for a question or card":
    - reviews/P-001-gate-questions/critic.md:3, "The Critic's cold read of the two owner questions, questions/P-001-design-gate.md and questions/P-001-accept-m1.md";
    - reviews/P-001-shortlist/critic.md:3, "The Critic's cold reading of the owner questions drafted from Q-001's shortlist";
    - reviews/P-002-route-2/critic.md:3, "The Critic on the re-made route card questions/P-002-route.md" (the passing one; reviews/P-002-route/ holds the failed one).
  - J1 (ix)'s opening says a file's subject is "told by its own words, never by the directory it sits in" (:232), but (v) is a directory test.
- **What the spec says of them.**
  - S-017.md:611 lists P-001-ready, P-001-brief, P-001-gate-questions and P-001-shortlist as (vii) "checks of briefs, lines, plans and research memos".
  - P-002-brief and P-002-route-2 are in no list, since open question 22 excludes other projects' files with one verdict line (:568).
  - By rule (S) (:234), a row whose cell names a record needs a source or open question 24, never (vii).
- **Fix.** Draw these by their own words, or put them to open question 24 by row. Correct :611.

**AI: blocking. Route: the Definer (J1 research kind, (ix)(b), (ix)(c); table lines :124, :125, :131, :132, :147; open questions 24 and 25 (c)).** Model-Lab's multi-round form, one verdict line and no verdict line per round, is named nowhere. Under it, rows lose events the design draws.
- **The form.** Model-Lab docs/LESSONS.md:505 (LL-68) says its multi-round records keep "one verdict line, each round's verdict in the header". Thirty files record each round as "The round's verdict was …". The draft 3 sweep, which looked only for files with more than one verdict line (S-017.md:595), cannot find either kind.
- **:147 "A source check fails".**
  - Its design example is "Model-Lab research/Q-017-source-check.md, round 2" (card map :308).
  - Table line :286 claims "the source check, FAIL, each round (Model-Lab research/Q-017-source-check.md)".
  - But that file's only verdict line is :1 "[verdict marker] PASS". Rounds 1 to 3 fail only as "The round's verdict was FAIL." (:7, :95, :164).
  - No J1 rule reads rounds in a source check. Open question 25 (c) admits the research kind "does not say how a source check's verdict is read" (:571).
  - So by J1 this file draws :146 only, and :147's own example is not drawn. Research/Q-009 to Q-016-source-check.md are in the same form.
- **:124 and :125.**
  - Model-Lab reviews/S-001/_critic-checks.md has :1 "[verdict marker] FAIL" and five `## Round <k>` parts with no verdict line. The rounds are stated only in prose: "rounds 1 and 2 were FAIL, round 3 PASS and round 4 FAIL" (:3).
  - (ix)(b) reads each round's verdict from its part, so the file draws nothing. Round 3's pass (:124) and the failures are lost, and are in no open question.
- **:131 and :132.**
  - Model-Lab reviews/S-001/_reviewer-build.md has :1 PASS and three `## Round` parts. Its prose says "rounds 1 and 2 were FAIL" (:3).
  - (ix)(c) makes one event, a PASS. The two failed builds (:132) appear nowhere, and nothing names them.
- **Reading prose is not the fix.** The italic header is free prose and must not be read. Whether the fixed "The round's verdict was …" line may be read is a choice the spec must name.
- **D-050.** This implicates rounds 1 and 2, whose full passes list research/Q-017-source-check.md as checked (reviews/S-017/plan.md:187; _plan-review-round1.md:110, files read). Neither was my check.

**AJ: blocking. Route: the Definer (J1 (ii), (ix)(a), (ix)(c), (ix)(h); table lines :117, :118, :131, :132; open questions 22, 23, 25 (d)), then the Chief of Staff.** About 115 of Personal-Org-Operating-Model's spec and build review rounds are read by no source and named in no open question.
- **The rule's reach.** (ix)(a) reads only `_plan-review-round<k>.md` and (ix)(c) only `_reviewer-build.md`. (ix)(h) leaves out a spec's own folder (open question 25 (d), :571).
- **What open question 25 (d) names.** Only reviews/S-022/ to S-024/ (33 files).
- **What it leaves out.** All from my count of the checkout; I have no shell, so I could not confirm ee16621.
  - reviews/S-025/ to S-031/: 22 files in the very same `_plan-review-s<nnn>-round<k>-verbatim.md` form.
  - reviews/S-032/ to S-042/: 33 `_plan-review-…-verbatim.md` files and 14 `_build-review-round<k>-verbatim.md` files.
  - S-004/ and S-035/: `_confirmation-review-verbatim.md`.
  - reviews/7/: 43 plan, build and confirmation review rounds for S-007 to S-016.
- **They are clean and headed.**
  - S-042/_plan-review-round3-verbatim.md:1, "S-042 plan review, round 3 … the Reviewer's return", with :5 "[verdict marker] PASS".
  - S-041/_build-review-round1-verbatim.md:1, :5, a FAIL; round 3, a PASS.
  - S-026/_plan-review-s026-round1-verbatim.md:1, :11, a FAIL.
- **They are :117, :118, :131 and :132's records.** Open question 22 says other projects' single-verdict files "are not listed here" (:568). Open question 23's count of failed spec rounds with no line (67, :569) omits them.
- **Fix.** Place them by a rule, or name each class in an open question with counts.

**AK: blocking for :144, not blocking for :99. Route: the Definer (table lines :99, :144; J1 research kind).**
- **:144, "A research question is filed".**
  - Its record is "The question and its request" (card map :144). J1 draws it from "the intake request" alone (:283).
  - Service-Desk research/Q-014.md and Q-015.md ("# Research question — Q-014", :1) have no intake/requests/Q-014.toml or Q-015.toml.
  - Model-Lab files its 18 questions as research/Q-001.md to Q-018.md, with no intake/requests/.
  - So 20 filed questions draw no event. By rule (S), the question file is a record the row names, and its heading tells the row.
- **:99, "A project starts".**
  - Model-Lab P-002 has a route ruling (decisions/questions/P-002-route.md:1, "then start the screening as its own project") but no request file.
  - It shows as a plain decision. Say so, or put it to open question 24.

**Rounds 1 and 2's findings, as each states its fix**
- **R, S, T, U, V, W, X, Y, Z:** still fixed. The text is unchanged from what round 2 checked. :138, :140, :174 and :187 still hold, and docs/LEDGER.md still has 58 `type:` entries.
- **AA: fixed.**
  - (ix)(h) reads each verdict line's part by the nearest heading below the previous verdict line.
  - I applied it to M3D:
    - _stage-2-review-r2: :9/:10, :24/:25 and :46/:47, three passes;
    - _stage-4-review-r2: :9/:11 and :40/:42, two passes;
    - _stage-4-review-r3: :9/:10, a pass, and :44/:45, a FAIL.
  - Each part is told with the file's heading ("the Reviewer's round …, with stage …"). That gives :131 29 rounds and :132 16.
  - The test holds PASS then FAIL as two events (:358).
- **AB: fixed.**
  - The log holds 26 failed plan-review outcome lines.
  - A `third-fail` line follows nine of them: 2026-10.jsonl:188→:189; 2026-11.jsonl:143→:144, :159→:160, :175→:176, :237→:238, :415→:417, :472→:473, :488→:489 and :504→:505.
  - That leaves 17 for :118, as listed at :257-258.
  - (iv) now says reviews/S-001/ is on main without plan.md.
- **AC: fixed.** Open question 24 gives both causes: 6 with words after the verdict, and 8 spoiled by a later quotation. Choice (ii) rewrites the quoting lines, and the question says what each choice does to each.
- **AD: fixed.** A headed round that names neither class is (vii)'s, with cs24, j18-leak-scan and P-004-brief as examples, and :43 agrees.
- **AE: fixed.** Open question 24 says why AC1 does not draw the 88: the spec itself is unknown.

**J1 (ix)(h) and the part-by-part reading, applied by hand**
- **This repository: as stated.**
  - M3D parts: as above.
  - S-001-after-glance/_plan-critic-r3:1 → :117.
  - M3B/_plan-critic-r1 → open questions 23 and 24.
  - cs24/_review-round1:1 → (vii).
  - 221/reviewer.md is (i), one event, with its earlier rounds under 22 (e).
- **Model-Lab.**
  - P-001-build-terms/critic.md:3 names `Build` (in "Build-gate") but not the Reviewer, so it is (vii), as :611 says.
  - P-002-two-look-line/reviewer.md has no `# ` line, so it is told by its name, "reviewer.md", and is (vii). The part rule is never reached, since the file is sorted by name first. The spec does not say that this order is intended.
  - The LL-68 files have one verdict line, so the part rule finds one round and the rest are lost (AI).
- **Personal-Org.** (ix)(h) is not reached for reviews/S-0nn/ (a spec's own folder) or for reviews/7/ (AJ).
- **Free prose and who acted.** No rule reads free prose to decide who acted.
  - (ix)(h) sets `who` to `not recorded`. It reads heading words only to sort what a round reviews.
  - "Who decided" reads only line 2's mark. A merge is read from `Merged-By:`, and research from the log's `role`.
  - Any fix to AF, AG or AI must keep to this. The `Asked:` lines naming cases and views (Model-Lab P-001-build-gate.md:5) and the italic round summaries (_reviewer-build.md:3) are prose.

## Readiness of each open question
- **22: not ready.**
  - For this repository it holds only files no row names, and 93 + 23 + 59 + 4 + 170 + 5 = 354.
  - But it says other projects' single-verdict files "are not listed here" (:568). Files that rows name (AH, AJ) are therefore left in no question.
  - It is not in plain words.
- **23: not ready.**
  - The sums hold: 4 + 3 + 2 + 1 + 46 = 56 spec rounds, plus 1 tests round, makes 57; plus 10 makes 67; and 14 + 32 = 46.
  - Its overlaps with 24 (the 32), 25 (a), 25 (d) and 25 (e) are stated.
  - It leaves out Personal-Org's failed rounds outside 25 (d), for example S-026 rounds 1 and 2 and S-042 rounds 1 and 2 (AJ).
  - Choice (iii), writing the missing log lines, cannot apply to its rounds 58 to 67, since Model-Lab keeps no dispatch log, and it does not say so.
- **24: not ready.**
  - The row items hold, as do 128 = 88 + 14 + 26 and 14 = 6 + 8, and AC and AE are fixed.
  - It leaves out rounds whose verdict is kept only in a header or a "The round's verdict was …" line (AI).
  - AF may add gate and stop questions to it.
  - It is dense with paths.
- **25: not ready.**
  - The counts hold: (a) 6; (b) 3; (c) 2; (d) 5 + 16 + 12 = 33; (e) 1.
  - (d) stops at S-024 without saying why, though S-025 to S-031 use the same name form and S-032 to S-042 a form no source reads (AJ).
  - Even (c)'s choice (ii) cannot reach Q-009 to Q-017, which include :147's own example (AI).
  - (c) is the same "verdict cannot be read" kind as 24's 14 files, and neither question says so.
  - It contains no recommendation.

## Join-up row 5 (records)
**Blocking.**
- AC46's condition and the needed changes from the answers to questions 15(ii) and 19(ii) are stated correctly (:387-389).
- But J1 still does not draw every event the design shows from records that exist, in the other connected projects (AF to AK).
- Rows 1 to 4 are unchanged and carried as risks.

## The full pass (no sampling)
- **Lines.** All 98 rows (:99 to :196) have one line each, in order, with family and kind matching (S-017.md:238-335). The draft's tally of 66 sourced, 8 for question 24 and 24 not drawn matches its lines.
- **Not drawn.** I compared each of the 24 "not drawn" lines with its "Record missing" cell, and each quotes it word for word.
- **Main: citations.** The "Main:" records I checked exist and say what is claimed:
  - the 26 failed plan-review lines, and the `third-fail` lines after them;
  - queue/P-005-stop-4.md, decisions/P-005/stop-5.md, queue/P-001-failure-5.md with decisions/P-001/failure-5.md, decisions/P-003/stop-16.md and status/P-003.toml;
  - decisions/questions/P-001-graduation.md:7 ("Go-live: … run 41310651859");
  - decisions/questions/P-001-m2-accept.md:1, :3;
  - docs/handoff/2026-11-27-chief-of-staff-p005-19.md and decisions/questions/P-005-route.md.
- **Lines that read the records too narrowly (18 rows).**
  - :101, :104, :105, :107, :108 and :139 (AF);
  - :112 (AG);
  - :114, :115 and :122 (AH);
  - :124, :125 and :147 (AI);
  - :117, :118, :131 and :132 (AJ, with AI for :131 and :132);
  - :144 (AK).
- **Not blocking.** :99 (AK).
- **Checked against Model-Lab and found sound.**
  - :158: Model-Lab's decisions/questions/P-001-accept-m1.md has "Ruling: A" and no `Milestone:` line, so it is rightly a plain decision.
  - :123: Model-Lab's join-up sections sit inside reviews/S-001/_reviewer-build.md (:54, "### 5. Join-up review"), as (ix)(d)'s reading of reviews/S-012/plan.md allows.
  - :138: Model-Lab's five triage files are (ix)(e)'s, as a file in each project's triage/.
- **The J1-rows test (:358)** is still sound for missing rows. It cannot catch a source written to one project's forms.
- **For Triage.** The cause recurs. Each pass read the design's rows against this repository's records. Draft 3's sweep of the other projects searched only for files with more than one verdict line, and so missed forms that keep one verdict line or none.

## Open questions
- For the Definer: should a gate or stop ruling put as an owner question be told by its file name (`<item>-<gate>-gate`, `*-stop*`)? (vi) already reads such a name, but it is a name, not a field. If not, should these go to open question 24?
- For the owner, through the stop card (escalation, D-034, possibly "criteria were wrong"): should the desk read each connected project's own record forms, or only those of the operating model's current form, with the rest accepted as not shown? No recommendation.

## Files read
- /home/user/Service-Desk/AGENTS.md; /home/user/Service-Desk/.claude/agents/critic.md
- /home/user/wt-orch-S017/specs/S-017.md:1-120, :229-358, :376-392, :525-571, :594-617
- /home/user/wt-orch-S017/reviews/S-017/plan.md; /home/user/wt-orch-S017/reviews/S-017/_plan-review-round1.md
- /home/user/Service-Desk/docs/design/cards/README.md:90-383
- /home/user/Service-Desk/decisions/P-005/stop-8.md; /home/user/Service-Desk/decisions/questions/P-005-s016-choices.md, P-003-launch-gate.md, P-001-m3c-launch-gate.md, P-001-m2-accept.md:1-4, P-001-graduation.md:7
- /home/user/Service-Desk/dispatch-log/2026-10.jsonl and 2026-11.jsonl (searched: failed plan-review outcome lines and `third-fail` lines)
- /home/user/Service-Desk/reviews/M3D/_stage-2-review-r2-verbatim.md, _stage-4-review-r2-verbatim.md and _stage-4-review-r3-verbatim.md (headings and verdict lines)
- /home/user/Service-Desk/research/Q-014.md:1-10; /home/user/Service-Desk/docs/LEDGER.md (type lines)
- Listings of /home/user/Service-Desk/intake/, research/, queue/ and decisions/ (gate and stop files)
- /home/user/Model-Lab/queue/README.md
- /home/user/Model-Lab/decisions/questions/P-002-build-gate.md, P-001-design-gate.md, P-001-build-gate.md, P-002-design-gate.md, P-001-build-gate-stop.md, P-002-q017-memo-stop.md, P-002-route.md and P-001-accept-m1.md:1-5; every `*-stop*.md` (lines 1-4)
- /home/user/Model-Lab/reviews/P-001-ready/critic.md:1-12, P-002-brief/critic.md:1-12, P-001-gate-questions/critic.md:1-6, P-002-route/critic.md:1-6, P-002-route-2/critic.md:1-6, P-001-build-terms/critic.md:1-10, P-002-two-look-line/reviewer.md (headings and verdict lines), S-001/_reviewer-build.md:1-10, :86-95, :152-159 and headings, S-001/_critic-checks.md:1-10 and headings
- /home/user/Model-Lab/research/Q-017.md:1-12; /home/user/Model-Lab/research/Q-017-source-check.md (headings, verdict lines, "The round's verdict was" lines); /home/user/Model-Lab/docs/LESSONS.md:504-509
- Model-Lab searches: "The round's verdict was" (30 files), `## Round` headings (84 files), "# Join-up review — ", the Critic's cold-reading headings
- Listings of /home/user/Model-Lab/decisions/, docs/gates/, reviews/, research/, intake/, triage/ and experiments/
- /home/user/Personal-Org-Operating-Model: listings of reviews/ (every directory); headings and verdict lines of reviews/S-026/, S-032/, S-041/ and S-042/ review rounds; decisions/questions/ (no gate files)
- /home/user/portfolio: listing (no queue, decisions or reviews)
