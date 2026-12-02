*The Critic's plan review of S-018, round 3 (draft 3, 417c23f4 on orch/P-005-S018), recorded verbatim by the Orchestrator (session_01QBwHGKTEFs33uZUc51nZ5x), 2 December 2026, with the harness's indentation removed, and one change: a verdict line the review quotes mid-line (Model-Lab reviews/S-001/_critic-checks.md line 1) is written out in words, so this file keeps one verdict line. A fresh Critic, read-only, briefed by docs/briefs/P-005-S-018-critic-3.md without the writer's brief or return. Rounds 1 (FAIL) and 2 (PASS) are kept as reviews/S-018/_plan-review-round1.md and _plan-review-round2.md. The Chief of Staff checked IA and IB against the files: Personal-Org-Operating-Model's questions/ on main holds Q-033 to Q-035, each answered (reviews/S-041/_owner-answer-q033.md among them), and Service-Desk src/lib/asked.js:76 drops a question only at decisions/questions/<name>.md; Personal-Org-Operating-Model reviews/1/reviewer.md:7 names no spec or kind, and reviews/20/reviewer.md:5-6 give their build passes no round number, the first at b5f0dfd, the commit its line 3 names as pull request #20's.*

---

*The Critic's plan review of S-018, round 3 (draft 3: the Definer's d66256f5, merged into orch/P-005-S018 at 417c23f4; read in /home/user/wt-orch-S018). I am a fresh Critic working read-only from docs/briefs/P-005-S-018-critic-3.md. I did not see the writer's brief, reasoning or return. Limits: I have no shell, so I could not run `git ls-tree` at origin/main or `git diff` against item/P-005. I counted and tested files in the local checkouts (/home/user/Service-Desk, Model-Lab, Personal-Org-Operating-Model) with Read and Grep, and the claims below rest on those files. I did not repeat the full 98-row pass line by line. I checked the totals (67 drawn + 31 not drawn = 98; 16 + 8 + 7 = 31; 185 = 105 + 80) and every row line draft 3 changes (:108, :117, :118, :119, :122, :124 to :126, :165, :166). On the rows it does not change, I relied on round 2's pass.*

**In plain words.** This review fails, on two points. Both are about how the desk would show your answers, not about the answers themselves.
- **Answered questions would still show as waiting.** In the operating model's own project, three questions you have already answered (Q-033 to Q-035) would stay on your waiting list and could buzz your phone. Your answer to question 27 said such an answer ends the wait. The spec ends the wait only in the wait count, not on the list you see.
- **Some summed-up rounds would be found by guesswork.** For question 26, the spec says a summed-up round is told by fixed fields. But one of the lines you were shown, "Earlier rounds 1–3 were FAIL", does not name the spec or say whether those were plan or build reviews. Two other lines give no round number. So the desk could only find those rounds by reading free prose, which every rule in the spec forbids. Otherwise they drop, and among them are the three failed build reviews before that project's stop, which your question named.

Everything else holds: each of your six answers is written in with your words quoted, nothing from a choice you did not pick survives, and round 2's three small points are fixed. Neither fix needs a new decision from you. This is S-018's second failed round; a third would stop the spec.

Verdict: FAIL
Outcome: Failed on IA (an answered question keeps waiting on J4's list, against the owner's ruling 27 (ii) and AC40) and IB (ruling 26 (ii)'s summary test reads prose where draft 3 claims fields, and cannot produce 5 of the 48 rounds it counts); HA to HC are fixed, the other four rulings hold on the files, and IC is non-blocking.

## Header and milestones
`milestones: M6, M7, M8` (specs/S-018.md:7) is unchanged. Rounds 1 and 2 found each of these in section 3 of docs/projects/P-005.md. Pass.

## 1. The owner's answers, as given
The owner's words are quoted verbatim, each with the spec's own lettering (Owner's rulings, :592, against decisions/questions/P-005-s018-open.md:16-24).
- **22 (i), (a) to (h): holds.** J1 (vii) and (xx)(a) (:244), "Open question 22's files" (:620), and ML-F18's Q-018-extract all say "no event". No form line still holds a file "meanwhile".
- **23 (ii): holds.** (xx)(b) (:245) is a field test: a FAIL round in no outcome line's Records. `who` follows (xviii) in the spec's own folder and is `not recorded` under (ix)(h). It is never "a third time".
  - The counts add up: Service-Desk 6 + 6 + 52 + 1 = 65, Model-Lab 10 + 1 = 11, Personal-Org-Operating-Model 26 + 9 + 22 + 23 + 5 = 85, so 161 in all (159 of :118 and 2 of :125).
  - The 46 + 6 = 52 rounds of "Review rounds J1 (ix)(h) places" (:633, :635) add up, and 17 + 35 holds.
  - Model-Lab reviews/S-001/_critic-checks.md: line 1 is a verdict line reading FAIL [written out in words by the recorder]. Rounds 1 to 5 have no fixed line in their parts, so by (xi) line 1 is round 5's verdict. That holds as :125.
  - I checked the double-count risk with Service-Desk's three logged S-001 FAILs (dispatch-log/2026-10.jsonl:180, :184, :188). They name reviews/S-001/plan.md, and the 17 (ix)(h) rounds that name S-001 are amendment rounds in other folders. No overlap was found.
- **24 (i), with (iii) for (b), (i) and (k): holds.**
  - (k): the `Ruling:` lines check out. Service-Desk P-003-launch-gate.md and Model-Lab P-001-design-gate.md, P-001-build-gate.md, P-002-build-gate.md and P-002-design-gate.md hold `proceed`. P-001-m3c-launch-gate.md, -2 and -3 read `A`, `B`, `A`. So 5 gates draw :108 and 3 draw no ruling row, as stated.
  - (b): one event, 2026-11.jsonl:221 then :222.
  - (i): 93 = 26 + 42 + 25 rounds. The 26 files saying neither a plan nor a build stay undrawn.
  - Rows: 67 + 31 = 98, with none waiting.
- **25 (b) (ii) and (e) (i): hold.** (xx)(d) changes only the three Model-Lab cold readings. Pull-request verdict files and plan.md are still read by line 1. Q-018-extract makes no event.
- **26 (ii): fails, finding IB.** The counts add up: Personal-Org-Operating-Model has 17 events (:118 7, :117 3, :132 4, :131 3), Service-Desk 31 rounds give 8 events, and 33 of the 48 are FAIL. But the summary side of the match is not a field test (see IB).
- **27 (ii) with (ii-b): mostly holds, with finding IA.**
  - The ledger has 138 rulings: 109 `owner` and 29 `delegate:orchestrator`, and no other value (Grep `^decided_by: [^od]` finds none).
  - There are 31 answer files, which I checked by name: 10 `_owner-answer-q0nn`, 16 `_owner-answers*`, 3 under PO-F06 and 2 `_owner-instruction*`.
  - `orchestrator` comes from Personal-Org-Operating-Model AGENTS.md:15, :18 and :42.
  - Model-Lab's and Service-Desk's 32 files stay no event.
  - The wait does not end on the waiting list; see IA.

## 2. Round 2's findings
- **HA: fixed.** :274 gives the counts by project, and "162" survives only in the change note (:81) and in (xx)(b)'s later-commit sentence.
- **HB: fixed.** :236 says the exception applies to the word alternative only, and the P-002-q017-stop title case is in J1's test (:375).
- **HC: fixed.** ML-F21 (:759) and ML-F22 (:760) cite (ix)(d)'s last sentence, and ML-F22 drops its "(ix)(d)" claim.

## 3. Row pass, census lines, floor, rounds, items 1 to 21, must-nots
- **Rows.** The class counts are consistent: draft 2's 66 / 24 / 8 waiting become 67 / 31 / 0. :126 moves to drawn, and :102, :156, :157, :172 and :182 to :184 move to not drawn. :165 and :166 now name Personal-Org-Operating-Model's ledger and answer files.
- **Census lines.** 185 = 105 + 80. Draft 2 had 100 forms with a rule; SD-F83 adds one, and PO-F04 to PO-F07 move from "not shown" to a rule, giving 105. 84 − 4 = 80 not shown. The PO-F12 to PO-F18 totals give 38 passing and 85 failed spec rounds, and PO-F16 and PO-F17 give 17 passing and 7 failed build rounds, matching (xviii).
- **Floor from S-017 round 3.** AF, AG's name part, AH and AK hold. Draft 3 changes (xii) only for (k), and (vi) and (xv) not at all.
- **Rounds.** Rule (xi) is unchanged except that a cold reading now takes its latest round's verdict (25 (b)).
- **Items 1 to 21.** Unchanged. 19 and 21 hold.
- **Must-nots.** No recommendation appears, and no design row or word is changed. No `who` comes from prose. But IB's summary side reads prose for subject and kind, which breaks (xx)'s own opening sentence (:243).

## Findings

**IA: blocking. Route: the Definer (J4, :378; PO-F03, :795; SD-F83, :841; Owner's rulings, :592; J1 (xii), :235; J1's test, :375).**
- **The rule.** The owner's ruling 27 (ii) reads "each answer to a filed question (PO-F04) ends that question's wait" (:606). Draft 3 writes this into AC40 only (:192). J4's `question` kind is still "as the desk lists them today", and PO-F03 says the question "waits on the owner by J4's `question` kind while on main".
- **The files.** Personal-Org-Operating-Model questions/Q-033-approve-s041.md, Q-034-approve-s040.md and Q-035-approve-s042.md are on main. Each is answered: for example reviews/S-041/_owner-answer-q033.md:5 reads "Approve and build (Recommended)". The project keeps no decisions/questions/, so nothing in J4 takes them off the list. The desk's own listing drops a question only at decisions/questions/<name>.md (src/lib/asked.js:76).
- **Effect.** Home's priority list, Needs you and the phone (J5) would show three answered questions as waiting on the owner. AC40 would call the same waits ended, though J4 says the two join on one id and agree. That misdraws three waits and contradicts the ruling. SD-F83 and :592 say the same "waits … until it is deleted" of Service-Desk's answered questions/P-005-s018-open.md, which the desk today does not list (asked.js:76).
- **Fix.**
  - J4's `question` kind: an entry leaves the list at its answer record of the same name, or, in a project that keeps no answer records (J1 (xx)(f)), at `_owner-answer-q<nnn>.md` for questions/Q-<nnn>-<slug>.md.
  - Reword PO-F03, SD-F83, :592 and (xii)'s last sentence to match.
  - Add a J4 test case: a question with its answer file beside it is not listed.

**IB: blocking. Route: the Definer (J1 (xx)(e), :248; (xvii), :240; PO-F08, :800; J1's test, :375).**
- **The rule.** (xx)(e) says a summary round is "told by the census's search", and that "its line's fixed shape gives three fields: its subject …, its kind … and its round". Its opening (:243) says every test in (xx) reads fields, "never a record's free prose".
- **The files.**
  1. Personal-Org-Operating-Model reviews/1/reviewer.md:7 reads `Earlier rounds 1–3 were FAIL; see docs/LEDGER.md L-0012 and L-0013.` It names no spec and no kind. "S-002" and "build" are only in the prose of line 2 ("review round 4 of spec S-002") and line 3. The census's subject and kind for it, "S-002 | build" (specs/S-018-census.md:1785), were assigned by hand.
  2. reviews/20/reviewer.md:5 and :6 read "Build review: PASS at b5f0dfd" and "Build review: PASS at 08fead0", with no round number. The census's search says "A note with no round number … escapes this search" (census :1674), yet (xx)(e) counts "S-018 … build 1 PASS" and "S-019 … build 1 PASS" among its 17 events.
  3. The census's search is three patterns "then sorted by its form" by hand, with exclusions such as "a line in findings that cites another record's round". As written, no reader can reproduce that sorting.
- **Effect.** As written, the reader either drops 5 of the 48 rounds it counts or must read prose to draw them. The dropped rounds include S-002's three failed build reviews before its stop, which question 26 named. The two build passes at b5f0dfd and 08fead0 may also be the very reviews reviews/20/reviewer.md records as pull request #20's (i) event ("Reviewed: PR #20 at b5f0dfd"). If so, drawing them again would double them.
- **Fix.**
  - State, for each summary form, the fields that give subject, kind and round. For example, a "per-spec list line" `S-<nnn> plan review: …` takes all three from the line. A pull-request verdict file's "Earlier rounds" line takes its spec from the file's fixed `Reviewer:`/`Reviewed:` line's spec id and its kind from the file's form. Say which.
  - Say what a line with no round number does: no event, or drawn with the round `not recorded`.
  - Say whether a build summary at the verdict file's own reviewed commit is that file's (i) event.
  - Give the class again by those rules. If it then differs from the 48 put to the owner, route the difference to the Chief of Staff.
  - Flag, under D-050: this implicates round 2's "26: ready" (another session's check, not mine). The question's facts already assumed every summary names spec, kind and round.

**IC: non-blocking. Route: the Definer (:89; (xx)(d), :247).**
- **Round 2's file.** :89 says round 2 is "reviews/S-018/plan.md (on item/P-005 at 3a2f80d7)". This round's verdict will become plan.md, and round 2 is kept as reviews/S-018/_plan-review-round2.md. Cite that path.
- **Line numbers.** (xx)(d) cites the latest round as "PASS at :360 … (:168) … (:84)". In Model-Lab reviews/P-001-gate-citation/critic.md, :84 is the `## Round 2` heading and the verdict line is :86. The question (:604) and ML-F18 cite :362, :170 and :86. Cite the verdict lines.

## 4. Open questions that remain
- **6:** ready. Two places for the value record, each named.
- **7:** ready. Code at the window's end or at each moment, with the effect of each.
- **8:** ready. Not re-sent unless `changed_at` moves; the alternative is named as a revision.
- **9:** ready. A missing device log counts as misses with its cause.
- **11:** ready. Last complete week, the week in progress, or new row words, each with its effect.
- **New:** none. IB's fix could produce one (a changed count for ruling 26); if so, it goes to the Chief of Staff.

# Join-up review — Design, 2026-12-02
Screens checked: as the draft lists them (specs/S-018.md:396). S-018 changes no screen; draft 3 changes which records feed them.

| Check | Result | Fix |
|---|---|---|
| One meaning per colour or status signal | Non-blocking, as drafted. Amber and blue each have more than one use, and the words beside them keep the uses apart. By proxy now appears for 29 ledger rulings, in YoursMark's existing form. Carried as a risk. | None. |
| One navigation | Passes on v56. The core screens keep their own navigation until M10. Carried as a risk. | M9 and M10's spec. |
| Consistent type, spacing and codes | Passes on v56, with the build notes. | Build notes. |
| No two screens doing the same job | Non-blocking, as drafted: three ways into the one list (J4). Carried as a risk. | M9 and M10's spec. |
| Every screen's data available from the records, or listed as a needed change | **Blocking.** As drafted, this is blocking until M6 is accepted (AC46), and no record change was chosen on 22 to 27. In addition, IA: the waiting list's data for Personal-Org-Operating-Model's answered questions disagrees with AC40, so home would show steps that do not wait. | IA's fix to J4. |

Needed changes to the records: as drafted (:406).

## Sign-off
The Build gate's ruling for P-005, named when the owner rules.
