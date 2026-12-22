*The Critic's plan review of S-018, round 2 (draft 2, ff0d7e4f on orch/P-005-S018), recorded verbatim by the Orchestrator (session_01QBwHGHq66eAqwctpxeN1mK), 2 December 2026, with the harness's indentation removed. A fresh Critic, read-only, briefed by docs/briefs/P-005-S-018-critic-2.md without the writer's brief or return. Round 1 (FAIL, GA to GI) is kept as reviews/S-018/_plan-review-round1.md. The Chief of Staff checked HA against the file (specs/S-018.md:248 reads "162 in all").*

---

*The Critic's plan review of S-018, round 2 (draft 2: the Definer's 0e5e2720, merged into orch/P-005-S018 at ff0d7e4f; read in /home/user/wt-orch-S018). A fresh Critic, read-only, briefed by docs/briefs/P-005-S-018-critic-2.md. I did not see the writer's brief, reasoning or return. Limit: I have no shell, so I could not run `git ls-tree` at origin/main or `git diff` against item/P-005. I counted and tested files in the local checkouts (/home/user/Service-Desk, Model-Lab, Personal-Org-Operating-Model, portfolio) with Read, Grep and Glob. Where a count below depends on that, it says so.*

**In plain words.** This review passes. Both problems that failed the last round are fixed. First, in the operating model's own project, spec reviews are now credited to its Reviewer, since that project has no Critic. A new rule now takes every role from each project's own list of roles. Second, the model lab's three checks of research questions are no longer shown as cold readings of your questions. The seven smaller points from the last round are also fixed. All six questions for you can now be answered from their own text, including the one on your words kept outside the answer records, which now counts your 109 rulings and a delegate's 29. Three small points remain. None of them would show you a wrong or missing event: one figure was left stale, and two sentences could be clearer. Nothing here is irreversible. This is round 2 of 3, and it passes.

Verdict: PASS
Outcome: Passed: round 1's blocking findings GA and GB are fixed and hold on the files in all four projects, GC to GI are fixed, and the three remaining findings (HA to HC) are non-blocking.

## Header and milestones
`milestones: M6, M7, M8`. This is unchanged from round 1, which found each one in section 3 of docs/projects/P-005.md on item/P-005. Pass.

## Round 1's findings
- **GA: fixed.** J1 (xiii) test (1) now matches `research question` as a substring, matches `cards`, and says how each word is matched (specs/S-018.md:217). I tested all of Model-Lab's 81 reviews/*/critic.md files:
  - 17 hold a `Reviewed:` line naming S-002. They go to open question 24 (l).
  - Of the other 64, test (1) and test (5) give 38 cold readings. Test (2) gives 4 readiness checks: P-001-brief, P-001-ready, P-002-brief and P-002-design-gate-brief. Test (3) gives 2 pre-mortems.
  - E-001 and E-002 are read by (iii) as experiment checks. Experiments/E-001.md and E-002.md are on main.
  - The other 18 go to (vii). Among them are Q-002-to-Q-007, P-002-research-questions and P-002-research-questions-2, by `neutral`/`research`.
  - 35 of the 38 cold-reading folders match a decisions/questions/<name>.md file. P-001-gate-questions, P-001-shortlist and P-002-route-2 do not.
  - On Service-Desk's 31 critic.md files the tests give 20 cold readings, including P-003-stop-6 by test (5) "read cold". Q-016 to Q-021 and P-004-brief go to (vii).
  - The new rule (a `/` or `-` next to the word means no match) moves no file's kind.
  - The J1 test has the case (specs/S-018.md:349).
- **GB: fixed, and its class sweep holds.** J1 (xviii) (:222) takes each role from the project's own roster. I checked:
  - Personal-Org-Operating-Model's .claude/agents/ holds only reviewer.md and tools-builder.md. Its governance/SURFACES.md lists tools-builder and reviewer, and its AGENTS.md:38 reads "Triage traces the cause".
  - Model-Lab's SURFACES.md lists the same roles as Service-Desk's except design-reviewer. Its .claude/agents/critic.md:3, :12, :16 and :18 say what (xviii) cites them for.
  - The portfolio has no roster.
  - The Critic is named for Personal-Org-Operating-Model nowhere else in the spec: lines :54, :218 and :574 all name the Reviewer.
  - PO-F12 to PO-F18 say `who` the Reviewer.
- **GC: fixed.** decisions/questions/ holds exactly 11 `*-critic[-<n>].md` files. By (xiii), 5 hold `line` (test (4)) and 6 meet no test (test (6)), as SD-F13 says (:621). Open question 22 (c) lists them, and the group sizes add up to 363 (93+23+70+4+168+5).
- **GD: fixed.** Personal-Org-Operating-Model has one spec-folder verdict file, reviews/S-004/reviewer.md. (xiv) now makes it a recorder's copy. Open question 23 adds up: 26+9+22+23+5 = 85, and 65+11+85 = 161.
- **GE: fixed.** (xiii) sends a check with a `Reviewed:` line naming a spec to open question 24 (l) before the title tests. The 17 files are reviews/S-002-rulings*/ (7) and reviews/Q-018*/ other than Q-018-extract (10). Each `Reviewed:` line names S-002 or specs/S-002.md.
- **GF: fixed; open question 27 is now ready.** In Personal-Org-Operating-Model docs/LEDGER.md (local checkout) I count:
  - 138 `type: ruling` entries;
  - 48 column-0 `decided_by: delegate…` lines (a 49th match, :287, is inside a `decision:` line);
  - 29 delegate rulings and 109 owner rulings.

  These match the question. Choices (ii-a) to (ii-c) give each effect in counts.
- **GG: fixed.** The readiness check cites Model-Lab .claude/agents/critic.md:12.
- **GH: fixed.** ML-F19 now names test (6). I checked P-001-work-brief, k1-briefs, sheet-briefs and landing-judging-briefs: none has a `brief` whose next path is the project document.
- **GI: fixed.** A Model-Lab :115 round shows no choices and makes no waiting-list entry (:217). The J1 test has the case.

## Class sweeps
- **(xviii), roles.** Every `who` source is listed for each project. No role is taken from a heading. (ix)(h) stays `not recorded` in every project. Open question 23 (ii) uses (xviii).
- **(xix), word tests.** I tested (xiii) on every file it reads in the two projects that have them, as above. For (ix)(h)'s plurals, I searched Service-Desk's `_` files whose first heading holds a plural class word. The only one in (ix)(h)'s scope is reviews/M3D/_stage-3-4-5-design-r1-verbatim.md, which is already excluded by `Design reviewer`. (xii): the only names with a plural are P-001-glance-waits-gates.md and Model-Lab P-002-trial-gates.md, which stay decisions.

## Findings

**HA: non-blocking. Route: the Definer (J1's table, line :118, specs/S-018.md:248).**
- **The problem.** The line still reads "(162 in all, restated there)". Draft 2's count is 161 (:56, :64, :574).
- **Fix.** Write 161.

**HB: non-blocking. Route: the Definer (J1 (xiii) test (1), :217; J1's test, :349).**
- **The rule.** Test (1)'s exception, "where it does not hold `research question` matched as a substring", follows the word alternative. Read naturally it applies only to that alternative, and that is how (xix)'s "same kind as before" holds.
- **The file at risk.** Model-Lab reviews/P-002-q017-stop/critic.md:3 holds both a question path and the phrase: "The Critic on questions/P-002-q017-stop.md, the stop-rule card for research question Q-017". If a builder applied the exception to the path alternative too, test (4) would send this cold reading to (vii).
- **Fix.** Say the exception applies to the word alternative only. Add this title to the J1 test as a cold reading.

**HC: non-blocking. Route: the Definer (ML-F21, :720; ML-F22, :721).**
- **ML-F22.** It cites "(ix)(d)" for Model-Lab reviews/S-001/_reviewer-build.md's `### 5. Join-up review` section (:54, and `### 6.` at :137). But (ix)(d) reads only a line starting `# Join-up review — `.
- **ML-F21.** It lists row :123 but does not say how S-001/plan.md's `## Join-up review — Design` sections (:294, :708, :837, :925) and S-002/plan.md's three (:101, :198, :301) are placed.
- **Effect.** As J1 stands, each of these sections is inside its round's event and makes no :123 event. That is the same reading J1 gives Service-Desk's level-2 join-up sections (reviews/253/reviewer.md:93 and the rest; :253, "No record marks the join-up review done"). So no event is misdrawn, but the two lines read as if a rule reached them.
- **Fix.** Say so in both lines, citing (ix)(d)'s last sentence, and drop the "(ix)(d)" claim from ML-F22.

## The floor from S-017 round 3
AF, AG's name part, AH and AK hold, as round 1 found. Draft 2 changes none of (xii), (vi) or (xv), and (xiii)'s changes keep AH. The four title tests and the 20 + 38 cold readings are checked again above.

## Every census form has a line
The totals are unchanged: 184 lines, 100 forms with a rule and 84 not shown (:606). The form lines draft 2 changes say what the rules now do: SD-F13, ML-F19, ML-F45, PO-F08, PO-F12 to PO-F18 and PO-F20. ML-F24, the Q-018-later-work rounds, which have no verdict file, has its line. I did not run AC61's check. As read in round 1, it fails on a missing, doubled or orphan line.

## Rounds
- Rounds are read by structure (xi).
- Recorder's copies are excluded, now including S-004's (GD).
- Joint files are read once.
- In a file that reviews several things, each part gets its own verdict.
- The LL-68 sentence is read.
- Briefs' outcome lines are routed (xvii) and open question 24 (j).
- Summary rounds are held for open question 26.

## "Open for S-018" items 1 to 21
As in round 1, each is settled by a cited line or ruling, or routed to an open question. Item 19 is now applied in Personal-Org-Operating-Model too (GD). Draft 2's new readings settle nothing for the owner: plurals and the substring exception change no file's kind, and GI's "no choices" follows AC57.

## Open questions: readiness
- **22:** ready. (a) to (h) with counts; (i) and (ii) each give the effect (363 + 31 + 42 + 5 files, 66 earlier rounds).
- **23:** ready. 161 (65 / 11 / 85); each choice's `who` by project; (iii)'s reach (none of the other 96).
- **24:** ready. (a) to (n), each with (i) and (ii) and counts; (iii) for (b), (i) and (k).
- **25:** ready. (b) and (e), each choice's effect file by file.
- **26:** ready. 193 = 145 + 48; three choices with counts.
- **27:** ready. 138 = 109 + 29; (ii-a) to (ii-c) with counts; Model-Lab 15 and Service-Desk 17.

## Must-nots
- No recommendation in any question.
- No row or word of the frozen design is changed.
- No `who` is taken from prose or a heading: (xviii) forbids it, and Triage in Personal-Org-Operating-Model comes from its roster file, AGENTS.md:38.

# Join-up review — Design, 2026-12-02
Screens checked: as the draft lists them (specs/S-018.md:370). S-018 changes no screen. It changes which records feed them.

| Check | Result | Fix |
|---|---|---|
| One meaning per colour or status signal | Non-blocking, as drafted. Amber and blue each have more than one use; the words beside them keep the uses apart. Carried as a risk. | None. |
| One navigation | Passes on v56. The core screens keep their own navigation until M10. Carried as a risk. | M9 and M10's spec. |
| Consistent type, spacing and codes | Passes on v56, with the build notes. | Build notes. |
| No two screens doing the same job | Non-blocking, as drafted: three ways into the one list, J4. | M9 and M10's spec. |
| Every screen's data available from the records, or listed as a needed change | Blocking until M6 is accepted (AC46), as drafted. Draft 2 adds round 1's sentence: a record change chosen on open question 23, 24 or 25 (b) joins the needed changes. Personal-Org-Operating-Model's rulings show nowhere while open question 27 is open. This is non-blocking and carried into the gate's case as a risk. | None beyond the draft. |

Needed changes to the records: as drafted (:380).

## Sign-off
The Build gate's ruling for P-005, named when the owner rules.
