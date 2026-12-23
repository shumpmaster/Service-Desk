# S-023 locked checks

*Written by the Check author from specs/S-023.md, frozen 9 December 2026 at draft 2 (read on item/P-005 at 9f2a7ac8), before any work exists. S-023 extends S-020 and S-022 and supersedes neither. These files are exactly its section "What changes in the locked checks" (specs/S-023.md:70-91), items 1 to 9. No file under tests/acceptance/S-018/ or tests/acceptance/S-020/ is edited: each stands, and this directory's runner runs it with the copies below in its place (:71, :114). Never edited once locked; a new spec supersedes them.*

## How to run

`node --test tests/acceptance/S-023/` from the repository root, Node 22, nothing installed. From S-023's freeze this is the run the Build gate reads for the timeline's locked checks (:90); `node --test tests/acceptance/S-020/` stands unchanged beside it. Node resolves the directory through package.json's `main`, run.cjs, which in one process:

1. Registers S-020's hooks (../S-020/s020-hooks.mjs), then S-023's (s023-hooks.mjs), which run first and hand on every import they do not change. So:
   - S-018's standing test files run exactly as S-020's runner runs them: S-020's `node:test` stand-in (its supersede table, its copies rule for the three repository copies, AC61's one allowed finding) and S-020's d3-lib.mjs. Their `./d2-lib.mjs` is S-023's copy (item 8, below).
   - S-020's own test files take `./d2-lib.mjs` from S-023's copy too, and `node:test` from s023-node-test.mjs, which skips only item 7's test (`superseded by S-023: tests/acceptance/S-020/s020-d2-ac9-14-16-54-home.test.mjs:45 is held by tests/acceptance/S-023/s023-d2-ac9-14-16-54-home.test.mjs (specs/S-023.md:83)`) and runs every other test unchanged.
2. Installs, before any test file loads, the reading of each completed copy in its locked file's place (s023-supersede.mjs `redirectCaseReads`): node:fs's `readFileSync`, `readFile` and `promises.readFile` take the copy for a locked case file s023-supersede.mjs `CASES` names, and are unchanged for every other path. So a test that loads one of those files by its folder (`loadCases('d3-j4')`, `loadCases20('j4')`, `caseByName`, `case20`), by an explicit path (`loadD2('from-d3/…')`, s020-d2-ac12-13-53-56-words.test.mjs:144's `../../../S-020/cases/j4/…`) or by a case's `records_from`, `records_from19` or `fifth_from` reads S-023's copy (:87).
3. Imports every S-018 test file S-020's runner imports (all of tests/acceptance/S-018/*.test.mjs but d3-ac41-unseen-count.test.mjs, S-020's `MOVED_FILES`), then every test file of S-020, then every *.test.mjs here. A file that throws while it loads is reported as a failing test of its own, `loads: <file>`, and the files after it still run.

Which tests may be red once the build is in: exactly those S-020's README names (AC61's census :27, with AC61's one expected finding only), and none else. A test that reads the three repository copies needs `S018_CLONES` as S-020's README says.

**Before the build.** Every check that runs code fails with `does not exist yet: the S-018 adapter tests/desk/S-018/adapter.mjs is not there yet` until the Builder's adapter exists, as under S-020's runner. s023-ledger.test.mjs runs now and passes.

## The completed J4 cases (items 1 to 6, :73-82)

**A J4 case's read holds the record behind every listed entry's `due_at` by S-023 AC1 and AC2, the history and earlier version of a missing card's status file and every hold card's adding commit among them.** J4's `due_at` is always a time taken from a record the read holds (S-023 AC1); a case whose read lacks that record cannot be passed by a build that does not guess.

**d3-3, settled for J4 (S-023 AC1, the owner's answer "When first listed (Recommended)"): J4's `due_at` for a question is the main-line commit holding its file (S-023 AC1), and AC40's start stays its pull request's `created_at`.** A gate card is likewise due at the main-line commit holding its card file in queue/; its gate case's commit stays AC40's start.

Each copy sits under cases/, at `cases/<spec>/<folder>/<file>` for the locked `tests/acceptance/<spec>/cases/<folder>/<file>`. Each keeps its locked file's `case`, `kind`, `now`, `about`, `spec`, `note`, `sources`, `expect_waiting` (but where item 1 adds an entry and item 5 narrows two) and `altered` notes, and every record the locked file holds, unchanged (but item 3's corrected environment). Each record added is GitHub's own object as read on 9 December 2026 (`gh api`, checked against `git` in /home/user/Service-Desk), in the form S-018's README fixes (README.md:46: a commit's `files` keep `filename` and `status`; personal e-mail addresses read `redacted@invalid`), dated no later than its case's `now`, and named in the case's `sources` with `"read": "2026-12-09"`. The commit objects added that a locked case already held (3a78b9a1) and the deployment and status already in S018-D3-AC40B-sd-deploy.json (6921141774) are the same objects, byte for byte.

| Item | Locked file (tests/acceptance/…) | What the copy adds |
| --- | --- | --- |
| 1 (:73) | S-020/cases/j4/S020-J4-sd-merge-by-hand.json, -merge-conflict.json, -merge-merged.json | the commit objects 984f4bc7 (adds queue/P-005-dor-2.md, 2026-11-13T05:36:25Z) and ba691710 (adds docs/gates/P-005/design-gate-1-case.md, 05:22:15Z); docs/gates/P-005/design-gate-1-case.md in `files`, as on the case's main; one `expect_waiting` entry, P-005-dor-2 due 2026-11-13T05:36:25Z by AC1's gate rule. A build that dated the gate by its gate case would give 05:22:15Z and fail it. |
| 2 (:74) | S-020/cases/j4/S020-J4-sd-missing-card.json, -missing-card-found.json | the commit object 3a78b9a1 (adds queue/ci-hold-36132341d06c.md, 2026-11-11T21:44:33Z), so the newest hold card is told (884ce48d's ci-hold-5c01bb4f4ce3). In -missing-card.json also status/P-004.toml's history on main to the head (`file_history`: 2a09981a, 7f62d93c, 51633938, newest first; 2a09981a the last to change it before 821406df) and its version at 2a09981a's first parent a6c41854 (`files_at`: `state = "dispatched"`, no `gate`, no `card`), so 2026-11-04T20:54:17Z is read, not inferred (AC2); and an `altered` note that 2a09981a's `files` still list queue/P-004-dor-fail-1.md as added while the tree read leaves it out. |
| 3 (:75-79) | S-018/cases/d3-j4/S018-D3-J4-deploy-waiting.json and its copy S-018/cases/d2/from-d3/ | `deployments`: 8002602958 (production, created 2026-11-23T15:12:31Z; run 45202613953 attempt 1) and 6921141774 (preview, created 2026-10-07T21:18:46Z; run 37686411421 attempt 2); `deployment_statuses`: each one's first `waiting` status only (8002602958's earlier of two at 15:12:33Z, id 22938675844; 6921141774's at 21:18:47Z), its later `queued`, `in_progress` and `success` left out (noted under `altered`); `pending_deployments` for 37686411421 corrected to `preview` (id 23696227712, as the run's own approval record names it; noted under `altered`). |
| 4 (:80) | S-018/cases/d3-j4/S018-D3-J4-sd-2026-11-12-failure.json and its copy | the commit objects 8b6f2cdf (adds decisions/P-003/failure-15-notes.md, 2026-11-12T14:29:35Z) and 2e68a77e (adds decisions/Q-026/stop-1-notes.md, 08:18:34Z), the records its expected times already name. |
| 5 (:81) | S-018/cases/d3-j4/S018-D3-J4-sd-2026-11-17.json and its copy | `due_choice` of question:P-005-s012-pr-counted and question:P-005-s012-pr-return narrowed to `["2026-11-16T00:38:17Z"]`, the main-line commit 99560d9e, with `why` naming AC1's question rule. |
| 6 (:82) | S-018/cases/d3-j4/S018-D3-J4-po-q033-open.json | none: its read holds 2981b9d, which adds questions/Q-033-approve-s041.md (d3-5); pull request #66 opened after its `now`. No copy. |

## The read case's additions (item 2)

Two optional fields of a `read` case's `projects[]` entry (README.md, "Extending it"), so every standing case stays valid:
- `"file_history": { "<path>": [ <GET /repos/{o}/{r}/commits?sha=<main>&path=<path>, every page, newest first> ] }`: the commits that changed the file in main's history up to `main`, as GitHub lists them (each item as GitHub gives it, without `files`).
- `"files_at": { "<sha>": { "<path>": "<text of the file at that commit>" } }`: a file as it stood at an earlier commit (GET /repos/{o}/{r}/contents/{path}?ref={sha}, its content decoded).

Both are file-history and file reads of the kinds S-020:553 allows (S-023 J1, :95).

## The quiet line's capture (item 7, :83)

s023-d2-ac9-14-16-54-home.test.mjs is S-020's test at s020-d2-ac9-14-16-54-home.test.mjs:45, with only :53 changed: the capture of "Nothing waits on you in …" ends before the next "Checking " or "Can't read" line, a full stop or the end of a line, read on the unflattened `r.text` (`/Nothing waits on you in (.*?)(?=\s*(?:Checking |Can[’']t read|\.|\n|$))/`). It accepts the quiet line with or without a closing full stop. The check that the line does not name the unread project stays, with the same `short()` names. This rests on the owner's approval at the freeze, whose card names it.

## The view kind, S-023's additions (item 8, :84)

Two optional fields of part 2's `view` case (d2-README.md, "The view kind"), so every standing case stays valid:
- `"opened_at": "<RFC 3339>"`: the moment the desk opened on this device. Absent: not given, today's behaviour.
- per project, `"kept": true`: that project's `read_at.ok` is a successful read kept on the device from an earlier open (S-020 AC38), not one made since the desk opened. Absent or false: `read_at.ok` is as d2-README.md says, a read since the desk opened.

Since the loaders and S-020/d2-lib.mjs are locked, S-023's own d2-lib.mjs (S-020's, line for line, but that `view` carries a place's `opened_at` to the adapter) is resolved by S-023's hooks as S-020's hooks resolve S-020's copies; `kept` rides in the case's `projects`, which `view` hands over whole.

s023-ac14a-late-first-open.test.mjs (`join-test: S-023/J2`) holds AC14a on S018-D2-four-projects: no project with a successful read and none kept, the desk opened 5 minutes before the view, every read since failed; on `#/t/`, `#/t/needs` and a project's page the banner reads "Late: no read has worked in the 5 minutes since the desk opened. The desk reads every 2 minutes, so nothing here is known yet.", and AC14's "Late: the last read was" does not appear. A second view, with one project's kept read 5 minutes old, shows AC14's words with that read's time, not AC14a's.

## The supersede table and runner (item 9, :85-90)

- **s023-supersede.mjs**: `CASES`, each of the eleven locked case files of items 1 to 5 with its copy and the spec line; `SUPERSEDED`, item 7's test (`s020-d2-ac9-14-16-54-home.test.mjs`, `at: 45`) with the S-023 test that supersedes it; `LOADERS`, every test S-020's runner runs that loads one of these files, and how. Found by search on item/P-005 at 9f2a7ac8, they are the spec's list (:90) and one more: S-020's s020-j4-waiting, s020-ac57-card, s020-ac63-shared-code, s020-d2-ac12-13-53-56-words, s020-d2-j17-not-recorded, s020-j13-addresses, s020-j5-alerts, s020-j6-actions and **s020-ac62-fifth-project** (its fifth project is built by s020-lib.mjs `ac62Reads` from S018-D3-J4-sd-2026-11-17, cases/ac62's `fifth_from`), and S-018's d3-j4-waiting, d3-j10-widget, d3-ac38-limits, d3-ac42-hand-check, d3-ac57-card, d3-ac57b-card, d3-j6-actions, d2-ac12-13-53-56-words, d2-j15-at-work and d2-j17-not-recorded.
- **s023-hooks.mjs**, **s023-node-test.mjs**, **run.cjs**, **package.json**: as "How to run" says.
- **s023-ledger.test.mjs** holds the table against the files: each copy adds exactly its item's records and changes nothing else; the d3-j4 and from-d3 copies are the same; item 7's copy and d2-lib.mjs differ from S-020's only in their one line; the loaders found by search are exactly `LOADERS`, and with the copies in place each way of loading reads the copy; this README holds item 9's line.

J1 (:94-105) is covered, as the spec says, by `join-test: S-019/J4` as S-023's copies of the cases run it: s020-j4-waiting.test.mjs (and S-018's d3-j4-waiting.test.mjs) run here on items 1 to 5 (run.cjs carries `join-test: S-023/J1`), and by the Builder's tests under tests/desk/** for the reads across calls. AC3 needs no locked change (item 10, :91).

## Open points

- **S23-1.** `LOADERS` names one test more than the spec's list (:90): s020-ac62-fifth-project.test.mjs reads S018-D3-J4-sd-2026-11-17 through cases/ac62's `fifth_from`. Under the runner it reads the copy, whose change (item 5) is to `expect_waiting` only, which `ac62Reads` does not read, so nothing it checks changes.
- **S23-2.** Item 2 offers the version at the first parent "or" the commit's patch; the copy holds the version (`files_at`) and the history (`file_history`), and keeps 2a09981a's commit object as the locked case holds it, without a `patch`.

## Added 23 December 2026: a question waits since it reached main

s023-waiting-since.test.mjs holds AC1's rule for an owner question where GitHub shows two commits adding its file: the branch's, hours earlier, and the merge that brings it to main. In the older cases the merge is the only one shown, so a desk that takes the branch's time passes them. The file's own history (`file_history`) names the branch's commit alone, as GitHub's does.

- **cases/waiting-since/S023-J4-waiting-since-sample.json**: sample records made with git at fixed dates. A question brought by a merge, one committed straight on main, and one asked, answered and opened again, each with every commit main reaches.
- **cases/waiting-since/service-desk-452.json**: the real branch commit 17b1bf60 and the real histories, laid over S-023's copy of S018-D3-J4-sd-2026-11-17, which holds only the merge, 99560d9e.
- **The Check author's reading, for a question opened again:** it waits since the merge that brought back the file main holds today. AC1 names "the main-line commit holding its question file" and does not speak of a second one; the first wait ended when its answer landed and its file left main.
