# S-018 census: every record form in the four connected projects

status: census, revision 3 (not a spec; reviewed on its own before S-018 is written)   item: P-005   milestones: M6
spec: S-018 (the census it is written from)   lineage: [S-016, S-017]   brief: docs/briefs/P-005-S-018-census-definer.md
ruling: decisions/P-005/stop-9.md ("criteria-wrong (Recommended)"; scope "Each project's own ways (Recommended)")
review: reviews/S-018/census.md (revision 2, FAIL, findings CA to CF; revision 1's, BA to BN, kept as reviews/S-018/_census-round1.md)   brief: docs/briefs/P-005-S-018-census-definer-3.md

## In plain words

This is the census's third version. The second failed its review on two points: it counted a recorder's copy of a verdict, written at the top of many review files, as an extra review round, and it left out the model lab's later reviews of one of its specs (six fails in a row, then passes), filed in folders named for other work. This version counts rounds apart from verdict lines in every project, names each copy, and checks every review's own line saying what it reviewed against the spec, experiment and build rows. Every file in the four projects, about six and a half thousand, is placed once: either in one of 159 kinds of record, or in a group that holds no record the timeline's design shows, with the reason. The census adds no rules and makes no choices for you. It shows that your other projects keep many events in their own ways: the model lab puts gates and stop decisions to you as questions, keeps several review rounds in one file with each round's verdict in a set sentence, and also writes each round's verdict at the end of the brief that started it; the operating model's own project keeps your answers inside its review folders and its reviews under older names, with several spellings of the verdict line. It also corrects some figures the last spec review gave. Nothing here is irreversible. The next spec is written from this census once it passes its own review.

## What changed from revision 2

- CA: rounds are counted apart from verdict lines in every review form (a "Rounds" line in each entry, the table "Rounds and verdict lines" in "How to read"). SD-F20's 148 verdict lines are 96 rounds and 52 recorder's copies at line 1; SD-F21's 37 are 29 rounds and 8 copies (reviews/447/ rounds 1 to 4, 474/ and 475/ rounds 1 and 2), with 2 files of two rounds (328, 343); SD-F13's P-001-m3g-line-critic.md is one round written twice. The same copy is named in ML-F16, ML-F17, ML-F18, ML-F21, ML-F28, ML-F29, SD-F28, PO-F09, PO-F12 and PO-F13.
- CB: new form ML-F45, the ten Model-Lab checks told by `Reviewed: specs/S-002.md` (reviews/S-002-rulings/ to -7, reviews/Q-018-rules/ to -3), 12 rounds, 8 FAIL; under rows :117, :118, :119 (and :151, :156 for E-004). ML-F19 and ML-F20 lose them; ML-F23 names their verbatim returns. The `FAIL, on specs/…` line under `## Earlier round` is spelling S22.
- CC: new spellings S20 (a check tool's output line), S21 (`(Verdict) PASS`), S22 and S23 (a verdict word starting a paragraph under an item); P-001-milestones-adoption-critic-1.md and reviews/P-003-standard-lines/_critic-r2-verbatim.md are added to "One file, several things reviewed".
- CD: ML-F20 names reviews/E-001/reviewer.md under :152 to :155.
- CE: each review form's entry has a line "What it says it reviewed", with its `Reviewed:` lines by kind and the subjects its titles name; the claims "no field: spec" are corrected where a `Reviewed:` line exists (SD-F19, SD-F21, SD-F33, SD-F35, PO-F08, PO-F12, ML-F17 to ML-F20).
- CF: SD-F77's test excludes `Verdict (`; SD-F78's test requires `Verdict on this file:`.
- SD-F76's verdict lines corrected to 14 (10 PASS, 3 FAIL, 1 not given yet); revision 2 said 15 and 4 FAILs.
- Open for S-018 gains items 18 to 20 (copies, a verdict file beside its rounds kept apart, files whose verdict lines no field matches to rounds); item 16 and open question 23 gain ML-F45's FAILs.

## The listings

Each repository's full listing is `git -C <repo> ls-tree -r --name-only origin/main`, taken on 2 December 2026.

| Repository | Commit (origin/main) | Files |
|---|---|---|
| /home/user/Service-Desk | 821406df0efa86edb59e5ec78e01c75e77b5a801 | 4,408 |
| /home/user/Model-Lab | 32f1010910ca0bc3cf60c6689f8770c50a0ae2b6 | 1,017 |
| /home/user/Personal-Org-Operating-Model | ee166218b0eba63224bc3a36420006f2f002a5f1 | 612 |
| /home/user/portfolio | 7ca0159ca3a2e7520e2f93973696bba9eb204e54 | 361 |
| Service-Desk, files item/P-005 adds | origin/item/P-005 = ea30b88d71890180ebc749bbb5164ca24f049081 | 56 added (and 3 changed) |

**The item listing.** `git -C /home/user/Service-Desk diff --name-only origin/main...origin/item/P-005` lists 59 files: 56 added and 3 changed (digest/project.md, docs/DIGEST.md, docs/LEDGER.md). The clone has since been deepened: `git merge-base origin/main origin/item/P-005` gives 6aa6ef9e79367030ace5e07f84bac83ab2dcacfa, the branch point revision 1 read from the item line's history while the clone was shallow and the three-dot command failed with "no merge base". The 3 changed files are on main's listing and are placed there once; the 56 added files are placed in their own right. The self-check now uses the three-dot command with `--diff-filter=A`.

In all, 6,454 files are placed: 4,408 + 56 for Service-Desk, 1,017, 612 and 361.

## How to read the entries

- **Ids.** `SD-` is Service-Desk (main and item/P-005), `ML-` Model-Lab, `PO-` Personal-Org-Operating-Model, `PF-` portfolio. `F<nn>` is a record form; `N<nn>` a group of files that are not a record the design draws.
- **Rows.** `:<n>` is line n of docs/design/cards/README.md on Service-Desk's main (the Coverage table, lines 99 to 196, 98 rows). Each form names the rows it bears on; the table "Row by row" gathers them. Bearing on a row says only that the form holds records of the kind the row's cell names, or that its fixed fields could tell that row's event; it does not say how S-018 draws it.
- **Told apart by.** A path or name pattern, a heading, or a fixed field or line. The exact pattern and line test of every form are in the self-check's group table at the end; the words in each entry say the same in prose. A form's subject (what a check reviews) told only by a folder's or heading's words is said so.
- **Verdict-line forms.** "Column-0 `Verdict:`" is a line starting `Verdict:`. Other spellings counted separately: `VERDICT:` (upper case), `**Verdict: …**` (bold), `Verdict (<item>): …` (one per item, joint), `Verdict: none`, and the sentence `The round's verdict was PASS|FAIL.` (Model-Lab's LL-68 form). Counts of PASS and FAIL are of those lines.
- **Carries.** What a row might draw: who decided or acted, date or time, verdict or outcome, round, item, spec or milestone, gate or stop. "No field" means the file says it only in prose, or not at all; the census did not read prose to find who acted or what was decided.
- **Form.** "current": the operating model or its tools name this form (the record cited); "older": an earlier form the project's own records date; "home-grown": a form named nowhere in the model's files (Personal-Org-Operating-Model's OPERATING_MODEL.md, template-v3/ and tools/ at ee16621), with the project's own record where one says so. The versions: Service-Desk governance/OPERATING_MODEL_VERSION 3.9.0, Model-Lab governance/OPERATING_MODEL_VERSION 3.7.2, Personal-Org-Operating-Model VERSION 3.9.0. Files whose names start with `_` are skipped by the model's verdict checker (Personal-Org-Operating-Model tools/review_check.py:98, :104).

**Every way a verdict is written** (brief item 2). Swept: every line of every tracked text file of the four repositories, not only review folders, that holds `Verdict`, `VERDICT`, `PASS`, `FAIL`, `pass` or `fail`; each line is counted once, under the first spelling below it matches (in the order S03, S16, S01, S02, S04 to S10, S19, S18, S11 to S15, S21, S22, S20, S23, S17). Cells: lines / files, then the forms and groups holding them (files). Every entry above that says a file carries no verdict was checked against this sweep.

| Spelling | Service-Desk | Model-Lab | Personal-Org-Operating-Model | portfolio |
|---|---|---|---|---|
| S01 column-0 `Verdict: PASS\|FAIL` (words may follow) | 973 / 840: SD-F13 11, SD-F17 1, SD-F18 8, SD-F19 169, SD-F20 52, SD-F21 27, SD-F22 9, SD-F23 8, SD-F24 2, SD-F25 3, SD-F26 5, SD-F27 29, SD-F28 2, SD-F29 59, SD-F30 1, SD-F33 80, SD-F34 18, SD-F35 107, SD-F36 24, SD-F37 87, SD-F38 7, SD-F41 9, SD-F44 23, SD-F73 2, SD-F76 6, SD-N01 90, SD-N04 1 | 247 / 160: ML-F15 17, ML-F16 1, ML-F17 21, ML-F18 29, ML-F19 11, ML-F20 14, ML-F21 2, ML-F22 3, ML-F23 21, ML-F28 9, ML-F29 2, ML-F30 10, ML-F31 1, ML-F32 4, ML-F36 4, ML-F45 10, ML-N04 1 | 206 / 195: PO-F08 65, PO-F09 21, PO-F11 2, PO-F12 43, PO-F13 11, PO-F15 33, PO-F16 14, PO-F17 1, PO-F18 2, PO-F30 2, PO-N03 1 | none |
| S02 column-0 `Verdict:` with another word (`none`, `GAP`, `NOT JUDGED`, `not given yet`) | 3 / 3: SD-F41 1, SD-F55 1, SD-F76 1 | 4 / 4: ML-F38 4 | 1 / 1: PO-F20 1 | none |
| S04 `VERDICT: PASS\|FAIL` (upper case) | none | none | 45 / 45: PO-F14 21, PO-F17 8, PO-F18 7, PO-F19 9 | none |
| S05 `ROUND <k> [RE-REVIEW —] VERDICT: PASS\|FAIL` | none | none | 5 / 5: PO-F14 4, PO-F17 1 | none |
| S06 joint, `Verdict (<item>): PASS\|FAIL` | 4 / 2: SD-F31 2 | none | 4 / 2: PO-F14 2 | none |
| S07 bold, `**Verdict: …**` or `**Verdict:** …` | 15 / 15: SD-F32 13, SD-F55 2 | none | 2 / 2: PO-F09 1, PO-F12 1 | none |
| S08 a heading holding `Verdict: PASS\|FAIL` | 8 / 6: SD-F77 6 | none | none | 1 / 1: PF-F04 1 |
| S09 a heading giving the verdict in brackets, `(PASS)`, `(FAIL, …)` | 120 / 120: SD-F21 1, SD-F33 28, SD-F35 42, SD-F37 49 | none | 5 / 4: PO-F01 1, PO-F05 2, PO-F26 1 | none |
| S10 a heading ending in a verdict (`### <question>.md: FAIL (…)`, `## Round 1: FAIL at <sha>`, `## Run 6 — PASS`) | 1 / 1: SD-F04 1 | 7 / 1: ML-F18 1 | 10 / 5: PO-F01 1, PO-F08 2, PO-F19 1, PO-F26 1 | 2 / 2: PF-F04 2 |
| S11 a label line `<label>: PASS\|FAIL` (`Round 1 at <sha>: FAIL.`, `E-001: FAIL`, `The M2 line, rewording: PASS.`) | 39 / 24: SD-F13 1, SD-F19 7, SD-F27 1, SD-F33 2, SD-F44 1, SD-N01 12 | 53 / 12: ML-F06 1, ML-F14 1, ML-F18 6, ML-F23 2, ML-F27 1, ML-F43 1 | 7 / 6: PO-F08 1, PO-F24 5 | none |
| S12 `Verdict on this file: PASS\|FAIL` inside a paragraph | 2 / 2: SD-F78 2 | none | none | none |
| S13 a list item `- Verdict PASS …` | 2 / 2: SD-F12 1, SD-N01 1 | none | none | none |
| S14 a table cell PASS or FAIL (either case) | 2 / 1: SD-F57 1 | 144 / 13: ML-F12 6, ML-F27 4, ML-F37 2, ML-F41 1 | 23 / 3: PO-F08 1, PO-F26 1, PO-N04 1 | 5 / 2: PF-N01 2 |
| S15 the LL-68 sentence `The round's verdict was PASS\|FAIL.` | none | 85 / 30: ML-F17 21, ML-F28 9 | none | none |
| S16 a brief's `## Outcome` line (`Verdict: PASS\|FAIL (<file>, round <k>)` or `PASS\|FAIL (…)`) | none | 40 / 40: ML-F43 40 | none | none |
| S22 `PASS\|FAIL, on <spec> …` under an `## Earlier round` heading | none | 2 / 1: ML-F45 1 | none | none |
| S23 a verdict word starting a paragraph under an item (`FAIL.`, `PASS, with one challenge.`) | 16 / 2: SD-F13 1, SD-N01 1 | 1 / 1: ML-F30 1 | none | none |
| S21 the marker `(Verdict) PASS\|FAIL` in a list item or numbered item | none | 3 / 2: ML-F18 1, ML-F22 1 | none | none |
| S20 a check tool's output line pasted into a review (`PASS  surface_guard check`, `FAIL: pr-body: …`), a result of an automatic check, not a reviewer's verdict | 103 / 8: SD-F19 1, SD-F21 1, SD-F36 3, SD-N01 3 | 2 / 1: ML-F15 1 | 94 / 17: PO-F08 5, PO-F12 5, PO-F13 3, PO-F14 2, PO-F23 2 | none |
| S03 looks like a verdict, is not: the template line `Verdict: PASS \| FAIL …` at column 0 | none | none | 6 / 6: PO-F10 5, PO-N04 1 | none |
| S17 looks like a verdict, is not: `Verdict: PASS\|FAIL` quoted mid-line in prose | 264 / 144: SD-F11 1, SD-F21 2, SD-F23 1, SD-F26 1, SD-F29 2, SD-F33 5, SD-F35 4, SD-F36 3, SD-F40 82, SD-F41 1, SD-F53 2, SD-F55 3, SD-F56 2, SD-F58 1, SD-F66 2, SD-N01 23, SD-N02 6, SD-N05 1, SD-N06 2 | 281 / 235: ML-F10 1, ML-F22 1, ML-F23 2, ML-F25 1, ML-F26 1, ML-F27 3, ML-F29 1, ML-F30 3, ML-F35 3, ML-F36 155, ML-F39 2, ML-F40 2, ML-F41 1, ML-F43 34, ML-N01 18, ML-N02 4, ML-N05 1, ML-N06 1, ML-N07 1 | 163 / 44: PO-F01 1, PO-F09 3, PO-F12 3, PO-F14 1, PO-F24 3, PO-F30 1, PO-N01 24, PO-N02 1, PO-N03 6, PO-N04 1 | 2 / 2: PF-F04 1, PF-N01 1 |
| S18 looks like a verdict, is not: a heading naming a verdict with no verdict word (`# … the Reviewer's verdict, round 1 — verbatim`) | 20 / 19: SD-F14 1, SD-F21 4, SD-F37 2, SD-F56 1, SD-F58 1, SD-F74 2, SD-N01 4, SD-N02 4 | 4 / 4: ML-F08 1, ML-F36 1, ML-N02 2 | 41 / 38: PO-F01 1, PO-F09 7, PO-F14 6, PO-F17 6, PO-F18 6, PO-F19 8, PO-F24 1, PO-N01 1, PO-N03 2 | 1 / 1: PF-F04 1 |
| S19 a verdict word among other heading words (`# Triage: S-016's plan review round 3 FAIL (P-005)`) | 13 / 13: SD-F04 1, SD-F14 1, SD-F21 1, SD-F53 6, SD-F55 3, SD-N02 1 | 16 / 14: ML-F22 1, ML-F27 1, ML-F36 6, ML-F38 4, ML-N01 1, ML-N02 1 | 8 / 7: PO-F01 1, PO-F10 2, PO-F23 2, PO-N02 1, PO-N03 1 | 1 / 1: PF-F04 1 |

**Column-0 verdict lines with words after the verdict word** (files; for example `Verdict: FAIL (4 blocking findings)`, `Verdict: PASS with notes`): ML-F18 1, ML-F36 4, PO-F11 2, PO-F12 1, PO-F17 1, SD-F13 1, SD-F21 1, SD-F29 1, SD-F33 3, SD-F34 3, SD-F35 1, SD-F36 3, SD-F38 3.

**Files in review forms with no verdict in any spelling S01 to S16** (each checked against the sweep): SD-F18 2 (the case-2 dry runs), SD-F37 3 (the picture reviews), SD-F39 1, PO-F09 1 (reviews/12/_reviewer-verbatim.md), PO-F20 2 (the two in reviews/S-035/), ML-F24 3 (coding work); the gate views (SD-F16 6, ML-F14 12, one of which holds the label line `Lines: FAIL`) carry none by design; PO-F10's 5 dispatch briefs hold only the template line.

**Rounds and verdict lines** (brief 3 item 2). For every form that holds review verdicts, each entry's "Rounds" line gives rounds and verdict lines apart. A round is told by, in order: a part under a step heading (SD-F76); a heading naming a round, review, check, re-check, confirmation, deciding check, earlier round or new draft (`## Round <k>`, `## Review 2 — …`, `## Second check …`, `## Earlier round (brief <n>)`, `## Focused confirmation review …`, `JOB 2: STAGE 7`); a return heading (`## The Reviewer's return`, `## The design reviewer's return`); a rule line (`---`) under the recorder's header; or, with none of these, the file itself. A **recorder's copy** is a verdict line above the first round or return heading that repeats the latest round's verdict: line 1 of SD-F20's 52 files, SD-F21's 8, SD-F28's 2, ML-F16's 1, ML-F17's 21, ML-F18's 25, ML-F21's 2, ML-F28's 9, ML-F29's 1, PO-F13's 1; also a bold line and a column-0 line giving one round's verdict twice (PO-F09 reviews/1/_reviewer-round4-verbatim.md, PO-F12 reviews/S-023/_plan-review-s023-round9-verbatim.md) and two lines with no heading between (SD-F13 P-001-m3g-line-critic.md). In all, 125 copy lines. Copies across files (a folder's verdict file beside its rounds kept apart) are "Open for S-018" item 19.

| Form | Files | Verdict lines | Rounds | Copies | Several parts |
|---|---|---|---|---|---|
| SD-F13 | 11 | 12 | 11 | 1 | 1 files, 8 parts |
| SD-F17 | 1 | 1 | 1 | 0 | none |
| SD-F18 | 10 | 8 | 8 | 0 | none |
| SD-F19 | 169 | 169 | 169 | 0 | none |
| SD-F20 | 52 | 148 | 96 | 52 | none |
| SD-F21 | 27 | 37 | 29 | 8 | none |
| SD-F22 | 9 | 9 | 9 | 0 | none |
| SD-F23 | 8 | 8 | 8 | 0 | none |
| SD-F24 | 2 | 10 | 10 | 0 | none |
| SD-F25 | 3 | 9 | 9 | 0 | none |
| SD-F26 | 5 | 5 | 5 | 0 | none |
| SD-F27 | 29 | 29 | 29 | 0 | none |
| SD-F28 | 2 | 6 | 4 | 2 | none |
| SD-F29 | 59 | 59 | 59 | 0 | none |
| SD-F30 | 1 | 2 | 1 | 0 | 1 files, 2 parts |
| SD-F31 | 2 | 4 | 2 | 0 | 2 files, 4 parts |
| SD-F32 | 13 | 13 | 13 | 0 | none |
| SD-F33 | 80 | 80 | 80 | 0 | none |
| SD-F34 | 18 | 18 | 18 | 0 | none |
| SD-F35 | 107 | 107 | 107 | 0 | none |
| SD-F36 | 24 | 24 | 24 | 0 | none |
| SD-F37 | 90 | 87 | 87 | 0 | none |
| SD-F38 | 7 | 7 | 7 | 0 | none |
| SD-F41 | 11 | 10 | 10 | 0 | none |
| SD-F44 | 23 | 23 | 23 | 0 | none |
| SD-F55 | 12 | 1 | 1 | 0 | none |
| SD-F73 | 3 | 2 | 2 | 0 | none |
| SD-F76 | 6 | 14 | 14 | 0 | 6 files, 14 parts |
| SD-F77 | 6 | 8 | 6 | 0 | 2 files, 4 parts |
| SD-F78 | 2 | 2 | 2 | 0 | none |
| ML-F15 | 17 | 17 | 17 | 0 | none |
| ML-F16 | 1 | 2 | 1 | 1 | none |
| ML-F17 | 21 | 80 | 59 | 21 | none |
| ML-F18 | 29 | 94 | 67 | 25 | none |
| ML-F19 | 11 | 11 | 11 | 0 | none |
| ML-F20 | 14 | 14 | 14 | 0 | none |
| ML-F21 | 2 | 20 | 17 | 2 | none |
| ML-F22 | 3 | 3 | 3 | 0 | none |
| ML-F23 | 21 | 21 | 21 | 0 | none |
| ML-F28 | 9 | 35 | 26 | 9 | none |
| ML-F29 | 2 | 5 | 4 | 1 | none |
| ML-F30 | 10 | 10 | 10 | 0 | none |
| ML-F31 | 1 | 1 | 1 | 0 | none |
| ML-F32 | 4 | 4 | 4 | 0 | none |
| ML-F38 | 5 | 4 | 4 | 0 | none |
| ML-F45 | 10 | 12 | 12 | 0 | none |
| PO-F08 | 65 | 65 | 65 | 0 | none |
| PO-F09 | 22 | 22 | 21 | 1 | none |
| PO-F11 | 2 | 2 | 2 | 0 | none |
| PO-F12 | 43 | 44 | 43 | 1 | none |
| PO-F13 | 11 | 22 | 17 | 1 | 4 files, 8 parts |
| PO-F14 | 27 | 29 | 27 | 0 | 2 files, 4 parts |
| PO-F15 | 33 | 33 | 33 | 0 | none |
| PO-F16 | 14 | 14 | 14 | 0 | none |
| PO-F17 | 10 | 10 | 10 | 0 | none |
| PO-F18 | 9 | 9 | 9 | 0 | none |
| PO-F19 | 9 | 9 | 9 | 0 | none |
| PO-F20 | 3 | 1 | 1 | 0 | none |
| PO-F30 | 2 | 2 | 2 | 0 | none |


## Record forms

### Service-Desk

**SD-F01 · Decision card**
- Told apart by: path `queue/<item>-<gate>-<n>.md`, `<gate>` one of dor, dor-fail, criteria, stop, failure; the fixed line `item: … kind: … gate: … card: … route: …` and the line `answer: write decisions/<item>/<gate>-<n>.md …`.
- Count: 47 files. Examples: queue/P-001-dor-4.md; queue/Q-027-stop-1.md.
- Carries: Item, gate, card number and route: fields (the `item:` line, 47 of 47). Milestone: field `Milestone:` in 24 of 47. By gate: stop 28, dor-fail 6, dor 5, failure 5, criteria 3; none for launch. **No field:** who filed it, its date (commit time only), the verdict (the card asks, its ruling answers).
- Card-map rows: :104, :105, :108, :109, :110, :114, :115, :119, :139, :141, :143, :162. One card has no ruling record (queue/P-004-dor-fail-1.md).
- Form: current: queue/README.md and the Orchestrator write it (PO template-v3/queue/README.md; governance/ROUTING.toml gates).

**SD-F02 · Hold card for a red default branch**
- Told apart by: path `queue/ci-hold-<sha>.md`, heading `# Hold card — …`, fixed line `tip: … state: … held for: …`.
- Count: 2 files. Examples: queue/ci-hold-36132341d06c.md; queue/ci-hold-5c01bb4f4ce3.md.
- Carries: Commit (tip), state and minutes held: fields. **No field:** item, gate, who, verdict.
- Card-map rows: :128, :136.
- Form: current: governance/checks/orchestrator_git.py:53 (model S-017 AC2); not named by the card map.

**SD-F03 · The card's ruling record**
- Told apart by: path `decisions/<item>/<gate>-<n>.md` (item P-… or Q-…), line 1 `Decision: <word>`.
- Count: 49 files. Examples: decisions/P-001/dor-4.md; decisions/Q-027/stop-1.md.
- Carries: Verdict or outcome: the `Decision:` word (field). Item, gate and card number: path. Who: line 2 `Proxy:` (20 of 49) or `Recorded:` (1, decisions/P-005/stop-9.md), else no field. Phase: `Into:` (1). Words used: stop re-specify 11, criteria-wrong 8, drop 5, confirm 2, re-scope 2, checks-wrong 1, rebuild 1, resubmit 1; dor-fail resubmit 5; failure retry 3, drop 1, re-specify 1; dor proceed 2, hold 2, build 1; criteria proceed 2, recycle 1. **No field:** date (commit time only), round, spec, milestone.
- Card-map rows: :104, :105, :108, :109, :110, :111, :114, :115, :119, :139, :141, :143, :165, :166. Three rulings have no card (decisions/P-005/stop-7.md, stop-8.md, stop-9.md, filed by hand).
- Form: current: PO template-v3/queue/README.md; PO tools/orchestrator.py:26.

**SD-F04 · The card's notes**
- Told apart by: path `decisions/<item>/<gate>-<n>-notes.md`, heading `# Chief of Staff's notes — …`.
- Count: 39 files. Examples: decisions/P-001/dor-fail-1-notes.md; decisions/Q-027/stop-1-notes.md.
- Carries: Item, gate and card number: path. Phase: `Into:` (1). **No field:** recommendation (in a bold prose line), the failing wording, who, date.
- Card-map rows: :109, :110, :115, :119, :126, :139, :141, :143, :166. Ten rulings have no notes (for example decisions/P-001/dor-4.md, decisions/Q-009/stop-1.md).
- Form: current: PO template-v3/queue/README.md:4.

**SD-F05 · A gate ruled as an owner question**
- Told apart by: name `decisions/questions/<item>-[<step>-]<design|build|launch>-gate[-<n>].md`, line 1 `Ruling:`.
- Count: 4 files. Examples: decisions/questions/P-001-m3c-launch-gate-2.md; decisions/questions/P-003-launch-gate.md.
- Carries: Item and gate: name. Milestone: `Milestone:` (4 of 4). Question: `Question:` (4). Who: `Proxy:` (1). Verdict: the `Ruling:` line's words (a field holding prose, for example "A — proceed"). **No field:** the case number it rules on, date.
- Card-map rows: :104, :105, :107, :108, :165, :166. Files: P-001-m3c-launch-gate.md, -2.md, -3.md and P-003-launch-gate.md.
- Form: current: AGENTS.md §5 (model S-033), every ruling put to the owner is filed as a question and answered in decisions/questions/.

**SD-F06 · A stop or third failure ruled as an owner question**
- Told apart by: name `decisions/questions/<item>-…-stop.md` or `…-third-fail.md`, line 1 `Ruling:`.
- Count: 6 files. Examples: decisions/questions/P-001-design-reviewer-stop.md; decisions/questions/P-003-S-009-third-fail.md.
- Carries: Item: name. Milestone: `Milestone:` (6 of 6). Who: `Proxy:` (5). Question: `Question:` (3). **No field:** the round, the review it follows, date.
- Card-map rows: :119, :126, :139, :165, :166.
- Form: current: AGENTS.md §5 (S-033).

**SD-F07 · Graduation ruling**
- Told apart by: name `decisions/questions/<item>-graduation.md`, line 1 `Ruling:`.
- Count: 1 file. Examples: decisions/questions/P-001-graduation.md.
- Carries: Go-live: the line `Go-live` (1). **No field:** date of going live, the deploy run (in prose).
- Card-map rows: :107, :165, :169, :170, :171. One file, decisions/questions/P-001-graduation.md.
- Form: current: AGENTS.md §5 (S-033); the card map names it (:107, :169-:171).

**SD-F08 · Milestone acceptance**
- Told apart by: name `decisions/questions/<item>-<milestone>-accept.md`, line 1 `Ruling:`.
- Count: 12 files. Examples: decisions/questions/P-001-m1-accept.md; decisions/questions/P-001-md3-accept.md.
- Carries: Milestone: name and `Milestone:` (11 of 12). Who: `Proxy:` (8). **No field:** date.
- Card-map rows: :158, :165, :166.
- Form: current: the card map names it (:158, decisions/questions/P-001-m2-accept.md).

**SD-F09 · Design round answered by the owner**
- Told apart by: name `decisions/questions/<item>-design-round-<n>.md`, line 1 `Ruling:`.
- Count: 8 files. Examples: decisions/questions/P-005-design-round-2.md; decisions/questions/P-005-design-round-9.md.
- Carries: Item and round: name. Milestone: `Milestone:` (8 of 8). Question: `Question:` (8). **No field:** what each option brings, date.
- Card-map rows: :165, :168.
- Form: current: the card map's kind "in the records" (:168; Operating model §8, L-0130).

**SD-F10 · Route ruling**
- Told apart by: name `decisions/questions/<item>-route.md`, line 1 `Ruling:`.
- Count: 2 files. Examples: decisions/questions/P-002-route.md; decisions/questions/P-005-route.md.
- Carries: Item: name. Milestone and question: fields (2 of 2). **No field:** date.
- Card-map rows: :99, :165. Files: P-002-route.md, P-005-route.md.
- Form: current: the card map names it (:99).

**SD-F11 · Other answer records**
- Told apart by: any other `decisions/questions/<name>.md` whose line 1 is `Ruling:`.
- Count: 257 files. Examples: decisions/questions/P-001-acting-route.md; decisions/questions/scrub-proof-schedule.md.
- Carries: Verdict: the `Ruling:` line. Who: `Proxy:` (141 of 257), `Given unasked` (2), else none. Question: `Question:` (132). Milestone: `Milestone:` (219). Asked in session: `Asked:` (4). **No field:** date, what kind of ruling it is (milestone change, spend, key, design, standing permission: told only by its name or prose).
- Card-map rows: :101, :102, :156, :159, :160, :161, :162, :163, :165, :166, :179, :181, :182, :183, :184. Names that bear on rows, by name only: …-m3b-launch-date (:159), …-m3b-weekly-file and -weekly-red (:179), …-m3b-stop-rule (:181), …-spend-and-planning (:182), P-005-reading and -lasting-copies (:183), P-005-model-3.7.3 and -model-3.9 (:184), …-groundwork-shortlist (:102), P-004-widget-next-step (:156, :162), P-003-baseline-runner (:163).
- Form: current: AGENTS.md §5 (S-033).

**SD-F12 · Notes beside an answer record**
- Told apart by: name `decisions/questions/<name>-notes.md` (line 1 not `Ruling:`).
- Count: 16 files. Examples: decisions/questions/P-001-acting-route-notes.md; decisions/questions/Q-006-vendor-sources-notes.md.
- Carries: The ruling it serves: name. A verdict in a list line once (`- Verdict PASS on all nine lines.`, P-001-milestones-adoption-critic-3-notes.md:11). **No field:** who, date, recommendation.
- Card-map rows: :162, :165. One, P-001-design-discovery-notes.md, is a Researcher's map headed `# Design discovery map …`.
- Form: home-grown: the model names notes only beside a card (decisions/<item>/<gate>-<n>-notes.md, PO template-v3/queue/README.md:4).

**SD-F13 · Critic's check filed among answer records**
- Told apart by: name `decisions/questions/<name>-critic[-<n>].md`, line 1 not `Ruling:`; a column-0 `Verdict:` line (10 files at line 1; P-001-m3d-line-critic.md has a heading first and one verdict line, :7 FAIL).
- Count: 11 files. Examples: decisions/questions/P-001-glance-plan-milestones-critic.md; decisions/questions/P-003-build-lines-critic.md.
- Carries: Verdict: `Verdict:` (12 lines: 10 PASS, 2 FAIL). P-001-m3g-line-critic.md holds two, :1 PASS and :9 `Verdict: PASS. Both …`, with no heading between: one round written twice (a recorder's copy at :1 above the return), and **no field** says which is the copy. P-001-milestones-adoption-critic-1.md gives the file's FAIL at :1 and then a verdict word starting each of eight paragraphs, one per milestone line (`FAIL.` :5, :9, :13, :29; `PASS.` :17, :33; `FAIL on phase.` :21; `PASS, with one challenge.` :25): one round, eight parts. Outcome: `Outcome:` (1). **No field:** round (in the name), who, date.
- Rounds: 11 rounds from 12 verdict lines, 1 of them recorder's copies, 1 files in several parts (8 parts) (files: a structure named in the entry 1; one round per file 9; parts (several things) 1).
- What it says it reviewed: no `Reviewed:` line in its 11 files.
- Card-map rows: :122, :160, :161.
- Form: home-grown: the model records a Critic's verdict under reviews/ (PO template-v3/.claude/agents/critic.md:23).

**SD-F14 · Ledger entries**
- Told apart by: the file docs/LEDGER.md; each entry a heading `## L-<nnnn> — …` with fields `date:`, `type:`, `supersedes:`, `scope:`, `expires:`, `asked:`, `decision:`, `decided_by:`, `proposed_by:`, `reversibility:`.
- Count: 1 file. Examples: docs/LEDGER.md.
- Carries: 58 entries: `type: ruling` 52, `type: delegation` 6. Who, date, decision, supersession and expiry: fields. **No field:** an adoption, a kill, an incident or a correction mark (no entry has such a type).
- Card-map rows: :111, :121, :165, :167, :174, :184, :187, :189.
- Form: current: AGENTS.md §1 (append-only ledger).

**SD-F15 · Gate case**
- Told apart by: path `docs/gates/<item>/<design|build|launch>-gate-<n>-case.md`, heading `# <item> — the <Gate> gate`.
- Count: 8 files. Examples: docs/gates/P-001/launch-gate-1-case.md; docs/gates/P-005/design-gate-2-case.md.
- Carries: Item, gate and case number: path. **No field:** the ruling, date, what each choice brings (prose).
- Card-map rows: :101, :104, :105, :107.
- Form: current: docs/gates/_GATE.md.

**SD-F16 · Gate Critic's view**
- Told apart by: path `reviews/<item>/_<design|build|launch>-gate-<n>-critic[-r<k>].md`; no verdict line.
- Count: 6 files (4 on main, 2 added by item/P-005). Examples: reviews/P-001/_launch-gate-1-critic.md; reviews/P-005/_design-gate-2-critic.md (item/P-005).
- Carries: Item, gate, case number and (in two P-003 files) round: path. **No field:** verdict, date, who.
- Card-map rows: :104, :105, :107, :112, :160. Two of the six are on item/P-005 only (reviews/P-005/_design-gate-1-critic.md and -2-critic.md).
- Form: current for `_<phase>-gate-<n>-critic.md` (PO template-v3/docs/gates/_GATE.md:53); the `-r<k>` rounds (reviews/P-003/_launch-gate-1-critic-r1.md, -r2.md) are home-grown.

**SD-F17 · Readiness check return**
- Told apart by: path `reviews/<item>/_critic-dor.md`; one column-0 `Verdict:` line.
- Count: 1 file (0 on main, 1 added by item/P-005). Examples: reviews/P-005/_critic-dor.md (item/P-005).
- Carries: Verdict: field. Item: path. **No field:** round, date.
- Rounds: 1 rounds from 1 verdict lines (files: one round per file 1).
- What it says it reviewed: no `Reviewed:` line in its 1 files.
- Card-map rows: :114, :115. On item/P-005 only.
- Form: current: PO tools/session_runner.py:1781.

**SD-F18 · Critic's dry run**
- Told apart by: path `reviews/<item>-<…>dry-run/_critic-[case<n>-]dry-run-<k>-verbatim.md`.
- Count: 10 files. Examples: reviews/P-003-design-gate-dry-run/_critic-case2-dry-run-1-verbatim.md; reviews/P-005-dor-dry-run/_critic-dry-run-2-verbatim.md.
- Carries: Verdict: `Verdict:` in 8 of 10; 2 (the case-2 dry runs) carry no verdict in any spelling (checked against the verdict sweep; each says it is "not a pipeline verdict"). Round: name. **No field:** which gate or brief (folder name only), date.
- Rounds: 8 rounds from 8 verdict lines (files: one round per file 8).
- What it says it reviewed: no `Reviewed:` line in its 10 files.
- Card-map rows: :112, :114, :115.
- Form: home-grown: no dry-run record is named in the model.

**SD-F19 · Pull request verdict file, one verdict line**
- Told apart by: path `reviews/<PR>/<reviewer|owner|design-reviewer>.md` with one column-0 `Verdict:` line; includes reviews/reviews/40/owner.md, one level deeper.
- Count: 169 files. Examples: reviews/10/owner.md; reviews/reviews/40/owner.md.
- Carries: Verdict: field (169 PASS). Who: the file name; `Reviewer:` line in 32. What it reviewed: a `Reviewed:` line in 36 (naming a pull request in 31, a commit in 33, a spec in 13, a question in 1), otherwise none. Outcome: `Outcome:` (1). Earlier rounds stated in label lines (`Round 1 at <sha>: FAIL.`, `Round 1 verdict: FAIL`) in 3 files (reviews/37/, 52/, 429/reviewer.md). **No field:** date.
- Rounds: 169 rounds from 169 verdict lines (files: one round per file 169).
- What it says it reviewed: `Reviewed:` line in 36 of 169 (commit 33, pull request 31, question 1, spec 13).
- Card-map rows: :131, :132, :134, :137.
- Form: current: AGENTS.md §1 and §4 (reviews/<PR>/<reviewer-id>.md); reviews/reviews/40/owner.md is outside the form.

**SD-F20 · Pull request verdict file, several verdict lines**
- Told apart by: the same path, with two or more column-0 `Verdict:` lines: line 1 a recorder's copy of the latest round's verdict, the rounds below it.
- Count: 52 files. Examples: reviews/221/design-reviewer.md; reviews/465/reviewer.md.
- Carries: 52 files, 148 verdict lines, which are 96 rounds and 52 recorder's copies: in every file line 1 copies the latest round's verdict, and the rounds follow below it. Rounds are told by `## Round <k>` headings in 46 files (90 rounds; for example reviews/251/reviewer.md, :1 PASS then `## Round 1` to `## Round 5` at :5, :83, :143, :185, :225), by a return heading (`## The Reviewer's return`, `## The design reviewer's return`) in 5 files, one round each (reviews/447/, 461/, 464/, 465/reviewer.md and 465/design-reviewer.md: :1 PASS, the heading at :5, :7 PASS), and by a rule line in 1 (reviews/300/reviewer.md, :1, `---` at :5, :7). Revision 2's "17 hold two, 28 three, 6 four, 1 six" counted lines, not rounds. Every part reviews the same pull request. **No field:** the copy is told only by its place (line 1, above the first round or return heading); date.
- Rounds: 96 rounds from 148 verdict lines, 52 of them recorder's copies (files: line-1 copy + one round per file 1; line-1 copy + rounds by a return heading 5; line-1 copy + rounds by round headings 46).
- What it says it reviewed: no `Reviewed:` line in its 52 files.
- Card-map rows: :131, :132, :134.
- Form: home-grown variant of the current form: the model's verdict checker reads the first line only (PO tools/review_check.py:12-17).

**SD-F21 · Pull request rounds kept apart**
- Told apart by: path `reviews/<PR>/_reviewer[-r<k>|-round<k>][-verbatim].md`.
- Count: 27 files. Examples: reviews/287/_reviewer-r1-verbatim.md; reviews/490/_reviewer-round2.md.
- Carries: Verdict: `Verdict:` (37 lines in 27 files: 10 PASS, 27 FAIL), which are 29 rounds and 8 recorder's copies. 17 files hold one round. 8 hold one round written twice, the recorder's copy at :1 above `## The Reviewer's return` (:5) and the return's own line at :7: reviews/447/_reviewer-round1-verbatim.md to -round4- (:1 FAIL, :7 FAIL), reviews/474/_reviewer-round1.md and -round2.md, reviews/475/_reviewer-round1.md and -round2.md. 2 hold two rounds: reviews/328/_reviewer-verbatim.md (`## Second check (the verdict of record)` :7 PASS, then the first check :60 FAIL) and reviews/343/_reviewer-verbatim.md (:5 FAIL, then :64 PASS). Revision 2's "10 hold two, each pair rounds of one pull request" was wrong for 8 of them. Round: name; one title gives it in brackets (reviews/464/_reviewer-r1-verbatim.md:1, `round 1 (FAIL, …)`). What it reviewed: a `Reviewed:` line in 2; a pull request in 17 titles. **No field:** date.
- Rounds: 29 rounds from 37 verdict lines, 8 of them recorder's copies (files: a structure named in the entry 3; line-1 copy + rounds by a return heading 6; one round per file 16; rounds by a return heading 1; rounds by round headings 1).
- What it says it reviewed: `Reviewed:` line in 2 of 27 (commit 2, pull request 2); title names a pull request 17.
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 2 of its files (for example reviews/316/_reviewer-verbatim.md), which the verdict rule reads as malformed.
- Card-map rows: :131, :132.
- Form: home-grown: `_` files are skipped by the verdict checker (PO tools/review_check.py:104).

**SD-F22 · Spec plan-review record**
- Told apart by: path `reviews/<spec>/plan.md`; one column-0 `Verdict:` line (the latest round).
- Count: 9 files (2 on main, 7 added by item/P-005). Examples: reviews/S-009/plan.md; reviews/S-017/plan.md (item/P-005).
- Carries: Verdict: field (4 PASS, 5 FAIL). Spec: path. Outcome: `Outcome:` (1). Round and time: in a heading in reviews/S-009/plan.md:5 and reviews/S-014/plan.md:5 (`## Round 6 — … dispatched …Z, returned …Z`); in the item's seven, no round heading. **No field:** date beyond those headings.
- Rounds: 9 rounds from 9 verdict lines (files: one round per file 7; rounds by round headings 2).
- What it says it reviewed: no `Reviewed:` line in its 9 files; title names a spec 2, a stage or step 1.
- Card-map rows: :117, :118, :119, :123. Seven of the nine are on item/P-005 only (S-010 to S-013, S-015 to S-017).
- Form: current: PO tools/review_check.py:15; PO template-v3/README.md:9.

**SD-F23 · Plan-review round kept apart**
- Told apart by: path `reviews/<spec>/_plan-review-round<k>.md`; one verdict line.
- Count: 8 files (0 on main, 8 added by item/P-005). Examples: reviews/S-015/_plan-review-round1.md (item/P-005); reviews/S-017/_plan-review-round2.md (item/P-005).
- Carries: Verdict: field (2 PASS, 6 FAIL). Spec and round: path. Outcome: `Outcome:` (1). Round 3 FAIL in 2 (reviews/S-015/_plan-review-round3.md, reviews/S-016/_plan-review-round3.md). **No field:** date.
- Rounds: 8 rounds from 8 verdict lines (files: one round per file 8).
- What it says it reviewed: no `Reviewed:` line in its 8 files; title names a commit 1, a spec 1.
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 1 of its files (for example reviews/S-015/_plan-review-round3.md), which the verdict rule reads as malformed.
- Card-map rows: :117, :118, :119. All eight are on item/P-005 only.
- Form: home-grown: named nowhere in the model (PO OPERATING_MODEL.md, template-v3/, tools/).

**SD-F24 · Plan-review rounds in one file**
- Told apart by: path `reviews/<spec>/_plan-rounds-<a>-<b>.md`; several verdict lines, each under a round heading.
- Count: 2 files. Examples: reviews/S-009/_plan-rounds-1-5.md; reviews/S-014/_plan-rounds-1-5.md.
- Carries: 2 files, 10 verdict lines (4 PASS, 6 FAIL), five each. Round and dispatch and return times: headings (reviews/S-009/_plan-rounds-1-5.md:5). **No field:** the spec each round reviewed: S-014's file holds rounds 1 to 3 on specs/S-013.md and rounds 4 and 5 on specs/S-014.md, told by the headings' words (one spec under two ids).
- Rounds: 10 rounds from 10 verdict lines (files: rounds by round headings 2).
- What it says it reviewed: no `Reviewed:` line in its 2 files; title names a spec 2, a stage or step 1.
- Card-map rows: :117, :118, :119.
- Form: home-grown.

**SD-F25 · Review of the locked checks**
- Told apart by: path `reviews/<spec>/_critic-checks.md` or `_reviewer-checks.md`; several verdict lines.
- Count: 3 files. Examples: reviews/S-009/_critic-checks.md; reviews/S-014/_reviewer-checks.md.
- Carries: 3 files, 9 verdict lines (8 PASS, 1 FAIL): one file holds two, one three, one four, each a round of the same checks. Round and time: headings (reviews/S-009/_critic-checks.md:5).
- Rounds: 9 rounds from 9 verdict lines (files: rounds by round headings 3).
- What it says it reviewed: no `Reviewed:` line in its 3 files; title names a spec 3, a stage or step 1.
- Card-map rows: :124, :125, :126.
- Form: current for `_critic-checks.md` (PO template-v3/governance/PACKS.toml, BRIEFS.toml); `_reviewer-checks.md` home-grown.

**SD-F26 · Spec's stage-5 and stage-6 review**
- Told apart by: path `reviews/<spec>/_reviewer-build.md`, `_reviewer-adapter.md` or `reviewer.md`; one verdict line.
- Count: 5 files. Examples: reviews/S-001/_reviewer-build.md; reviews/S-014/_reviewer-adapter.md.
- Carries: Verdict: field (5). Spec: path. **No field:** round, date.
- Rounds: 5 rounds from 5 verdict lines (files: one round per file 5).
- What it says it reviewed: no `Reviewed:` line in its 5 files; title names a spec 2, a stage or step 1.
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 1 of its files (for example reviews/S-001/_reviewer-build.md), which the verdict rule reads as malformed.
- Card-map rows: :123, :131, :132, :137. reviews/S-001/reviewer.md and reviews/S-009/reviewer.md are launch reviews by their headings.
- Form: current for `_reviewer-build.md` and `reviewer.md` (PO template-v3/.claude/agents/reviewer.md:19); `_reviewer-adapter.md` home-grown.

**SD-F27 · Critic's check in a folder named for its subject, one verdict line**
- Told apart by: path `reviews/<subject>/critic.md`, subject a question name, `Q-<nnn>`, `EXP-<nnn>` or other, one column-0 `Verdict:`.
- Count: 29 files. Examples: reviews/EXP-007/critic.md; reviews/check-run-tree-limit/critic.md.
- Carries: Verdict: field. Subject: folder name only (18 folders share an answer record's name, 5 are `Q-`, 2 `EXP-`, 1 a brief, 1 a stop, 2 other). **No field:** round, date.
- Rounds: 29 rounds from 29 verdict lines (files: one round per file 29).
- What it says it reviewed: no `Reviewed:` line in its 29 files.
- Card-map rows: :114, :115, :122, :144, :151, :156.
- Form: current file name (PO template-v3/.claude/agents/critic.md:23); a folder named for a question or check is home-grown.

**SD-F28 · Critic's check in a folder named for its subject, several verdict lines**
- Told apart by: the same path with two or more verdict lines.
- Count: 2 files. Examples: reviews/P-001-add-project-tests/critic.md; reviews/Q-016/critic.md.
- Carries: 2 files, 6 verdict lines. **No field:** which line is the verdict of record.
- Rounds: 4 rounds from 6 verdict lines, 2 of them recorder's copies (files: line-1 copy + rounds by round headings 2).
- What it says it reviewed: no `Reviewed:` line in its 2 files.
- Card-map rows: :122, :144. reviews/P-001-add-project-tests/critic.md and reviews/Q-016/critic.md.
- Form: home-grown.

**SD-F29 · Critic's round kept apart, one verdict line**
- Told apart by: path `reviews/<folder>/_critic-r<k>[-confirmation]-verbatim.md`, one column-0 `Verdict:`.
- Count: 59 files. Examples: reviews/EXP-007/_critic-r1-verbatim.md; reviews/check-run-tree-limit/_critic-r2-verbatim.md.
- Carries: 59 files (24 PASS, 35 FAIL). Round: name. **No field:** date, spec.
- Rounds: 59 rounds from 59 verdict lines (files: one round per file 59).
- What it says it reviewed: no `Reviewed:` line in its 59 files; title names a experiment 6, a question 6.
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 2 of its files (for example reviews/P-002-groundwork-shortlist/_critic-r1-verbatim.md), which the verdict rule reads as malformed.
- Card-map rows: :114, :115, :122, :144, :151.
- Form: home-grown (`_` files).

**SD-F30 · Critic's round kept apart, several verdict lines**
- Told apart by: the same name with two verdict lines.
- Count: 1 file. Examples: reviews/P-003-standard-lines/_critic-r2-verbatim.md.
- Carries: 1 file. **No field:** which line is the round's.
- Rounds: 1 rounds from 2 verdict lines, 1 files in several parts (2 parts) (files: parts (several things) 1).
- What it says it reviewed: no `Reviewed:` line in its 1 files; title names a question 1.
- Card-map rows: :122. reviews/P-003-standard-lines/_critic-r2-verbatim.md.
- Form: home-grown.

**SD-F31 · Joint verdict on two items**
- Told apart by: the same name with no column-0 `Verdict:` but lines `Verdict (<item>): PASS|FAIL`.
- Count: 2 files. Examples: reviews/P-002-route-asks/_critic-r1-verbatim.md; reviews/P-002-route-asks/_critic-r2-verbatim.md.
- Carries: 2 files, 4 joint verdict lines (2 PASS, 2 FAIL), one per item. **No field:** round beyond the name.
- Rounds: 2 rounds from 4 verdict lines, 2 files in several parts (4 parts) (files: parts (several things) 2).
- What it says it reviewed: no `Reviewed:` line in its 2 files.
- Card-map rows: :122. reviews/P-002-route-asks/_critic-r1-verbatim.md and -r2-verbatim.md.
- Form: home-grown.

**SD-F32 · Critic's round kept apart, bold verdict line**
- Told apart by: the same name with no column-0 `Verdict:` and a line starting `**Verdict`.
- Count: 13 files. Examples: reviews/P-004-brief/_critic-r1-verbatim.md; reviews/Q-021/_critic-r3-verbatim.md.
- Carries: 13 files (reviews/P-004-brief/ 4, P-004-widget-why-and-data/ 3, Q-019/ 2, Q-020/ 2, Q-021/ 2): `**Verdict: …**` or `**Verdict:** …` (5 PASS, 8 FAIL), one each.
- Rounds: 13 rounds from 13 verdict lines (files: one round per file 13).
- What it says it reviewed: no `Reviewed:` line in its 13 files; title names a question 3.
- Card-map rows: :122, :144, :151.
- Form: home-grown.

**SD-F33 · Plan-review round kept verbatim in an amendment or milestone folder**
- Told apart by: path `reviews/<folder>/_plan-review-(r|round)<k>[-focused|-recheck]-verbatim.md`, `_plan-critic-r<k>-verbatim.md` or `_confirmation-draft<k>-verbatim.md`, folder not `S-<nnn>` alone (HD1, LA2, M3B to M3G, S-001-…).
- Count: 80 files. Examples: reviews/HD1/_plan-review-r1-verbatim.md; reviews/S-001-trial-view-2/_plan-review-round3-verbatim.md.
- Carries: 80 files, one verdict line each (32 PASS, 48 FAIL), one round each. Round: name; 28 titles also give the round's verdict in brackets (`# M3B plan: the Critic's round 1 (FAIL), verbatim`). Round 3 FAIL in 5. What it reviewed: a `Reviewed:` line in 5 (a spec in 3, for example reviews/S-001-design-lab-answers/_plan-review-round1-verbatim.md:3, `Reviewed: cfc35d0 (specs/S-001.md only)`); a spec in 19 titles; otherwise folder or heading words only. Outcome: `Outcome:` (2). **No field:** date.
- Rounds: 80 rounds from 80 verdict lines (files: one round per file 80).
- What it says it reviewed: `Reviewed:` line in 5 of 80 (commit 5, question 2, spec 3); title names a commit 3, a spec 19.
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 5 of its files (for example reviews/S-001-desk-v2/_plan-review-round2-verbatim.md), which the verdict rule reads as malformed.
- Card-map rows: :117, :118, :119.
- Form: home-grown.

**SD-F34 · Critic's round in an amendment folder**
- Told apart by: path `reviews/<folder>/_critic-round<k>-verbatim.md`.
- Count: 18 files. Examples: reviews/S-001-desk-v2/_critic-round1-verbatim.md; reviews/S-001-notifications/_critic-round6-verbatim.md.
- Carries: 18 files (5 PASS, 13 FAIL); 3 carry words after the verdict word on the verdict line. Round 3 FAIL in 2. **No field:** what it reviews beyond heading words.
- Rounds: 18 rounds from 18 verdict lines (files: one round per file 18).
- What it says it reviewed: no `Reviewed:` line in its 18 files; title names a commit 3, a spec 6.
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 1 of its files (for example reviews/S-001-desk-v2/_critic-round3-verbatim.md), which the verdict rule reads as malformed.
- Card-map rows: :117, :118, :119.
- Form: home-grown.

**SD-F35 · Build or stage review round kept verbatim**
- Told apart by: path `reviews/<folder>/_(build|stage)-…review…-verbatim.md` or `_build-…-confirmation-…-verbatim.md`, without `design` in the name.
- Count: 107 files. Examples: reviews/HD1/_stage-hd1-review-r1-verbatim.md; reviews/md-sandbox/_build-review-round2-verbatim.md.
- Carries: 107 files, one verdict line each (66 PASS, 41 FAIL), one round each; 42 titles also give the round's verdict in brackets. The three files that hold several steps' reviews are SD-F76. Stage and round: name. What it reviewed: a `Reviewed: <commit>` line in 8; a stage or step in 89 titles and a spec in 40. **No field:** date.
- Rounds: 107 rounds from 107 verdict lines (files: one round per file 107).
- What it says it reviewed: `Reviewed:` line in 8 of 107 (commit 8); title names a commit 5, a spec 40, a stage or step 89.
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 4 of its files (for example reviews/S-001-desk-v2/_build-1b-review-round1-verbatim.md), which the verdict rule reads as malformed.
- Card-map rows: :131, :132.
- Form: home-grown.

**SD-F36 · Review round or confirmation of a change**
- Told apart by: path `reviews/<folder>/_review-(r|round)<k>-verbatim.md` or `_[review-]confirmation[<n>][-recheck]-verbatim.md` (LA1, cs24, design-reviewer-setup, j18-leak-scan, S-001-…).
- Count: 24 files. Examples: reviews/LA1/_review-r1-verbatim.md; reviews/j18-leak-scan/_review-round1-verbatim.md.
- Carries: 24 files (9 PASS, 15 FAIL). **No field:** what it reviews (a setup change, a pull request, a fix: heading words only).
- Rounds: 24 rounds from 24 verdict lines (files: one round per file 24).
- What it says it reviewed: `Reviewed:` line in 1 of 24 (commit 1); title names a pull request 6.
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 3 of its files (for example reviews/S-001-model-3.5.0-sync/_review-round6-verbatim.md), which the verdict rule reads as malformed.
- Card-map rows: :131, :132.
- Form: home-grown.

**SD-F37 · Design reviewer's round**
- Told apart by: a name holding `design-` before `verbatim` (`_plan-design-r<k>`, `_stage-…-design-r<k>`, `_build-…-design-…`) or `_picture-design[-r<k>]-verbatim.md`, but the three in SD-F76.
- Count: 90 files. Examples: reviews/HD1/_picture-design-verbatim.md; reviews/S-001-desk-v2/_build-8-design-round2-verbatim.md.
- Carries: 90 files: 87 with one verdict line (60 PASS, 27 FAIL); 49 titles also give the verdict in brackets; 3 carry no verdict in any spelling (the picture reviews: reviews/HD1/_picture-design-verbatim.md, reviews/M3B/_picture-design-r1-verbatim.md and -r2-, checked against the verdict sweep). **No field:** spec, date.
- Rounds: 87 rounds from 87 verdict lines (files: one round per file 87).
- What it says it reviewed: no `Reviewed:` line in its 90 files; title names a spec 30, a stage or step 68.
- Card-map rows: none. No card-map row names a Design reviewer's round (S-017 open question 22 (a)).
- Form: home-grown.

**SD-F38 · Security review round**
- Told apart by: a name holding `security` before `-verbatim.md`.
- Count: 7 files. Examples: reviews/S-001-cs15/_security-review-round1-verbatim.md; reviews/S-001-notifications/_build-review-round2-security-verbatim.md.
- Carries: 7 files (5 PASS, 2 FAIL). **No field:** spec.
- Rounds: 7 rounds from 7 verdict lines (files: one round per file 7).
- What it says it reviewed: no `Reviewed:` line in its 7 files; title names a commit 3.
- Card-map rows: none. No card-map row draws a security review (S-017 open question 22 (b)).
- Form: home-grown.

**SD-F39 · Critic's note on a triage**
- Told apart by: path `reviews/<folder>/_triage-r<k>-critic-verbatim.md`; no verdict line.
- Count: 1 file. Examples: reviews/M3C/_triage-r3-critic-verbatim.md.
- Carries: Round: name. **No field:** verdict, item.
- Card-map rows: :138. reviews/M3C/_triage-r3-critic-verbatim.md.
- Form: home-grown.

**SD-F40 · Session-runner control record**
- Told apart by: path `reviews/<item>/_control/<n>-<hash>.json`, `"format": "session-runner-control/1"`.
- Count: 171 files (146 on main, 25 added by item/P-005). Examples: reviews/Q-001/_control/0-22dc0e573e9a.json; reviews/S-013/_control/0-f0d8baa3f4bf.json (item/P-005).
- Carries: Who: `role`, `agent`, `model`. When: `dispatched_at`. Item and gate: `entry`. Session: `session`. **No field:** the verdict (in status/outcomes.jsonl).
- Card-map rows: :144, :145, :146, :147, :176, :193. 25 of the 171 are on item/P-005 only (reviews/P-005/ and S-010/ to S-013/).
- Form: current: PO tools/session_runner.py, tools/orchestrator_git.py.

**SD-F41 · Reviewer's run, result and correction records of an experiment**
- Told apart by: path `reviews/EXP-<nnn>/_reviewer-widget-<sha>.md` or `_reviewer-result.md`, or `reviews/<item>-E<n>/_reviewer-(run|correction)<n>.md`, and that folder's note `reviews/<item>-E<n>/_README.md` (heading `# The Reviewer's checks of <experiment>`).
- Count: 11 files. Examples: reviews/EXP-007/_reviewer-result.md; reviews/P-005-E2/_reviewer-run2.md.
- Carries: Verdict: column-0 `Verdict:` in 10 (5 PASS, 4 FAIL, and `Verdict: NOT JUDGED` at reviews/EXP-007/_reviewer-result.md:10, the one field that tells :155). reviews/P-005-E2/_README.md, a folder note, lists each run's result in fixed list lines (``- `_reviewer-run1.md`: run 1, FAIL (one cell)``, :5-:8: run 1 FAIL, run 2 FAIL and accepted by the owner's ruling, correction 1 FAIL, correction 2 PASS). **No field:** run time (prose).
- Rounds: 10 rounds from 10 verdict lines (files: one round per file 10).
- What it says it reviewed: no `Reviewed:` line in its 11 files; title names a commit 8, a experiment 11.
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 1 of its files (for example reviews/P-005-E2/_reviewer-run1.md), which the verdict rule reads as malformed.
- Card-map rows: :152, :153, :154, :155. 11 files; the _README.md was in a not-drawn group in revision 1.
- Form: home-grown.

**SD-F42 · Research question**
- Told apart by: path `research/Q-<nnn>.md`, heading `# Research question — Q-<nnn>`.
- Count: 28 files. Examples: research/Q-001.md; research/Q-028.md.
- Carries: Item: name. **No field:** milestone, date, who filed it.
- Card-map rows: :102, :144. 28 files; Q-014 and Q-015 have no request (intake/requests/Q-014.toml and Q-015.toml do not exist); every request Q-001 to Q-028 but those two has its question.
- Form: current: PO tools/record_checks.py.

**SD-F43 · Research memo**
- Told apart by: path `research/Q-<nnn>-memo.md`.
- Count: 22 files. Examples: research/Q-001-memo.md; research/Q-028-memo.md.
- Carries: Item: name. Revision: in a heading (`# Research memo: Q-<nnn> (revision <k>)`). **No field:** which statements are load-bearing, date, who.
- Card-map rows: :102, :145.
- Form: current: Operating model §6.

**SD-F44 · Source check**
- Told apart by: path `research/Q-<nnn>-source-check[-<k>].md`; one column-0 `Verdict:` line.
- Count: 23 files. Examples: research/Q-001-source-check.md; research/Q-028-source-check.md.
- Carries: Verdict: field (22 PASS, 1 FAIL). **No field:** round (earlier rounds are overwritten or kept as `-2`), date.
- Rounds: 23 rounds from 23 verdict lines (files: one round per file 23).
- What it says it reviewed: no `Reviewed:` line in its 23 files; title names a research 1.
- Card-map rows: :102, :146, :147.
- Form: current: PO template-v3/governance/ROUTING.toml (source-pass, source-fail).

**SD-F45 · Findings of an outside-pipeline research step**
- Told apart by: path `research/<item>-<topic>-findings.md`.
- Count: 2 files. Examples: research/P-002-shell-helper-findings.md; research/P-003-sizing-findings.md.
- Carries: Item: name. **No field:** question, verdict, date.
- Card-map rows: :145. research/P-002-shell-helper-findings.md and research/P-003-sizing-findings.md.
- Form: home-grown.

**SD-F46 · Intake request**
- Told apart by: path `intake/requests/<P|Q>-<nnn>.toml`, keys `kind =`, `question =`, `milestone =` (13), `earlier =` (3).
- Count: 30 files. Examples: intake/requests/P-001.toml; intake/requests/Q-028.toml.
- Carries: Kind, milestone, question: fields. **No field:** date, who asked.
- Card-map rows: :99, :100, :144. 30 files: P-001, P-003, P-004, P-005 and 26 research requests.
- Form: current: PO tools/v3_checks.py, tools/orchestrator.py.

**SD-F47 · Status file**
- Told apart by: path `status/<item>.toml`, keys `kind`, `stage`, `state`, `role`, `last_verdict`, `plan_round`, `build_round`, `confirm_used`, `attempts`, `card`, `next_gate`, `gate_n`, `spec`, `superseded`.
- Count: 30 files. Examples: status/P-001.toml; status/Q-028.toml.
- Carries: State, stage, round counters, spec and superseded specs: fields (the latest state only). **No field:** date of each change.
- Card-map rows: :119, :121, :126, :143.
- Form: current: written only by the Orchestrator (model S-012 AC1, its first line).

**SD-F48 · Outcome lines**
- Told apart by: the file status/outcomes.jsonl; JSON lines with `item`, `role`, `result`, `verdict`, `record`, `record_sha`, `session`, `control`, `usage`.
- Count: 1 file. Examples: status/outcomes.jsonl.
- Carries: 315 lines. Who (role), verdict, the record written and its session: fields. **No field:** time (the session id holds a time).
- Card-map rows: :117, :118, :124, :125, :145, :146, :147, :176.
- Form: current: PO tools/orchestrator_git.py, tools/record_checks.py.

**SD-F49 · Merge lines**
- Told apart by: the file status/merges.jsonl; JSON lines with `item`, `item_tip`, `merge`, `spec`.
- Count: 1 file. Examples: status/merges.jsonl.
- Carries: 20 lines. Item, spec and merge commit: fields. **No field:** time, who merged.
- Card-map rows: :127, :135.
- Form: current: the Orchestrator's own file.

**SD-F50 · Dispatch log (the scheduler's lines)**
- Told apart by: path `dispatch-log/<yyyy>-<mm>.jsonl`; action lines (`action`, `item`, `gate`, `role`, `route`, `spec`, `stage`, `time`, `trigger`, some `iteration`, `phase`) and outcome lines (`item`, `role`, `result`, `verdict`, `record`, `session`, `time`).
- Count: 3 files. Examples: dispatch-log/2026-10.jsonl; dispatch-log/2026-12.jsonl.
- Carries: 779 lines from 1 October to 1 December 2026. Routes logged: research-to-source 86, ready-dispatch 74, source-fail 52, define-to-plan-review 30, third-fail 28, triage-return 28, source-pass 20, plan-fail 17, case-ready 7, gate-view 7, dor-fail 6, attempts 5, plan-pass 4, checks-to-critic 4, build-to-checks 4, dor-pass 3, freeze-frozen 2, checks-fail 2, checks-run-fail 2, checks-pass 1, checks-run-pass 1, review-fail 1. None of freeze-nothing-needed, usage-limit or a stall.
- Card-map rows: :104, :108, :110, :112, :114, :115, :116, :117, :118, :119, :120, :124, :125, :126, :127, :128, :131, :132, :136, :138, :140, :141, :142, :145, :146, :147.
- Form: current: PO template-v3/governance/risk-paths.toml, PACKS.toml.

**SD-F51 · Session lines**
- Told apart by: path `sessions/chief-of-staff/session_<id>.jsonl`; lines `"event": "start"` (`doing`, `time`), `"helper"` (`role`, `started`, `ended`, `reported`), `"end"` (`time`, `usage`).
- Count: 67 files. Examples: sessions/chief-of-staff/session_012RJPVKAoLga2RkqLYRDcBY.jsonl; sessions/chief-of-staff/session_01QBwHGNazv3PGnrNErBEZfX.jsonl.
- Carries: 406 lines: start 74, helper 265, end 67. **No field:** what each helper was asked.
- Card-map rows: :175, :176, :177.
- Form: current: Operating model §8 (S-033); PO tools/v3_checks.py.

**SD-F52 · Handoff**
- Told apart by: path `docs/handoff/<date>-chief-of-staff-<topic>-<n>.md`, plus three of other names (docs/handoff/P-002-brief-notes.md, 2026-11-12-P-005-experiments-question-draft.md, 2026-11-13-P-003-outside-build-plan.md).
- Count: 103 files. Examples: docs/handoff/2026-11-02-chief-of-staff-p002-2.md; docs/handoff/P-002-brief-notes.md.
- Carries: Date and part: name. Who: an italic line (prose). **No field:** usage.
- Card-map rows: :177.
- Form: current: the card map names it (:177; Operating model §5, L-0160).

**SD-F53 · Brief**
- Told apart by: path `docs/briefs/<item>-<…>.md`, a `spec: … surface owner: … budget: …` line.
- Count: 19 files. Examples: docs/briefs/P-005-E2-builder-correction-2.md; docs/briefs/P-005-S-017-triage-3.md.
- Carries: Spec, surface owner, budget: fields. **No field:** the outcome of the dispatch.
- Card-map rows: :127.
- Form: current: docs/briefs/README.md.

**SD-F54 · Report (a helper's return)**
- Told apart by: path `docs/reports/<item>-<…>.md`.
- Count: 10 files (9 on main, 1 added by item/P-005). Examples: docs/reports/P-005-S-015-definer-3.md; docs/reports/P-005-definer.md (item/P-005).
- Carries: Item and helper: name. **No field:** date, verdict.
- Card-map rows: :127. One of ten on item/P-005 only (docs/reports/P-005-definer.md).
- Form: current: docs/reports/README.md.

**SD-F55 · Triage return**
- Told apart by: path `triage/<item>[-<spec>-round<k>].md`.
- Count: 12 files (11 on main, 1 added by item/P-005). Examples: triage/P-005-S-015-round3.md; triage/P-005.md (item/P-005).
- Carries: Item, spec and round: name (round in 4). **No field:** verdict (2 files carry a bold verdict line, 1 a column-0 one), date.
- Rounds: 1 rounds from 1 verdict lines (files: one round per file 1).
- What it says it reviewed: no `Reviewed:` line in its 12 files; title names a spec 3.
- Card-map rows: :119, :126, :138. One of twelve on item/P-005 only (triage/P-005.md).
- Form: current: the card map names it (:138).

**SD-F56 · Spec**
- Told apart by: path `specs/S-<nnn>.md`, line `status: … frozen_at: … workstream: …`, `lineage:`.
- Count: 10 files (3 on main, 7 added by item/P-005). Examples: specs/S-001.md; specs/S-017.md (item/P-005).
- Carries: Status, freeze, lineage, work type: fields. **No field:** a plain summary of what it promises.
- Card-map rows: :116, :120, :121, :192. Seven of ten on item/P-005 only (S-010 to S-013, S-015 to S-017).
- Form: current: specs/_TEMPLATE.md.

**SD-F57 · Experiment registration**
- Told apart by: path `experiments/EXP-<nnn>-<topic>.md` or `experiments/<item>-E<n>.md`, heading `# Experiment registration — …`.
- Count: 10 files (8 on main, 2 added by item/P-005). Examples: experiments/EXP-001-o3-cpu-walltime.md; experiments/P-005-E2.md (item/P-005).
- Carries: Item: name. Frozen line: a line in the file. **No field:** a link to an earlier registration it replaces (prose).
- Card-map rows: :151, :156. Two of ten on item/P-005 only (P-005-E1, P-005-E2).
- Form: current: experiments/_REGISTRATION.md.

**SD-F58 · Experiment result**
- Told apart by: path `docs/handover/experiments/<id>-result.md`, lines `registration: … spec: …` and `run: …`.
- Count: 7 files (6 on main, 1 added by item/P-005). Examples: docs/handover/experiments/EXP-001-result.md; docs/handover/experiments/P-005-E2-result.md (item/P-005).
- Carries: Registration and run: fields. **No field:** a verdict line (pass is per table row).
- Card-map rows: :152, :153, :154, :155. One of seven on item/P-005 only (P-005-E2-result.md).
- Form: current: the card map names it (:152-:155).

**SD-F59 · Handover package and operating notes**
- Told apart by: paths docs/handover/service-desk.md, desk-operations.md, P-003/handover.md, P-003/operating-notes.md.
- Count: 4 files. Examples: docs/handover/P-003/handover.md; docs/handover/service-desk.md.
- Carries: **No field:** which file is the package, the operating team, a rollback event.
- Card-map rows: :171, :172, :173.
- Form: current: docs/handover/_TEMPLATE.md.

**SD-F60 · Library fact or pattern entry**
- Told apart by: path `library/facts/<id>.md`, front matter `id:`, `form:`, `grade:`, `checked_on:`, `shelf_life:`, `opened_by:`.
- Count: 157 files. Examples: library/facts/F-agent-false-success-01.md; library/facts/LIB-F-i-setup-token-cannot-start-remote-control.md.
- Carries: 157 entries; checked date, shelf life, research step: fields.
- Card-map rows: :148, :188.
- Form: current: Operating model §6 (D-031).

**SD-F61 · Library entry in the older place and spelling**
- Told apart by: path `library/<F-…|P-auth-…|Q-004-facts>.md` (the library's top level), fields `checked-on:`, `shelf-life:`, `opened-by:` with hyphens.
- Count: 35 files. Examples: library/F-auth-01.md; library/Q-004-facts.md.
- Carries: 35 entries; same facts as SD-F60 under older field names.
- Card-map rows: :148, :188.
- Form: older: the same project's current entries sit in library/facts/ with underscore fields.

**SD-F62 · Library pattern entry**
- Told apart by: path `library/patterns/<id>.md`.
- Count: 18 files. Examples: library/patterns/L-P1.md; library/patterns/P-sum-independent-grounded-check-01.md.
- Carries: **No field:** checked date or shelf life (in some, prose).
- Card-map rows: :148.
- Form: current: Operating model §6.

**SD-F63 · Milestone estimates**
- Told apart by: the file intake/estimates.jsonl; JSON lines `time`, `project`, `milestone`, `low_days`, `high_days`, `note`, `session`.
- Count: 1 file. Examples: intake/estimates.jsonl.
- Carries: 6 lines.
- Card-map rows: :159.
- Form: current: PO template-v3/docs/gates/_GATE.md names estimates.

**SD-F64 · Weekly value check lines**
- Told apart by: the file intake/value-checks.jsonl; JSON lines `time`, `project`, `target`, `from`, `to`, `figure`, `value`, `state`, `source`.
- Count: 1 file. Examples: intake/value-checks.jsonl.
- Carries: 1 line (V6, 22 November 2026, `not measured`).
- Card-map rows: :179, :180. The card map's :179 says no weekly report has been filed; this file holds one line.
- Form: home-grown: named nowhere in the model's files.

**SD-F65 · Later-work list**
- Told apart by: the file intake/later-work.md, one bullet per item `… (W<n>) · … · from: <record>`.
- Count: 1 file. Examples: intake/later-work.md.
- Carries: **No field:** date, milestone.
- Card-map rows: :161.
- Form: current: PO template-v3/governance/PACKS.toml names later-work.

**SD-F66 · The owner's words kept as design references**
- Told apart by: path `docs/design/references/owner-<…>.md` or `comments-<yyyy>-<mm>.md`, headings such as `# The owner's request of …`, and docs/design/references/README.md, whose table column `The owner's words (9 Oct 2026, verbatim)` holds the owner's words per screenshot.
- Count: 15 files. Examples: docs/design/references/README.md; docs/design/references/owner-workflow-2026-10-19.md.
- Carries: 15 files. **No field:** the ruling (verbatim prose), date (in the name).
- Card-map rows: :165, :168.
- Form: home-grown: Operating model §8 Design references (L-0130) names references, not owner's-words files.

**SD-F67 · Design session's record asks**
- Told apart by: path `docs/design/requests/<date>-<topic>.md`.
- Count: 4 files. Examples: docs/design/requests/2026-11-15-agent-action-records.md; docs/design/requests/2026-11-29-sort.md.
- Carries: Date: name. **No field:** status.
- Card-map rows: none. No card-map row draws a record ask.
- Form: home-grown.

**SD-F68 · Project plan**
- Told apart by: docs/PROJECT.md and `docs/projects/<item>.md`.
- Count: 3 files. Examples: docs/PROJECT.md; docs/projects/P-005.md.
- Carries: Milestone lines, V lines (§6), stop rule, open items: sections. **No field:** a dated change to any of them.
- Card-map rows: :101, :103, :157, :159, :160, :161, :179, :180, :181, :182, :183.
- Form: current: docs/projects/_TEMPLATE.md.

**SD-F69 · Improvement register**
- Told apart by: the file docs/IMPROVEMENT_REGISTER.md, a table `| date | change | what it delivered, measured | evidence |`.
- Count: 1 file. Examples: docs/IMPROVEMENT_REGISTER.md.
- Carries: Date and change: columns.
- Card-map rows: :184.
- Form: current: template file filled.

**SD-F70 · Checkpoint**
- Told apart by: the file docs/CHECKPOINT.md, heading `# Checkpoint — latest`.
- Count: 1 file. Examples: docs/CHECKPOINT.md.
- Carries: The latest session's state only; date in a heading (`# CP-01 — 2026-10-24`, :6).
- Card-map rows: none. No card-map row names the checkpoint.
- Form: current: template file filled.

**SD-F71 · Launch sitting and owner's walk-through**
- Told apart by: reviews/S-001/_launch-sitting.md and _owner-walkthrough.md.
- Count: 2 files. Examples: reviews/S-001/_launch-sitting.md; reviews/S-001/_owner-walkthrough.md.
- Carries: The owner's words: verbatim prose. **No field:** verdict.
- Card-map rows: :107, :137.
- Form: home-grown.

**SD-F72 · The Orchestrator's working records in review folders**
- Told apart by: reviews/S-001/_launch-evidence.md, `reviews/<spec…>/_orchestrator-<…>.md`, reviews/S-009/_src-reading.md, `reviews/<folder>/_run-<n>-prepare-log.md`.
- Count: 5 files. Examples: reviews/P-003-critic-pack-cap/_run-676-prepare-log.md; reviews/S-009/_src-reading.md.
- Carries: **No field:** verdict, item beyond the path.
- Card-map rows: :128, :137.
- Form: home-grown.

**SD-F73 · A void review record and its folder's verdicts**
- Told apart by: reviews/dor-fail-2-round3/owner.md, reviewer.md (one verdict line each, `Reviewer:` line) and `_void.md` (heading `# VOID — …`).
- Count: 3 files. Examples: reviews/dor-fail-2-round3/_void.md; reviews/dor-fail-2-round3/reviewer.md.
- Carries: Verdict and reviewer: fields; the void: a heading.
- Rounds: 2 rounds from 2 verdict lines (files: one round per file 2).
- What it says it reviewed: `Reviewed:` line in 2 of 3 (research 1).
- Card-map rows: :115. The folder is named for no card (no queue/…-dor-fail-2-round3 card).
- Form: home-grown.

**SD-F74 · Design audits and reviews of the design**
- Told apart by: path `docs/design/audit-<date>[-…].md`, `docs/design/audits/<…>.md`, docs/design/cards/REVIEW-gaps.md.
- Count: 14 files. Examples: docs/design/audit-2026-10-19.md; docs/design/cards/REVIEW-gaps.md.
- Carries: Date: name. **No field:** verdict (one says "No verdict given, as asked").
- Card-map rows: none. No card-map row draws a design audit.
- Form: home-grown.

**SD-F75 · Digest**
- Told apart by: docs/DIGEST.md and `digest/<scope>.md`; generated (python3 governance/checks/digest.py build).
- Count: 6 files (5 on main, 1 added by item/P-005). Examples: digest/p-001-specs-s-001-md.md; digest/unscoped.md (item/P-005).
- Carries: **No field:** its own date beyond the generating commit.
- Card-map rows: :185. One of six on item/P-005 only (digest/unscoped.md).
- Form: current: AGENTS.md §1 (generated).

**SD-F76 · One hand-back, several steps' reviews**
- Told apart by: six files in reviews/M3D/ whose title names more than one stage (`… stage 2 …, with stage 6a round 2 and stage 6b round 1`, `… stages 3, 4 and 5 …`, `… with stage 7 …`), each part under its own heading or upper-case label, with its own verdict line.
- Count: 6 files. Examples: reviews/M3D/_stage-2-review-r2-verbatim.md; reviews/M3D/_stage-6a-design-r3-verbatim.md.
- Carries: Parts, by heading, verdict line and step: _stage-2-review-r2-verbatim.md: `## A. Stage 2 confirmation` :10 PASS (stage 2), `## B. Stage 6a, round 2` :25 PASS (6a round 2), `## C. Stage 6b` :47 PASS (6b round 1); _stage-4-review-r2-verbatim.md: `# A. Stage 4, round 2` :11 PASS (4 round 2), `# B. Stage 5` :42 PASS (5 round 1); _stage-4-review-r3-verbatim.md: `## D. Stage 4, round 2` :10 PASS (4), `## E. Stage 6a confirmation` :45 FAIL (6a round 3); _stage-3-4-5-design-r1-verbatim.md (Design reviewer): `## Stage 3` :22 PASS, `## Stage 4` :62 FAIL, `## Stage 5` :108 PASS; _stage-6a-design-r2-verbatim.md (Design reviewer): `REVIEW 1: STAGE 6a, ROUND 2` :37 FAIL, `REVIEW 2: STAGE 7` :74 `Verdict: not given yet.`; _stage-6a-design-r3-verbatim.md (Design reviewer): `JOB 1: STAGE 6a, ROUND 3` :27 PASS, `JOB 2: STAGE 7` :41 PASS. 14 verdict lines (10 PASS, 3 FAIL, 1 not given yet), each one step's round (revision 2 said 15 lines and 4 FAILs). The Reviewer's rounds on stage 6a (2 and 3), 6b and 5 are in no other file. **No field:** the step, except in heading words; which line is the file's verdict of record (the first, by the verdict rule, which is a PASS in _stage-4-review-r3).
- Rounds: 14 rounds from 14 verdict lines, 6 files in several parts (14 parts) (files: parts under step headings 6).
- What it says it reviewed: no `Reviewed:` line in its 6 files; title names a spec 6, a stage or step 6.
- Card-map rows: :131, :132. The Design reviewer's three files bear on no row (as SD-F37).
- Form: home-grown.

**SD-F77 · Critic's round with the verdict in a heading**
- Told apart by: path `reviews/<folder>/_critic-r<k>-verbatim.md` with no column-0 or bold verdict line and a heading holding `Verdict: PASS|FAIL` (`# questions/P-004-widget-next-step.md — Verdict: FAIL`, `## Q-017: Verdict: PASS`).
- Count: 6 files. Examples: reviews/P-004-result-spec/_critic-r1-verbatim.md; reviews/Q-018/_critic-r2-verbatim.md.
- Carries: 6 files, 8 heading verdicts (4 PASS, 4 FAIL). Joint: reviews/P-004-widget-next-step/_critic-r2-verbatim.md (:15, :56) and _critic-r3-verbatim.md (:16, :50) give one heading verdict to each of two questions (P-004-widget-next-step.md and P-004-result-spec.md). Others: P-004-widget-next-step r1 (:13), P-004-result-spec r1 (:13), Q-017 r2 (:3), Q-018 r2 (:3). **No field:** a column-0 verdict line.
- Rounds: 6 rounds from 8 verdict lines, 2 files in several parts (4 parts) (files: one round per file 4; parts (several things) 2).
- What it says it reviewed: no `Reviewed:` line in its 6 files.
- Card-map rows: :122, :144. In revision 1 these were counted as carrying no verdict line.
- Form: home-grown.

**SD-F78 · Critic's round with the verdict in its opening paragraph**
- Told apart by: the same name with the label `Verdict on this file: PASS|FAIL` inside the opening paragraph (no verdict line).
- Count: 2 files. Examples: reviews/P-004-result-spec/_critic-r2-verbatim.md; reviews/P-004-result-spec/_critic-r3-verbatim.md.
- Carries: 2 files: reviews/P-004-result-spec/_critic-r2-verbatim.md:4 FAIL and _critic-r3-verbatim.md:4 PASS.
- Rounds: 2 rounds from 2 verdict lines (files: one round per file 2).
- What it says it reviewed: no `Reviewed:` line in its 2 files.
- Card-map rows: :122. In revision 1 these were counted as carrying no verdict line.
- Form: home-grown.

**SD-F79 · The Orchestrator's processed record**
- Told apart by: the file status/processed.json, keys `anomalies` (a list) and `decisions` (each ruling record's path with its hash).
- Count: 1 file. Examples: status/processed.json.
- Carries: Rulings the Orchestrator has read: field. Anomalies: field (`stray:decisions/P-005/stop-7.md` to `stop-9.md`, three outcome ids with their times, one changed decision). **No field:** date of each entry.
- Card-map rows: none. No card-map row names it; it bears on "Open for S-018" item 7 (rulings without a card).
- Form: current: written by the Orchestrator (governance/checks/orchestrator.py).

### Model-Lab

**ML-F01 · A gate ruled as an owner question**
- Told apart by: name `decisions/questions/<item>-<design|build>-gate.md`, line 1 `Ruling:`.
- Count: 4 files. Examples: decisions/questions/P-001-build-gate.md; decisions/questions/P-002-design-gate.md.
- Carries: Verdict: the `Ruling:` line ("A — proceed …", "Part 1, A — proceed …"). Question and asked-in-session: `Question:`, `Asked:` (4 of 4). Milestone: `Milestone:` (3). Who: `Proxy:` (2, both P-002). **No field:** the case number ruled on (only in the `Asked:` prose, for example P-001-build-gate.md:5 names build-gate-4-case.md), date.
- Card-map rows: :101, :104, :105, :108, :165, :166. Files: P-001-design-gate.md, P-001-build-gate.md, P-002-design-gate.md, P-002-build-gate.md. The project keeps no cards (queue/ holds README.md only).
- Form: current: Model-Lab AGENTS.md:83 (model S-033); Model-Lab governance/OPERATING_MODEL_VERSION reads 3.7.2.

**ML-F02 · A stop ruled as an owner question**
- Told apart by: name `decisions/questions/<item>-<…>stop[-<n>].md`, line 1 `Ruling:`.
- Count: 13 files. Examples: decisions/questions/P-001-build-gate-stop.md; decisions/questions/P-002-route-stop.md.
- Carries: Verdict: `Ruling:`. Question and asked: fields (13 of 13). Milestone: `Milestone:` (11). Who: `Proxy:` (9). **No field:** the round, the review it follows, date.
- Card-map rows: :115, :119, :126, :139, :147, :165, :166. Files: P-001-build-gate-stop, -checks-stop, -plan-stop, -plan-stop-2; P-002-brief-stop, -plan-stop, -plan-stop-2, -q017-memo-stop, -q017-stop, -research-stop, -research-stop-2, -research-stop-3, -route-stop.
- Form: current: Model-Lab AGENTS.md:83 (S-033).

**ML-F03 · Route ruling**
- Told apart by: name `decisions/questions/<item>-route.md`, line 1 `Ruling:`.
- Count: 1 file. Examples: decisions/questions/P-002-route.md.
- Carries: Verdict: `Ruling:` ("A — upgrade Model-Lab to model 3.7.2 now, then start the screening as its own project …"). Who: `Proxy:`. Milestone: `Milestone: none (…)`. **No field:** date.
- Card-map rows: :99, :165, :166, :184. decisions/questions/P-002-route.md; its request intake/requests/P-002.toml exists.
- Form: current: Model-Lab AGENTS.md:83 (S-033).

**ML-F04 · Milestone acceptance**
- Told apart by: name `decisions/questions/<item>-accept-m<n>.md`, line 1 `Ruling:`.
- Count: 1 file. Examples: decisions/questions/P-001-accept-m1.md.
- Carries: Milestone: name. Question and asked: fields. **No field:** `Milestone:` line, date.
- Card-map rows: :158, :165. decisions/questions/P-001-accept-m1.md (name order `accept-m1`, where Service-Desk writes `m1-accept`).
- Form: current: Model-Lab AGENTS.md:83 (S-033).

**ML-F05 · Other answer records**
- Told apart by: any other `decisions/questions/<item>-<name>.md` whose line 1 is `Ruling:`.
- Count: 48 files. Examples: decisions/questions/P-001-ac2-research-test.md; decisions/questions/P-002-value-target.md.
- Carries: 48 files. Verdict: `Ruling:`. Who: `Proxy:` (21), `Given unasked` (2), `Question: none filed` (1), else none. Question: `Question:` (31). Asked: `Asked:` (43). Milestone: `Milestone:` (30). **No field:** date; the kind of ruling (value target, spend, key, milestone line) by name only.
- Card-map rows: :101, :102, :160, :161, :162, :165, :166, :182, :183. Names that bear, by name only: P-001-value-target, P-002-value-target, P-002-target (:101); P-002-groundwork-shortlist (:102); P-001-gate-record, P-002-milestone-only-* (:160, :161); P-001-spend-ceiling, P-001-test-budget (:182); P-001-heldback-store (:183). Three carry `Milestone: Design-6` and are not gate rulings: P-001-build-gate-terms, P-001-gate-citation, P-002-build-gate-terms.
- Form: current: Model-Lab AGENTS.md:83 (S-033).

**ML-F06 · Critic's check filed among answer records**
- Told apart by: decisions/questions/P-001-milestones-m2-runs-critic.md, heading `# The Critic's check of the reworded M2 line, verbatim`; no column-0 verdict line.
- Count: 1 file. Examples: decisions/questions/P-001-milestones-m2-runs-critic.md.
- Carries: Verdict: a label line, `The M2 line, rewording: PASS.` (:5). **No field:** round.
- What it says it reviewed: no `Reviewed:` line in its 1 files.
- Card-map rows: :160.
- Form: home-grown.

**ML-F07 · Ledger entries**
- Told apart by: docs/LEDGER.md, entries `## L-<nnnn> — …` with `date:`, `type:`, `decided_by:`, `expires:`.
- Count: 1 file. Examples: docs/LEDGER.md.
- Carries: 10 entries: `type: ruling` 5, `correction` 2, `incident` 2, `reading` 1. Who, date, type: fields.
- Card-map rows: :165, :174, :184, :187, :189, :193. L-0002's heading names an incident of checkers on the same model as the work (:193), in its heading words.
- Form: current: the model's ledger form.

**ML-F08 · Lessons log**
- Told apart by: docs/LESSONS.md, dated sections `## <date> — …` and entries `### LL-<n> <title>` with bullets `**What happened:**`, `**Caught by:**`, `**Cause:**`, `**Correction proposed:**`, `**Status:**`.
- Count: 1 file. Examples: docs/LESSONS.md.
- Carries: 85 entries. Status and date: fields. **No field:** item or row it concerns.
- Card-map rows: none. No card-map row names a lessons log. LL-68 (:505-:509) records the multi-round form of ML-F17 and ML-F28.
- Form: home-grown: decisions/questions/P-001-lessons-log.md (a ruling given unasked).

**ML-F09 · Intake request**
- Told apart by: path `intake/requests/<P|Q>-<nnn>.toml`, keys `kind =`, `question =` (16), `milestone =` (3).
- Count: 18 files. Examples: intake/requests/P-001.toml; intake/requests/Q-017.toml.
- Carries: 18 files: P-001, P-002 and Q-001 to Q-017 but Q-008. **No field:** date, who asked.
- Card-map rows: :99, :144.
- Form: current.

**ML-F10 · The owner's words kept as an intake item**
- Told apart by: path `intake/<item>-owner-<kind>-<date>.md` (kind answer, answers, instruction, setup, m7-sprint-review, design-gate-answers, build-gate-answers, …), heading `# Intake …`.
- Count: 15 files. Examples: intake/P-001-owner-answer-2026-11-18.md; intake/P-002-owner-value-target-answers-2026-11-10.md.
- Carries: 15 files. Source: `source: owner` (9 of 15). Date: name, and `date:` (9). **No field:** the ruling it records, the answer record it backs.
- Card-map rows: :101, :104, :105, :139, :162, :165. Names that bear, by name only: P-002-owner-design-gate-answers-2026-11-11 (:104), P-002-owner-build-gate-answers-2026-11-22 (:105), P-002-owner-value-target-answers-2026-11-10 (:101), P-002-owner-plan-stop-answer-2026-11-12 (:139).
- Form: home-grown: intake/_TEMPLATE.md is the model's item form, used here for the owner's words.

**ML-F11 · Other intake items**
- Told apart by: path `intake/<item>-<topic>-<date>.md`, topic not `owner-…`.
- Count: 6 files. Examples: intake/P-001-environment-2026-11-04.md; intake/P-002-value-target-odds-2026-11-10.md.
- Carries: 6 files. Source: `source: other` (3). Date: name.
- Card-map rows: :99, :162, :163, :184. P-002-upgrade-footprint-2026-11-08 sizes the model upgrade (:184) by its name. P-002-route-card-r3-2026-11-08 holds a whole owner card in the question form (`Milestone:`, options, `DEFAULT:` and `TIMEOUT:`, :3-:24), a draft of the route question (:99, :162, :163).
- Form: current item form (intake/_TEMPLATE.md).

**ML-F12 · Gate case**
- Told apart by: path `docs/gates/<item>/<design|build>-gate-<n>-case.md`.
- Count: 12 files. Examples: docs/gates/P-001/build-gate-1-case.md; docs/gates/P-002/design-gate-2-case.md.
- Carries: 12 cases (P-001 design 1 to 3, build 1 to 4; P-002 design 1 and 2, build 1 to 3). **No field:** the ruling.
- Card-map rows: :101, :104, :105.
- Form: current.

**ML-F13 · Gate proposal and trial terms**
- Told apart by: path `docs/gates/<item>/build-gate-<n>-proposal.md` and docs/gates/P-002/trial-terms.md.
- Count: 7 files. Examples: docs/gates/P-001/build-gate-2-proposal.md; docs/gates/P-002/trial-terms.md.
- Carries: Case number: name.
- Card-map rows: :105.
- Form: current for the proposal (docs/gates/_PROPOSAL.md); trial-terms.md home-grown.

**ML-F14 · Gate Critic's view**
- Told apart by: path `reviews/<item>/_<design|build>-gate-<n>-critic.md`; no verdict line.
- Count: 12 files. Examples: reviews/P-001/_build-gate-1-critic.md; reviews/P-002/_design-gate-2-critic.md.
- Carries: 12 views. Item, gate, case: path. One label line, `Lines: FAIL` (reviews/P-001/_build-gate-1-critic.md:64), judges the case's lines; no view has a verdict line. **No field:** the ruling it served.
- What it says it reviewed: no `Reviewed:` line in its 12 files.
- Card-map rows: :104, :105, :112.
- Form: current (PO template-v3/docs/gates/_GATE.md:53).

**ML-F15 · Pull request verdict file, one verdict line**
- Told apart by: path `reviews/<PR>/<reviewer|owner>.md`, one column-0 `Verdict:`.
- Count: 17 files. Examples: reviews/119/reviewer.md; reviews/87/reviewer.md.
- Carries: 17 files. Verdict: field. **No field:** date.
- Rounds: 17 rounds from 17 verdict lines (files: one round per file 17).
- What it says it reviewed: `Reviewed:` line in 2 of 17 (commit 2).
- Card-map rows: :131, :132, :134.
- Form: current.

**ML-F16 · Pull request verdict file, several verdict lines**
- Told apart by: the same path with two verdict lines.
- Count: 1 file. Examples: reviews/93/reviewer.md.
- Carries: 1 file, reviews/93/reviewer.md.
- Rounds: 1 rounds from 2 verdict lines, 1 of them recorder's copies (files: line-1 copy + rounds by round headings 1).
- What it says it reviewed: no `Reviewed:` line in its 1 files.
- Card-map rows: :131, :132, :134.
- Form: home-grown variant.

**ML-F17 · Check with one verdict line and each round's verdict in a fixed sentence**
- Told apart by: path `reviews/<subject>/<critic|reviewer>.md` (subject not a PR number or spec), one column-0 `Verdict:` line and lines `The round's verdict was PASS|FAIL.`
- Count: 21 files. Examples: reviews/P-002-brief/critic.md; reviews/Q-009/critic.md.
- Carries: 21 files; 21 verdict lines (20 PASS, 1 FAIL) and 59 round sentences (20 PASS, 39 FAIL). Round: `## Round <k>` headings. Subject: folder name and heading words (13 folders share an answer record's name, for example P-002-q017-memo-stop; 1 readiness, P-002-brief; 1 research, Q-009; 6 other, including P-002-problem-premortem and P-002-route-2); none has a `Reviewed:` line. Rounds: 59, one per LL-68 sentence under its `## Round <k>` or `## Deciding check …` heading; the column-0 line 1 in each of the 21 is a recorder's copy of the latest round's verdict (80 verdict lines in all). **No field:** who or when per round.
- Rounds: 59 rounds from 80 verdict lines, 21 of them recorder's copies (files: line-1 copy + rounds by round headings 21).
- What it says it reviewed: no `Reviewed:` line in its 21 files.
- Card-map rows: :103, :114, :115, :122, :139, :144.
- Form: home-grown: docs/LESSONS.md LL-68 (:505-:509), "model change open".

**ML-F18 · Check with a verdict line per round**
- Told apart by: the same path, no round sentence, two or more column-0 `Verdict:` lines.
- Count: 29 files. Examples: reviews/E-001/critic.md; reviews/Q-018-extract/critic.md.
- Carries: 29 files; 94 verdict lines (54 PASS, 40 FAIL), which are 67 rounds and 25 recorder's copies: in 25 files line 1 copies the latest round's verdict above `## Round <k>` headings; in reviews/P-001-gate-citation/critic.md and reviews/Q-018-extract/critic.md, no line 1 above the first round; in reviews/P-001-build-gate/critic.md and reviews/P-001-build-gate-stop/critic.md line 1 is FAIL and the latest round PASS, so line 1 matches an earlier round and no field joins it to one. Round: headings in all 29. Subject: folder name and heading words; no `Reviewed:` line. Joint parts ("One file, several things reviewed"): reviews/E-001/critic.md and reviews/E-002/critic.md give each round a verdict line and then a label line per experiment (`E-001: FAIL`, `E-002: FAIL`, :7-:8, :79-:80, :120-:121); reviews/P-001-shortlist/critic.md gives round 1's verdict (:6) and then a heading verdict per question (`### P-001-session-records.md: FAIL (blocking)` and six more, :12-:54); reviews/P-001-build-terms/critic.md writes a list line `- (Verdict) PASS.` (:77), as its header (:5) explains. Subject: folder (13 an answer record's name, 3 readiness: P-001-brief, P-001-ready, P-002-design-gate-brief; 5 research: Q-001, Q-001-diverse, Q-002-to-Q-007, Q-008, Q-018-extract; 2 experiments: E-001, E-002; 6 other: P-001-build-terms, P-001-gate-questions, P-001-milestones, P-001-problem-premortem, P-001-shortlist, P-002-m7-line). **No field:** which line is the verdict of record where line 1 is not the latest round's (P-001-build-gate/critic.md, P-001-build-gate-stop/critic.md, P-001-gate-citation/critic.md).
- Rounds: 67 rounds from 94 verdict lines, 25 of them recorder's copies (files: a structure named in the entry 2; line-1 copy + rounds by round headings 25; rounds by round headings 2).
- What it says it reviewed: no `Reviewed:` line in its 29 files; title names a question 1, a research 1, a spec 1, a stage or step 1.
- Card-map rows: :103, :114, :115, :122, :144, :151, :160.
- Form: home-grown.

**ML-F19 · Check with one verdict line and round headings with none**
- Told apart by: the same path, one column-0 `Verdict:`, `## Round` headings, no round sentence.
- Count: 11 files. Examples: reviews/P-001-ac2-research-test/critic.md; reviews/P-002-standard-lines/critic.md.
- Carries: 11 files (11 PASS), one verdict line each above round headings that carry no verdict line: 11 rounds of record, the earlier rounds' verdicts in prose only. Subject: folder (6 an answer record's name, 4 briefs, 1 other); no `Reviewed:` line. reviews/Q-018-rules/critic.md, here in revision 2, is now ML-F45.
- Rounds: 11 rounds from 11 verdict lines (files: one round per file 11).
- What it says it reviewed: no `Reviewed:` line in its 11 files.
- Card-map rows: :114, :115, :122, :144.
- Form: home-grown.

**ML-F20 · Check with one verdict line and no rounds**
- Told apart by: the same path, one column-0 `Verdict:`, no round heading.
- Count: 14 files. Examples: reviews/E-001/reviewer.md; reviews/Q-018/critic.md.
- Carries: 14 files (10 PASS, 4 FAIL), one round each. Subject: a `Reviewed:` line in 6 (Q-018, Q-018-extract-widened, Q-018-recode to -recode-5: a research memo or extract, a pull request, a commit), otherwise folder name and heading words (4 an answer record's name, E-001, P-001-standard-lines, P-002-line-chosen). reviews/E-001/reviewer.md is the Reviewer's analysis of E-001's run against its frozen thresholds (:1 PASS, :3), the counterpart of SD-F41. The nine files that name `specs/S-002.md` in `Reviewed:` are ML-F45 (in this form in revision 2).
- Rounds: 14 rounds from 14 verdict lines (files: one round per file 14).
- What it says it reviewed: `Reviewed:` line in 7 of 14 (commit 3, question 5, research 6, spec 7, stage or step 4); title names a stage or step 1.
- Card-map rows: :122, :144, :151, :152, :153, :154, :155, :165. Rows :152 to :155 by reviews/E-001/reviewer.md only.
- Form: current file name; folder by subject home-grown.

**ML-F21 · Spec plan-review record with every round**
- Told apart by: path `reviews/S-<nnn>/plan.md`, several verdict lines, `## Round <k>` and other round headings.
- Count: 2 files. Examples: reviews/S-001/plan.md; reviews/S-002/plan.md.
- Carries: 2 files; 20 verdict lines (10 PASS, 10 FAIL). Line 1 is the latest verdict.
- Rounds: 17 rounds from 20 verdict lines, 2 of them recorder's copies (files: a structure named in the entry 1; line-1 copy + rounds by round headings 1).
- What it says it reviewed: no `Reviewed:` line in its 2 files.
- Card-map rows: :117, :118, :119, :123.
- Form: current path; keeping every round inside is home-grown.

**ML-F22 · Spec-folder review with rounds**
- Told apart by: reviews/S-001/_critic-checks.md, _critic-settled.md, _reviewer-build.md: one column-0 verdict line, `## Round` headings with none.
- Count: 3 files. Examples: reviews/S-001/_critic-checks.md; reviews/S-001/_reviewer-build.md.
- Carries: 3 files, 13 round headings; one verdict line each (the latest round's); earlier rounds' verdicts in prose only (for example _critic-checks.md:3). _critic-settled.md writes `(Verdict) PASS.` inside a numbered item (:113). _reviewer-build.md has a `Reviewed: commit …` line per round (:7, :90, :156).
- Rounds: 3 rounds from 3 verdict lines (files: one round per file 3).
- What it says it reviewed: `Reviewed:` line in 1 of 3 (commit 1, experiment 1, spec 1).
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 1 of its files (for example reviews/S-001/_critic-settled.md), which the verdict rule reads as malformed.
- Card-map rows: :123, :124, :125, :126, :131, :132.
- Form: current names (`_critic-checks.md`, `_reviewer-build.md`); `_critic-settled.md` home-grown; rounds without verdict lines home-grown.

**ML-F23 · Critic's round kept apart**
- Told apart by: path `reviews/<folder>/_critic[-r<k>]-verbatim.md`, one verdict line.
- Count: 21 files. Examples: reviews/P-001-design-gate-asks/_critic-r1-verbatim.md; reviews/S-002-rulings/_critic-verbatim.md.
- Carries: 21 files (8 PASS, 13 FAIL). In 16 folders the folder's verdict file (`critic.md`, ML-F20 or ML-F45) holds the same verdict word as the kept-apart file, one round recorded twice, the verdict file and the verbatim return (12 of them are ML-F45's rounds on specs/S-002.md, which 4 of these titles name: "re-check of S-002's corrected counting rules"); no field joins the two files. Joint: reviews/P-001-design-gate-asks/_critic-r1-verbatim.md and -r2- give the round a verdict line (:5) and each of four questions a label line (`P-001-desk-follow-ups: FAIL`, …, :9-:30).
- Rounds: 21 rounds from 21 verdict lines (files: one round per file 21).
- What it says it reviewed: no `Reviewed:` line in its 21 files; title names a research 1, a spec 4, a stage or step 6.
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 5 of its files (for example reviews/Q-018-extract-widened/_critic-verbatim.md), which the verdict rule reads as malformed.
- Card-map rows: :117, :118, :122, :144, :165. Rows :117 and :118 as the verbatim returns of ML-F45's rounds.
- Form: home-grown.

**ML-F24 · Critic's coding work for a research count**
- Told apart by: reviews/Q-018-later-work/_critic-check-verbatim.md, _critic-coder-verbatim.md, _critic-reread-verbatim.md; no verdict line.
- Count: 3 files. Examples: reviews/Q-018-later-work/_critic-check-verbatim.md; reviews/Q-018-later-work/_critic-reread-verbatim.md.
- Carries: **No field:** verdict.
- Card-map rows: none. A research step's working record, not a check of one.
- Form: home-grown.

**ML-F25 · Experiment run log**
- Told apart by: reviews/E-003/built/*.md, src/E-003/records/built/*, src/E-001/runs_step2.tsv: timestamped lines (`<time> <key>: …`) or rows.
- Count: 9 files. Examples: reviews/E-003/built/k1-records.md; src/E-003/records/built/session-session_01QBwHGN9msBbxxLA7UJmFtP.md.
- Carries: 9 files. Time: field on each line.
- Card-map rows: :152.
- Form: home-grown.

**ML-F26 · Research question**
- Told apart by: path `research/Q-<nnn>.md`, heading `# Research question — Q-<nnn>`.
- Count: 18 files. Examples: research/Q-001.md; research/Q-018.md.
- Carries: 18 files; Q-008 and Q-018 have no request.
- Card-map rows: :102, :144.
- Form: current.

**ML-F27 · Research memo**
- Told apart by: path `research/Q-<nnn>-memo[-<k>].md`.
- Count: 22 files. Examples: research/Q-001-memo.md; research/Q-018-memo.md.
- Carries: 22 files (Q-018 has memo to memo-5).
- Card-map rows: :102, :145.
- Form: current.

**ML-F28 · Source check with one verdict line and each round's verdict in a fixed sentence**
- Told apart by: path `research/Q-<nnn>-source-check.md` holding `The round's verdict was …` lines.
- Count: 9 files. Examples: research/Q-009-source-check.md; research/Q-017-source-check.md.
- Carries: 9 files (Q-009 to Q-017); 9 verdict lines (5 PASS, 4 FAIL); 26 round sentences (5 PASS, 21 FAIL).
- Rounds: 26 rounds from 35 verdict lines, 9 of them recorder's copies (files: line-1 copy + rounds by round headings 9).
- What it says it reviewed: no `Reviewed:` line in its 9 files.
- Card-map rows: :146, :147. research/Q-017-source-check.md is the card map's own example for :147 ("round 2").
- Form: home-grown: LL-68.

**ML-F29 · Source check with a verdict line per round**
- Told apart by: the same name, no round sentence, several verdict lines.
- Count: 2 files. Examples: research/Q-006-source-check.md; research/Q-008-source-check.md.
- Carries: 2 files (Q-006, Q-008); 5 verdict lines (Q-006 two, Q-008 three). Q-006's line 1 is round 1's FAIL; round 2's PASS is at :86.
- Rounds: 4 rounds from 5 verdict lines, 1 of them recorder's copies (files: a structure named in the entry 1; line-1 copy + rounds by round headings 1).
- What it says it reviewed: no `Reviewed:` line in its 2 files.
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 2 of its files (for example research/Q-006-source-check.md), which the verdict rule reads as malformed.
- Card-map rows: :146, :147.
- Form: home-grown.

**ML-F30 · Source check with one verdict line**
- Told apart by: the same name, one verdict line, or `research/Q-<nnn>-to-Q-<nnn>-source-check-<k>.md`.
- Count: 10 files. Examples: research/Q-001-source-check-2.md; research/Q-007-source-check.md.
- Carries: 10 files (4 PASS, 6 FAIL).
- Rounds: 10 rounds from 10 verdict lines (files: one round per file 10).
- What it says it reviewed: no `Reviewed:` line in its 10 files.
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 3 of its files (for example research/Q-001-source-check-2.md), which the verdict rule reads as malformed.
- Card-map rows: :146, :147.
- Form: current.

**ML-F31 · Confirmation of corrections across questions**
- Told apart by: research/Q-002-to-Q-007-corrections-confirmation.md, one verdict line.
- Count: 1 file. Examples: research/Q-002-to-Q-007-corrections-confirmation.md.
- Carries: Verdict: field. **No field:** which question each part covers beyond prose.
- Rounds: 1 rounds from 1 verdict lines (files: one round per file 1).
- What it says it reviewed: no `Reviewed:` line in its 1 files.
- Card-map rows: :146.
- Form: home-grown.

**ML-F32 · Check of filed library entries**
- Told apart by: path `research/Q-<nnn>-entries-check.md`, one verdict line.
- Count: 4 files. Examples: research/Q-012-entries-check.md; research/Q-016-entries-check.md.
- Carries: 4 files (Q-012, Q-014, Q-015, Q-016).
- Rounds: 4 rounds from 4 verdict lines (files: one round per file 4).
- What it says it reviewed: no `Reviewed:` line in its 4 files.
- Card-map rows: :146, :147, :148.
- Form: home-grown: decisions/questions/P-002-research-stop-2.md and -3.md ruled it.

**ML-F33 · Input reader's findings**
- Told apart by: path `research/Q-<nnn>-input[-<k>].md`, heading `# Input reader's findings …`.
- Count: 9 files. Examples: research/Q-009-input-1.md; research/Q-016-input.md.
- Carries: 9 files. **No field:** verdict.
- Card-map rows: :145.
- Form: current role (the Input reader), named file form home-grown.

**ML-F34 · Session lines**
- Told apart by: path `sessions/chief-of-staff/session_<id>.jsonl`; events start, helper, end, as SD-F51.
- Count: 23 files. Examples: sessions/chief-of-staff/session_01QBwHGHoKws9VC78aWK8zpb.jsonl; sessions/chief-of-staff/session_01QBwHGNSLmSrYQgS6BPjV8p.jsonl.
- Carries: 460 lines: start 29, helper 408, end 23.
- Card-map rows: :175, :176, :177.
- Form: current.

**ML-F35 · Handoff**
- Told apart by: path `docs/handoff/<date>-chief-of-staff[-p002]-<n>.md`.
- Count: 43 files. Examples: docs/handoff/2026-11-01-chief-of-staff-2.md; docs/handoff/2026-11-23-chief-of-staff-p002-23.md.
- Carries: 43 files.
- Card-map rows: :177.
- Form: current.

**ML-F36 · Brief**
- Told apart by: path `docs/briefs/<n>-<role>.md` with no `## Outcome` section.
- Count: 311 files. Examples: docs/briefs/01-critic.md; docs/briefs/99-check-author.md.
- Carries: 311 files; 4 source-checker briefs hold a column-0 `Verdict:` line in their text (191, 192, 214, 215).
- Card-map rows: :127.
- Form: current.

**ML-F37 · Report (a helper's return)**
- Told apart by: path `docs/reports/<date>-<topic>.md`.
- Count: 6 files. Examples: docs/reports/2026-11-03-design-environment-check.md; docs/reports/2026-11-05-e003-harness-return.md.
- Carries: 6 files.
- Card-map rows: :124, :127.
- Form: current.

**ML-F38 · Triage return**
- Told apart by: path `triage/<item>-<…>-round-<k>.md`; `Verdict:` line in 4 (`Verdict: none`).
- Count: 5 files. Examples: triage/P-001-S-001-checks-round-5.md; triage/P-002-brief-round-3.md.
- Carries: 5 files.
- Rounds: 4 rounds from 4 verdict lines (files: one round per file 4).
- What it says it reviewed: no `Reviewed:` line in its 5 files; title names a spec 3.
- Card-map rows: :115, :119, :126, :138.
- Form: current.

**ML-F39 · Spec**
- Told apart by: path `specs/S-<nnn>.md`, `status:` line.
- Count: 2 files. Examples: specs/S-001.md; specs/S-002.md.
- Carries: 2 files (S-001, S-002; S-002 `status: draft`).
- Card-map rows: :116, :120.
- Form: current.

**ML-F40 · Experiment registration**
- Told apart by: path `experiments/E-<nnn>.md`, heading `# Experiment registration — E-<nnn>`.
- Count: 4 files. Examples: experiments/E-001.md; experiments/E-004.md.
- Carries: 4 files.
- Card-map rows: :151.
- Form: current.

**ML-F41 · Experiment result in the code folder**
- Told apart by: src/E-001/RESULT.md, lines `experiment: … spec: … run by: … date: …` and `status: …`.
- Count: 1 file. Examples: src/E-001/RESULT.md.
- Carries: Run by, date, status: fields. **No field:** a verdict line.
- Card-map rows: :152, :153, :154, :155.
- Form: home-grown: the model's place is docs/handover/experiments/ (template only here).

**ML-F42 · Project plan**
- Told apart by: docs/PROJECT.md and docs/projects/P-002.md.
- Count: 2 files. Examples: docs/PROJECT.md; docs/projects/P-002.md.
- Carries: Milestones, value target, stop rule: sections.
- Card-map rows: :101, :103, :157, :160, :161, :179, :180, :181.
- Form: current.

**ML-F43 · Brief with its outcome**
- Told apart by: path `docs/briefs/<n>-<role>.md` holding a `## Outcome` section.
- Count: 40 files. Examples: docs/briefs/129-critic.md; docs/briefs/237-source-checker.md.
- Carries: 40 briefs (129 to 237); outcome lines `Verdict: PASS|FAIL (<review file>, round <k>)` or `PASS|FAIL (…)`: 15 PASS, 25 FAIL. Round and review file: in the bracket.
- Card-map rows: :114, :115, :117, :118, :122, :146, :147.
- Form: home-grown.

**ML-F44 · Digest**
- Told apart by: docs/DIGEST.md and `digest/<scope>.md`, generated.
- Count: 4 files. Examples: digest/p-001.md; docs/DIGEST.md.
- Card-map rows: :185.
- Form: current.

**ML-F45 · A check of a spec told by its `Reviewed:` line**
- Told apart by: path `reviews/<folder>/critic.md` (folder not a PR number or `S-<nnn>`), line 1 `Verdict:` and line 2 `Reviewed: specs/S-<nnn>.md …` (as changed or corrected by a brief, with its commit).
- Count: 10 files. Examples: reviews/Q-018-rules-2/critic.md; reviews/S-002-rulings/critic.md.
- Carries: 10 files (reviews/S-002-rulings/ and -2 to -7; reviews/Q-018-rules/, -2, -3), 12 verdict lines, 12 rounds: S-002-rulings to -6 FAIL six times in a row, -7 PASS; Q-018-rules-2 and -3 PASS; reviews/Q-018-rules/critic.md holds its latest round at :1 (PASS) and two earlier rounds under `## Earlier round (brief <n>)` headings, each as a line `FAIL, on specs/S-002.md as corrected by brief <n> …` (:8-:9, :11-:12). 8 FAIL, 4 PASS, all on specs/S-002.md; S-002-rulings-3 to -7 also name experiments/E-004.md. Spec, brief and commit: the `Reviewed:` line. Each round's verbatim return is a kept-apart file beside it (ML-F23). **No field:** date, the round number in the spec's own count (the spec's plan review is reviews/S-002/plan.md, ML-F21).
- Rounds: 12 rounds from 12 verdict lines (files: a structure named in the entry 1; one round per file 9).
- What it says it reviewed: `Reviewed:` line in 10 of 10 (commit 10, experiment 5, research 1, spec 10).
- Card-map rows: :117, :118, :119, :122, :151, :156. Rows :151 and :156 for the five that name experiments/E-004.md. In revision 2 these were in ML-F19 and ML-F20, under no spec-review row.
- Form: home-grown: a check of a spec filed in a folder named for a ruling or a research step.

### Personal-Org-Operating-Model

**PO-F01 · Ledger entries**
- Told apart by: docs/LEDGER.md, entries `## L-<nnnn> — …` with `date:`, `type:`, `supersedes:`, `scope:`, `expires:`, `asked:`, `decision:`, `licenses_next:`, `decided_by:`, `proposed_by:`, `reversibility:`.
- Count: 1 file. Examples: docs/LEDGER.md.
- Carries: 169 entries: `type: ruling` 138, `reading` 21, `predeclaration` 3, `rule-experiment` 3, `correction` 3, `incident` 1. Who, date, type, supersession, expiry: fields.
- Card-map rows: :116, :120, :121, :139, :165, :174, :184, :187, :189. The project's main ruling record: it has no decisions/ folder and no queue/.
- Form: current: the model's ledger form (this repository holds the model).

**PO-F02 · Lessons table**
- Told apart by: docs/LESSONS.md, a table `| ID | Date | Seen in | What was off | Why it matters | Route / status |`, rows `LL-<nnn>`.
- Count: 1 file. Examples: docs/LESSONS.md.
- Carries: 60 rows. Date, place seen, status: columns.
- Card-map rows: none. No card-map row names a lessons log.
- Form: home-grown: the owner's instruction recorded as L-0116 (the file's opening lines).

**PO-F03 · Open owner question**
- Told apart by: path `questions/Q-<nnn>-<topic>.md`; `Milestone:` and a line `DEFAULT: … TIMEOUT: …`.
- Count: 3 files. Examples: questions/Q-033-approve-s041.md; questions/Q-035-approve-s042.md.
- Carries: 3 files (Q-033 to Q-035), each an approval of a spec. Milestone, default, timeout: fields.
- Card-map rows: :162, :163.
- Form: current: questions/_TEMPLATE.md of the model (S-033).

**PO-F04 · The owner's answer to a filed question**
- Told apart by: path `reviews/<spec>/_owner-answer-q<nnn>.md`, heading `# <spec>: the owner's answer to Q-<nnn>, verbatim (<date>, in the session)`.
- Count: 10 files. Examples: reviews/S-035/_owner-answer-q026.md; reviews/S-042/_owner-answer-q035.md.
- Carries: 10 files. Question and date: heading words (fixed shape). **No field:** a `Ruling:` line.
- Card-map rows: :139, :162, :165. Two answer stop cards (S-035's Q-026, Q-027, by their headings).
- Form: home-grown: the model's place is decisions/questions/<name>.md (AGENTS.md §5, S-033); this repository has no decisions/ folder.

**PO-F05 · The owner's answers collected for a spec or ledger entry**
- Told apart by: path `reviews/<spec|L-nnnn>/_owner-answers[-<date>].md`, heading `# … the owner's answers …, verbatim`.
- Count: 16 files. Examples: reviews/L-0159/_owner-answers-2026-11-18.md; reviews/S-035/_owner-answers.md.
- Carries: 16 files; dated sections `## <date>, …` in 5. **No field:** ruling per answer.
- Card-map rows: :162, :165, :168.
- Form: home-grown.

**PO-F06 · The owner's choice at a stop or after a failed confirmation**
- Told apart by: path `reviews/<spec>/_owner-answer-<topic>.md`, topic not `q<nnn>` (stop, confirm-fail, ci-correction-and-n1).
- Count: 3 files. Examples: reviews/S-039/_owner-answer-confirm-fail.md; reviews/S-041/_owner-answer-ci-correction-and-n1.md.
- Carries: 3 files. **No field:** decision word.
- Card-map rows: :139, :165.
- Form: home-grown.

**PO-F07 · The owner's instruction kept verbatim**
- Told apart by: path `reviews/<spec|L-nnnn>/_owner-instruction-<date>.md`.
- Count: 2 files. Examples: reviews/L-0164/_owner-instruction-2026-11-30.md; reviews/S-037/_owner-instruction-2026-11-05.md.
- Carries: 2 files. Date: name.
- Card-map rows: :165.
- Form: home-grown.

**PO-F08 · Verdict file, one verdict line**
- Told apart by: path `reviews/<PR>/<reviewer|owner>.md` or `reviews/S-<nnn>/reviewer.md`, one column-0 `Verdict:`.
- Count: 65 files. Examples: reviews/1/owner.md; reviews/S-004/reviewer.md.
- Carries: 65 files (63 PASS, 2 FAIL), one round of record each. What it reviewed: a `Reviewed:` line in 29 (a commit in 26, a pull request in 16, a spec in 9). `Reviewer:` line in 20. Earlier rounds kept below the verdict line in other spellings: a heading `## Round 1: FAIL at f7044c7` (reviews/26/reviewer.md:12), `## Round 1 (a6b4f40): Verdict FAIL. …` (reviews/24/reviewer.md:77), a label line `Round 1 at 6159677: FAIL.` (reviews/21/reviewer.md:5), a table row `| Verdict | FAIL (B1) | PASS |` (reviews/27/reviewer.md:14).
- Rounds: 65 rounds from 65 verdict lines (files: one round per file 64; rounds by round headings 1).
- What it says it reviewed: `Reviewed:` line in 29 of 65 (commit 26, pull request 16, spec 9); title names a spec 2, a stage or step 1.
- Card-map rows: :131, :132, :134.
- Form: current.

**PO-F09 · Pull request rounds kept apart**
- Told apart by: path `reviews/<PR>/_reviewer-(round<k>|r<k>|s<nnn>)[-verbatim].md`, `_reviewer-verbatim.md` or `_review-r<k>-verbatim.md`.
- Count: 22 files. Examples: reviews/1/_reviewer-round4-verbatim.md; reviews/66/_reviewer-round1.md.
- Carries: 22 files: 21 with a column-0 `Verdict:` (6 PASS, 15 FAIL; reviews/1/_reviewer-round4-verbatim.md also has a bold `**Verdict: PASS**`), reviews/12/_reviewer-verbatim.md none in any spelling (its first line says the PASS line is kept in reviews/12/reviewer.md). Titles name "the Reviewer's verdict, round <k>" (7) without a verdict word.
- Rounds: 21 rounds from 22 verdict lines, 1 of them recorder's copies (files: line-1 copy + one round per file 1; one round per file 20).
- What it says it reviewed: `Reviewed:` line in 4 of 22 (commit 4); title names a commit 4, a pull request 13, a research 4, a spec 2.
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 4 of its files (for example reviews/1/_reviewer-round4-verbatim.md), which the verdict rule reads as malformed.
- Card-map rows: :131, :132.
- Form: home-grown (`_` files).

**PO-F10 · The Orchestrator's dispatch brief to the Reviewer**
- Told apart by: path `reviews/<PR>/_reviewer-brief[-round<k>|-s<nnn>].md`, title `# Review — PR <n> …` or `# Review round 2 — PR <n> …`, opening "You did not write this. Your job is to REFUTE it."
- Count: 5 files. Examples: reviews/3/_reviewer-brief-s004.md; reviews/5/_reviewer-brief.md.
- Carries: 5 files (reviews/3/_reviewer-brief-s004.md, 4/_reviewer-brief.md, 4/_reviewer-brief-round2.md, 5/_reviewer-brief.md, 5/_reviewer-brief-round2.md). PR and round: title. A template line `Verdict: PASS | FAIL with evidence per item …` (:27, :18, :17, :21, :17), which is no verdict. **No field:** a verdict.
- Card-map rows: none. No card-map row's record is a dispatch brief; the rounds they start are PO-F08's and PO-F09's. In revision 1 these were told as reviews of a brief.
- Form: older (reviews/3/ to 5/, before v3).

**PO-F11 · Adoption review**
- Told apart by: path `reviews/<PR>/_adoption-review-<n>.md`.
- Count: 2 files. Examples: reviews/8/_adoption-review-1.md; reviews/8/_adoption-review-2.md.
- Carries: 2 files (reviews/8/), one verdict line each (words after the verdict word in both).
- Rounds: 2 rounds from 2 verdict lines (files: one round per file 2).
- What it says it reviewed: no `Reviewed:` line in its 2 files; title names a pull request 2.
- Card-map rows: :184.
- Form: older.

**PO-F12 · Plan-review round under the older name, one verdict line**
- Told apart by: path `reviews/<PR|spec>/_plan-review-s<nnn>[r]-round<k>-verbatim.md`, one column-0 `Verdict:`.
- Count: 43 files. Examples: reviews/7/_plan-review-s007-round1-verbatim.md; reviews/S-031/_plan-review-s031-round3-verbatim.md.
- Carries: 43 files, one round each (one gives its verdict twice, below) (reviews/7/ 2, S-022 2, S-023 10, S-024 7, S-025 3, S-026 5, S-027 1, S-028 3, S-029 4, S-030 3, S-031 3): 17 PASS, 26 FAIL. reviews/S-023/_plan-review-s023-round9-verbatim.md gives its one FAIL twice (bold :3, column-0 :129). Spec and round: name; a `Reviewed: specs/…` line in 2 (reviews/S-026/ rounds 1 and 2) and the spec in 25 titles. `Reviewer:` in 19.
- Rounds: 43 rounds from 44 verdict lines, 1 of them recorder's copies (files: a structure named in the entry 1; one round per file 39; rounds by round headings 3).
- What it says it reviewed: `Reviewed:` line in 2 of 43 (commit 2, spec 2); title names a commit 1, a pull request 2, a spec 25.
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 3 of its files (for example reviews/S-023/_plan-review-s023-round10-verbatim.md), which the verdict rule reads as malformed.
- Card-map rows: :117, :118, :119.
- Form: older: the spec number in the name, superseded by `_plan-review-round<k>-verbatim.md` from S-032 (PO-F15).

**PO-F13 · Plan-review round under the older name, several verdict lines**
- Told apart by: the same name with two or more column-0 `Verdict:` lines.
- Count: 11 files. Examples: reviews/S-022/_plan-review-s022-round3-verbatim.md; reviews/S-024/_plan-review-s024-round6-verbatim.md.
- Carries: 11 files (S-022 2, S-023 5, S-024 4); 22 verdict lines (4 PASS, 18 FAIL), two per file. 10 are joint reviews of two specs, each part under a `# S-<nnn>, round <k>` heading, each file kept under both specs' folders (S-017 open question 25 (d)); reviews/S-022/_plan-review-s022-round5-verbatim.md gives one round's PASS twice (:5, :79). Round 3 FAIL in 2 (S-022 round 3, kept also as S-023 round 3).
- Rounds: 17 rounds from 22 verdict lines, 1 of them recorder's copies, 4 files in several parts (8 parts) (files: line-1 copy + rounds by round headings 1; parts (several things) 4; rounds by round headings 6).
- What it says it reviewed: no `Reviewed:` line in its 11 files; title names a spec 3.
- Card-map rows: :117, :118, :119.
- Form: older.

**PO-F14 · Plan-review round under the older name, upper-case, joint or no verdict line**
- Told apart by: the same name with no column-0 `Verdict:`.
- Count: 27 files. Examples: reviews/7/_plan-review-s009-round1-verbatim.md; reviews/S-024/_plan-review-s024-round7-verbatim.md.
- Carries: 27 files: 21 with `VERDICT: PASS|FAIL` (20 in reviews/7/, 1 in reviews/S-022/; 3 PASS, 18 FAIL); 4 with `ROUND <k> VERDICT: FAIL` (reviews/7/ S-012 rounds 2 and 3, S-014 rounds 2 and 3, :5); 2 with joint lines `Verdict (S-<nnn> draft <k>): PASS`, two per file (S-023 round 8, S-024 round 7). Round 3 FAIL in 6 (reviews/7/ S-012, S-012r, S-013, S-014, S-015, S-016). Titles name the verdict without a verdict word in 6.
- Rounds: 27 rounds from 29 verdict lines, 2 files in several parts (4 parts) (files: one round per file 25; parts (several things) 2).
- What it says it reviewed: no `Reviewed:` line in its 27 files; title names a spec 25.
- Card-map rows: :117, :118, :119.
- Form: older: reviews/7/ holds S-007 to S-016, built under v2.5.1's process (docs/sprints/m1.4-v3-build.md).

**PO-F15 · Plan-review round, current name**
- Told apart by: path `reviews/S-<nnn>/_[draft<k>-]plan-review-(round<k>|confirm)-verbatim.md`, one verdict line.
- Count: 33 files. Examples: reviews/S-032/_plan-review-round1-verbatim.md; reviews/S-042/_plan-review-round3-verbatim.md.
- Carries: 33 files (S-032 to S-042): 10 PASS, 23 FAIL.
- Rounds: 33 rounds from 33 verdict lines (files: one round per file 33).
- What it says it reviewed: no `Reviewed:` line in its 33 files; title names a commit 11, a spec 23.
- Card-map rows: :117, :118, :119.
- Form: home-grown name, the current practice of this repository (no `reviews/<spec>/plan.md` here).

**PO-F16 · Build-review round, current name**
- Told apart by: path `reviews/S-<nnn>/_build-review-round<k>-verbatim.md`, one verdict line.
- Count: 14 files. Examples: reviews/S-032/_build-review-round1-verbatim.md; reviews/S-042/_build-review-round1-verbatim.md.
- Carries: 14 files (9 PASS, 5 FAIL).
- Rounds: 14 rounds from 14 verdict lines (files: one round per file 14).
- What it says it reviewed: `Reviewed:` line in 1 of 14 (commit 1); title names a commit 3, a spec 7.
- Card-map rows: :131, :132.
- Form: home-grown name, current practice.

**PO-F17 · Build review under the older name**
- Told apart by: path `reviews/<PR>/_build-review-s<nnn>[-round<k>][-verbatim].md`.
- Count: 10 files. Examples: reviews/7/_build-review-s007-verbatim.md; reviews/7/_build-review-s016.md.
- Carries: 10 files (reviews/7/): 8 with `VERDICT:` (6 PASS, 2 FAIL), 1 with `Verdict:` PASS, 1 with `ROUND 2 RE-REVIEW — VERDICT: PASS` (reviews/7/_build-review-s009-round2-verbatim.md:5).
- Rounds: 10 rounds from 10 verdict lines (files: one round per file 10).
- What it says it reviewed: no `Reviewed:` line in its 10 files; title names a spec 10.
- Card-map rows: :131, :132.
- Form: older.

**PO-F18 · Confirmation review**
- Told apart by: path `reviews/<folder>/_confirmation-review[-s<nnn>[-<n>]][-verbatim].md`.
- Count: 9 files. Examples: reviews/7/_confirmation-review-s012.md; reviews/S-035/_confirmation-review-verbatim.md.
- Carries: 9 files: 7 `VERDICT:` (4 PASS, 3 FAIL), 2 `Verdict:` FAIL.
- Rounds: 9 rounds from 9 verdict lines (files: one round per file 9).
- What it says it reviewed: no `Reviewed:` line in its 9 files; title names a spec 8.
- Card-map rows: :117, :118.
- Form: older (reviews/7/) and current practice (S-004, S-035).

**PO-F19 · Proof-run review**
- Told apart by: path `reviews/<PR>/_review-s<nnn>-proof-<topic>.md`.
- Count: 9 files. Examples: reviews/7/_review-s015-proof-bash-diag.md; reviews/7/_review-s015-proof-start.md.
- Carries: 9 files (reviews/7/, S-015), `VERDICT:` (5 PASS, 4 FAIL).
- Rounds: 9 rounds from 9 verdict lines (files: one round per file 9).
- What it says it reviewed: no `Reviewed:` line in its 9 files.
- Card-map rows: :128.
- Form: older.

**PO-F20 · Triage return kept in a spec folder**
- Told apart by: path `reviews/S-<nnn>/_triage-<topic>-verbatim.md`.
- Count: 3 files. Examples: reviews/S-029/_triage-plan-stop-rule-verbatim.md; reviews/S-035/_triage-round3-verbatim.md.
- Carries: 3 files: reviews/S-029/_triage-plan-stop-rule-verbatim.md:1 `Verdict: GAP`; the two in S-035 carry none in any spelling.
- Rounds: 1 rounds from 1 verdict lines (files: one round per file 1).
- What it says it reviewed: no `Reviewed:` line in its 3 files; title names a spec 2.
- Card-map rows: :119, :138.
- Form: home-grown: the model's place is triage/ (no triage/ folder here).

**PO-F21 · Other working records in a spec folder**
- Told apart by: reviews/S-024/_gap-check-after-approval-verbatim.md, S-028/_plan-review-s028-round2-note.md, S-032/_merge-check.md, S-034/_source-check-github-facts-verbatim.md, `reviews/S-<nnn>/_orchestrator-<topic>.md` (3).
- Count: 7 files. Examples: reviews/S-024/_gap-check-after-approval-verbatim.md; reviews/S-042/_orchestrator-full-suite.md.
- Carries: 7 files, no verdict line.
- Card-map rows: :128, :146. S-034's source check of GitHub facts is a source check with a table column `Verdict`, not a research question's.
- Form: home-grown.

**PO-F22 · Brief**
- Told apart by: path `docs/briefs/<s-nnn|adopt-v3…>.md`, heading `# Brief — …`.
- Count: 30 files. Examples: docs/briefs/adopt-v3-stamp.md; docs/briefs/s-042.md.
- Carries: 30 files.
- Card-map rows: :127.
- Form: current.

**PO-F23 · Report (a builder's return)**
- Told apart by: path `docs/reports/<s-nnn>.md`, heading `# Report — …`.
- Count: 16 files. Examples: docs/reports/s-004.md; docs/reports/s-042.md.
- Carries: 16 files.
- Card-map rows: :127.
- Form: current.

**PO-F24 · Spec**
- Told apart by: path `specs/S-<nnn>-<topic>.md`, `status:` line.
- Count: 41 files. Examples: specs/S-001-governance-tools.md; specs/S-042-recorded-apart-from-proxy.md.
- Carries: 41 files.
- Card-map rows: :116, :120, :121.
- Form: current.

**PO-F25 · Sprint records**
- Told apart by: docs/sprints/PROGRESS.md (dated entries `## <date> — m<x.y> … — PASSED`), SPRINT_PLAN.md, `docs/sprints/m<x.y>-<topic>.md` (`status:`, `workstream:`, `scope:`).
- Count: 6 files. Examples: docs/sprints/PROGRESS.md; docs/sprints/m1.4-v3-build.md.
- Carries: 6 files. **No field:** milestone.
- Card-map rows: :157.
- Form: older: sprints under v2.5.1's process.

**PO-F26 · Trial request and result**
- Told apart by: path `docs/trials/<topic>-request.md` or `-result.md`, lines `run: …` and `conclusion: …`; docs/trials/action-pins.md.
- Count: 5 files. Examples: docs/trials/action-pins.md; docs/trials/scrub-proof-result.md.
- Carries: 5 files.
- Card-map rows: none. No card-map row draws a workflow trial; see Open for S-018.
- Form: home-grown.

**PO-F27 · Releases**
- Told apart by: CHANGELOG.md (headings `## <version> — <date>`) and VERSION.
- Count: 2 files. Examples: CHANGELOG.md; VERSION.
- Carries: Version and date: heading.
- Card-map rows: :184.
- Form: current.

**PO-F28 · Research write-ups without a question file**
- Told apart by: path `docs/research/<nnn>_<topic>.md`.
- Count: 4 files. Examples: docs/research/001_external-review-v2.3.md; docs/research/003_spike-pre-push-hook.md.
- Carries: 4 files.
- Card-map rows: :145.
- Form: older: no research/Q-<nnn>.md form here.

**PO-F29 · Digest**
- Told apart by: docs/DIGEST.md and `digest/<scope>.md`, generated.
- Count: 3 files. Examples: digest/model.md; docs/DIGEST.md.
- Card-map rows: :185.
- Form: current.

**PO-F30 · Build-review returns kept under a brief's name**
- Told apart by: path `reviews/<PR>/_reviewer-brief<k>-verbatim.md`: the Reviewer's return on one part (brief) of a build.
- Count: 2 files. Examples: reviews/2/_reviewer-brief1-verbatim.md; reviews/2/_reviewer-brief2-verbatim.md.
- Carries: 2 files (reviews/2/_reviewer-brief1-verbatim.md, -brief2-), one column-0 `Verdict:` each (2 PASS), on parts of S-003's build (:1-:6). **No field:** spec, beyond heading words.
- Rounds: 2 rounds from 2 verdict lines (files: one round per file 2).
- What it says it reviewed: no `Reviewed:` line in its 2 files.
- Mid-line `Verdict:`: a later line quotes `Verdict:` mid-line in 1 of its files (for example reviews/2/_reviewer-brief2-verbatim.md), which the verdict rule reads as malformed.
- Card-map rows: :131, :132. In revision 1 these were told as reviews of a brief.
- Form: older.

### portfolio

**PF-F01 · Idea log**
- Told apart by: ideas/IDEAS.md, dated sections `## <date> — <idea>` with a line `state: …`.
- Count: 1 file. Examples: ideas/IDEAS.md.
- Carries: State and date: fields.
- Card-map rows: :99. The card map's :99 names the idea log here as a missing record for the desk.
- Form: current: PO portfolio-template/ideas/IDEAS.md.

**PF-F02 · Kickoff note**
- Told apart by: path `ideas/KICKOFF-<topic>.md`, heading `# Starting a session: …`.
- Count: 3 files. Examples: ideas/KICKOFF-cutting-edge.md; ideas/KICKOFF-timeline.md.
- Carries: 3 files.
- Card-map rows: none. No card-map row names a kickoff note.
- Form: home-grown.

**PF-F03 · Next-session note**
- Told apart by: ideas/NEXT-SESSION.md.
- Count: 1 file. Examples: ideas/NEXT-SESSION.md.
- Carries: 1 file.
- Card-map rows: none. No card-map row names it.
- Form: home-grown.

**PF-F04 · Library fact**
- Told apart by: path `library/facts/Q-<nnn>-<id>.md`, fields `type: fact`, `grade:`, `checked_on:`, `shelf_life:`, `topics:` and a `Project:` line.
- Count: 308 files. Examples: library/facts/Q-002-F-b.md; library/facts/Q-016-9.md.
- Carries: 308 entries, from Model-Lab research (Q-002 to Q-016, by name and `Project:` line).
- Card-map rows: :148, :188.
- Form: current: Operating model §6 (D-031); the portfolio holds the library.

**PF-F05 · Library pattern**
- Told apart by: path `library/patterns/Q-<nnn>-<id>.md`.
- Count: 35 files. Examples: library/patterns/Q-002-P-a.md; library/patterns/Q-016-P25.md.
- Carries: 35 entries.
- Card-map rows: :148.
- Form: current.

## One file, several things reviewed

Swept: every file in a record form with two or more verdicts in any spelling, each verdict joined to the nearest heading above it that names a step, stage, spec, question or experiment; a file is listed when its verdicts fall under two or more such subjects. Each file found was then read by its headings. Files whose verdicts are rounds of one subject (for example SD-F20's pull request files, ML-F17's and ML-F21's rounds) are not listed.

| File | Form | Parts (heading or label, verdict, line) |
|---|---|---|
| reviews/M3D/_stage-2-review-r2-verbatim.md (Service-Desk) | SD-F76 | stage 2 confirmation PASS :10; stage 6a round 2 PASS :25; stage 6b PASS :47 |
| reviews/M3D/_stage-4-review-r2-verbatim.md | SD-F76 | stage 4 round 2 PASS :11; stage 5 PASS :42 |
| reviews/M3D/_stage-4-review-r3-verbatim.md | SD-F76 | stage 4 PASS :10; stage 6a confirmation FAIL :45 |
| reviews/M3D/_stage-3-4-5-design-r1-verbatim.md | SD-F76 | stage 3 PASS :22; stage 4 FAIL :62; stage 5 PASS :108 |
| reviews/M3D/_stage-6a-design-r2-verbatim.md | SD-F76 | stage 6a round 2 FAIL :37; stage 7 `not given yet` :74 |
| reviews/M3D/_stage-6a-design-r3-verbatim.md | SD-F76 | stage 6a round 3 PASS :27; stage 7 PASS :41 |
| reviews/P-002-route-asks/_critic-r1-verbatim.md and -r2- | SD-F31 | `Verdict (P-002-route):` and `Verdict (P-002-follow-ups):`, :1-:2 of each |
| reviews/P-004-widget-next-step/_critic-r2-verbatim.md | SD-F77 | P-004-widget-next-step.md FAIL :15; P-004-result-spec.md :56 |
| reviews/P-004-widget-next-step/_critic-r3-verbatim.md | SD-F77 | P-004-widget-next-step.md :16; P-004-result-spec.md :50 |
| decisions/questions/P-001-milestones-adoption-critic-1.md | SD-F13 | the file's FAIL :1, then eight milestone lines each with a verdict word starting its paragraph (`FAIL.` :5, :9, :13, :29; `PASS.` :17, :33; `FAIL on phase.` :21; `PASS, with one challenge.` :25); rows :160, :161 |
| reviews/P-003-standard-lines/_critic-r2-verbatim.md | SD-F30 | the question's cold reading PASS :5; `## The Design-3 line after note 7 was applied: the Critic's line check` PASS :56 |
| reviews/S-014/_plan-rounds-1-5.md | SD-F24 | rounds 1 to 3 on specs/S-013.md, rounds 4 and 5 on specs/S-014.md (one spec renumbered) |
| reviews/E-001/critic.md and reviews/E-002/critic.md (Model-Lab) | ML-F18 | per round a verdict line, then `E-001: …` and `E-002: …` (:6-:8, :78-:80, :119-:121) |
| reviews/P-001-shortlist/critic.md | ML-F18 | round 1 FAIL :6, then seven questions each with a heading verdict `### <question>.md: FAIL (…)` :12-:54 |
| reviews/P-001-design-gate-asks/_critic-r1-verbatim.md and -r2- | ML-F23 | the round's verdict :5, then four questions each with a label line `<question>: PASS` or `FAIL` :9-:34 |
| reviews/S-022/_plan-review-s022-round3-verbatim.md, reviews/S-023/_plan-review-s023-round3- to -round7-, reviews/S-024/_plan-review-s024-round3- to -round6- (Personal-Org-Operating-Model, 10 files) | PO-F13 | two parts, `# S-<nnn>, round <k>`, each with its verdict line under a sub-heading; each review kept under both specs' folders |
| reviews/S-023/_plan-review-s023-round8-verbatim.md and reviews/S-024/_plan-review-s024-round7-verbatim.md | PO-F14 | `Verdict (S-024 draft 7): PASS` and `Verdict (S-023 draft 8): PASS`, twice each |

Files holding two or more verdict lines, now given as rounds (see "Rounds and verdict lines"): SD-F35 none; SD-F37 none; SD-F76 4 hold two parts and 2 hold three; SD-F21 10 hold two lines, of which 8 are one round and its copy and 2 are two rounds; SD-F13 1 (one round and its copy); SD-F20 52 (each a line-1 copy above 1 to 5 rounds); SD-F25 one each of two, three, four; ML-F18 4 two, 16 three, 7 four, 2 five; ML-F29 1 two, 1 three; PO-F13 11 two; PO-F14 2 two (joint); PO-F12 1 two (one FAIL given twice); PO-F09 1 two (column-0 and bold PASS).

## What each file is

Checked for every form and every not-drawn group, by sweeping the whole listing:
- **Briefs filed as reviews.** Every file under reviews/ in the four projects was searched in its first 25 lines for a dispatch brief's opening ("You did not write this", "Your job is", "You are the …", "Work only from", a `# Brief` title). Found: the five Personal-Org-Operating-Model files now in PO-F10. Their two neighbours named `_reviewer-brief<k>-verbatim.md` are returns (PO-F30). No other review folder holds a brief; the session-runner control records (SD-F40) hold the brief they dispatched in a `brief` field and are told as control records.
- **Records in not-drawn groups.** Every file of every not-drawn group was searched for a verdict in any spelling, a `Ruling:` or `Decision:` line, and "the owner's words", "verbatim" or "the owner chose|picked|answered|said|ruled". Moved to forms: reviews/P-005-E2/_README.md (SD-F41), docs/design/references/README.md (SD-F66), status/processed.json (SD-F79). Left, with why: tests/desk/fixtures/ (155 files with a verdict, ruling or decision line: copies of records made as test data, SD-N01); .claude/agents/*.md and governance/ (template verdict lines in charters, SD-N02, ML-N02, PO-N02); the templates (PO-N03) and archived or proposed model texts (PO-N04); docs/design/ pages that quote the owner as the reason for a design choice (SD-N06); portfolio ideas/basis/ (example lines in background pages, PF-N01); Model-Lab's docs/design/references/README.md (the unfilled template, ML-N04).
- **Templates.** Each file in a template group was checked for filled-in content: none is filled but the README above. docs/sprints/ of Service-Desk and Model-Lab, and Model-Lab's IMPROVEMENT_REGISTER.md and CHECKPOINT.md, hold the template's text only.
- **Forms.** Each form's members were checked against its name by the sweeps above: the briefs forms (SD-F53, ML-F36, ML-F43, PO-F22) hold template verdict lines in instructions, which the spelling table counts as such, not as verdicts; ML-F43's outcome lines are the only verdict lines in a briefs form. No other form holds files of another kind.

**Dates and times in headings** (the class behind BI), swept over every record form: a heading holding a date (`yyyy-mm-dd`) or a dispatch or return time appears in SD-F04 6, SD-F12 5, SD-F13 1, SD-F20 1, SD-F22 3, SD-F23 1, SD-F24 2, SD-F25 3, SD-F26 2, SD-F29 6, SD-F32 7, SD-F35 2, SD-F43 13, SD-F52 4, SD-F56 3, SD-F61 1, SD-F66 12, SD-F70 1, SD-F71 2, SD-F72 2, SD-F74 2; ML-F08 1, ML-F10 14, ML-F11 6, ML-F17 1, ML-F21 2, ML-F27 17, ML-F28 1, ML-F35 4, ML-F36 6, ML-F37 1; PO-F04 10, PO-F05 15, PO-F06 1, PO-F07 1, PO-F21 2, PO-F24 3, PO-F25 1, PO-F27 1, PO-F28 1; PF-F01 1, PF-F04 9 (files). Where an entry says "no field: date", the date may still sit in such a heading.

## Not a record the design draws

Each group: its files by pattern, the count, and why no card-map row draws them. The exact patterns are in the self-check's group table.

| Group | What | Files | Why not drawn |
|---|---|---|---|
| SD-N01 | src/** and tests/** | 777 | The desk's code (src/, 127: 114 text files and 13 fonts and icons) and tests (tests/, 650), including test fixtures that copy record forms (tests/desk/fixtures/); fixtures are test data, not this project's records. |
| SD-N02 | .claude/, .github/, governance/, .gitignore, AGENTS.md, CLAUDE.md, README.md | 79 | Charters, workflows, scripts and governance configuration; no event. |
| SD-N03 | templates and unfilled forms (`_<NAME>.md`, docs/sprints/ (3, the template unfilled: `# m1.1 — <name>`), docs/checkpoints/.gitkeep, docs/projects/README.md, docs/users/_PROFILE.md) | 18 | Blank forms. |
| SD-N04 | README.md of decisions/, queue/, status/, reviews/, intake/requests/, docs/briefs/, docs/reports/ | 7 | Folder notes; reviews/README.md holds a sample verdict line and no review. |
| SD-N05 | docs/GLOSSARY.md, MISSION.md, SCOPE.md, SETUP.md, docs/audit/CLAIMS_REGISTER.md, docs/playbooks/, docs/workflows/ | 7 | Standing documents; no event. |
| SD-N06 | docs/design/** but the design audits (SD-F74), the owner's-words references and their README (SD-F66) and the record asks (SD-F67) | 1,530 | The design's own pages: mockups, builds, screens, pictures, the component library, the card map, research for the design. Some quote the owner's words as the reason for a design choice (for example docs/design/mockups/TIMELINE-CURRENT.md); the owner's rulings on the design are SD-F09's and SD-F66's. |
| SD-N07 | status/merge-gate.json, plan.json | 2 | The Orchestrator's working state, empty on main (`{"attempts": {}}`, `{"entries": []}`). |
| SD-N08 | checks/S-009/ | 2 | Review rubrics (checks), not results. |
| SD-N09 | intake/v6/ | 3 | The data and script behind the one value-check line (SD-F64). |
| SD-N10 | reviews/HD1/_hd1-shots-run-15e8503.log, reviews/P-003-critic-pack-cap/measure.py and measure.txt, reviews/S-009/baseline/ | 5 | A screenshot run's log, a measuring script and its output, a baseline's data. |
| ML-N01 | src/** and tests/** but src/E-001/RESULT.md, src/E-003/records/built/ and src/E-001/runs_step2.tsv | 92 | Experiment harness code, its briefs and replay outputs, transcripts, tests. |
| ML-N02 | .claude/, .github/, governance/, .gitignore, AGENTS.md, CLAUDE.md, README.md | 47 | Charters and configuration (governance/OPERATING_MODEL_VERSION is cited as the version, not drawn). |
| ML-N03 | templates and unfilled forms (`_<NAME>.md`, docs/sprints/ (3, unfilled), docs/checkpoints/.gitkeep, docs/projects/README.md, docs/users/_PROFILE.md) | 18 | Blank forms. |
| ML-N04 | README.md of decisions/, queue/, status/, reviews/, intake/requests/, docs/briefs/, docs/reports/, docs/design/references/ | 8 | Folder notes; docs/design/references/README.md is the unfilled template (its entries are `<…>` placeholders). queue/ and status/ hold nothing else: Model-Lab keeps no cards and no status files. |
| ML-N05 | docs/IMPROVEMENT_REGISTER.md, CHECKPOINT.md, GLOSSARY.md, MISSION.md, SCOPE.md, SETUP.md, docs/audit/CLAIMS_REGISTER.md, docs/playbooks/, docs/design/JOIN_UP_REVIEW.md | 9 | Standing documents and two unfilled templates (IMPROVEMENT_REGISTER.md and CHECKPOINT.md hold the template's rows only). |
| ML-N06 | research/Q-017-extract/, research/Q-018-extract/, research/Q-017-extract-sample.md | 37 | Research data and the scripts that made it. |
| ML-N07 | experiments/E-003/, experiments/E-004/ | 9 | An experiment's change texts, scripts and their output, frozen with its registration (ML-F40). |
| PO-N01 | tools/, tests/, scripts/, `*.py` under reviews/S-035/ and docs/research/ | 87 | The model's tools, tests and prototype scripts. |
| PO-N02 | .claude/, .github/, governance/, .gitignore, AGENTS.md, CLAUDE.md, README.md, OPERATING_MODEL.md | 14 | The model itself and configuration. |
| PO-N03 | template/, template-v3/, portfolio-template/ | 93 | Templates for new projects; their sample lines are blanks. |
| PO-N04 | docs/archive/, docs/proposals/, docs/briefs/README.md, docs/reports/README.md | 13 | Archived and proposed versions of the model, folder notes. |
| PF-N01 | ideas/basis/, library/README.md, library/facts/_TEMPLATE.md, library/patterns/_TEMPLATE.md | 13 | Background pages for the timeline idea and blank forms. |

No group holds a record: where a folder held both (docs/design/, src/ of Model-Lab, reviews/ folders with logs or scripts, intake/, status/), the records are split out as forms (SD-F66, SD-F67, SD-F74, SD-F79, SD-F41, ML-F25, ML-F41, SD-F72). See "What each file is".

## Row by row

One line per card-map row, one column per project: the census forms that bear on the row there, or "none" with the reason. Rows drawn from GitHub (commits, check runs, pull requests) have no tracked file; the pull request's verdict file and the merge lines are named where they bear.

| Line | Kind | Service-Desk | Model-Lab | Personal-Org-Operating-Model | portfolio |
|---|---|---|---|---|---|
| :99 | A project starts | SD-F10, SD-F46 | ML-F03, ML-F09, ML-F11 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | PF-F01 |
| :100 | A fix comes back for a live product | SD-F46 | none: no fix has come back; no record | none: no fix has come back; no record | none: no fix has come back; no record |
| :101 | Success is defined | SD-F11, SD-F15, SD-F68 | ML-F01, ML-F05, ML-F10, ML-F12, ML-F42 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :102 | An expert's questions, and your answers | SD-F11, SD-F42, SD-F43, SD-F44 | ML-F05, ML-F26, ML-F27 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :103 | The right problem, and its risks | SD-F68 | ML-F17, ML-F18, ML-F42 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :104 | Design gate: from finding out to designing | SD-F01, SD-F03, SD-F05, SD-F15, SD-F16, SD-F50 | ML-F01, ML-F10, ML-F12, ML-F14 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :105 | Build gate: approve what done means, and build | SD-F01, SD-F03, SD-F05, SD-F15, SD-F16 | ML-F01, ML-F10, ML-F12, ML-F13, ML-F14 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :106 | Build passed as “nothing needed” | none: no record of a Build passed as nothing needed | none: no record of a Build passed as nothing needed | none: no record of a Build passed as nothing needed | none: no record of a Build passed as nothing needed |
| :107 | Launch gate: go live, and hand it over | SD-F05, SD-F07, SD-F15, SD-F16, SD-F71 | none: no Launch-gate, go-live or handover record | none: no Launch-gate, go-live or handover record | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :108 | A gate passed: proceed | SD-F01, SD-F03, SD-F05, SD-F50 | ML-F01 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :109 | A gate held | SD-F01, SD-F03, SD-F04 | none: no such record here (no cards, dispatch log or status files) | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :110 | A gate recycled | SD-F01, SD-F03, SD-F04, SD-F50 | none: no such record here (no cards, dispatch log or status files) | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :111 | A project killed at a gate | SD-F03, SD-F14 | none: no kill recorded | none: no kill recorded | none: no kill recorded |
| :112 | The Critic's view of a gate case | SD-F16, SD-F18, SD-F50 | ML-F14 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :113 | The user stand-in's verdict | none: no user stand-in verdict file (`_<phase>-gate-<n>-user.md`) exists | none: no user stand-in verdict file (`_<phase>-gate-<n>-user.md`) exists | none: no user stand-in verdict file (`_<phase>-gate-<n>-user.md`) exists | none: no user stand-in verdict file (`_<phase>-gate-<n>-user.md`) exists |
| :114 | The brief passes its readiness check | SD-F01, SD-F03, SD-F17, SD-F18, SD-F27, SD-F29, SD-F50 | ML-F17, ML-F18, ML-F19, ML-F43 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :115 | The brief fails its readiness check | SD-F01, SD-F03, SD-F04, SD-F17, SD-F18, SD-F27, SD-F29, SD-F50, SD-F73 | ML-F02, ML-F17, ML-F18, ML-F19, ML-F38, ML-F43 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :116 | A spec is drafted | SD-F50, SD-F56 | ML-F39 | PO-F01, PO-F24 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :117 | The spec passes its review | SD-F22, SD-F23, SD-F24, SD-F33, SD-F34, SD-F48, SD-F50 | ML-F21, ML-F23, ML-F43, ML-F45 | PO-F12, PO-F13, PO-F14, PO-F15, PO-F18 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :118 | The spec fails its review | SD-F22, SD-F23, SD-F24, SD-F33, SD-F34, SD-F48, SD-F50 | ML-F21, ML-F23, ML-F43, ML-F45 | PO-F12, PO-F13, PO-F14, PO-F15, PO-F18 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :119 | The spec fails its review a third time | SD-F01, SD-F03, SD-F04, SD-F06, SD-F22, SD-F23, SD-F24, SD-F33, SD-F34, SD-F47, SD-F50, SD-F55 | ML-F02, ML-F21, ML-F38, ML-F45 | PO-F12, PO-F13, PO-F14, PO-F15, PO-F20 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :120 | A spec is frozen | SD-F50, SD-F56 | ML-F39 | PO-F01, PO-F24 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :121 | A spec is replaced | SD-F14, SD-F47, SD-F56 | none: no status files, and neither spec names one it replaces | PO-F01, PO-F24 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :122 | The Critic reads a card cold | SD-F13, SD-F27, SD-F28, SD-F29, SD-F30, SD-F31, SD-F32, SD-F77, SD-F78 | ML-F17, ML-F18, ML-F19, ML-F20, ML-F23, ML-F43, ML-F45 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :123 | The pieces fit together | SD-F22, SD-F26 | ML-F21, ML-F22 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :124 | The tests pass their review | SD-F25, SD-F48, SD-F50 | ML-F22, ML-F37 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :125 | The tests fail their review | SD-F25, SD-F48, SD-F50 | ML-F22 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :126 | The tests fail their review a third time | SD-F04, SD-F06, SD-F25, SD-F47, SD-F50, SD-F55 | ML-F02, ML-F22, ML-F38 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :127 | The builder hands back the work | SD-F49, SD-F50, SD-F53, SD-F54 | ML-F36, ML-F37 | PO-F22, PO-F23 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :128 | The automatic checks on the builder's work | SD-F02, SD-F50, SD-F72 | none: no such record here (no cards, dispatch log or status files) | PO-F19, PO-F21 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :129 | A commit | none: GitHub's own record, not a tracked file | none: GitHub's own record, not a tracked file | none: GitHub's own record, not a tracked file | none: GitHub's own record, not a tracked file |
| :130 | A check run | none: GitHub's own record, not a tracked file | none: GitHub's own record, not a tracked file | none: GitHub's own record, not a tracked file | none: GitHub's own record, not a tracked file |
| :131 | The build passes independent review | SD-F19, SD-F20, SD-F21, SD-F26, SD-F35, SD-F36, SD-F50, SD-F76 | ML-F15, ML-F16, ML-F22 | PO-F08, PO-F09, PO-F16, PO-F17, PO-F30 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :132 | The build fails independent review | SD-F19, SD-F20, SD-F21, SD-F26, SD-F35, SD-F36, SD-F50, SD-F76 | ML-F15, ML-F16, ML-F22 | PO-F08, PO-F09, PO-F16, PO-F17, PO-F30 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :133 | A pull request is opened | none: GitHub's own record, not a tracked file | none: GitHub's own record, not a tracked file | none: GitHub's own record, not a tracked file | none: GitHub's own record, not a tracked file |
| :134 | A pull request waits for your merge | SD-F19, SD-F20 | ML-F15, ML-F16 | PO-F08 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :135 | A pull request is merged | SD-F49 | none: GitHub's own record; no merge lines are kept | none: GitHub's own record; no merge lines are kept | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :136 | A step stalls | SD-F02, SD-F50 | none: no such record here (no cards, dispatch log or status files) | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :137 | The launch review | SD-F19, SD-F26, SD-F71, SD-F72 | none: no such record here (no cards, dispatch log or status files) | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :138 | Triage traces why it failed three times | SD-F39, SD-F50, SD-F55 | ML-F38 | PO-F20 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :139 | The stop rule: your call after three fails | SD-F01, SD-F03, SD-F04, SD-F06 | ML-F02, ML-F10, ML-F17 | PO-F01, PO-F04, PO-F06 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :140 | A stop card from the session budget | SD-F50 | none: no such record here (no cards, dispatch log or status files) | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :141 | The work could not go on | SD-F01, SD-F03, SD-F04, SD-F50 | none: no such record here (no cards, dispatch log or status files) | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :142 | The AI account runs out of usage | SD-F50 | none: no such record here (no cards, dispatch log or status files) | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :143 | A project closes in the pipeline | SD-F01, SD-F03, SD-F04, SD-F47 | none: no such record here (no cards, dispatch log or status files) | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :144 | A research question is filed | SD-F27, SD-F28, SD-F29, SD-F32, SD-F40, SD-F42, SD-F46, SD-F77 | ML-F09, ML-F17, ML-F18, ML-F19, ML-F20, ML-F23, ML-F26 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :145 | A research memo comes back | SD-F40, SD-F43, SD-F45, SD-F48, SD-F50 | ML-F27, ML-F33 | PO-F28 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :146 | A source check passes | SD-F40, SD-F44, SD-F48, SD-F50 | ML-F28, ML-F29, ML-F30, ML-F31, ML-F32, ML-F43 | PO-F21 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :147 | A source check fails | SD-F40, SD-F44, SD-F48, SD-F50 | ML-F02, ML-F28, ML-F29, ML-F30, ML-F32, ML-F43 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :148 | A fact is filed in the library | SD-F60, SD-F61, SD-F62 | ML-F32 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | PF-F04, PF-F05 |
| :149 | A research sub-project | none: never used; the model's rule only | none: never used; the model's rule only | none: never used; the model's rule only | none: never used; the model's rule only |
| :150 | A human expert is consulted | none: never used; the model's rule only | none: never used; the model's rule only | none: never used; the model's rule only | none: never used; the model's rule only |
| :151 | An experiment is registered | SD-F27, SD-F29, SD-F32, SD-F57 | ML-F18, ML-F20, ML-F40, ML-F45 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :152 | An experiment runs | SD-F41, SD-F58 | ML-F20, ML-F25, ML-F41 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :153 | An experiment passes | SD-F41, SD-F58 | ML-F20, ML-F41 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :154 | An experiment fails | SD-F41, SD-F58 | ML-F20, ML-F41 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :155 | An experiment can't be judged | SD-F41, SD-F58 | ML-F20, ML-F41 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :156 | A test is registered again, changed | SD-F11, SD-F27, SD-F57 | ML-F45 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :157 | Work starts on a milestone | SD-F68 | ML-F42 | PO-F25 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :158 | A milestone is reached | SD-F08 | ML-F04 | none: no milestone acceptance record | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :159 | A milestone is missed | SD-F11, SD-F63, SD-F68 | none: no estimate or date per milestone | none: no estimate or date per milestone | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :160 | A milestone is reworded | SD-F11, SD-F13, SD-F16, SD-F68 | ML-F05, ML-F06, ML-F18, ML-F42 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :161 | A milestone is added, dropped or moved | SD-F11, SD-F13, SD-F65, SD-F68 | ML-F05, ML-F42 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :162 | A question for you | SD-F01, SD-F11, SD-F12 | ML-F05, ML-F10, ML-F11 | PO-F03, PO-F04, PO-F05 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :163 | A question with a deadline and a default | SD-F11 | ML-F11 | PO-F03 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :164 | A question closed without your answer | none: a closed question is deleted; no file remains | none: a closed question is deleted; no file remains | none: a closed question is deleted; no file remains | none: a closed question is deleted; no file remains |
| :165 | Your ruling is recorded | SD-F03, SD-F05, SD-F06, SD-F07, SD-F08, SD-F09, SD-F10, SD-F11, SD-F12, SD-F14, SD-F66 | ML-F01, ML-F02, ML-F03, ML-F04, ML-F05, ML-F07, ML-F10, ML-F20, ML-F23 | PO-F01, PO-F04, PO-F05, PO-F06, PO-F07 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :166 | Done at your request | SD-F03, SD-F04, SD-F05, SD-F06, SD-F08, SD-F11 | ML-F01, ML-F02, ML-F03, ML-F05 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :167 | A standing permission | SD-F14 | none: no ledger entry of `type: delegation` | none: no ledger entry of `type: delegation` | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :168 | Design options put to you | SD-F09, SD-F66 | none: no such record here (no cards, dispatch log or status files) | PO-F05 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :169 | A deploy waits for your approval | SD-F07 | none: no Launch-gate, go-live or handover record | none: no Launch-gate, go-live or handover record | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :170 | It's live | SD-F07 | none: no Launch-gate, go-live or handover record | none: no Launch-gate, go-live or handover record | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :171 | A product graduates | SD-F07, SD-F59 | none: no Launch-gate, go-live or handover record | none: no Launch-gate, go-live or handover record | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :172 | Handed over: running, monitoring, feedback | SD-F59 | none: no Launch-gate, go-live or handover record | none: no Launch-gate, go-live or handover record | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :173 | A rollback | SD-F59 | none: no Launch-gate, go-live or handover record | none: no Launch-gate, go-live or handover record | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :174 | Something went wrong in use | SD-F14 | ML-F07 | PO-F01 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :175 | A Chief of Staff session starts | SD-F51 | ML-F34 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :176 | A helper runs | SD-F40, SD-F48, SD-F51 | ML-F34 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :177 | A session hands over | SD-F51, SD-F52 | ML-F34, ML-F35 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :178 | A session needs a handover | none: no record holds a handover flag | none: no record holds a handover flag | none: no record holds a handover flag | none: no record holds a handover flag |
| :179 | The weekly value check | SD-F11, SD-F64, SD-F68 | ML-F42 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :180 | A target is missed | SD-F64, SD-F68 | ML-F42 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :181 | The project's own stop rule fires | SD-F11, SD-F68 | ML-F42 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :182 | Spend needs your approval | SD-F11, SD-F68 | ML-F05 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :183 | A key or permission is needed | SD-F11, SD-F68 | ML-F05 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :184 | The operating model changes | SD-F11, SD-F14, SD-F69 | ML-F03, ML-F07, ML-F11 | PO-F01, PO-F11, PO-F27 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :185 | The weekly status | SD-F75 | ML-F44 | PO-F29 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :186 | Work held back by the cap | none: not in the model yet; no record | none: not in the model yet; no record | none: not in the model yet; no record | none: not in the model yet; no record |
| :187 | A record is corrected | SD-F14 | ML-F07 | PO-F01 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :188 | A fact goes past its shelf life | SD-F60, SD-F61 | none: no library here: its facts are filed in the portfolio (PF-F04) | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | PF-F04 |
| :189 | A standing permission ends | SD-F14 | ML-F07 | PO-F01 | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :190 | The regular review of the rules | none: not in the model yet; no record | none: not in the model yet; no record | none: not in the model yet; no record | none: not in the model yet; no record |
| :191 | The scorecard | none: not in the model yet; no record | none: not in the model yet; no record | none: not in the model yet; no record | none: not in the model yet; no record |
| :192 | Work that traces to no target | SD-F56 | none: no such record here (no cards, dispatch log or status files) | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :193 | A checker on the same model as the doer | SD-F40 | ML-F07 | none: no such record here (no gates, cards, research questions, experiments, dispatch log or session lines) | none: the portfolio keeps only the idea log, kickoff notes and the library |
| :194 | A draft is delivered | none: not in the model yet; no record | none: not in the model yet; no record | none: not in the model yet; no record | none: not in the model yet; no record |
| :195 | The reader test | none: never run; no record | none: never run; no record | none: never run; no record | none: never run; no record |
| :196 | An analysis is delivered | none: not in the model yet; no record | none: not in the model yet; no record | none: not in the model yet; no record | none: not in the model yet; no record |

## Totals

| Project | Files listed | Files in record forms | Files not drawn | Forms | Current | Older or home-grown |
|---|---|---|---|---|---|---|
| Service-Desk | 4464 | 2034 | 2430 | 79 | 47 | 32 |
| Model-Lab | 1017 | 797 | 220 | 45 | 28 | 17 |
| Personal-Org-Operating-Model | 612 | 405 | 207 | 30 | 8 | 22 |
| portfolio | 361 | 348 | 13 | 5 | 3 | 2 |
| All four | 6454 | 3584 | 2870 | 159 | 86 | 73 |

Service-Desk's files listed are main's 4,408 and the 56 item/P-005 adds; all 56 are in record forms (each form's count gives its share). A form is counted "current" when its entry's form line starts "current", including the 9 forms ML-F13, ML-F20, ML-F21, ML-F22, ML-F33, SD-F16, SD-F25, SD-F26, SD-F27, whose entries add that a variant or placement is home-grown.

## The floor (round 3's findings AF to AK, Triage part 1)

Each form the floor names, with its census id and the count re-taken here. Where the census's count differs from the figure round 3 or Triage gave, both are given.

| Floor item | Census form | Count re-taken |
|---|---|---|
| Model-Lab gates answered as owner questions, `<item>-<gate>-gate[-<n>].md` | ML-F01 | 4 (P-001 design and build, P-002 design and build), as AF. No numbered one exists. |
| Model-Lab stops answered as owner questions, `<item>-*stop*.md` | ML-F02 | 13. AF said "twelve answers named `*-stop*.md`"; the thirteenth is P-002-route-stop.md. |
| Model-Lab `Milestone: Design-6` files that are not gate rulings | ML-F05 (P-001-build-gate-terms, P-001-gate-citation, P-002-build-gate-terms), ML-F02 (P-001-build-gate-stop) | 4 of the 6 files with `Milestone: Design-6`; the other 2 are gate rulings (ML-F01). Triage named the three P-001 files; P-002-build-gate-terms.md is a fourth. |
| Model-Lab readiness checks, `critic.md` | ML-F17 (P-002-brief), ML-F18 (P-001-brief, P-001-ready, P-002-design-gate-brief), ML-F19 (4 brief folders) | Told by folder name only; 8 folders named for a brief or readiness. |
| Model-Lab cold readings, `critic.md` | ML-F17 to ML-F20, ML-F23 | 36 checks sit in a folder that shares an answer record's name (13 + 13 + 6 + 4); others by heading words only (for example reviews/P-001-gate-questions/, P-001-shortlist/, P-002-route-2/). |
| Model-Lab LL-68 rounds (LESSONS.md:505-509; research/Q-017-source-check.md) | ML-F17, ML-F28 | 30 files, as AI: 21 checks (59 round sentences) and 9 source checks (26). |
| Personal-Org `_plan-review-s<nnn>-round<k>-verbatim.md` | PO-F12, PO-F13, PO-F14 | 81 files (43 + 11 + 27), in reviews/7/ and reviews/S-022/ to S-031/. AJ's "22 files in reviews/S-025/ to S-031/" re-taken: 22. Open question 25 (d)'s 33 for S-022 to S-024 re-taken: 33. |
| Personal-Org `_build-review-round<k>-verbatim.md` | PO-F16 | 14, as AJ. |
| Personal-Org `_confirmation-review-verbatim.md` | PO-F18 | 2 (reviews/S-004/, S-035/), as AJ; 7 more under `_confirmation-review-s<nnn>[-<n>].md` in reviews/7/. |
| Personal-Org reviews/7/ | PO-F12 (2), PO-F14 (24: 20 `VERDICT:`, 4 `ROUND <k> VERDICT:`), PO-F17 (10), PO-F18 (7), PO-F19 (9) | 52 files. AJ said 43 plan, build and confirmation rounds; the other 9 are proof-run reviews (PO-F19). |
| Personal-Org current-name plan rounds, reviews/S-032/ to S-042/ | PO-F15 | 33, as AJ. |
| Service-Desk research questions with no request (Q-014, Q-015) | SD-F42 | 2 of 28. |
| Model-Lab research questions with no request | ML-F26 | 2 of 18 (Q-008, Q-018). AK said all 18 have none and that Model-Lab has no intake/requests/; it has 18 requests (ML-F09), 16 of them for questions. |
| Model-Lab P-002's route ruling with no request | ML-F03 | AK said P-002 has no request file; intake/requests/P-002.toml exists. |

## Open questions 22 to 25 of S-017 draft 3

S-017 draft 3 (specs/S-017.md:561-574 on item/P-005) holds them; Triage part 6 held them until this census. For each: the census forms that bear on it, and the counts it changes. Nothing here answers them.

**22 (review files no card-map row's record names; 354 on main, this repository only).**
- Bearing forms, by its groups: (a) SD-F37 (90) and the Design reviewer's three files in SD-F76 (93 in all, as 22 says); (b) SD-F38 (7) and two security rounds by heading in SD-F35 (reviews/S-001-desk-v2/_build-1b-review-round1-verbatim.md, -round2-), SD-F36 (cs24 3, design-reviewer-setup 6, j18-leak-scan 1), SD-F39 (1), SD-F72 (the two `_orchestrator-` notes), SD-N10 (the run log): 23, as 22 says; (c) SD-F27, SD-F28, SD-F29, SD-F32, SD-F77, SD-F78 (Q-016 to Q-021, P-003-build-lines, P-003-m4-line, P-004-brief and the P-004 question checks), SD-F31 (P-002-route-asks), SD-F18 (dry runs, 10); (d) SD-F73 (3) and reviews/reviews/40/owner.md in SD-F19: 4, as 22 says; (e) SD-F21 (27), SD-F29 (P-001-home-screen-widget's r6 confirmation), SD-F71 (2), SD-F72, SD-F25 (`_reviewer-checks.md`), SD-F26 (`_reviewer-adapter.md`), SD-N10, SD-F40 (146 control records on main), SD-N04 (reviews/README.md); (f) SD-F41 (5 in reviews/P-005-E2/, its _README.md now among them).
- Counts the census changes: 22 leaves out the other projects' files with one verdict line or none. Of the same kinds, the census finds: Model-Lab ML-F14 (12 gate views, which rows :112, :104, :105 name), ML-F17 to ML-F20 (85 checks), ML-F23 (21), ML-F24 (3), ML-F25 (9); Personal-Org PO-F09 (22), PO-F10 (5 dispatch briefs, no verdict), PO-F30 (2 build-review returns, rows :131, :132), PO-F11 (2), PO-F19 (9), PO-F21 (7). On item/P-005, SD-F40 holds 25 more control records. SD-F76's three Reviewer files hold the Reviewer's rounds on stages 5, 6a and 6b, which 22 does not name.

**23 (failed rounds with no outcome line; 57 here and 10 in other projects).**
- Bearing forms: SD-F22, SD-F23 (6 FAIL, item/P-005), SD-F24 (6 FAIL lines), SD-F33 (48 FAIL), SD-F34 (13 FAIL), SD-F25 (1 FAIL), SD-F50 (the outcome lines); ML-F21 (10 FAIL lines), ML-F22 (rounds with no verdict line), ML-F17 (39 FAIL round sentences), ML-F43 (25 FAIL outcome lines in briefs), ML-F45 (8 FAIL rounds on specs/S-002.md, 6 of them in a row); PO-F12 to PO-F15, PO-F18.
- Counts the census changes: 23's 10 in other projects are ML-F21's 10 FAIL lines. Personal-Org keeps no dispatch log, and its plan-review rounds hold 89 FAIL verdict lines in any spelling (PO-F12 26, PO-F13 18 counting a joint file once per folder it sits in, PO-F14 22: 18 `VERDICT:` and 4 `ROUND <k> VERDICT:`, PO-F15 23); none is in 23. Revision 1 gave 85 and 4 rounds with no verdict line; those 4 carry `ROUND <k> VERDICT: FAIL` (finding BC). Model-Lab keeps no dispatch log either; its 39 FAIL round sentences (ML-F17) and 21 (ML-F28) are in no list. Its briefs' outcome lines (ML-F43) name a review file and round for 25 FAILs. ML-F45 holds 8 failed checks of specs/S-002.md after its plan review (reviews/S-002/plan.md, ML-F21), in no list. Counted as rounds, not lines: SD-F20's and SD-F21's line-1 copies add no failed round (revision 2's lines would have drawn, for pull request #447, 8 failed build reviews for 4).

**24 (rows whose records hold no field that tells the row's event).**
- Bearing forms by row: :102 SD-F11, SD-F43, ML-F05, ML-F27 (no field joins answers to the memo); :126 SD-F04, SD-F25, SD-F47 (`plan_round`, `build_round`), ML-F22, ML-F38; :153 to :155 SD-F58, SD-F41, ML-F41 (`status:` line, no verdict line); :156 SD-F57; :157 SD-N03 (sprints unfilled), PO-F25 (no milestone field); :172 SD-F59; :182, :183 SD-F11, ML-F05; :184 SD-F14, ML-F07, PO-F01, PO-F27 (releases, `## <version> — <date>`); the 128 review rounds SD-F33 to SD-F36 and SD-F76.
- Files the verdict rule cannot read because a later line quotes `Verdict:` mid-line (finding BN; review_check.py:67-87 reads such a file as malformed): 39 in record forms. Service-Desk 20: SD-F21 2, SD-F23 1, SD-F26 1, SD-F29 2, SD-F33 5, SD-F34 1 (reviews/S-001-desk-v2/_critic-round3-verbatim.md :7, :75), SD-F35 4 (including reviews/md-sandbox/_build-review-round1-verbatim.md), SD-F36 3, SD-F41 1. Model-Lab 11: ML-F22 1, ML-F23 5, ML-F29 2, ML-F30 3. Personal-Org-Operating-Model 8: PO-F09 4, PO-F12 3, PO-F30 1. (ML-F43's 31 briefs also quote it, but they are briefs.)
- Counts and cases the census changes: AF's gates and stops put as questions are forms with name patterns (SD-F05 4, SD-F06 6, ML-F01 4, ML-F02 13), not cases with no field; AG's join of a gate view to the ruling it served has no field in Model-Lab (ML-F01 names the case only in `Asked:` prose; ML-F14 has no ruling field); :155 has one field-told case after all, `Verdict: NOT JUDGED` in SD-F41 (revision 1 said none); :187 has records in Model-Lab (2 `type: correction`) and Personal-Org (3), none in Service-Desk; :174 has Model-Lab's 2 and Personal-Org's 1 `type: incident`; :179 has one line in SD-F64, against the card map's "No weekly report has been filed yet".

**25 (other projects' files in forms J1's sources were not written for).**
- (a) ML-F21: 2 files, 20 verdict lines (10 PASS, 10 FAIL), as 25 (a) counts (line 1 plus ten and eight rounds).
- (b) Forms with several verdict lines in one check, now given as rounds and copies: ML-F18 (29 files, 94 lines, 67 rounds, 25 copies; 25 (b) names 3), ML-F16 (1), SD-F20 (52 files, 96 rounds, 52 copies), SD-F28 (2), SD-F30 (1, two subjects), PO-F13 (11); and files whose verdicts are on several things ("One file, several things reviewed"): SD-F76 (6), ML-F18 (3), ML-F23 (2), SD-F31 (2), SD-F77 (2).
- (c) ML-F29 (2, as 25 (c)) and ML-F28 (9 more, the LL-68 sentences, 26), with ML-F17's 21 checks in the same form (59 sentences): 25 (c) names neither.
- (d) PO-F12 to PO-F15: 114 plan-review round files where 25 (d) names 33; with PO-F16 (14), PO-F17 (10), PO-F18 (9), PO-F19 (9) and PO-F30 (2), 158 review rounds kept as `_` files.
- (e) ML-F18 holds reviews/Q-018-extract/critic.md (3 verdict lines).

## Open for S-018

Cases the census finds that neither the frozen design nor a ruling settles. Each is listed, not chosen.

1. **A round's verdict written in the brief that started it.** ML-F43: 40 Model-Lab briefs end with `## Outcome` and a line `Verdict: PASS|FAIL (<review file>, round <k>)` or `PASS|FAIL (…)`, 15 PASS and 25 FAIL. It names the round and the review file in a fixed shape, outside reviews/.
2. **The LL-68 sentence.** ML-F17 and ML-F28 give each round's verdict only as `The round's verdict was PASS|FAIL.` (85 sentences in 30 files), under one column-0 verdict line. Whether that sentence is read is unruled (round 3, AI).
3. **The owner's words kept outside decisions/questions/.** ML-F10 (15 intake items, 9 with `source: owner`), PO-F04 to PO-F07 (31 files in review folders), SD-F66 (15 design references), SD-F71 (2). None has a `Ruling:` line; some may record the same answer as an answer record.
4. **A project with no decisions/ folder.** Personal-Org-Operating-Model records rulings as ledger entries (`decided_by:`) and the owner's answers as PO-F04 to PO-F07; it has no `Proxy:` line anywhere, no cards and no gates.
5. **Verdicts written other than as column-0 `Verdict: PASS|FAIL`.** The spelling table in "How to read" gives each with its counts and forms: `VERDICT:`; `ROUND <k> VERDICT:`; joint `Verdict (<item>):`; bold; a verdict in a heading; in a title's brackets; at a heading's end; in a label line; inside a paragraph (`Verdict on this file:`); in a list item; in a table cell; the LL-68 sentence; a brief's outcome line. Verdict words other than PASS and FAIL: `none` (ML-F38 4, SD-F55 1), `NOT JUDGED` (SD-F41 1, the one field for :155), `not given yet` (SD-F76 1), `GAP` (PO-F20 1). Template lines that look like verdicts (`Verdict: PASS | FAIL …`) are in PO-F10 and in charters and briefs.
6. **One file, several things reviewed.** The files in that section (SD-F76, SD-F31, SD-F77, ML-F18, ML-F23, PO-F13, PO-F14): the first verdict line is not each part's verdict, and in SD-F76 a FAIL (stage 6a, _stage-4-review-r3:45) sits under a PASS on line 10.
7. **Rulings without a card, and a card without a ruling.** SD-F03: decisions/P-005/stop-7.md, stop-8.md, stop-9.md have no card in queue/, and SD-F79 lists each as `stray:`; SD-F01: queue/P-004-dor-fail-1.md has no ruling.
8. **A gate ruling's case named only in prose.** ML-F01's records name the case ruled on only in `Asked:` prose; ML-F14's views name no ruling (round 3, AG).
9. **Name forms that differ between projects for one kind.** Gate rulings as questions: `<item>-<step>-launch-gate[-<n>].md` (SD-F05) and `<item>-<gate>-gate.md` (ML-F01); acceptance: `<item>-<milestone>-accept.md` (SD-F08) and `<item>-accept-m<n>.md` (ML-F04).
10. **Experiment results and run logs outside the model's place.** ML-F41 (src/E-001/RESULT.md), ML-F25 (run logs in src/ and reviews/), and SD-F41's folder note listing each run's result.
11. **A workflow trial's result.** PO-F26 holds `run:` and `conclusion:` lines, PASS or FAIL table cells and run headings (`## Run 6 — PASS`) for workflow trials; no card-map row draws a trial of the pipeline itself.
12. **Library entries in two spellings, and in the portfolio.** SD-F61 (35 entries, `checked-on:`, `shelf-life:`) beside SD-F60 (`checked_on:`, `shelf_life:`); PF-F04's 308 facts name Model-Lab projects in a `Project:` line (P-001 75, P-002 233).
13. **A value check line where the card map says none exists.** SD-F64 (1 line, 22 November 2026).
14. **Review kinds no row draws.** SD-F37 and SD-F76's three Design reviewer files, SD-F38 (7 security rounds), SD-F74 (14 design audits), PO-F10 (5 dispatch briefs), SD-F67 (4 record asks); also SD-F70 (the checkpoint), SD-F79 (the processed record), ML-F08 and PO-F02 (lessons logs), PF-F02 and PF-F03 (kickoff and next-session notes).
15. **Session-runner control records name the model.** SD-F40 has a `model` field (171 records); :193 "A checker on the same model as the doer" names "Records that name the model".
16. **A round-3 FAIL and a third failure.** Spec-review forms with no outcome line tell a round only by its number in a name or heading (SD-F23 2, SD-F24 1 part, SD-F33 5, SD-F34 2, ML-F21 1 part, PO-F12 1, PO-F13 2, PO-F14 6, PO-F15 3 round-3 FAILs). ML-F45 numbers its checks of specs/S-002.md by folder (`S-002-rulings`, `-2` to `-7`) and brief, not as rounds of the spec's plan review: 6 FAILs in a row, then a PASS, after reviews/S-002/plan.md (ML-F21). Whether a round-3 FAIL is a third failure (the plan stop rule counts failed rounds since a reset, which a renumbered or confirmed round can change) is told by no field (round 3, open question 1).
17. **Earlier rounds kept inside a verdict file in other spellings.** PO-F08 and SD-F19 hold earlier rounds as headings, label lines or table rows below the verdict line (for example reviews/27/reviewer.md:14 in Personal-Org-Operating-Model, reviews/37/reviewer.md:5 in Service-Desk).
18. **A recorder's copy of the verdict.** 125 verdict lines repeat another line of the same round ("Rounds and verdict lines"); each is told only by its place (line 1, or above the first round or return heading), never by a field. In 2 Model-Lab files line 1 matches an earlier round, not the latest (reviews/P-001-build-gate/critic.md, reviews/P-001-build-gate-stop/critic.md), and in research/Q-006-source-check.md line 1 is round 1 itself, with no heading: the line is either a copy or a round, by reading.
19. **A verdict file beside its rounds kept apart.** In folders holding a verdict file (`critic.md` or `reviewer.md`) and rounds kept apart as `_…` files, the verdict file's first verdict equals the latest kept-apart round's in Service-Desk 32 folders (differs in 11), Model-Lab 16 (1) and Personal-Org-Operating-Model 7 (9). Where it equals, the two files may hold one round twice (the verdict file and its verbatim return) or the verdict file may hold a later round; no field joins them. In Model-Lab's 16, each kept-apart file is one round and its folder's `critic.md` the same round (ML-F23 beside ML-F20 or ML-F45).
20. **Files whose verdict lines no field matches to rounds.** ML-F21's reviews/S-002/plan.md (its last part holds two PASS lines), ML-F18's two files of item 18, research/Q-006-source-check.md (item 18), SD-F13's P-001-m3g-line-critic.md (two PASS lines, no heading), PO-F12's reviews/S-023/_plan-review-s023-round9-verbatim.md (bold :3 and column-0 :129, one FAIL), SD-F76's _stage-6a-design-r2- and -r3- (stage 7's part told by an upper-case label, not a heading).

## The self-check

One read-only command, run from the root of a Service-Desk checkout (this file at specs/S-018-census.md). It lists each repository's tracked files at origin/main and the files item/P-005 adds, applies every group below (path pattern, then line test), and prints each file assigned to no group or to two. It writes nothing and needs no network.

```
python3 -c 'import re; s = open("specs/S-018-census.md").read(); exec(re.search(r"<!-- census-check:begin -->\n\x60{3}python\n(.*?)\x60{3}", s, re.S).group(1))'
```

The group table: one line per group, tab-separated: id, project, path pattern (Python regular expression, searched in the path), line test (empty, or clauses joined by ` && `: `l1 <re>` the first line matches, `has <re>` some line matches, `count <re> <op><n>` the number of matching lines, each negated by a leading `!`).

<!-- census-groups:begin -->
```
SD-F01	SD	^queue/[PQ]-\d{3}-(dor|dor-fail|criteria|stop|failure|launch)-\d+\.md$	
SD-F02	SD	^queue/ci-hold-[0-9a-f]+\.md$	
SD-F03	SD	^decisions/[PQ]-\d{3}/(dor|dor-fail|criteria|stop|failure|launch)-\d+\.md$	l1 ^Decision:
SD-F04	SD	^decisions/[PQ]-\d{3}/(dor|dor-fail|criteria|stop|failure|launch)-\d+-notes\.md$	
SD-F05	SD	^decisions/questions/P-\d{3}-([a-z0-9]+-)?(design|build|launch)-gate(-\d+)?\.md$	l1 ^Ruling:
SD-F06	SD	^decisions/questions/[PQ]-\d{3}-[A-Za-z0-9-]*-(stop|third-fail)\.md$	l1 ^Ruling:
SD-F07	SD	^decisions/questions/P-\d{3}-graduation\.md$	l1 ^Ruling:
SD-F08	SD	^decisions/questions/P-\d{3}-[a-z0-9]+-accept\.md$	l1 ^Ruling:
SD-F09	SD	^decisions/questions/P-\d{3}-design-round-\d+\.md$	l1 ^Ruling:
SD-F10	SD	^decisions/questions/[PQ]-\d{3}-route\.md$	l1 ^Ruling:
SD-F11	SD	^decisions/questions/(?!P-\d{3}-([a-z0-9]+-)?(design|build|launch)-gate(-\d+)?\.md$)(?![PQ]-\d{3}-[A-Za-z0-9-]*-(stop|third-fail)\.md$)(?!P-\d{3}-graduation\.md$)(?!P-\d{3}-[a-z0-9]+-accept\.md$)(?!P-\d{3}-design-round-\d+\.md$)(?![PQ]-\d{3}-route\.md$)[^/]+\.md$	l1 ^Ruling:
SD-F12	SD	^decisions/questions/[^/]+-notes\.md$	!l1 ^Ruling:
SD-F13	SD	^decisions/questions/[^/]+-critic(-\d+)?\.md$	!l1 ^Ruling:
SD-F14	SD	^docs/LEDGER\.md$	
SD-F15	SD	^docs/gates/[PQ]-\d{3}/(design|build|launch)-gate-\d+-case\.md$	
SD-F16	SD	^reviews/P-\d{3}/_(design|build|launch)-gate-\d+-critic(-r\d+)?\.md$	
SD-F17	SD	^reviews/P-\d{3}/_critic-dor\.md$	
SD-F18	SD	^reviews/P-\d{3}-[a-z-]*dry-run/_critic-(case\d+-)?dry-run-\d+-verbatim\.md$	
SD-F19	SD	^reviews/(reviews/)?\d+/(reviewer|owner|design-reviewer)\.md$	count ^Verdict: =1
SD-F20	SD	^reviews/\d+/(reviewer|owner|design-reviewer)\.md$	count ^Verdict: >1
SD-F21	SD	^reviews/\d+/_reviewer(-r\d+|-round\d+)?(-verbatim)?\.md$	
SD-F22	SD	^reviews/S-\d{3}/plan\.md$	
SD-F23	SD	^reviews/S-\d{3}/_plan-review-round\d+\.md$	
SD-F24	SD	^reviews/S-\d{3}/_plan-rounds-\d+-\d+\.md$	
SD-F25	SD	^reviews/S-\d{3}/_(critic|reviewer)-checks\.md$	
SD-F26	SD	^reviews/S-\d{3}/(_reviewer-build|_reviewer-adapter|reviewer)\.md$	
SD-F27	SD	^reviews/(P-\d{3}-[A-Za-z0-9-]+|Q-\d{3}|EXP-\d{3}|check-run-tree-limit)/critic\.md$	count ^Verdict: =1
SD-F28	SD	^reviews/(P-\d{3}-[A-Za-z0-9-]+|Q-\d{3}|EXP-\d{3}|check-run-tree-limit)/critic\.md$	count ^Verdict: >1
SD-F29	SD	^reviews/[^/]+/_critic-r\d+(-confirmation)?-verbatim\.md$	count ^Verdict: =1
SD-F30	SD	^reviews/[^/]+/_critic-r\d+(-confirmation)?-verbatim\.md$	count ^Verdict: >1
SD-F31	SD	^reviews/[^/]+/_critic-r\d+(-confirmation)?-verbatim\.md$	count ^Verdict: =0 && has ^Verdict \(
SD-F32	SD	^reviews/[^/]+/_critic-r\d+(-confirmation)?-verbatim\.md$	count ^Verdict: =0 && !has ^Verdict \( && has ^\*\*Verdict
SD-F33	SD	^reviews/[^/]+/_(plan-review|plan-critic)-(r|round)\d+(-focused|-recheck)?-verbatim\.md$|^reviews/[^/]+/_confirmation-draft\d+-verbatim\.md$	
SD-F34	SD	^reviews/[^/]+/_critic-round\d+-verbatim\.md$	
SD-F35	SD	^reviews/(?!M3D/_stage-(2-review-r2|4-review-r2|4-review-r3|3-4-5-design-r1|6a-design-r2|6a-design-r3)-verbatim\.md$)[^/]+/_(?![^/]*design)(build|stage)-[a-z0-9-]*-(review|confirmation)-[a-z0-9-]*verbatim\.md$|^reviews/(?!M3D/_stage-(2-review-r2|4-review-r2|4-review-r3|3-4-5-design-r1|6a-design-r2|6a-design-r3)-verbatim\.md$)[^/]+/_(build|stage)-[a-z0-9-]*review-(r|round)\d+(-desk)?-verbatim\.md$|^reviews/[^/]+/_build-review-round\d+(-desk)?-verbatim\.md$	
SD-F36	SD	^reviews/[^/]+/_review-(r|round)\d+-verbatim\.md$|^reviews/[^/]+/_(review-)?confirmation\d*(-recheck)?-verbatim\.md$	
SD-F37	SD	^reviews/(?!M3D/_stage-(2-review-r2|4-review-r2|4-review-r3|3-4-5-design-r1|6a-design-r2|6a-design-r3)-verbatim\.md$)[^/]+/_[a-z0-9-]*design-[a-z0-9-]*verbatim\.md$|^reviews/[^/]+/_picture-design(-r\d+)?-verbatim\.md$	
SD-F38	SD	^reviews/[^/]+/_[a-z0-9-]*security[a-z0-9-]*-verbatim\.md$	
SD-F39	SD	^reviews/[^/]+/_triage-r\d+-critic-verbatim\.md$	
SD-F40	SD	^reviews/[^/]+/_control/[^/]+\.json$	
SD-F41	SD	^reviews/EXP-\d{3}/_reviewer-(widget-[0-9a-f]+|result)\.md$|^reviews/P-\d{3}-[A-Za-z0-9-]+/_reviewer-(run|correction)\d+\.md$|^reviews/P-\d{3}-E\d+/_README\.md$	
SD-F42	SD	^research/Q-\d{3}\.md$	
SD-F43	SD	^research/Q-\d{3}-memo\.md$	
SD-F44	SD	^research/Q-\d{3}-source-check(-\d+)?\.md$	
SD-F45	SD	^research/P-\d{3}-[a-z0-9-]+-findings\.md$	
SD-F46	SD	^intake/requests/[PQ]-\d{3}\.toml$	
SD-F47	SD	^status/[PQ]-\d{3}\.toml$	
SD-F48	SD	^status/outcomes\.jsonl$	
SD-F49	SD	^status/merges\.jsonl$	
SD-F50	SD	^dispatch-log/\d{4}-\d{2}\.jsonl$	
SD-F51	SD	^sessions/chief-of-staff/session_[A-Za-z0-9]+\.jsonl$	
SD-F52	SD	^docs/handoff/[^/]+\.md$	
SD-F53	SD	^docs/briefs/P-\d{3}-[^/]+\.md$	
SD-F54	SD	^docs/reports/P-\d{3}-[^/]+\.md$	
SD-F55	SD	^triage/[^/]+\.md$	
SD-F56	SD	^specs/S-\d{3}\.md$	
SD-F57	SD	^experiments/EXP-\d{3}-[a-z0-9-]+\.md$|^experiments/P-\d{3}-E\d+\.md$	
SD-F58	SD	^docs/handover/experiments/[^/]+-result\.md$	
SD-F59	SD	^docs/handover/(service-desk|desk-operations|P-\d{3}/(handover|operating-notes))\.md$	
SD-F60	SD	^library/facts/[^/]+\.md$	
SD-F61	SD	^library/(F-[a-z0-9-]+|P-auth-\d+|Q-\d{3}-facts)\.md$	
SD-F62	SD	^library/patterns/[^/]+\.md$	
SD-F63	SD	^intake/estimates\.jsonl$	
SD-F64	SD	^intake/value-checks\.jsonl$	
SD-F65	SD	^intake/later-work\.md$	
SD-F66	SD	^docs/design/references/(owner-[a-z0-9-]+|comments-\d{4}-\d{2}|README)\.md$	
SD-F67	SD	^docs/design/requests/[^/]+\.md$	
SD-F68	SD	^docs/PROJECT\.md$|^docs/projects/P-\d{3}\.md$	
SD-F69	SD	^docs/IMPROVEMENT_REGISTER\.md$	
SD-F70	SD	^docs/CHECKPOINT\.md$	
SD-F71	SD	^reviews/S-001/_(launch-sitting|owner-walkthrough)\.md$	
SD-F72	SD	^reviews/S-001/_launch-evidence\.md$|^reviews/S-\d{3}[^/]*/_orchestrator-[a-z0-9-]+\.md$|^reviews/S-\d{3}/_src-reading\.md$|^reviews/P-\d{3}-[a-z0-9-]+/_run-\d+-prepare-log\.md$	
SD-F73	SD	^reviews/dor-fail-2-round3/(owner|reviewer|_void)\.md$	
SD-F74	SD	^docs/design/(audit[^/]*\.md|audits/[^/]+\.md|cards/REVIEW-gaps\.md)$	
SD-F75	SD	^digest/|^docs/DIGEST\.md$	
SD-F76	SD	^reviews/M3D/_stage-(2-review-r2|4-review-r2|4-review-r3|3-4-5-design-r1|6a-design-r2|6a-design-r3)-verbatim\.md$	
SD-F77	SD	^reviews/[^/]+/_critic-r\d+(-confirmation)?-verbatim\.md$	count ^Verdict: =0 && !has ^Verdict \( && !has ^\*\*Verdict && has ^#+ .*\bVerdict: (PASS|FAIL)
SD-F78	SD	^reviews/[^/]+/_critic-r\d+(-confirmation)?-verbatim\.md$	count ^Verdict: =0 && !has ^Verdict \( && !has ^\*\*Verdict && !has ^#+ .*\bVerdict: (PASS|FAIL) && has .*\bVerdict on this file: (PASS|FAIL)
SD-F79	SD	^status/processed\.json$	
SD-N01	SD	^(src|tests)/	
SD-N02	SD	^(\.claude|\.github|governance)/|^(\.gitignore|AGENTS\.md|CLAUDE\.md|README\.md)$	
SD-N03	SD	^(?!tests/|src/)(?!reviews/P-\d{3}-E\d+/_README\.md$)(.*/)?_[A-Z_]+\.md$|^docs/sprints/|^docs/users/_PROFILE\.md$|^docs/checkpoints/\.gitkeep$|^docs/projects/README\.md$	
SD-N04	SD	^(decisions|queue|status|reviews|intake/requests|docs/briefs|docs/reports)/README\.md$	
SD-N05	SD	^docs/(GLOSSARY|MISSION|SCOPE|SETUP)\.md$|^docs/audit/CLAIMS_REGISTER\.md$|^docs/playbooks/|^docs/workflows/	
SD-N06	SD	^docs/design/(?!audit[^/]*\.md$)(?!audits/[^/]+\.md$)(?!cards/REVIEW-gaps\.md$)(?!references/(owner-[a-z0-9-]+|comments-\d{4}-\d{2}|README)\.md$)(?!requests/)	
SD-N07	SD	^status/(merge-gate|plan)\.json$	
SD-N08	SD	^checks/S-\d{3}/	
SD-N09	SD	^intake/v6/	
SD-N10	SD	^reviews/[^/]+/(measure\.(py|txt)|_hd1-shots-run-[0-9a-f]+\.log)$|^reviews/S-\d{3}/baseline/	
ML-F01	ML	^decisions/questions/P-\d{3}-(design|build|launch)-gate(-\d+)?\.md$	l1 ^Ruling:
ML-F02	ML	^decisions/questions/P-\d{3}-[a-z0-9-]*stop(-\d+)?\.md$	l1 ^Ruling:
ML-F03	ML	^decisions/questions/P-\d{3}-route\.md$	l1 ^Ruling:
ML-F04	ML	^decisions/questions/P-\d{3}-accept-m\d+\.md$	l1 ^Ruling:
ML-F05	ML	^decisions/questions/P-\d{3}-(?!(design|build|launch)-gate(-\d+)?\.md$)(?![a-z0-9-]*stop(-\d+)?\.md$)(?!route\.md$)(?!accept-m\d+\.md$)[a-z0-9.-]+\.md$	l1 ^Ruling:
ML-F06	ML	^decisions/questions/[^/]+-critic\.md$	!l1 ^Ruling:
ML-F07	ML	^docs/LEDGER\.md$	
ML-F08	ML	^docs/LESSONS\.md$	
ML-F09	ML	^intake/requests/[PQ]-\d{3}\.toml$	
ML-F10	ML	^intake/P-\d{3}-owner-[a-z0-9-]+-\d{4}-\d{2}-\d{2}\.md$	
ML-F11	ML	^intake/P-\d{3}-(?!owner-)[a-z0-9-]+-\d{4}-\d{2}-\d{2}\.md$	
ML-F12	ML	^docs/gates/P-\d{3}/(design|build|launch)-gate-\d+-case\.md$	
ML-F13	ML	^docs/gates/P-\d{3}/(build-gate-\d+-proposal|trial-terms)\.md$	
ML-F14	ML	^reviews/P-\d{3}/_(design|build)-gate-\d+-critic\.md$	
ML-F15	ML	^reviews/\d+/(reviewer|owner)\.md$	count ^Verdict: =1
ML-F16	ML	^reviews/\d+/(reviewer|owner)\.md$	count ^Verdict: >1
ML-F17	ML	^reviews/(?!\d+/)(?!S-00\d/)[^/]+/(critic|reviewer)\.md$	has ^The round's verdict was && !has ^Reviewed: specs/
ML-F18	ML	^reviews/(?!\d+/)(?!S-00\d/)[^/]+/(critic|reviewer)\.md$	!has ^The round's verdict was && count ^Verdict: >1 && !has ^Reviewed: specs/
ML-F19	ML	^reviews/(?!\d+/)(?!S-00\d/)[^/]+/(critic|reviewer)\.md$	!has ^The round's verdict was && count ^Verdict: =1 && has ^#+ .*[Rr]ound && !has ^Reviewed: specs/
ML-F20	ML	^reviews/(?!\d+/)(?!S-00\d/)[^/]+/(critic|reviewer)\.md$	!has ^The round's verdict was && count ^Verdict: =1 && !has ^#+ .*[Rr]ound && !has ^Reviewed: specs/
ML-F21	ML	^reviews/S-00\d/plan\.md$	
ML-F22	ML	^reviews/S-00\d/_(critic-checks|critic-settled|reviewer-build)\.md$	
ML-F23	ML	^reviews/[^/]+/_critic(-r\d+)?-verbatim\.md$	count ^Verdict: =1
ML-F24	ML	^reviews/Q-018-later-work/_critic-(check|coder|reread)-verbatim\.md$	
ML-F25	ML	^(reviews/E-003/built/[a-z0-9-]+\.md|src/E-003/records/built/[^/]+|src/E-001/runs_step2\.tsv)$	
ML-F26	ML	^research/Q-\d{3}\.md$	
ML-F27	ML	^research/Q-\d{3}-memo(-\d+)?\.md$	
ML-F28	ML	^research/Q-\d{3}(-to-Q-\d{3})?-source-check(-\d+)?\.md$	has ^The round's verdict was
ML-F29	ML	^research/Q-\d{3}(-to-Q-\d{3})?-source-check(-\d+)?\.md$	!has ^The round's verdict was && count ^Verdict: >1
ML-F30	ML	^research/Q-\d{3}(-to-Q-\d{3})?-source-check(-\d+)?\.md$	!has ^The round's verdict was && count ^Verdict: <2
ML-F31	ML	^research/Q-\d{3}-to-Q-\d{3}-corrections-confirmation\.md$	
ML-F32	ML	^research/Q-\d{3}-entries-check\.md$	
ML-F33	ML	^research/Q-\d{3}-input(-\d+)?\.md$	
ML-F34	ML	^sessions/chief-of-staff/session_[A-Za-z0-9]+\.jsonl$	
ML-F35	ML	^docs/handoff/[^/]+\.md$	
ML-F36	ML	^docs/briefs/\d+-[a-z-]+\.md$	!has ^## Outcome
ML-F37	ML	^docs/reports/\d{4}-\d{2}-\d{2}-[^/]+\.md$	
ML-F38	ML	^triage/[^/]+\.md$	
ML-F39	ML	^specs/S-\d{3}\.md$	
ML-F40	ML	^experiments/E-\d{3}\.md$	
ML-F41	ML	^src/E-\d{3}/RESULT\.md$	
ML-F42	ML	^docs/PROJECT\.md$|^docs/projects/P-\d{3}\.md$	
ML-F43	ML	^docs/briefs/\d+-[a-z-]+\.md$	has ^## Outcome
ML-F44	ML	^digest/|^docs/DIGEST\.md$	
ML-F45	ML	^reviews/(?!\d+/)(?!S-00\d/)[^/]+/(critic|reviewer)\.md$	has ^Reviewed: specs/
ML-N01	ML	^(src|tests)/(?!E-\d{3}/RESULT\.md$)(?!E-003/records/built/)(?!E-001/runs_step2\.tsv$)	
ML-N02	ML	^(\.claude|\.github|governance)/|^(\.gitignore|AGENTS\.md|CLAUDE\.md|README\.md)$	
ML-N03	ML	(^|/)_[A-Z_]+\.md$|^docs/sprints/|^docs/users/_PROFILE\.md$|^docs/checkpoints/\.gitkeep$|^docs/projects/README\.md$	
ML-N04	ML	^(decisions|queue|status|reviews|intake/requests|docs/briefs|docs/reports|docs/design/references)/README\.md$	
ML-N05	ML	^docs/(IMPROVEMENT_REGISTER|CHECKPOINT|GLOSSARY|MISSION|SCOPE|SETUP)\.md$|^docs/audit/CLAIMS_REGISTER\.md$|^docs/playbooks/|^docs/design/JOIN_UP_REVIEW\.md$	
ML-N06	ML	^research/Q-01[78]-extract(/|-sample\.md$)	
ML-N07	ML	^experiments/E-\d{3}/	
PO-F01	PO	^docs/LEDGER\.md$	
PO-F02	PO	^docs/LESSONS\.md$	
PO-F03	PO	^questions/Q-\d{3}-[a-z0-9-]+\.md$	
PO-F04	PO	^reviews/[^/]+/_owner-answer-q\d{3}\.md$	
PO-F05	PO	^reviews/[^/]+/_owner-answers(-[0-9-]+)?\.md$	
PO-F06	PO	^reviews/[^/]+/_owner-answer-(?!q\d{3}\.md$)[a-z0-9-]+\.md$	
PO-F07	PO	^reviews/[^/]+/_owner-instruction-[0-9-]+\.md$	
PO-F08	PO	^reviews/(\d+|S-\d{3})/(reviewer|owner)\.md$	count ^Verdict: =1
PO-F09	PO	^reviews/\d+/_(reviewer-(round\d+|r\d+|s\d{3})(-verbatim)?|reviewer-verbatim|review-r\d+-verbatim)\.md$	
PO-F10	PO	^reviews/\d+/_reviewer-brief(-round\d+|-s\d{3})?\.md$	
PO-F11	PO	^reviews/\d+/_adoption-review-\d+\.md$	
PO-F12	PO	^reviews/[^/]+/_plan-review-s\d{3}r?-round\d+-verbatim\.md$	count ^Verdict: =1
PO-F13	PO	^reviews/[^/]+/_plan-review-s\d{3}r?-round\d+-verbatim\.md$	count ^Verdict: >1
PO-F14	PO	^reviews/[^/]+/_plan-review-s\d{3}r?-round\d+-verbatim\.md$	count ^Verdict: =0
PO-F15	PO	^reviews/S-\d{3}/_(draft\d+-)?plan-review-(round\d+|confirm)-verbatim\.md$	
PO-F16	PO	^reviews/S-\d{3}/_build-review-round\d+-verbatim\.md$	
PO-F17	PO	^reviews/\d+/_build-review-s\d{3}(-round\d+)?(-verbatim)?\.md$	
PO-F18	PO	^reviews/[^/]+/_confirmation-review(-s\d{3}(-\d+)?)?(-verbatim)?\.md$	
PO-F19	PO	^reviews/\d+/_review-s\d{3}-proof-[a-z0-9-]+\.md$	
PO-F20	PO	^reviews/[^/]+/_triage-[a-z0-9-]+-verbatim\.md$	
PO-F21	PO	^reviews/S-\d{3}/_(gap-check-after-approval-verbatim|merge-check|orchestrator-[a-z0-9-]+|source-check-github-facts-verbatim|plan-review-s\d{3}-round\d+-note)\.md$	
PO-F22	PO	^docs/briefs/(?!README)[^/]+\.md$	
PO-F23	PO	^docs/reports/(?!README)[^/]+\.md$	
PO-F24	PO	^specs/S-\d{3}-[^/]+\.md$	
PO-F25	PO	^docs/sprints/[^/]+\.md$	
PO-F26	PO	^docs/trials/[^/]+\.md$	
PO-F27	PO	^CHANGELOG\.md$|^VERSION$	
PO-F28	PO	^docs/research/\d{3}_[^/]+\.md$	
PO-F29	PO	^digest/|^docs/DIGEST\.md$	
PO-F30	PO	^reviews/\d+/_reviewer-brief\d+-verbatim\.md$	
PO-N01	PO	^(tools|tests|scripts)/|^reviews/S-\d{3}/.*\.py$|^docs/research/[^/]+\.py$	
PO-N02	PO	^(\.claude|\.github|governance)/|^(\.gitignore|AGENTS\.md|CLAUDE\.md|README\.md|OPERATING_MODEL\.md)$	
PO-N03	PO	^(template|template-v3|portfolio-template)/	
PO-N04	PO	^docs/(archive|proposals)/|^docs/(briefs|reports)/README\.md$	
PF-F01	PF	^ideas/IDEAS\.md$	
PF-F02	PF	^ideas/KICKOFF-[a-z0-9-]+\.md$	
PF-F03	PF	^ideas/NEXT-SESSION\.md$	
PF-F04	PF	^library/facts/(?!_TEMPLATE)[^/]+\.md$	
PF-F05	PF	^library/patterns/(?!_TEMPLATE)[^/]+\.md$	
PF-N01	PF	^ideas/basis/|^library/README\.md$|^library/(facts|patterns)/_TEMPLATE\.md$	
```
<!-- census-groups:end -->

<!-- census-check:begin -->
```python
# The census self-check: read-only. Lists every tracked file of the four repositories
# at origin/main, and the files item/P-005 adds, then prints each file that no group
# or two groups claim. Empty output means every file is placed exactly once.
import re, subprocess
CENSUS = 'specs/S-018-census.md'
REPOS = {'SD': '/home/user/Service-Desk', 'ML': '/home/user/Model-Lab',
         'PO': '/home/user/Personal-Org-Operating-Model', 'PF': '/home/user/portfolio'}
def git(repo, *a):
    return subprocess.run(['git', '-C', repo] + list(a), capture_output=True,
                          text=True, check=True).stdout
text = open(CENSUS, encoding='utf-8').read()
block = re.search(r'<!-- census-groups:begin -->\n\x60{3}\n(.*?)\x60{3}', text, re.S).group(1)
groups = []
for line in block.splitlines():
    if not line.strip():
        continue
    gid, proj, pattern, test = (line.split('\t') + [''])[:4]
    groups.append((gid, proj, re.compile(pattern), test.strip()))
listing = [(p, 'origin/main', path) for p, repo in REPOS.items()
           for path in git(repo, 'ls-tree', '-r', '--name-only', 'origin/main').splitlines()]
listing += [('SD', 'origin/item/P-005', path) for path in
            git(REPOS['SD'], 'diff', '--name-only', '--diff-filter=A',
                'origin/main...origin/item/P-005').splitlines()]
cache = {}
def lines(p, rev, path):
    if (p, rev, path) not in cache:
        r = subprocess.run(['git', '-C', REPOS[p], 'show', f'{rev}:{path}'], capture_output=True)
        cache[(p, rev, path)] = r.stdout.decode('utf-8', 'replace').split('\n')
    return cache[(p, rev, path)]
def passes(test, p, rev, path):
    # clauses joined by ' && ': 'l1 RE' (first line), 'has RE' (any line),
    # 'count RE <op><n>' (lines matching RE), each negated by a leading '!'
    for clause in filter(None, test.split(' && ')):
        neg = clause.startswith('!')
        kind, arg = clause.lstrip('!').split(' ', 1)
        L = lines(p, rev, path)
        if kind == 'l1':
            ok = bool(re.match(arg, L[0] if L else ''))
        elif kind == 'has':
            ok = any(re.match(arg, l) for l in L)
        else:
            rx, opn = arg.rsplit(' ', 1)
            n, k = sum(1 for l in L if re.match(rx, l)), int(opn[1:])
            ok = {'=': n == k, '>': n > k, '<': n < k}[opn[0]]
        if ok == neg:
            return False
    return True
for p, rev, path in listing:
    hit = [g[0] for g in groups if g[1] == p and g[2].search(path) and passes(g[3], p, rev, path)]
    if len(hit) != 1:
        print(f"{p} {rev} {path}: {', '.join(hit) if hit else 'no group'}")
```
<!-- census-check:end -->

Its output, run on 2 December 2026 against the commits in "The listings": empty (no file is assigned to no group or to two).
