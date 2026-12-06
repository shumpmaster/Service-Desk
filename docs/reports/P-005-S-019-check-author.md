# S-019's locked checks: the Check author's return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGLxL1Y4CMTUWrrEXuK), 5 December 2026. Brief: docs/briefs/P-005-S-019-check-author.md. The commit is 5ec656f9 on build/check-author/S-019, from item/P-005 at aeaf4bef, pushed as a backup; not yet reviewed or merged. Its return follows unchanged.*

---

## Check author, S-019: what S-019 changes is now written as checks and committed

S-019's checks are written and committed on build/check-author/S-019 at 5ec656f9, author `check-author <check-author@agents.invalid>`. The commit adds 42 files under tests/acceptance/S-019/ and checks/S-019/, and nothing outside them. Nothing was pushed or merged. I did not open src/, docs/handover/, docs/reports/ or tests/desk/ anywhere.

Two things do not meet the brief as written:
- **The suite has 5 failures that are not "does not exist yet".** They are all in S-018's standing tests and come from S-018's own causes: AC40's Model-Lab clone and AC61's census. S-018's own run fails them too.
- **The joins check still exits 1.** It finds every marker that section :742 names. It also asks for markers on joins the section does not name, and it calls J6 "J7".

Worktree: /tmp/claude-0/s/177609107540/scratchpad/wt-check

### 1. Changed (by file, all under tests/acceptance/S-019/ unless marked)
- **Runner and supersession**
  - **package.json, run.cjs, s019-hooks.mjs, s019-node-test.mjs:** run every standing S-018 test file from tests/acceptance/S-018/ as it is (all but d3-ac41-unseen-count). S-018's files get S-019's d2-lib.mjs and d3-lib.mjs. Each superseded or moved test is skipped by the line of its `test(` call, and the skip message names its S-019 replacement or where it moved.
  - **s019-supersede.mjs:** the table of superseded tests, moved tests and cited lines.
  - **s019-ledger.test.mjs:** checks that table against the section.
- **Shared helpers (copies of S-018's, with only the lines the spec names changed)**
  - **d2-lib.mjs:** S-018's :39, :66 and :184-186 moved under `#/t/`.
  - **d3-lib.mjs:** S-018's :72-77, :80-87 and :94-96 for nine kinds, and :207-216 (`unseen()` now throws "moved").
- **Copies of S-018 test files, with only the superseded tests kept and addresses moved under `#/t/`**
  - s019-d2-ac9-14-16-54-home.test.mjs
  - s019-d2-ac12-13-53-56-words.test.mjs: also changes :153-154, :190 and :193, and adds its own AC53 test at :226.
  - s019-d2-j14-last-look.test.mjs
  - s019-d2-j17-not-recorded.test.mjs
  - s019-d2-j7-outside-check.test.mjs
  - s019-d3-ac45-notes.test.mjs: the `unseen count` entry and its words are removed.
  - s019-j13-addresses.test.mjs: adds its own J13 and AC9 tests at :190, :209 and :231.
  - s019-j6-actions.test.mjs: adds its own J6 tests at :113, :126 and :132.
- **New test files**
  - s019-j4-waiting.test.mjs
  - s019-j5-alerts.test.mjs
  - s019-ac62-fifth-project.test.mjs
  - s019-ac63-shared-code.test.mjs and s019-ac63-probe.mjs
  - s019-ac40-new-kinds.test.mjs
  - s019-ac57-card.test.mjs
  - s019-j11-experiments.test.mjs
  - s019-lib.mjs (helpers for these)
- **Cases**
  - cases/j4/: 8 cases.
  - cases/ac62/: a recipe that builds the records from S-018's cases when the test runs.
  - cases/ac40/: 1 case.
  - cases/ac57/: 5 cases.
- **README.md:** how to run; which kinds the checks use; the adapter contract's S-019 additions; the cases; the supersession table; open points S19-1 to S19-11.
- **checks/S-019/review-rubric-d3.md:** D3-R12 without "and AC41's".

### 2. Why
Brief P-005-S-019-check-author.md asks for exactly what specs/S-019.md:717-744 lists. S-018's locked files are never edited. Each S-019 check supersedes the S-018 test it replaces, and the parts that move with AC41's count are skipped as "moved".

### 3. Verified

**`node --test tests/acceptance/S-019/`:** 504 tests: 23 pass, 402 fail, 79 skipped (72 superseded, 5 moved, 2 skips of S-018's own). The failures group like this:

| Count | Failure | Cause |
|---|---|---|
| 391 | "does not exist yet: the S-018 adapter tests/desk/S-018/adapter.mjs is not there yet" | no build yet |
| 3 | "does not exist yet: docs/handover/experiments/P-005-E2-result.md…" | not in this sparse checkout |
| 2 | "does not exist yet: docs/handover/P-005/…" | not in this sparse checkout |
| 1 | "does not exist yet: src/notify is not in this checkout" | AC63's static check; src/ is left out here |
| 4 | "does not exist here: AC40 needs a full clone of shumpmaster/Model-Lab holding 32f1010…" | S-018's standing d3-ac40 and d3-ac40b, same as S-018's own run |
| 1 | the census check's list | S-018's standing AC61, which reads today's records, same as S-018's own run |

J11 (7 tests) and the ledger (5) pass now.

**`python3 governance/checks/v3_checks.py joins --root .`:** exits 1. It finds every marker :742 names: `join-test: S-019/J4`, `S-019/AC20`, `S-019/J5`, `S-019/J6`, `S-019/J11`, `S-019/J13`, `S-019/AC62` and `S-019/AC63`. It still lists S-019/J1, J2, J3, J7 at :661 and :662, J8, J9, J10, J12, J14, J15, J16 and J17 (open points S19-1 and S19-2).

**Broken versions (scratch only: /tmp/claude-0/s/177609107540/scratchpad/fakes/, not committed).** The good fake adapter passes every targeted test. Each break fails with the line shown:

| Check | Break | Failing line |
|---|---|---|
| J4 | j4-noleave | `{"kind":"hold"} is on the list (ci-hold-36132341d06c) but must not be — J4: a hold card leaves the list once…` |
| J4 | j4-openkey | `status:P-004: open_key "…|card|queue/P-004-dor-fail-1.md" does not end "|missing-card|status/P-004.toml"` |
| AC20 | core-name | `core screen Waiting draws ci-hold-36132341d06c as ["hold","Hold"], not J4's ["hold","Hold card"]` |
| AC53 (core screen) | core-name | `the core Waiting screen draws ci-hold-36132341d06c as ["hold","Hold"]; J4 gives ["hold","Hold card"]` |
| J13 / AC9 | ac9-core | `the start address, no fragment: landed on ["#/","core","home"], not the timeline's home ["#/t/","timeline","home"]` |
| J13 / AC9 | ac9-link | `the timeline's link to the core home: landed on ["#/t/","timeline","home"], not ["#/","core","home"]` |
| J13 / AC9 | j13-core-timeline | `#/: opened ["#/","timeline","home"], not the core home` |
| J6 | j6-hold | expected `…/actions/runs/46428537474`, actual `…/actions/workflows/governance.yml` |
| J6 | j6-merge | `".../blob/main/queue/Q-028.md" is not queue/Q-028-merge-by-hand.md on main` |
| J6 | j6-missing | `".../queue/P-004-dor-fail-1.md" is not status/P-004.toml on main` |
| J5 | j5-group | `s1 sends them in three notices, each naming its one step: [3], not [1,1,1]` and `s1: a notice names 3 steps, not exactly one` |
| J5 | j5-clear | `s1: its clear_log holds "P-004-dor-fail-1" in clear` |
| J5 | j5-nofilter | `s1 …Personal-Org-Operating-Model: sent ["pr:66","question:Q-033-approve-s041"], J5's rule with J4's filter sends []` |
| J5 | j5-forget | `s2 shumpmaster/Service-Desk: from_run null, not "s1"` |
| J5 | j5-plain (no signature) | `s4 …: from_run "s3", not null` and `s1: its sealed holds "P-004-dor-fail-1" in clear` |
| AC62 | ac62-fixed4 | `a2 sent [] for the fifth project, not each of its waiting steps [...]` |
| AC62 | j5-clear | `a2's clear log holds "shumpmaster/Fifth-Sample"` |
| AC62 | j5-forget | `a2 sent [...] again for shumpmaster/Service-Desk, already connected` |
| AC63 | env | `src/lib/model.js:1: environment variable read "GH_TOKEN"` |
| AC63 | file | `src/lib/model.js:1: fs.readFileSync "/etc/hostname"` |
| AC63 | importfs | `src/lib/model.js imports node:fs` |
| AC63 | fetch | the adapter failed at `globalThis.fetch … src/lib/model.js:1:40` (the network trap refuses it) |
| AC57 | ac57-line | `its one line on what it is reads "Merge card", not the desk's words "a merge to do by hand"` |
| AC57 | ac57-actions | `its actions are ["Open on GitHub","Re-run"], not Open on GitHub alone` |
| J11 | E1 line 3 put back to S-018 | `P-005-E1 line 3: … spec: specs/S-018.md (J11, AC40)` |
| J11 | E1 rule heading put back to S-018 | 6 of 7 tests fail |
| Ledger | a stray line in d3-lib | `S-018 line 124: add "// stray change"` |
| Ledger | an address left as `#/bell` | `s019-d2-j14-last-look.test.mjs:39: an address not under #/t/` |

### 4. Undone
- **AC40's case was not run against a fake.** Its scratch repository clones Service-Desk and checks out 821406df into a temp folder, which would write src/ there. So the AC40 test was run only to its "does not exist yet".
- **The copied d2 tests' behaviour (as opposed to their text) was not run against a fake.** The ledger holds each copy to its S-018 original.

### 5. Needed outside my surface
- **The joins check, or the spec, for S19-1 and S19-2.** The spec heads J6 "J7" at :661, and the joins check asks for S-019 markers on joins the section leaves standing.
- **S-018's AC40 Model-Lab clone (32f1010) under `S018_CLONES`.** S-018's standing d3-ac40 and d3-ac40b tests need it.
- **The AC61 census,** which reads today's records, so its result is beyond S-019.

### 6. Open questions (full text in README.md)
- **S19-1:** :661 heads J6 as "J7".
- **S19-2:** the joins check wants J1-J17 markers; :742 names only some joins.
- **S19-3:** :727 numbers d3-lib.mjs's lines as S-018 does; S-019's copy has an 8-line header.
- **S19-4:** d2-ac12 :153-154 also change, though the spec names only :190 and :193. d2-ac12 :116 and d2-j7 :23 and :70 are superseded through :114 and :19.
- **S19-5:** no S-019 adapter path is named, so S-018's is used.
- **S19-6:** AC40 lists the three kinds "apart", but S-018's standing ac40 tests reject kinds outside six in `waits`, and their windows hold real hold cards. My check accepts the three in `waits` or in an `apart` list; I made no choice between them.
- **S19-7:** merge, missing and portfolio cards are samples or altered records.
- **S19-8:** there is no batch 1 form for a status file, so the missing card is checked without one.
- **S19-9:** J5 does not say whether an entry whose `changed_at` moved keeps its old pair in `notified`. The check neither requires nor forbids it.
- **S19-10:** the AC40 listing of a portfolio queue card has no check named in the section, so none is written.
- **S19-11:** d3-lib.mjs adds lines within the cited ranges, not only changes them.

### Table: each item of the section → its check
Numbers like :721 are lines of specs/S-019.md. File paths are under tests/acceptance/ unless marked.

| Item | Where it is checked |
|---|---|
| :721 d2-lib.mjs :39, :66, :184-186 | S-019/d2-lib.mjs (S-018's lines +7); ledger :43 |
| :721 tests building addresses through d2-lib (d2-ac11 :24, :36; d2-ac47 :111; d2-j15 :15, :107; d2-j3 :33, :43, :109) | stand (S-018 files), run with S-019's d2-lib |
| :721 d2-lib :77 | stands (S-018 d2-lib.mjs line, carried into S-019's copy) |
| :722 d2-j13, every test | S-019/s019-j13-addresses.test.mjs :36-162 |
| :722 / :742 J13 core `#/` and `#/p/<name>` | s019-j13 :209 |
| :742 AC9 start address, bare open, link | s019-j13 :231 |
| :742 J13 sheet kinds hold, merge, missing card | s019-j13 :190 |
| :723 d2-ac9 lines | s019-d2-ac9-14-16-54-home :32-120 |
| :723 d2-ac12 address lines | s019-d2-ac12 :30, :69, :85, :105, :118, :145, :206 |
| :723 d2-j14 lines | s019-d2-j14-last-look :42, :63, :74, :86, :95 |
| :723 d2-j17 lines | s019-d2-j17-not-recorded :89, :173 (helpers :346, :352 and :354 stand via d2-lib) |
| :723 d2-j7 lines | s019-d2-j7-outside-check :32, :47, :65, :79, :88 |
| :724 d3-j6 :102-126 (AC24) | s019-j6-actions :68 |
| :724 d3-README.md and d2-README.md address lines | S-019/README.md, "The adapter contract, S-019's additions" |
| :727 d3-lib :72-77, :80-87, :94-96 | S-019/d3-lib.mjs; ledger :51 |
| :727 d3-README lines :19, :38, :85, :124 | S-019/README.md |
| :728 d3-j4 :77-90 | s019-j4-waiting :56 (nine kinds and the portfolio card), :80 (leaving rules) |
| :728 d3-j4 :121-147 (AC18, AC58) | s019-j4-waiting :124, and :102 |
| :728 d3-j4 :149-172 (AC20) | s019-j4-waiting :158 |
| :728 d3-j4 :194-201 (AC44) | s019-j4-waiting :184 |
| :729 d3-ac41 whole | moved |
| :730 d3-j9 :109-126, :10 `unseen` import, :2-6 header | moved |
| :730 d3-ac38 :16 | moved (skipped by name) |
| :730 d3-ac45 :32-34 | s019-d3-ac45-notes :37 |
| :730 rubric-d3 :29 "and AC41's" | checks/S-019/review-rubric-d3.md:5 |
| :730 d3-lib :207-216 | moved (`unseen()` throws) |
| :730 d3-README :27, :41, :80, :88, :164 | moved |
| :731 lines noted standing | stand (S-018 files) |
| :732 d2-ac12 :190 and :193 | s019-d2-ac12 :145 (the test), :226 (AC53 on the core Waiting screen) |
| :733 d3-ac57 :25 and :40 | s019-ac57-card :40, :62 |
| :733 d3-ac57b :52 | s019-ac57-card :92; batch 1 cases at :77 |
| :736 d3-j5 :127-140 | s019-j5-alerts :158 |
| :736 d3-j5 :79 and :104 logic on the sealed record, with the new cases | s019-j5-alerts :102, :131 |
| :736 the clear log | s019-j5-alerts :184 |
| :736 d3-j5 :79 and :104 themselves | stand (S-018 file) |
| :740 s018-j11 :26, :42, :47, :52, :58, :63, :73 | s019-j11-experiments :34-72 |
| :740 s018-j11 :32 | stands (S-018 file) |
| :742 `join-test: S-019/AC62` | s019-ac62-fifth-project :44, :75 |
| :742 `join-test: S-019/J11` | s019-j11-experiments :1 |
| :742 `join-test: S-019/J4` and `S-019/AC20` | s019-j4-waiting :1-2 |
| :742 `join-test: S-019/AC63` | s019-ac63-shared-code :60, :84 |
| :742 `join-test: S-019/J6`, the three pages | s019-j6-actions :113, :126, :132 |
| :742 AC40 case for the three kinds | s019-ac40-new-kinds :76, :92, :100 |
| :742 d3-ac40 and d3-ac40b | stand (S-018 files) |
| :744 every other file and line | stands (S-018), run by S-019/run.cjs |

