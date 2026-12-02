*The Critic's plan review of S-018, round 1 (draft 1, 3885faec on orch/P-005-S018), recorded verbatim by the Orchestrator (session_01QBwHGHq66eAqwctpxeN1mK), 2 December 2026, with the harness's indentation removed. A fresh Critic, read-only, briefed by docs/briefs/P-005-S-018-critic.md without the writer's brief or return, asked for the full row pass across every connected project against the census. S-018's first failed round of three. The Chief of Staff checked GA (Model-Lab reviews/Q-002-to-Q-007/critic.md:3 reads "research questions") and GB (Personal-Org-Operating-Model .claude/agents/ holds reviewer.md and tools-builder.md only; reviews/S-042/_plan-review-round1-verbatim.md:1 names the Reviewer) against the files.*

---

*The Critic's plan review of S-018, round 1 (draft 1: the Definer's commits 73bd95f5 and d15917d7, merged into orch/P-005-S018 at 3885faec; read in /home/user/wt-orch-S018). Done by a fresh Critic, read-only, briefed by docs/briefs/P-005-S-018-critic.md. I did not see the writer's brief, reasoning or return. Limit: I have no shell, so I could not run `git ls-tree` at origin/main. I counted and tested files in the local checkouts (/home/user/Service-Desk, Model-Lab, Personal-Org-Operating-Model, portfolio) with Read, Grep and Glob. Where a count below depends on that, it says so.*

**In plain words.** This review fails, but on two narrow points, not the broad kind that stopped the last spec. Both are about how two kinds of review are shown, and each can be fixed in a sentence. First, in the operating model's own project, every spec review was done by its Reviewer, because that project has no Critic. The spec would label 38 of those passing reviews as the Critic's. Second, one rule that tells a "cold reading" of a question apart from other checks can be read two ways. Read the way the spec's own rule on word matching says, it would show three of the model lab's checks of research questions as cold readings of owner questions, which they are not. Everything the last spec's third review asked to be fixed is fixed: gates and stops ruled as questions, the false join of gate views, the folder-name test and the four research questions that had no event. Every record form in the census has its line. Five of the six questions for you are ready to put. The new one, on your words kept outside the answer records, is not yet: it does not say how the operating model's rulings made by a delegate rather than by you would show. Nothing here is irreversible. This is round 1 of 3.

Verdict: FAIL
Outcome: Failed on two blocking misdraws: Personal-Org-Operating-Model's spec review rounds name the Critic as who acted, a role that project does not have, and J1 (xiii)'s cold-reading test, read whole-word as the spec says, draws three Model-Lab checks of research questions as cold readings.

## Header and milestones
`milestones: M6, M7, M8`. Each one is a milestone in section 3 of docs/projects/P-005.md on item/P-005 (lines 70-72 of the worktree copy). Pass.

## The floor from S-017 round 3
- **AF: fixed.** J1 (xii) draws answer records named `<item>-[<step>-]<gate>-gate[-<n>].md` as gate events of :104, :105 or :107. It draws stop names as :139 events. I tested this on Model-Lab decisions/questions/:
  - the four `-gate.md` files are drawn as gates;
  - the 13 files with `stop` as a whole part of the name are drawn as stops (P-002-plan-stop-2, P-002-research-stop-3, P-001-plan-stop, P-001-build-gate-stop, P-002-research-stop, P-002-q017-memo-stop, P-002-route-stop, P-002-brief-stop, P-001-checks-stop, P-002-q017-stop, P-001-plan-stop-2, P-002-research-stop-2, P-002-plan-stop);
  - P-001-build-gate-stop.md and the `-terms` files do not match the gate pattern.

  In Service-Desk, the 6 stops end in `-stop.md` or `-third-fail.md`, and P-001-m3b-stop-rule.md is correctly left out. "Who decided" (c) is widened: P-002-build-gate.md:2 `Proxy:` is shown as Yours. The table line for :101 is updated.
- **AG, its name part: fixed.** (vi)'s third step is withdrawn. reviews/P-003/_launch-gate-1-critic.md stands as its own row, and the join goes to open question 24 (m).
- **AH: fixed, except finding GA.** (xiii) tells a check by its title. I tested its title rule on Model-Lab P-001-ready, P-001-brief, P-002-brief and P-002-design-gate-brief: all four are readiness checks. P-001-problem-premortem and P-002-problem-premortem are pre-mortems, and P-001-gate-questions, P-001-shortlist and P-002-route-2 are cold readings. On Service-Desk's 20 folders the rule gives the same result, and Q-016 to Q-021 go to (vii) by `neutral`. The old :611 list is removed.
- **AK: fixed.** (xv) draws :144 from the question file. Model-Lab intake/requests/P-001.toml and P-002.toml both hold `kind = "project"` (:99).

## Findings

**GA: blocking. Route: the Definer (J1 (xiii)(1), specs/S-018.md:197).**
- **The rule.** Test (1) makes a check a cold reading when its title holds "the word `question`, `questions` or `card` where it does not hold `research question`". The same rule says each word is matched "whole and in any case".
- **The files.** Matched whole-word, "research questions" does not hold the phrase `research question`, but it does hold `questions`. So these three files become cold readings (:122), each standing as its own row:
  - Model-Lab reviews/Q-002-to-Q-007/critic.md:3: "neutral-phrasing check of research questions Q-002 to Q-007";
  - reviews/P-002-research-questions/critic.md:3;
  - reviews/P-002-research-questions-2/critic.md:3.
- **What the spec intends.** Its own counts (ML-F18: "7 by excluded words"; open question 22 (g): "checks of research questions") put them in (vii).
- **Fix.** Add `research questions` to the exception, or say the exception is matched as a substring. Add one of these files to the J1 test.

**GB: blocking. Route: the Definer (J1 (xiv), specs/S-018.md:198; open question 23 choice (ii), :552).**
- **The rule.** (xiv) gives `who` "the Critic for a plan-review round … as (ii) … set[s] them". (ii)'s Critic is the role Service-Desk's model gives a plan review.
- **What Personal-Org-Operating-Model has.** No Critic:
  - .claude/agents/ holds only reviewer.md and tools-builder.md;
  - AGENTS.md never names a Critic;
  - its plan reviews are the Reviewer's (reviews/S-042/_plan-review-round1-verbatim.md:1, "S-042 plan review, round 1 (c0f519a): the Reviewer's return, verbatim").
- **Effect.** The 38 passing rounds drawn as :117 events (PO-F12 to PO-F15 and PO-F18) name a role that never acted. Open question 23's choice (ii) would do the same for the 86 failed rounds.
- **Fix.** Take the role from the project's own roster: the Reviewer, where `.claude/agents/` holds no critic.md. Otherwise use `not recorded`. Never take it from the heading's words.

**GC: non-blocking. Route: the Definer (open question 22, :551; "Open question 22's files", :560-567).** SD-F13's line (:599) sends all 11 of Service-Desk's `decisions/questions/*-critic[-<n>].md` checks to open question 22 (c). But 22 (c)'s 59 files are all under reviews/, and its total of 352 leaves these 11 out. The owner would be given the wrong counts. Fix: add them to (c) and the totals, and list them.

**GD: non-blocking. Route: the Definer (PO-F08, :739; open question 23, :552).**
- **One round counted twice.** Personal-Org-Operating-Model reviews/S-004/reviewer.md:3 says "Summary kept here; the full return is in reviews/S-004/_confirmation-review-verbatim.md". Both files hold one FAIL, so they are one round. Open question 23 counts it twice: once in PO-F18's 5 and once as "reviews/S-004/reviewer.md 1". The project's 86 should be 85, and the total 162 should be 161. Under choice (ii) the round would show twice.
- **The title test.** By (xiii)'s definition, the file's title is line 3 cut at ": ", which gives "Recorded by". It names no confirmation, so (xiv) as written sends the file to (vii), not to a spec round as PO-F08 says.
- **Fix.** Treat a verdict file that names its kept-apart return as a copy of that round (census "Open for S-018" item 19), and correct the counts.

**GE: non-blocking. Route: the Definer (J1; ML-F45, :722).** ML-F45's 17 checks go "not shown: open question 24 (l)", but no J1 rule reads a `Reviewed:` line. As J1 stands, reviews/S-002-rulings/critic.md, whose title is line 4 "Full return verbatim in reviews/S-002-rulings/_critic-verbatim.md", is placed by (xiii)(6), which is (vii) and open question 22. Today no event differs, but the owner's answers to 22 and to 24 (l) would reach different files from the ones the questions name. Fix: add a clause to J1 sending a check with a `Reviewed:` line naming a spec, numbered by folder, to 24 (l).

**GF: non-blocking; readiness. Route: the Chief of Staff, with the Definer (open question 27, :556).**
- **Missing case.** Choice (ii) shows "each ledger ruling" as "Your ruling is recorded", with `who` from `decided_by:`. In Personal-Org-Operating-Model docs/LEDGER.md, 48 `decided_by:` lines read `delegate:orchestrator (…)` (for example :40, :53, :146). The question does not say whether a delegate's ruling shows as Yours, as By proxy (:166) or not at all.
- **Missing count.** It does not say how many of the 138 `type: ruling` entries are the owner's and how many a delegate's.
- **Fix.** State the delegate case and the counts.

**GG: non-blocking. Route: the Definer (J1 (xiii), :197).** The readiness check's `who` cites "PO template-v3/.claude/agents/critic.md:23" for a Model-Lab file. Model-Lab has its own /home/user/Model-Lab/.claude/agents/critic.md. Fix: cite it.

**GH: non-blocking. Route: the Definer (ML-F19, :696).** The four checks of dispatch briefs are said to go to (vii) "by their titles' docs/briefs/ paths". That is not one of (xiii)'s tests. They reach (vii) by (6). For example, reviews/P-001-work-brief/critic.md: its `brief` is followed by docs/briefs/114-critic.md, not by the project document. Fix: name (6).

**GI: non-blocking. Route: the Definer (J1 (xiii), :197).** In Model-Lab, each failed readiness round is drawn as :115. :115 is a full card shown on home, with "Your choices", but no card was put and nothing waits, because J4 makes no entry for it. Fix: say that such an event shows no choices and does not wait.

## Every census form has a line
"The census, form by form" holds 184 lines: SD-F01 to F82, ML-F01 to F45, PO-F01 to F30, PF-F01 to F05 and the 22 groups. The subtotals add up: 100 forms with a rule and 62 not shown, by project 55+27, 31+14, 12+18 and 2+3. I tested these rules on files: (xii) as above, (xiii) as above, (xv) on Model-Lab research/Q-017-source-check.md, and (xi) on Model-Lab reviews/P-002-design-gate/critic.md and P-001-checks-stop/critic.md.
- research/Q-017-source-check.md: its LL-68 sentences at :7, :95 and :164 (FAIL) and :206 (PASS) give three :147 events and one :146. The numbered `## 1.` subheadings correctly make no round.
- P-002-design-gate: `## Round <k>` headings with LL-68 sentences, read round by round.
- P-001-checks-stop: rounds with no fixed verdict, one rolled-up event from line 1.

AC61's check, read as code:
- `no line: <id>` fails on any census or spec group with no line.
- `two lines` fails on a form with two lines.
- `line for no form` fails on a line that names no form.
- A rule line must name a J1 source, and a not-shown line must give a reason.

So it would fail as stated. Its reason test is a check of form only. Whether a reason is true is checked here (GC to GE).

## Rounds
- Rounds are read by structure (xi).
- Recorder's copies are excluded. One copy kept in a second file is missed: GD.
- In a file that reviews several things, each part gets its own verdict.
- The LL-68 sentence is read, with the design's :147 example as the reason.
- Briefs' outcome lines are routed: in the Records, with open question 24 (j).
- Summary rounds are held for open question 26.

## "Open for S-018" items 1 to 21
Each is either settled by a cited line of the design or a ruling (items 1, 2, 7, 10, 12 to 15, by rows' records or stop-9's scope answer), or routed to an open question (3 and 4 to 27; 5, 6, 17, 18 and 20 to (xi), with 25 (b); 8 and 9 to 24 (k) and (m); 11 by rule (S); 16 to 23 and 24 (l); 19 in part; 21 to 26). I found none settled by a choice made for the owner. Item 19 is applied in Model-Lab but missed in Personal-Org-Operating-Model's S-004 (GD).

## Open questions: readiness
- **22:** ready once GC's 11 files are added. Choices (i) and (ii), each with counts, and nothing else needs to be read.
- **23:** not ready until GB and GD are fixed. Choice (ii) names the wrong `who` for Personal-Org-Operating-Model, and its count is 1 too high.
- **24:** ready. 14 items, each with (i) and (ii), and (iii) for (b), (i) and (k), with counts.
- **25:** ready. (b) and (e), each with choices and their effects named file by file.
- **26:** ready. 193 = 145 + 48, three choices, each with its effect in counts.
- **27:** not ready (GF).

## Must-nots
- No recommendation in any question.
- No change to a row or word of the frozen design. The table's lines only add "S-018:" sentences.
- No `who` is taken from prose. (ix)(h) and (xiii) read headings only to tell what something is. GB's fix must keep it that way.

# Join-up review — Design, 2026-12-02
Screens checked: as the draft lists them (specs/S-018.md:348). S-018 changes no screen. It changes which records feed them.

| Check | Result | Fix |
|---|---|---|
| One meaning per colour or status signal | Non-blocking, as drafted: amber and blue each have more than one use, and the words beside them keep the uses apart. Carried as a risk. | None. |
| One navigation | Passes on v56. The core screens keep their own navigation until M10. Carried as a risk. | M9 and M10's spec. |
| Consistent type, spacing and codes | Passes on v56, with the build notes. | Build notes. |
| No two screens doing the same job | Non-blocking, as drafted: three ways into the one list, J4. | M9 and M10's spec. |
| Every screen's data available from the records, or listed as a needed change | Blocking until M6 is accepted (AC46), as drafted. Also: the record changes that open questions 23 (iii), 24 (ii) and 25 (b) (iii) offer are not in "Needed changes to the records". They become needed changes only if chosen. Personal-Org-Operating-Model's rulings show nowhere while open question 27 is open. This is non-blocking, and carried into the gate's case as a risk. | Add a sentence to "Needed changes": each record change chosen on 23, 24 or 25 joins this list. |

Needed changes to the records: as drafted (:358), plus any chosen on open questions 23 (iii), 24 (ii) and 25 (b) (iii).

## Sign-off
The Build gate's ruling for P-005, named when the owner rules.
