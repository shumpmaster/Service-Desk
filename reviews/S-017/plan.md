*The Critic's plan review of S-017, round 1 (b7867d39), recorded verbatim by the Orchestrator (session_01QBwHGMfdSfBcgWxEqp5vaC), 1 December 2026. A fresh Critic, read-only, briefed without the writer's brief or return, and asked for a full pass of every card-map row (Triage, triage/P-005-S-016-round5.md, open question 1). S-017's first failed round since stop-8 reset the rounds: plan-fail, back to the Definer. Checked by the Chief of Staff: dispatch-log/2026-10.jsonl:116 (P-001 readiness FAIL), :117 (Q-006's line), :118 (P-001's dor-fail card, trigger `outcome:` plus :116's session), as finding T states; reviews/M3B/_plan-critic-r1-verbatim.md:1, as finding R states. Below the rule, the return as given, except that each verdict marker it quoted mid-line is written out as "[verdict marker]", so the record stays readable to `review_check lint`.*

---

*The Critic's plan review of S-017, round 1 (b7867d39 on orch/P-005-S017, item P-005). I am a fresh Critic and read-only. Rounds were reset by stop-8, so this is round 1. Route: the Definer for findings R, S and T, then the Chief of Staff for questions 22 and 23.*

**In plain words.** This review fails on three points. The first is the same kind of fault as the last three failed rounds. The design shows a spec passing or failing its review, and a build passing or failing its independent review. The spec now draws those events from review files in folders named for the spec. It still puts the same kind of review into question 22, when they sit in folders named for a milestone or a piece of work. Some 200 of question 22's 336 files in its first two groups are such reviews. Question 22 would ask you about events the design already shows, and question 23's statement that no review falls under both questions is not true. Second, two rows are drawn from the scheduler's log even though the spec's own rule says the design does not name the log for them. One of these would show you a "your choices" card for a readiness failure that you were never sent a card about. Third, the rule that joins a failed readiness check to its card looks only at the very next log line. Applied to the real logs, it would show three failures twice. The rest is sound. The new table has a line for every one of the design's 98 card kinds, and the dispatch-log lines it cites say what it claims. Question 24 asks only what the design leaves open, and the test that catches a missing row is sound. Nothing here is irreversible.

Verdict: FAIL

## Findings

**R: blocking. Route: the Definer (J1 (vii), (ix)(a), (ix)(c), questions 22 and 23), then the Chief of Staff.** Question 22 holds spec-review and build-review rounds that design rows draw.
- What the files are:
  - reviews/M3B/_plan-critic-r1-verbatim.md:1, :7, :9: "M3B plan: the Critic's round 1 (FAIL)", a review of "specs/S-001.md … as criteria and stages". _plan-critic-r3 reads [verdict marker] PASS. Of the _plan-review-r1 to r14 files, six are FAIL and eight PASS.
  - reviews/S-001-desk-v2/_plan-review-round1-verbatim.md:1, :7: "S-001, desk mockup v2, draft 1: the plan review's round-1 report", [verdict marker] FAIL.
  - reviews/S-001-desk-v2/_build-1a-review-round1-verbatim.md:1, :7: "the Reviewer's round-1 build review", [verdict marker] FAIL.
- What the design says. These are the records of :117 ("The verdict, verbatim"), :118, :131 ("The verdict, verbatim") and :132 ("The reviewer's verdict").
- Why the spec is inconsistent. J1 (ix)(a) already draws "The spec passes its review" from the same kind of record, a passing round set aside (reviews/S-009/_plan-rounds-1-5.md:394). Question 22 (a) and (b) exclude these files only because they sit "in a directory named for no spec id". That is J1's folder test, not the design's. It is the folder-first cause Triage part 2 traced.
- What follows:
  - Passing rounds the design draws are dropped.
  - Failed rounds with no log line are question 23's class by its own words ("every failed round with no outcome line"). So question 23's "No round is under both questions: 22 holds no spec-review round" (:516) is false, and so is What-changed line :35.
- Fix:
  - Take the plan-review, Critic plan-review and build/stage-review rounds of (a) and (b) out of question 22.
  - Give the passing rounds their rows. Send the failed rounds to question 23, restated.
  - If J1 cannot tell which spec a round reviews from a field (M3B names specs/S-001.md only in prose), that is a question-24-type ask: the row is drawn, but its record lacks a field. It is not "no row names it".
  - Design reviews, security reviews and `_control/` files may stay in question 22.
- **D-050:** this implicates earlier checks.
  - Critic round 3 (_plan-review-round3.md:144) sent the "milestone plan reviews" to question 22.
  - Rounds 4 and 5 accepted it.
  - Triage of round 3 called them "the one open class".
  - Triage of round 5 did not reopen it.
  - None of these was my check.

**S: blocking. Route: the Definer (rule (R), (viii)(a), (viii)(b), table lines :115 and :126).** Rule (R) is not applied as written.
- Row :126. Its cell is "The Critic's rounds and the notes", its source entry (:281) names routes and notes only, and (R)'s own list leaves :126 out. Yet the line draws it from log lines 2026-11.jsonl:221 and :222.
- Row :115 with no card. Its cell and source entry (:267) name the card, the notes and the Critic's return, never the log. Yet a FAIL with no card (2026-10.jsonl:162) is drawn as that row "from the log line alone".
- Row :119 rests on the owner's answer 20(b) (decisions/questions/P-005-s016-choices.md:12, "an event from the dispatch log's plan-review entry"). That is valid, but (R) should name this exception.
- Fix: either revise (R) with a reason that holds for both rows, or redraw them. For :126 that means the rounds file, or question 24. For the no-card FAIL, see the answer to reading 2 below.

**T: blocking. Route: the Definer (J1 (viii)(a) and its test).** The "next line" test fails on real records.
- 2026-10.jsonl:116: the next line, :117, is Q-006's. The card is :118.
- 2026-11.jsonl:123: the next line, :124, is P-004's.
- 2026-11.jsonl:124: the next line, :125, is P-003's card. P-004's card is :126.
- As written, three of the seven FAIL lines become "no card" events beside their own cards' decision events. That duplicates them and contradicts table line :115.
- Fix: match a card line whose `trigger` is `outcome:` plus the FAIL line's `session`. For example, :85's trigger equals :84's session, and :118's equals :116's. Add these three lines as test cases.

**U: not blocking, but fix before question 23 goes out. Route: the Definer.** Rounds 1 to 3 of reviews/S-014/_plan-rounds-1-5.md are reviews of specs/S-013.md (:7, :86, :150).
- S-013 has an outcome line: 2026-11.jsonl:512, PASS, 18 November.
- Three statements are therefore wrong:
  - question 23's reason for its items (8) and (9), "no line … names S-009 or S-014";
  - (iv)'s "no spec with an outcome line has a `_` round file on main";
  - :117's and (ix)(a)'s crediting of round 3 (S-013's pass) to S-014 by folder.
- The two failed rounds still have no line, so they stay in question 23. Only the reason changes.
- **D-050:** round 5's finding I stated the same fact.

**V: not blocking. Route: the Definer.** triage/P-005-S-016-round5.md is now on main (/home/user/Service-Desk/triage/). Table line :138 and (ix)(e) still say it is "not yet on main".

**W: not blocking. Route: the Definer.** Rows :174 and :187 are called "not drawn" because their cells name a form. Their source entries name a ledger type, though: incident or postmortem (:347) and `type: correction` (:366). That is the same kind of field :167 uses (`type: delegation`). None is on main today, so nothing is lost yet. Draw them as :167 is drawn, or say why not.

**X: not blocking. Route: the Definer.** Table line :140 names no field that tells a session-budget stop card from Triage's. The log's card lines carry `route` (for example "triage-return", 2026-10.jsonl:165). Name that field, or send the row to question 24.

**Y: not blocking. Route: the Definer.** specs/S-009.md:183 and specs/S-014.md:183 hold `# Join-up review — Design, 2026-11-08`. These are join-up reviews inside spec files, outside reviews/, so (ix)(d) does not read them. Say whether they draw :123 ("the rows inside the spec's review"), and why.

**Z: not blocking.** experiments/P-005-E2.md:3, the line S-017 edits, still reads "nothing has been run", while S-017 (:38, :181) says E2 has run. Correct it or note it.

**The two readings the Chief of Staff asked about**
1. Rule (R) is sound. The card map lists routes for rows that are never logged (:255, freeze-nothing-needed; :106, "Never used here"). So a route is the rule a step follows, and the "Record exists" cell and source entry are the design's record. The fault is that S-017 departs from (R) at :115 and :126 (finding S).
2. No. In the log, :162 is followed by a third-fail dispatch (:163), Triage's return (:164) and stop card 3 (:165; queue/P-001-stop-3.md is on main). The design draws these as :138 and :139. :115 is a full card with "Your choices", and no dor-fail card was ever put for this failure. The line belongs in the Records of the stop card's or Triage's event.

**The full pass (no sampling)**
- All 98 rows from :99 to :196 have one line each, in order.
- The counts check: 65 sourced, 7 sent to question 24, and 26 not drawn (18 plus 8).
- Every "not drawn" line quotes its row's "Record missing" cell word for word. Apart from W, each one's cell names a rule, form, route, playbook or design, or the design says the desk does not read the record.
- Every "Main:" file I checked exists, and the decision words match:
  - dor-2 hold, dor-3 proceed, criteria-8 recycle, stop-16 re-scope (log :433);
  - P-001-m2-accept.md lines 1 and 3, and P-001-graduation.md lines 5 and 7;
  - status/P-005.toml:16; specs/S-009.md:3 and S-014.md:3 frozen;
  - the plan.md files at line 9 and the round verdict lines;
  - the `_critic-checks.md` rounds and `_reviewer-build.md` lines 1 and 7, with line 3's heading;
  - the eight triage files; six `type: delegation` entries; EXP-001 to EXP-008.
- Every cited dispatch-log line holds what is claimed: :84, :116, :162, :168; 2026-11 :118, :123, :124, :129, :436, :442, :213, :217, :221, :222, :260, :264, :270, :282, :298, :300 and :504/:505. The exception is the "next line" joins in T.
- The J1-rows test (:307) is sound. It fails on a missing row, an orphan line, an empty cell, a "Record missing" not quoted exactly, or unequal counts. It cannot judge whether a line's source is right, which is review's job.
- The "What changed from S-016" lines match the text, except :35 (R) and the facts in U.

## Join-up row 5 (records)
**Blocking this round.**
- AC46's condition, "blocking until M6 is accepted", is stated correctly. Its needed changes match the owner's answers 12 to 21 (15(ii) and 19(ii)).
- But J1 does not yet draw every event the design shows from records that exist: the spec and build review rounds in finding R. And it draws two rows from a record their rows do not name (finding S).
- Re-rate once R and S are fixed. Rows 1 to 4 are unchanged from S-016 and carried as risks.

## Open questions
- **22:**
  - The total of 572 files adds up: 170 + 166 + 59 + 4 + 168 + 5.
  - Groups (c) to (f) hold up on the samples I checked: Q-016/critic.md:3; P-003-build-lines/; dor-fail-2-round3/; reviews/447/; S-014/_reviewer-checks.md; P-005-E2/.
  - Groups (a) and (b) are not clean. They fail finding R.
  - Not ready to put to the owner.
- **23:**
  - False: "no round under both" (finding R).
  - Wrong reason for its items (8) and (9) (finding U).
  - The choices are otherwise fair and carry no recommendation.
  - Not ready to put to the owner.
- **24:** genuinely open. I checked:
  - :102: decisions/questions/P-005-groundwork-shortlist.md does not name Q-022.
  - :153 to :155: the design itself says there is "No plain verdict line".
  - :156: "No field links the two".
  - :157: docs/sprints/ has no milestone field.
  - :172: the launch case names the package only in prose (launch-gate-1-case.md:23).
  - :182 to :184: no marking field.
  - Every fact checked is true. It can go to the owner once 22 and 23 are fixed.

## Files read
- /home/user/Service-Desk/AGENTS.md; /home/user/Service-Desk/.claude/agents/critic.md
- /home/user/wt-orch-S016/specs/S-017.md:1-56, :178-287, :307 (test), :325-342, :505-534
- /home/user/wt-orch-S016/experiments/P-005-E1.md and P-005-E2.md (S-016/S-017 lines)
- /home/user/wt-orch-S016/reviews/S-016/plan.md:1-30; _plan-review-round3.md and _plan-review-round4.md (searched)
- /home/user/Service-Desk/docs/design/cards/README.md:80-383; /home/user/Service-Desk/docs/design/JOIN_UP_REVIEW.md
- /home/user/Service-Desk/dispatch-log/2026-10.jsonl:82-87, :112-119, :155-190; /home/user/Service-Desk/dispatch-log/2026-11.jsonl:113-132, :208-302, :430-445; plus searches for `_critic-dor`, `"gate":"stop"` and S-010 to S-014 plan.md lines
- /home/user/Service-Desk/triage/P-005-S-016-round5.md; /home/user/Service-Desk/decisions/P-005/stop-8.md; /home/user/wt-records/decisions/questions/P-005-s016-choices.md
- /home/user/Service-Desk/reviews/M3B/_plan-critic-r1-verbatim.md:1-10, _plan-review-r1-verbatim.md:1-12, and the M3B [verdict marker] lines
- /home/user/Service-Desk/reviews/S-001-desk-v2/_plan-review-round1-verbatim.md:1-15 and _build-1a-review-round1-verbatim.md:1-12
- [verdict marker], `## Round` and `# Join-up` lines in /home/user/Service-Desk/reviews/S-001/, S-009/, S-014/ and specs/S-001.md, S-009.md, S-014.md
- /home/user/Service-Desk/status/P-005.toml; /home/user/Service-Desk/intake/requests/P-005.toml; /home/user/Service-Desk/decisions/questions/P-001-m2-accept.md:1-4; ruling lines of dor-2, dor-3, criteria-8 and P-001-graduation.md
- /home/user/Service-Desk/docs/gates/P-001/launch-gate-1-case.md (handover lines); /home/user/Service-Desk/docs/LEDGER.md (type lines); /home/user/Service-Desk/governance/ROUTING.toml (limits)
- Listings of /home/user/Service-Desk/queue/, decisions/P-005/, reviews/, triage/, docs/gates/, experiments/, docs/handover/experiments/ and docs/sprints/; /home/user/Service-Desk/docs/projects/P-005.md (milestone lines)
