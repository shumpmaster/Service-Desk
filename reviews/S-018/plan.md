*The Critic's plan review of S-018, round 4 (draft 4, 2d0e4c2b on orch/P-005-S018), recorded verbatim by the Orchestrator (session_01QBwHGKTEFs33uZUc51nZ5x), 2 December 2026, with the harness's indentation removed. A fresh Critic, read-only, briefed by docs/briefs/P-005-S-018-critic-4.md without the writer's brief or return. Rounds 1 (FAIL), 2 (PASS) and 3 (FAIL) are kept as reviews/S-018/_plan-review-round1.md, _plan-review-round2.md and _plan-review-round3.md. The Chief of Staff checked JB and JD against the files: Personal-Org-Operating-Model reviews/20/reviewer.md:6 gives S-019's build pass no round number, and questions/Q-022-approve-s031.md was answered in reviews/S-031/_owner-answers-2026-10.md.*

---

*The Critic's plan review of S-018, round 4 (draft 4, 2d0e4c2b on orch/P-005-S018, with the Definer's 6bf9cba4 merged in; read in /home/user/wt-orch-S018). I am a fresh Critic. I worked read-only from docs/briefs/P-005-S-018-critic-4.md and did not see the writer's brief, reasoning or return.*

*Limits: I have no shell, so I could not run `git ls-tree` at origin/main or `git diff 6aa6ef9e origin/item/P-005`. I tested the files in the local checkouts (/home/user/Service-Desk, Model-Lab, Personal-Org-Operating-Model) with Read, Grep and Glob. Draft 4 changes the :122 and :131 row lines. I checked those, the totals (67 + 31 = 98; 16 + 8 + 7 = 31), and every line draft 4 changes. For the other rows and the census lines I relied on round 2's full pass and round 3's recount: every row except :122 and :131, and every form line except SD-F11, SD-F56, SD-F83, PO-F03, PO-F04, PO-F08 and PO-F24.*

**In plain words.** This review passes.
- **Answered questions no longer show as waiting.** There is now one rule for when a question waits, and every screen, the phone and the wait count use it. Your three answered questions in the operating model (Q-033 to Q-035) no longer show as waiting. Nothing waits today in any of the four projects.
- **Summed-up rounds are found only by fixed fields.** The desk now finds a summed-up round only through four fixed line shapes, never by reading prose. That shows 45 of the 48 rounds you were told about, with all 33 failures, S-002's three failed build reviews among them.
  - The three left out all passed. One already shows, as pull request #20's own review. One cold read's result still shows, because that question's cold-reading card shows PASS anyway.
  - One is lost: a passed build review of S-019 whose line gives no round number.
  - The spec hands that gap to the Chief of Staff to decide whether to put it to you. It does not decide for you.
- **Your rulings still hold.** All six of your answers stand, quoted word for word, and nothing from a choice you did not pick has crept in.
- **Five small points remain.** None changes what the desk shows today. One is that early operating-model questions answered in a grouped answer file would count as still waiting in the wait figures; your ruling did not cover those files.

Verdict: PASS
Outcome: Passed: round 3's IA and IB are fixed as a class in all four projects, IC is fixed, and the owner's rulings 22 to 27 hold verbatim; JA to JE are non-blocking (JB and JD for the Chief of Staff's decision).

## Header and milestones
`milestones: M6, M7, M8` (specs/S-018.md:7) is unchanged. Each is a milestone in section 3 of docs/projects/P-005.md (:70, :71, :72). Pass.

## 1. Round 3's findings
**IA: fixed, as a class.**
- **The rule.** J4 now holds one "question rule" (:400). A file questions/<name>.md not starting `_` waits only while main holds neither decisions/questions/<name>.md nor, where main has no decisions/ folder, `reviews/<folder>/_owner-answer-q<nnn>.md` for questions/Q-<nnn>-<slug>.md. Both are path tests. Deleting the question file changes nothing.
- **Every place now cites it:**
  - AC18 (:161)
  - J5 (:401: "an answered question is never sent")
  - AC40 (:206: "These are J4's question rule, so a wait AC40 ends is one J4 no longer lists")
  - (xii)'s last sentence (:249)
  - (xx)(f) (:271)
  - the Owner's rulings line (:614) and ruling 27's line (:620)
  - SD-F83 (:863), PO-F03 (:817) and PO-F04 (:818)
- **The test.** J4's test gains the listed, answered and template cases (:400).
- **Tested on the files:**
  - Personal-Org-Operating-Model: questions/ holds Q-033, Q-034 and Q-035. Their answer files are reviews/S-041/_owner-answer-q033.md, S-040/_owner-answer-q034.md and S-042/_owner-answer-q035.md. The project has no decisions/ folder. So none of the three is listed.
  - Model-Lab: questions/ holds only _TEMPLATE.md.
  - Service-Desk: the local main checkout's questions/ holds only _TEMPLATE.md (P-005-s018-open.md has since been deleted). At 5e79492d, its answer record decisions/questions/P-005-s018-open.md would already have dropped it by the rule.
- **One gap left, JD:** past questions answered in a grouped answer file.

**IB: fixed, as a class.** (xx)(e) (:262-:270) tells a summary round only by S1 to S4. Each takes subject, kind and round from a path, a fixed label or named words. I tested each shape on the files:
- **S3.** Personal-Org-Operating-Model reviews/1/reviewer.md:7 is the only `Earlier rounds` line in any project's reviews/<PR>/reviewer.md. The copy in _reviewer-round4-verbatim.md:6 is outside the shape, correctly. Its spec, S-002, comes from line 2's fixed `Reviewer:` line, and its kind from the file's form. It tells 3 FAIL build rounds of :132. No reviews/S-002/ exists, so none is matched.
- **S2.** reviews/20/reviewer.md:4-6 are the only `- S-<nnn> plan review:` lines in Personal-Org-Operating-Model. Service-Desk and Model-Lab have none.
  - The round clauses give 12 rounds: S-017 7, S-018 3, S-019 2.
  - :5's build `PASS at b5f0dfd` is the commit its `Reviewed:` line (:3) names, so it is the file's own (i) event.
  - :6's build `PASS at 08fead0` gives no round number, so it makes no event.
  - No reviews/S-017/ to S-019/ and no `## Plan review` in those specs, so nothing matches and nothing is drawn twice.
  - The tally is 15 events: :118 7, :117 3, :132 4, :131 1. Correct.
- **S4.** Nine Service-Desk answer records hold `cold read(s)` on their `How it was answered:` line.
  - P-003-outside-build-plan.md:11 ("the fifth cold read's fixes") gives no round, so it tells nothing.
  - The eight P-005 records tell 4 + 6 + 4 + 2 + 4 + 2 + 4 + 4 = 30 rounds, 22 FAIL and 8 PASS, as stated. P-005-experiments.md:13's fifth ("against the plan's draft 4: PASS") has no round number.
  - None has a reviews/<name>/ folder, so there are 8 unmatched rolled-up :122 events.
- **S1.** I swept every `## Plan review` section in Personal-Org-Operating-Model's specs/ and in S-015 to S-018 on this branch.
  - Sub-bullets "Round 2 followed." (S-036:79) and S-031:72 tell nothing, correctly.
  - S-024:395 "Rounds 1 to 7" tells nothing, as stated.
  - "Round 1 of draft 5" and "Round 2 of draft 6" (S-035:658-659) match `_draft5-…round1` and `_draft6-…round2`.
  - S-007:43 round 1 matches reviews/7/_plan-review-s007-round1-verbatim.md.
- **Counts.** 83 + 45 + 1 + 64 = 193, and 128 + S-018's own round 1 = 129.
- **Other places.** (xvii) (:254), PO-F08 (:822), the :122 row line (:300) and J1's test (:397) all follow the shapes.
- **The three dropped rounds are named** (:269-:270, "For the Chief of Staff").

**IC: fixed.** Round 2 is cited as _plan-review-round2.md (:103). The Model-Lab verdict lines are now :362, :170 and :86, which I confirmed by Grep (P-001-gate-citation/critic.md:86 PASS). The same kind of citation problem comes back for round 3, though; see JA.

## 2. J1 (xx) (a) to (f) read fields only
- (a): paths, and (vii)'s and (xiii)'s title words.
- (b): rule (xi) rounds, fixed verdict lines, folder path and outcome-line fields.
- (c): named class words, dispatch-log fields, and `proceed` in line 1 `Ruling:` (I checked P-003-launch-gate.md and the M3C -2 and -3 rulings in round 3's counts).
- (d): rule (xi) rounds. It needs a rule for the order of rounds; its "newest first" is told by round headings, which are fixed.
- (e): S1 to S4 only.
- (f): no decisions/ folder (I confirmed Personal-Org-Operating-Model has none), and `type:` and `decided_by:` read by first word.

None reads prose for who acted, what was reviewed or which round. Pass, with JC on S1's wording.

## 3. The owner's answers 22 to 27
- **The words.** The record's lines 16-21 match :614 word for word. "What it means for S-018" (:24) matches the lettering in :614-:620.
- **22 (i), 23 (ii), 24 (i) with (iii) for (b), (i) and (k), 25 (b) (ii) and (e) (i), and 27 (ii-b):** unchanged from draft 3, which round 3 checked on the files. Draft 4 changes only the question rule and the summary shapes.
- **Choices not picked.** No line keeps a choice the owner did not pick. The "meanwhile" lines all resolve through (xx)'s opening.
- **26 (ii)** now shows 45 of the 48 rounds the question put. The other three are set out, not hidden, and routed to the Chief of Staff (JB).

## 4. Full pass
- **Rows.** 67 drawn and 31 not drawn (:273). Draft 4 changes only :122 (30 S4 rounds, 8 events) and :131 (1 reconstructed round). For the other rows I relied on round 2's full pass and round 3's recount (see the header).
- **Census lines.** 185 = 105 + 80 is unchanged.
  - SD-F83 now holds 0 files on the local main, because the question file has been deleted. AC61 fails only on an unplaced file, not on an empty form.
- **Floor from S-017 round 3.**
  - AF: (xii) still holds every gate ruling Yours.
  - AG's name part: no number in a name is read as a case.
  - AH: a cold reading is told by its title.
  - AK: research is drawn from the question file.
  - All hold.
- **Rounds.** :103 is right: two failed, and a failed round 4 would have stopped the spec.
- **Open for S-018 items 1 to 21:** unchanged. 1 and 21 are now read by (xvii) and (xx)(e).
- **Must-nots.** No recommendation; (xx)(e) "does not choose it for the owner". No design row or word is changed. No `who` comes from prose.

## Findings

**JA: non-blocking. Route: the Definer (specs/S-018.md:103, :71).**
- **The problem.** Round 3 is cited as "reviews/S-018/plan.md (on orch/P-005-S018 at 6d5d1c49)". It is kept as reviews/S-018/_plan-review-round3.md, and plan.md becomes this round. This is IC's class again.
- **Fix.** Cite _plan-review-round3.md.

**JB: non-blocking. Route: the Chief of Staff (specs/S-018.md:269-:270).**
- **The gap.** Ruling 26 (ii) was put as 48 rounds. The shapes draw 45.
  - S-019's build PASS at 08fead0 (Personal-Org-Operating-Model reviews/20/reviewer.md:6) shows nowhere.
  - The other two are covered: one is #20's own (i) event, and one sits inside a cold reading that already shows PASS.
- **Why it is not blocking.** No failure is lost. The spec names the gap and routes it, as round 3's fix allowed. The other option is to draw a no-number part with its round `not recorded`; that is safe only where no kept round of that subject and kind exists, which holds here.
- **D-050.** This repeats round 3's flag on round 2's "26: ready" (another session's check, not mine).

**JC: non-blocking. Route: the Definer (S1, :263).**
- **The problem.** "after an optional bracket, `:` and `*`, by `PASS` or `FAIL`" can be read as making `:` required.
- **Why it matters.** The class count needs it optional. It tells S-018's own round 1 at item :71, and the same reading tells S-017:92's "Round 1 FAIL (R, S, T)", which matches a kept file.
- **Effect.** No event changes, since every S1 round matches a kept file.
- **Fix.** Write "an optional `:` and `*`".

**JD: non-blocking. Route: the Definer to state it, the Chief of Staff to decide whether it goes to the owner (AC40, :206; PO-F05, :819).**
- **The problem.** Past Personal-Org-Operating-Model questions answered inside a grouped answer file have no `_owner-answer-q<nnn>.md`. AC40 would count their waits "still open" forever, while J4 no longer lists them because their files are deleted.
- **Example.** questions/Q-022-approve-s031.md was answered "A" in reviews/S-031/_owner-answers-2026-10.md:3-5.
- **Why it is not blocking.** Ruling 27 named only PO-F04, so the spec follows the ruling. The effect is on the V7 count, not on any drawn event. But it is unstated.
- **Fix.** State it, as the spec does for P-001-launch-gate-1's "still open".

**JE: non-blocking. Route: the Definer ((xx)(e)'s match, :268).**
- **The problem.** The cold-reading match lists only `_critic-r<k>-verbatim.md` in "a folder named for a question". A cold reading's latest round is in critic.md, so an S4 line whose question has a reviews/<name>/ folder would draw its latest round a second time.
- **Effect today.** None: none of the eight records has such a folder.
- **Fix.** Match critic.md's rounds too. Name the folder by (xiii)'s title test, not by "named for a question".

## 5. Open questions that remain
- **6:** ready. Two places for the value record, each named.
- **7:** ready. Code at the window's end, or at each moment, with each one's effect.
- **8:** ready. Not re-sent unless `changed_at` moves; the other choice is a revision.
- **9:** ready. A missing device log counts as misses, with its cause.
- **11:** ready. The last complete week, the week in progress, or new row words, each with its effect.
- **New:** none for the owner from this spec. JB and JD are for the Chief of Staff to decide.

# Join-up review — Design, 2026-12-02
Screens checked: as the draft lists them (specs/S-018.md:418). S-018 changes no screen. Draft 4 changes which records feed the waiting list and the timeline.

| Check | Result | Fix |
|---|---|---|
| One meaning per colour or status signal | Non-blocking, as drafted. Amber and blue each have more than one use, and the words beside them keep the uses apart. By proxy appears for 29 ledger rulings, in YoursMark's existing form. Carried as a risk. | None. |
| One navigation | Passes on v56. The core screens keep their own navigation until M10. Carried as a risk. | The M9 and M10 spec. |
| Consistent type, spacing and codes | Passes on v56, with the build notes. | Build notes. |
| No two screens doing the same job | Non-blocking, as drafted: three ways into one list. All three now take a question's wait from J4's one question rule, so they cannot disagree. Carried as a risk. | The M9 and M10 spec. |
| Every screen's data available from the records, or listed as a needed change | Blocking until M6 is accepted (AC46), as drafted. IA is resolved: home, Needs you, the pills, the phone and AC40 agree on Q-033 to Q-035. No record change was chosen on 22 to 27. JD is carried as a risk on V7's count. | AC46; JD's statement. |

Needed changes to the records: as drafted (:428).

## Sign-off
The Build gate's ruling for P-005, named when the owner rules.
