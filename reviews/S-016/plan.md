Verdict: FAIL

*The Critic's plan review of S-016, round 3 (draft 3, e30b841e), recorded verbatim by the Orchestrator (session_01QBwHGMumkGccqsZYqqubbL), 1 December 2026. A fresh Critic, read-only, briefed without the writer's brief or return. Tokens: 163,985 (the harness's count); about 4 minutes. Round 2's passing verdict moved, unchanged, to reviews/S-016/_plan-review-round2.md. A FAIL at round three: the plan stop rule fires (Triage, then a stop card to the owner). Correction, 1 December 2026: it does not; the desk counts failed rounds, and this is S-016's first (triage/P-005-S-016-round3.md on main, point 4; governance/checks/orchestrator.py:545-546). The route is plan-fail, back to the Definer. Below the rule, the return as given, its first line above.*

---

*The Critic's plan review of S-016, round 3 (draft 3, e30b841e on build/definer/S-016-d3, item P-005). I am a fresh Critic and read-only. Rounds 1 and 2 passed, so this is the spec's first failed round, not a third. Route: plan-fail, to the Definer. Token use: I can't give an exact count. My estimate is about 180,000.*

**In plain words.** This review fails, on one point. Your ten answers are written into the spec, each in your record's words, with one exception. The spec uses your answer "an experiment's checks make no event of their own" to drop a wider set of review files from the timeline, and you did not rule on most of them. Some are files the design draws as events. One is the Critic's cold reading of a question, which is the design's own example of "The Critic reads a card cold". Others are reviews of plans for P-001's milestones. The question you were asked named two folders of those milestone reviews as experiment checks, and they are not. I passed that question in my last review, so that miss is partly mine. The fix is small and needs no new choice from you now. The spec should apply your answer to experiment checks only, and put the other files in the new open question. I also found six smaller points. The main ones:
- How a failed spec review becomes one event is not pinned down. As written, one failure could show twice.
- One sentence about who decided now contradicts the line fixed after my last review.
- The waiting-time experiment E1 does not yet list your 45 old session-only questions the way you chose.

The check that the records hold everything the screens need now has a place filled for every one of your rulings. It still waits on a trial of the desk's read key and on your acceptance of M6. Nothing here is irreversible.

## Findings

**(1) The ten answers, checked against decisions/questions/P-005-s016-choices.md:12 and draft 2's questions (wt-definer-S016-d2/specs/S-016.md:418-433)**

Each choice is quoted in the record's words in "Owner's rulings" (:442-453). I checked each place the question said its answer would go:

- **12(a), choice (ii): written in.**
  - J1's pull request (:242), check (:243) and merge with no `Merged-By:` (:245) lines, and the closing line (:250).
  - The re-run awkward case (:253).
  - AC46 row G (:180), with the `who` cells it reconstructs joined to rows D and E, as the choice put them (d2:421).
  - One slip; see finding G.
- **12(b), choice (i): written in.** J1 deploy (:246) and row G.
- **13, choice (i): written in.** J4 `holds_up` (:263) and row A (:174).
- **14, choice (i): written in, except E1.** AC40 (:198) and row H (:181) carry it. The question said "AC40 and E1 list them untimed with the reason" (d2:426). E1 is put off to a later change; see finding D.
- **15, choice (ii): written in.** J4's id rule (:263), AC40 (:198), row I (:182) and "Needed changes" (:291).
- **16, choice (iii): written in.**
  - J1 merge (:245), AC40 (:205) and row G.
  - "Who decided" is left alone, as (iii) said it would be.
- **17, choice (i): written in.** Row B (:175).
- **18, choice (i): written in.** Rows D and E (:177-178).
- **19, choice (ii): written in.** "Needed changes" (:291) and Known limits (:384).
- **20(b), choice (iii): written in.** J1 (iv) (:238). It has gaps; see finding B.
- **20(a), choice (i): written wider than the ruling.** See finding A.
- **21, choice (iii) with (i) meanwhile: written in.**
  - "Who decided" (b) (:106) and its revision line (:110).
  - J1 gate and decision line (:247) and AC40 (:205).

**(2) Round 2's notes A to F**
- **A: fixed.** (a) :105, (b) :106 and J1 :247 now limit "Your ruling is recorded" to decision-card, stop-card and question answers, and name the gate cards (cards/README.md:108-111, checked).
- **B: fixed.** E1:13 is re-pointed. Its claim is now partly ahead of E1; see finding D.
- **C: fixed.** :52 and :57.
- **D: fixed.** Facts :366 cites :16-23, with :16-20 and :21-23. I checked record_checks.py:16-23.
- **E: fixed in (b)** (:106, "the author of the record's adding commit"). The fix now contradicts two other sentences; see finding C.
- **F: fixed** in "Owner's rulings" 17 (:449) and 21 (:453).

**(3) "What changed in draft 3", line by line.** I compared draft 3 with draft 2 in the d2 worktree, reading the "Who decided" section, J1 and the open questions in full. Lines :67-93 each match the text. I found no undeclared change of meaning beyond finding A, where the change is declared (:75) but cites a ruling that does not cover all of it.

**(4) experiments/P-005-E1.md line 13** reads "Rule (fixed before the run; S-016 AC40 uses the same rule)". Nothing else on the line differs from what :93 describes. E1:3 still reads "nothing has been run". See finding D on whether "the same rule" is true yet.

**(5) Open question 22 (:462):** it is answerable, names the design's places, says what each answer changes, and carries no recommendation. It has gaps; see finding E.

---

**A (BLOCKING; route: the Definer, with a note to the Chief of Staff; D-050 flag): J1 (iii) applies your answer on experiment checks to files you did not rule on.**
- J1 (iii) (:238) reads: "any other directory (an experiment's check such as reviews/EXP-007/, or reviews/M3B/ and reviews/HD1/): no event of its own, by the owner's answer to open question 20(a), choice (i)".
- The ruling says only "an experiment's checks make no event of their own" (P-005-s016-choices.md:12).
- Most directories that are neither a pull request's number nor a spec id hold no experiment's check:
  - reviews/M3B/_plan-review-r1-verbatim.md:1 is "M3B plan: the Reviewer's round 1 (FAIL)".
  - reviews/HD1/_plan-review-r1-verbatim.md:1 is "Bigger headers plan: the Reviewer's round 1".
  - reviews/P-004-widget-next-step/critic.md is a verdict file (its line 1 the verdict marker with PASS), "The Critic's cold reading of the question". It is the card map's real example of "The Critic reads a card cold" (cards/README.md:122, :274), a card the design draws as a rolled-up event.
  - The same holds for many other reviews/P-00x-<topic>/critic.md files, and for the gate views in reviews/P-001/ and reviews/P-003/ (the card map's "The Critic's view of a gate case", :112, :261).
- So the spec records a choice the owner did not make, and with it drops events the design draws.
- Draft 2's question 20(a) (d2:432) already called M3B and HD1 "a check of an experiment's run". The owner answered on those examples.
- Fix:
  - Limit (iii) to experiment checks, and say how the reader tells such a directory (for example, one named for a registered experiment in experiments/).
  - Move every other non-PR, non-spec directory into open question 22, or a new question, with its design places ("The Critic reads a card cold", "The Critic's view of a gate case").
  - Tell the Chief of Staff that 20(a)'s examples were wrong when put.
- D-050: my round 2 checked question 20 and listed it as answerable (round 2, open question 2). I did not catch the examples, so this finding implicates my own earlier check.

**B (non-blocking; route: the Definer; fix before freeze): J1 (iv), a failed spec review, does not say which entry it reads, and can make two events for one failure.**
- Each review in the dispatch log has three entries:
  - the `define-to-plan-review` dispatch;
  - the outcome line, `"verdict":"FAIL","record":"reviews/<spec>/plan.md"`;
  - the `plan-fail` dispatch.
  - Example: dispatch-log/2026-11.jsonl:495-497 for S-012.
- "The dispatch log's plan-review entry" and "its time the entry's" (:238) do not say which one.
- The outcome line names plan.md, not a `_` file. So the event is not tied to "the spec's `_` file for that round" by any field.
- Many failed rounds have no `_` file. S-001's three FAILs each overwrote plan.md (2026-10.jsonl:180, :184, :188).
- The last failed round's verdict is plan.md itself. One example is S-012's third FAIL, the card map's real "fails its review a third time" (:119, :271). J1 (ii) already makes that file a "The spec fails its review" event, so (iv) would add a second event for the same failure.
- Not every `_` failed round has an entry. I found no dispatch-log entry for S-015 or S-016 on the checked-out branch, so (iv)'s own example, reviews/S-015/_plan-review-round3.md, has none.
- Fix:
  - Name the outcome line and its time.
  - Make one event per failed outcome line, which is the plan.md event when plan.md still holds that FAIL.
  - Put in its Records the `_` file for that round where one exists, else plan.md at the commit the line follows.
  - Say what a `_` failed round with no entry shows.
  - Add these cases to J1's test (:260).

**C (non-blocking; route: the Definer; D-050 flag): round 2's fix E now contradicts two sentences.**
- (b) :106 takes `who` from "the author of the record's adding commit".
- The carried sentence at :108 says "No part of this rule takes `who` from the author of the commit that added the record".
- J1 :247 says `who` is "never … from the author of the commit that added its answer record".
- Risks :401 says the rule "never takes who decided from the commit's author".
- Fix: qualify each with "except under (b)'s `Proxy:` mark", as :108's own closing clause already half-says.
- This matters only once (b) applies.
- D-050: my round 2 note E asked for this wording.

**D (non-blocking; route: the Definer; before E1 runs, and before freeze if J11's test is to hold): E1 does not yet carry answer 14, and line 13 says it does.**
- Question 14 (i) as put said "AC40 and E1 list them untimed with the reason" (d2:426).
- E1:21 still times an owner question only from "its file's pull request opened", and says nothing of questions with no file.
- Known limits :380 says this change is outside this draft. But draft 3 did change E1, at line 13, to say "S-016 AC40 uses the same rule", which is not yet wholly true.
- J11 :270 ("So the baseline and V7's later counts agree") and its test do not check this line.
- Fix:
  - Add the line to E1 now, since E1 has not run.
  - Add it to J11's test.
  - If it stays outside this draft, say in J11 that line 13's claim waits on it.

**E (non-blocking; route: the Definer): open question 22 does not cover every file it leaves open, and one choice reads records that do not exist.**
- Its description names only a pull request's earlier rounds and a spec's passing round set aside. Other `_` files are left out:
  - reviews/S-014/_critic-checks.md, _reviewer-checks.md and _reviewer-adapter.md;
  - _plan-rounds-1-5.md, which is several rounds in one file;
  - the gate views;
  - and, after finding A, the directories (iii) must give back.
- Choice (iii) gives "a pull request's failed review round" an event from the dispatch log. The log holds no entry for the rounds it names: I searched for reviews/447 and reviews/474 and found none. Under (iii), those rounds would get no event. Say so, so the owner sees what (iii) gives.
- Say that J1's interim (no event) is choice (i)'s outcome, as question 16 did after round 1's N4.

**F (non-blocking; route: the Definer): the records row says "open questions 12 to 18, two of whose choices are record changes … (15; and 19 …)" (:289).** 19 is not in 12 to 18. Say "12 to 18 fill the rows; the record changes are 15's and 19's".

**G (non-blocking; route: the Definer): for a merge with no `Merged-By:` line, "a record of the merge" (:245) is not pinned down.**
- The question's choice (ii) named "the head commit's author … or the pull request body's session link" (d2:421). For a merge, the head commit's author is the builder, not whoever merged.
- Say which records count as records of the merge. If none but the merge commit and the session lines, say that, so a locked check cannot take the builder as who merged.

**Did draft 3 make a choice left to the owner?** Yes, in finding A only. Everything else is the owner's or is declared as interim (question 22).

## Join-up row 5 (records)
- **State:** blocking for closing Design. It does not fail this plan review; this round fails on finding A.
- **Places for your rulings:** all filled. Rows C and F come from earlier rulings. Rows A, B, D, E, G, H and I come from P-005-s016-choices.md, each naming its choice (:174-182). The row's text (:289) agrees, apart from the slip in finding F.
- **Needed changes to the records** (:291) lists your two record changes, each with what reads it and what the desk shows until it is made:
  - 15: an answer record under the question's own name;
  - 19: P-001's status file corrected.
  - It also lists the key trial's items and S-042's mark.
- **What still blocks it:**
  - The read key's trial on deployments, run approvals, pull-request timelines and a status's creator. It waits on you adding Commit statuses and Deployments read, and anything the key cannot read becomes a needed change with its fallback (:289, :381).
  - M6's acceptance under AC46.
  - Whether this review closes Design (carried open question 1).

## Open questions
1. For the Orchestrator (carried from rounds 1 and 2): is this the plan review that closes Design (JOIN_UP_REVIEW.md:5-6)? If it is, row 5's blocking rating also fails it until the key trial runs and M6 is accepted.
2. For the Orchestrator: the ruling record says it was filed in pull request #489, "(open)", and I read it on Service-Desk's checked-out branch. The spec cites it without naming a branch. Freeze should wait until #489 is merged to main.
3. For the Chief of Staff: once finding A is fixed, open question 22 (widened) goes to the owner. It must say that 20(a)'s examples M3B and HD1 were milestone plan reviews, not experiment checks.

## Files read
- /home/user/Service-Desk/AGENTS.md; /home/user/Service-Desk/.claude/agents/critic.md
- /home/user/wt-definer-S016-d3/specs/S-016.md (whole); /home/user/wt-definer-S016-d3/reviews/S-016/plan.md; /home/user/wt-definer-S016-d3/experiments/P-005-E1.md
- /home/user/wt-definer-S016-d2/specs/S-016.md:72-87, :205-229, :411-438 (draft 2, for the comparison)
- /home/user/Service-Desk/decisions/questions/P-005-s016-choices.md
- /home/user/Service-Desk/docs/design/cards/README.md:104-123, :260-274; /home/user/Service-Desk/docs/design/JOIN_UP_REVIEW.md
- /home/user/Service-Desk/governance/checks/record_checks.py:14-24
- /home/user/Service-Desk/dispatch-log/2026-10.jsonl and 2026-11.jsonl (searched for plan reviews, S-012 to S-016, and reviews/447 and 474)
- /home/user/Service-Desk/reviews/ (listed); reviews/M3B/_plan-review-r1-verbatim.md:1-8; reviews/HD1/_plan-review-r1-verbatim.md:1-6; reviews/P-004-widget-next-step/critic.md:1-3

Not read:
- S-042 again: the "Who decided" lines that cite it did not change in meaning, and round 2 checked them.
- docs/briefs/, docs/reports/ and every -notes.md file (outside my pack).
- Commit ids, since I have no shell.
