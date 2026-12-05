# S-019 locked checks

*Written by the Check author from specs/S-019.md, frozen 5 December 2026 at draft 9 (5631ec2f; item/P-005 at aeaf4bef; L-0079), before any work exists. S-019 supersedes specs/S-018.md for M7 and M8; its section "Locked checks whose meaning S-019 changes" (specs/S-019.md:717-744) names every S-018 check whose meaning changes, and these files are exactly those checks and the new ones it names at :742. S-018's locked checks (tests/acceptance/S-018/, checks/S-018/) are never edited: each S-019 check here supersedes the S-018 test or line it replaces, and everything the section says stands is run as it is, from tests/acceptance/S-018/, by this directory's runner. Never edited once locked; a new spec supersedes it.*

## How to run

`node --test tests/acceptance/S-019/` from the repository root, Node 22, nothing installed. Node resolves the directory through package.json's `main`, run.cjs, which in one process:

1. registers s019-hooks.mjs, then imports every S-018 test file the section says stands (specs/S-019.md:744), from tests/acceptance/S-018/, as it is: every `*.test.mjs` there but d3-ac41-unseen-count.test.mjs, which moves whole (:729). For those files only, the hooks (a) resolve `node:test` to s019-node-test.mjs, which runs every test unchanged except the ones s019-supersede.mjs names by the line of their `test(` call, which it reports as skipped with the S-019 file that supersedes them ("superseded by S-019: <file>:<line> is held by tests/acceptance/S-019/<file> (<spec line>)") or the spec they moved to ("moved, not run for S-019: … the weekly count's own spec's (L-0073; …)"); and (b) resolve `./d2-lib.mjs` and `./d3-lib.mjs` to S-019's copies, which carry the lines the section changes (:721, :727, :730). The other shared helpers (s018-lib.mjs, d2-t11.mjs, d3-trap.mjs) stand (:744) and are imported as they are;
2. imports every s019-*.test.mjs here.

`node --test tests/acceptance/S-018/` still runs S-018's checks as S-018 locked them; it is not S-019's suite.

Until the Builder's adapter exists every check that runs code fails with `does not exist yet: the S-018 adapter tests/desk/S-018/adapter.mjs is not there yet`, AC63's static check with `does not exist yet: src/notify is not in this checkout` where src/ is absent, and AC45's and AC46's with S-018's "does not exist yet" messages. Three of S-018's standing checks fail here for S-018's own reasons, unchanged by S-019: AC40's Model-Lab cases need a full clone holding 32f1010 under `S018_CLONES` ("does not exist here"), and AC61's census reads the records as they stand today. J11 (S-019's, and S-018's :32 and :68, which stand) and s019-ledger pass now.

S-019's checks reach the Builder's code only through S-018's one adapter, tests/desk/S-018/adapter.mjs, run as S-018's README fixes it (open point S19-5).

## Which kinds S-019's checks use

The freeze's confirmation (reviews/S-019/plan.md) noted that d3-README.md:11's "eleven kinds" counts `unseen-count`, which moves. S-019's checks use: part 1's kinds (README.md: `read`, `colours` and the rest, all standing); part 2's `view` (d2-README.md, its default address and the addresses d2-lib.mjs builds now under `#/t/`); of part 3's kinds, `waiting-list`, `widget-list`, `alert-run`, `action-page`, `notice-open`, `action-lanes`, `decoded-card`, `wait-count`, `device-log`, `device-log-link`, `value-targets` and `hand-check`, every one d3-README.md lists but `unseen-count`, which no check S-019 runs uses (it moves with AC41's count, :730); and one kind of S-019's own, `alert-job`. J4's entry has nine kinds: `card`, `question`, `gate`, `pull request`, `deploy`, `handover`, `hold`, `merge` and `missing card` (d3-lib.mjs `J4_KINDS`).

## The adapter contract, S-019's additions

The same adapter, run the same way. Every addition is optional for a case, so S-018's cases stay valid.

- **Addresses (J13).** Every timeline place is under `#/t/` (specs/S-019.md:668). d2-README.md:60, :64 and "AC55's places" read with `#/t/` in place of `#/` for every timeline place, and d3-README.md:23's `notice-open` address is `#/t/p/<repo>/s/<kind>/<id>` (:724). `view` adds to its result `"surface": "timeline" | "core"`, which part of the desk the address opened. An address of `""` is the start address with no fragment (src/public/manifest.webmanifest:5, `/`) and `"#"` an empty fragment (the bare open); both must land on `#/t/` (AC9). Of a core place (`#/`, `#/p/<name>`, `#/waiting` and the rest) the checks read only `address`, `surface`, `screen` (`"home"` for the core home, `"project"` for the core project page), `project` and `text`. The `do` tap `"open the core home"` follows the timeline's one link to the core home (AC9).
- **`waiting-list`** (J4, AC20). A J4 entry's `kind` is one of the nine; its `name` one of J4's fourteen (d3-lib.mjs `J4_NAMES`). Each row of `views.core.<screen>` is `{ "project", "id", "kind", "name" }`, J4's kind and name for that entry (AC20, AC53).
- **`alert-run`** (J5, AC23, AC50; :736). Input may add `"config": { "projects": [ { "repo": "<owner/repo>", "deploysNeedOwner": true | false } ] }` (the connected projects as src/config/projects.json lists them when the run starts; absent, the desk's own file applies, Service-Desk marked, :736), `"state_key": "<the job's state key; a test value>"` and `"sealed": [ { "run", "artifact" } ]` (the earlier runs' artifacts the route can find, each as that run returned it) in place of `logs` (`logs` stays allowed: it hands the lines as opened, as S-018's standing J5 tests do); per project `"may_merge": [ "pr:<n>" ]`, `"held": [ "question:<name>" ]` and `"runs": [ <GitHub run objects the read holds> ]`. The result adds `"sealed": "<this run's artifact>"` and `"clear_log": "<its log in the clear>"`; `lines` are the sealed record's lines as the desk opens them; every notice's `steps` holds exactly one step, and it adds `"words"`, the notice's text (the step's `name`, and its `title` but for a pull request).
- **`alert-job`** (AC62, AC63; new). One whole run of the alert job, its lists made by the card-making code from what it reads: `{ "kind": "alert-job", "run", "at", "now", "interruption", "config", "state_key", "sealed", "reads": { "<owner/repo>": <part 1's project entry: what the job's one read-only key read> | { "status": 404 } } }`; a 404 is a project outside the key's reach. Result: as `alert-run`'s.
- **`action-page`** (J6; :661). `target` may be `{ "kind": "hold" | "merge" | "missing card", "id" }`, with the case's `projects`; button `"Open on GitHub"`; `opens` is the page.
- **`decoded-card`** (AC57). `card.parts` adds `"kind_line"`, the one line on what a kind S-019 adds is, in the desk's words (null for the six), and `card` adds `"actions": [ "<words>" … ]`, the actions the card offers.
- **`wait-count`** (AC40; :469). The three kinds S-019 adds are listed apart, untimed, each with its `kind`, `project`, `id`, `start` and `reason`, either in `waits` (`timed: false`) or in a list `"apart"` of the same form (open point S19-6). A case's `scratch` commit may add `"remove": [ <path> … ]`, and a file's text may hold `{{head}}` and `{{tip:<branch>}}`, which the test fills in.

## S-019's cases

Every case names its sources; samples and altered copies say so in their `about`, `sample` or `note`.

- `cases/j4/` (J4, AC18, AC20, AC44, AC53, J6, J13, AC57's records): Service-Desk's main at 40d198f0 (30 November: its newest hold card queue/ci-hold-36132341d06c.md, run 46428537474 failed on the head) and 6bcce6e4 (run 46538063921 succeeded: the hold leaves); at 821406df, ALTERED (queue/P-004-dor-fail-1.md taken out: status/P-004.toml waits on a card whose file is not on main) and as it is; at 2730c0ce with a SAMPLE merge card queue/Q-028-merge-by-hand.md or -merge-conflict.md in the model's own form (Personal-Org-Operating-Model tools/orchestrator_git.py:3003-3013 at 0dcfbad7) on Q-028's real tip 5765c857, and at 6d7bc3d9 after Q-028's real merge c587bcd5; the portfolio's main at 7ca0159c, ALTERED, with Service-Desk's real stop card placed as queue/Q-026-stop-1.md. Files are main's queue/, questions/, dispatch-log/, specs/ (but S-001), docs/projects/, status/*.toml and, of decisions/, the answer and notes files of queue cards and the answers of questions; commits and runs are GitHub's objects, read 5 December 2026, personal e-mail addresses redacted.
- `cases/ac62/` (AC62, AC63): a recipe, built by s019-lib.mjs `ac62Reads` when the test runs: the four connected projects as S-018's J4 cases hold them, and a fifth project, `shumpmaster/Fifth-Sample`, ALTERED: Service-Desk's main at 02e5c964 with pull request #473, renamed (no fifth project is connected today).
- `cases/ac40/` (AC40): Service-Desk's full history to 821406df and three SAMPLE commits after it (a hold card, a merge card on an unmerged sample branch, P-004's card taken out), with run 46654567598 set on the scratch head (altered).
- `cases/ac57/` (AC57): the hold, merge and missing card of `cases/j4/`, with no batch 1 record; and the hold and merge cards with a SAMPLE batch 1 block in the form S-018's cases/d3-ac57b use.
- S-018's cases are read in place, unchanged.

## What each S-019 check supersedes, and what moves

Superseded S-018 tests are skipped by line when S-019's runner runs S-018's files (s019-supersede.mjs holds the list; s019-ledger.test.mjs holds it to the section). A copy (`s019-d2-*`, `s019-j13-*`, `s019-j6-*`, `s019-d3-ac45-*`) is S-018's file with only the superseded tests kept, each address written out moved under `#/t/` and nothing else, but for the lines the section names in it.

| S-019 check | supersedes (S-018) | spec |
|---|---|---|
| d2-lib.mjs (copy) | d2-lib.mjs:39, :66, :184-186 (and :13, its import); every test that builds an address through them changes with them and runs from S-018: d2-ac11-paging :24, :36; d2-ac47-numbers :111; d2-j15-at-work :15, :107; d2-j3-screens :33, :43, :109 | :721 |
| s019-j13-addresses.test.mjs | d2-j13-addresses.test.mjs: every test (:24, :32, :38, :44, :50, :57, :63, :72, :78, :89, :98, :110, :121, :134, :150); and S-019's own J13 and AC9 tests | :722, :742 |
| s019-d2-ac9-14-16-54-home.test.mjs | d2-ac9-14-16-54-home.test.mjs:23, :28, :36, :48, :61, :78, :99, :111 (the tests holding :24-127's addresses) | :723 |
| s019-d2-ac12-13-53-56-words.test.mjs | d2-ac12-13-53-56-words.test.mjs:41, :80, :96, :116 (reads :114), :129, :155 (with :190, :193 and the cases at :153-154), :216; and S-019's AC53 check on the core Waiting screen | :723, :732 |
| s019-d2-j14-last-look.test.mjs | d2-j14-last-look.test.mjs:33, :54, :65, :77, :86 | :723 |
| s019-d2-j17-not-recorded.test.mjs | d2-j17-not-recorded.test.mjs:80, :164 (its helpers :346, :352, :354 build through d2-lib.mjs) | :723 |
| s019-d2-j7-outside-check.test.mjs | d2-j7-outside-check.test.mjs:23, :38, :56, :70, :79 (:23 and :70 read :19's places) | :723 |
| s019-j6-actions.test.mjs | d3-j6-actions.test.mjs:109 (AC24, :102-126); and `join-test: S-019/J6`'s three Open on GitHub pages | :724, :742 |
| d3-lib.mjs (copy) | d3-lib.mjs:72, :73-77, :80-87, :94-96 (nine kinds); :207-216 (`unseen()`, moved: it throws) and :13, :16 (imports) | :727, :730 |
| s019-j4-waiting.test.mjs | d3-j4-waiting.test.mjs:77-90, :121-147, :149-172, :194-201 | :728 |
| s019-ac57-card.test.mjs | d3-ac57-card.test.mjs:25, :40; d3-ac57b-card.test.mjs:52 | :733 |
| s019-j5-alerts.test.mjs | d3-j5-alerts.test.mjs:127-140; and holds :79's and :104's logic on the sealed record's lines with J5's new cases (:79 and :104 stand and run from S-018) | :736 |
| s019-ac62-fifth-project.test.mjs | (new) `join-test: S-019/AC62` | :742 |
| s019-ac63-shared-code.test.mjs, s019-ac63-probe.mjs | (new) `join-test: S-019/AC63` | :742 |
| s019-ac40-new-kinds.test.mjs | (new) AC40's case for the three kinds; d3-ac40 and d3-ac40b stand | :742 |
| s019-j11-experiments.test.mjs | s018-j11-experiments.test.mjs:26, :42, :47, :52, :58, :63, :73 (:32 and :68 stand) | :740, :742 |
| s019-d3-ac45-notes.test.mjs | d3-ac45-notes.test.mjs:32 (its :32-34 without the `unseen count` entry and words) | :730 |
| checks/S-019/review-rubric-d3.md D3-R12 | checks/S-018/review-rubric-d3.md:29 (without "and AC41's") | :730 |

**Moved to the weekly count's own spec (L-0073), not run for S-019:** d3-ac41-unseen-count.test.mjs, whole (:729), with cases/d3-ac41/; d3-j9-device-log.test.mjs:110, :115, :120 and :123 (its :109-126, the count's side), with its header :2-6 and the `unseen` import on :10 (S-019's d3-lib.mjs keeps a named `unseen` that throws, so :10 still loads); d3-ac38-limits.test.mjs:20's `unseen-count` case (its :16), skipped by name; d3-ac45-notes.test.mjs:32-34's `unseen count` entry; d3-lib.mjs:207-216; checks/S-018/review-rubric-d3.md:29's "and AC41's"; and the contract's lines d3-README.md:27, :41, :80, :88's four tests and :164 (:730). No check is written for the weekly count.

**Stand, run from S-018 as they are (:744):** every other test of every S-018 file, d3-README.md's other lines read with S-019's additions above, and checks/S-018/'s three rubrics but D3-R12.

## Open points (never resolved by choice)

- **S19-1.** specs/S-019.md:661 heads J6 "**J7 —**", so `v3_checks.py joins` reads two joins J7 (:661, :662) and none J6; S-019's J6 test is marked `join-test: S-019/J6`, as :742 names it, and the joins check still asks for `S-019/J7` at :661.
- **S19-2.** `v3_checks.py joins` asks for a `join-test: S-019/<J>` marker for every join J1-J17, but :742 names new tests for J4, J5 (its test text, :660), J6, J11 and J13 only, and :744 says the others stand as S-018's. The check exits 1 listing J1, J2, J3, J7 (twice), J8, J9, J10, J12, J14, J15, J16 and J17. Writing markers the section does not name is outside this brief.
- **S19-3.** The section's :727 counts d3-lib.mjs's lines at S-018's numbering; S-019's copy has an 8-line header, so its lines sit 8 lower; s019-ledger holds the copy to S-018's numbering.
- **S19-4.** :732 names d2-ac12's :190 and :193 but not :153-154, the cases :193's sample reads; S-019's AC53 sample adds the three kinds only if those cases add S-019's J4 cases, so the copy changes :153-154 too. Likewise d2-ac12's :116 test and d2-j7's :23 and :70 hold no address of their own and read :114's and :19's, which the section names; they are superseded through those lines.
- **S19-5.** The spec names no S-019 adapter; S-019's checks use S-018's adapter path, tests/desk/S-018/adapter.mjs, with the additions above.
- **S19-6.** AC40 lists the three new kinds "apart" (:469), but S-018's standing d3-ac40 and d3-ac40b tests accept no kind outside six in `waits` (d3-ac40-wait-count.test.mjs:39), and their windows hold real hold cards (Service-Desk's queue/ci-hold-*.md). If the count lists the three in `waits`, those standing tests fail; S-019's AC40 check reads them in `waits` or in `apart`.
- **S19-7.** No main has held a merge card or a card that went missing, and the portfolio holds no queue/; those cases are samples on real ids or altered records, marked so.
- **S19-8.** AC57 asks for each part's value with the batch 1 records, but no form is fixed for a batch 1 block in a status file (a card that went missing reads its status file); its card is checked with no batch 1 record only.
- **S19-9.** J5's `notified` keeps "the pairs already in the notified set it took whose entries are still on the waiting list" (:660); whether an entry whose `changed_at` moved keeps its old pair is not said. The check neither requires nor forbids the old pair.
- **S19-10.** "Words used throughout" lists a portfolio queue card apart in AC40 with its own reason (:360), but the section names no check for it; none is written.
- **S19-11.** d3-lib.mjs's changes go beyond the cited lines by inserted lines: the three names after :76, the three id rules after :86 and a merge card's name-by-step check after :96 (s019-ledger allows insertions within the cited ranges only).
