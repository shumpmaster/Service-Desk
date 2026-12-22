# S-020 locked checks

*Written by the Check author from specs/S-020.md, frozen 6 December 2026 at draft 4, before any work exists. S-020 supersedes specs/S-019.md for M7 and M8, by stop card 11, "checks-wrong" (specs/S-020.md:9-17). It changes no criterion, join, area, fact, limit or owner's ruling of S-019's. It changes only the checks. Its section "Locked checks whose meaning S-019 changes" (specs/S-020.md:766-803) is S-019's list, its meaning unchanged, written as checks for S-020 (:767). To it the spec adds "The three checks stop card 11 found wrong" (:793-799), the owner's answer to open question 38, and three notes the draft 9 review of S-019 left for the Check author (:13, :781-782).*

*These files are those checks. Each is S-019's check written again for S-020: `join-test: S-019/<join>` becomes `join-test: S-020/<join>`, and every spec citation points at specs/S-020.md's line (specs/S-020.md:17). On top of that come the three requirements and the notes. The checks written for S-019 (tests/acceptance/S-019/, checks/S-019/) were superseded by stop card 11 and stand for nothing in this spec. They are left as they are, and S-020's runner never imports them: every helper and case they held is copied here. S-018's locked checks (tests/acceptance/S-018/, checks/S-018/) are never edited. Each S-020 check here supersedes the S-018 test or line it replaces, and everything the section says stands is run as it is, from tests/acceptance/S-018/, by this directory's runner. Never edited once locked; a new spec supersedes it.*

## What changed from the checks written for S-019

Everything else is S-019's check, word for word in what it asks.

- **Re-pointed.** Every `specs/S-019.md:<n>` and bare spec line now cites specs/S-020.md's line holding the same words. Through :717 that is +49. :718-741 → +51. :742 → :801, :744 → :803, :906 → :955. Each was checked against the text. One exception: `specs/S-019.md:62`, which S-020's item 2 cites itself, is kept, with specs/S-020.md:109 beside it. Files, case ids and environment names change from `s019`/`S019` to `s020`/`S020`, and `join-test: S-019/` becomes `join-test: S-020/`. The case files under cases/ are S-019's, copied byte for byte apart from their ids and their `spec` citations.
- **J11** (s020-j11-experiments.test.mjs). E1 is read for S-020: line 3 is `spec: specs/S-020.md`, its rule's heading is "S-020 AC40 uses the same rule", its proxy line names "(S-020, \"Words used throughout\")", and lines 13-30 cite S-020 and never S-015 to S-019 (specs/S-020.md:61, :791).
- **Item 1, AC40's tests and the three copies** (:794). See "The three repository copies" below. Nothing that reads the copies can turn to TODO any more.
- **Item 2, AC61's one expected finding** (:795-798). See "AC61's census" below.
- **Item 3, AC63's probe proven by planted violations** (:799). Two new tests in s020-ac63-shared-code.test.mjs run on the fixture cases/ac63-planted/ (see "What AC63's checks do not see").
- **The draft 9 review's notes** (:781-782). Note 3, the moving line's files, needs no change to a check: d3-j9-device-log.test.mjs, d3-ac38-limits.test.mjs, d3-ac45-notes.test.mjs and d3-README.md, and checks/S-018/review-rubric-d3.md, are exactly the files s020-supersede.mjs and checks/S-020/ already treat. Note 1 is d3-README.md:11's figure (open point S20-2). Note 2 is the full list of checks/S-018/'s uses of "count", which is in checks/S-020/review-rubric-d3.md, "The uses of \"count\" in checks/S-018/, placed": 21 hits, of which one moves (:29's "and AC41's", already held by D3-R12) and 20 stand.

## How to run

`node --test tests/acceptance/S-020/` from the repository root, Node 22, nothing installed. Node resolves the directory through package.json's `main`, run.cjs, which in one process:

1. Registers s020-hooks.mjs, then imports every S-018 test file the section says stands (specs/S-020.md:803), from tests/acceptance/S-018/, as it is. That is every `*.test.mjs` there but d3-ac41-unseen-count.test.mjs, which moves whole (:780). For those files only, the hooks do two things:
   - (a) They resolve `node:test` to s020-node-test.mjs. That runs every test unchanged, except:
     - each test s020-supersede.mjs names by the line of its `test(` call is reported as skipped, either with the S-020 file that supersedes it ("superseded by S-020: <file>:<line> is held by tests/acceptance/S-020/<file> (<spec line>)") or with where it moved ("moved, not run for S-020: … the weekly count's own spec's (L-0073; …)");
     - each test listed in `NEEDS_COPIES` runs only after the three repository copies are found, and fails if they are not (item 1);
     - AC61's census :27 shows AC61's one expected finding as TODO, and nothing else (item 2).
   - (b) They resolve `./d2-lib.mjs` and `./d3-lib.mjs` to S-020's copies, which carry the lines the section changes (:772, :778, :781). The other shared helpers (s018-lib.mjs, d2-t11.mjs, d3-trap.mjs) stand (:803) and are imported as they are.
2. Imports every s020-*.test.mjs here.

`node --test tests/acceptance/S-018/` still runs S-018's checks as S-018 locked them; it is not S-020's suite. `node --test tests/acceptance/S-019/` runs the superseded checks for S-019 and stands for nothing here.

**Before the build:**
- Every check that runs code fails with `does not exist yet: the S-018 adapter tests/desk/S-018/adapter.mjs is not there yet` until the Builder's adapter exists.
- AC63's static check fails with `does not exist yet: src/notify is not in this checkout` where src/ is absent.
- AC45's and AC46's checks fail with S-018's "does not exist yet" messages.
- These pass now: J11 (S-020's, and S-018's :32 and :68, which stand) once E1 is re-pointed, s020-ledger, the allowance test of s020-ac61-census, and AC63's two planted-violation tests.
- A run without the three copies fails AC40's tests, naming each missing copy.
- A test file that throws while it loads is reported as a failing test of its own, `loads: <file>`, and the files after it still run (run.cjs).

## The three repository copies (item 1, specs/S-020.md:794)

**Which three.** Service-Desk, Personal-Org-Operating-Model and Model-Lab, and no other: the set S-019's open point S19-12 names. The portfolio is not one of them. AC61's census needs it (item 2); AC40's tests do not.

**The form of `S018_CLONES`.** This is the form the item asks these tests to state in their own files (s020-supersede.mjs `COPIES`, `copyFaults`):
- an absolute path to one directory holding the three copies as subdirectories named by repository name: `<S018_CLONES>/Service-Desk`, `<S018_CLONES>/Personal-Org-Operating-Model` and `<S018_CLONES>/Model-Lab`;
- each copy is a git repository (its own top level, or a bare repository), is not shallow, and has `origin/main` (refs/remotes/origin/main);
- these are the directory names S-018's AC40 cases already use (`clones`, and `scratch`'s `base.clone`);
- with the copies at /home/user/<name>, the paths AC61's script reads, the setting is `S018_CLONES=/home/user`;
- there is no default.

**The 19 standing tests that read the copies.** s020-supersede.mjs `NEEDS_COPIES` lists them by file, `test(` line and, in a loop, case. Each runs only after `requireCopies()` passes:
- d3-ac40-wait-count.test.mjs: :57 (its five cases), :81, :94 and :100;
- d3-ac40b-wait-count.test.mjs: :112 (its seven cases that read a clone: all but the two `-samples` cases built from `git init`), :170, :211, :224 and :263;
- :244 reads only the sample cases, needs no copy, and is unchanged.

S-020's own AC40 case, s020-ac40-new-kinds.test.mjs (its three tests), calls `requireCopies()` itself. It reads only Service-Desk's copy, but it fails on a missing copy of any of the three, as the item asks.

**What happens when a copy is missing.** `requireCopies()` fails the test when:
- `S018_CLONES` is unset;
- any of the three copies is absent, not a git repository, shallow, or lacks origin/main.

Its message names the variable and each missing copy by repository name. For example: `the three repository copies are not all there (S018_CLONES=/x); missing: Model-Lab (absent: no /x/Model-Lab); Service-Desk (a shallow clone, without its full history: /x/Service-Desk)`. Such a test never turns to TODO, skip or pass, at a gate run, a Build run or any other run. This replaces S-019's checks, which reported these tests as TODO while `S018_CLONES` was unset; stop card 11 found that wrong.

s020-ledger.test.mjs holds the rule on directories it builds itself: three full clones pass; unset fails; each of the three absent, not a git repository, shallow, or without origin/main fails, naming that one and only that one. It also holds that the list is exactly the tests of the two files that read a clone, and that every clone a case reads is one of the three.

**Who provides the copies.** At every gate run and Build run, the Orchestrator provides four copies before the checks start, as the item says:
- the three above, plus the portfolio for AC61;
- each with its full history at origin/main, and Service-Desk's with origin/item/P-005 too;
- at /home/user/Service-Desk, /home/user/Model-Lab, /home/user/Personal-Org-Operating-Model and /home/user/portfolio;
- with `S018_CLONES=/home/user`;
- with the four commits and item/P-005's written into the run's log.

A run with no read access to one of them stops and comes back to the owner. A reviewer's own run provides its copies the same way.

## AC61's census (item 2, specs/S-020.md:795-798)

S-018's s018-ac61-census.test.mjs stands and runs. The allowance is the two whole-line patterns of :796-797, written out in s020-supersede.mjs `AC61_ALLOWED`:
- `^(SD|ML|PO|PF) origin/main queue/[^/]+-merge-(by-hand|conflict)\.md: no group$`
- `^PF origin/main queue/[^/]+: no group$`

It is held in two places:
- **s020-ac61-census.test.mjs** runs the census command from specs/S-020.md's "The census, form by form" (:1287, its words unchanged; the script reads specs/S-018.md and specs/_S-018-census.md in this checkout) on the four copies.
  - It passes on the script's pass line, or on output every line of which matches one of the two patterns. In that case it prints each line as a diagnostic, `AC61's expected finding …`, so the finding shows at the gate.
  - It fails on any other line, on an error exit, on empty output, and on any of the four copies, or the census's files, not being there.
  - A first test, which runs now, holds the patterns against lines in the script's form: the finding is allowed; lines on origin/item/P-005, lines naming groups, other paths, a nested queue path and every other kind of line the script prints are not.
- **S-018's :27**, run by S-020's runner, may be red only with the finding. Its failure `the census check found:\n<lines>` is reported as TODO only when every line matches one of the two patterns and fewer than 60 lines are shown. S-018's test cuts its message at 60, and a cut message could hide another line.
  - Its repositories not being there (:33), and the script not running to its end, are failures now. S-019's checks allowed the first; stop card 11 found that wrong.

## Which tests may be red

Once the build is in, the run passes only if every test passes, except the ones listed here, each with only the failure named.

**S-018's standing tests: in 1 test that may be red**, s018-ac61-census.test.mjs :27, and only with AC61's one expected finding, as above (s020-supersede.mjs `KNOWN_RED`). s020-node-test.mjs runs it unchanged. It reports that failure as TODO, `known red, not the build's: …`, with the finding's lines in a diagnostic, so it shows in the run and does not fail it. Any other failure of it stays a failure, and so does every failure of every other test. s020-ledger.test.mjs holds that this is the only entry and that this paragraph gives the count.

No test that reads the repository copies may be red. A missing copy is a failure (item 1).

S-020's checks reach the Builder's code only through S-018's one adapter, tests/desk/S-018/adapter.mjs, run as S-018's README fixes it (open point S19-5, kept).

## Which kinds S-020's checks use

d3-README.md:11 says part 3 "adds … eleven kinds", and that count includes `unseen-count`, which moves (:781; open point S20-2 on the figure). S-020's checks use:
- part 1's kinds (README.md: `read`, `colours` and the rest, all standing);
- part 2's `view` (d2-README.md, its default address and the addresses d2-lib.mjs now builds under `#/t/`);
- of part 3's kinds, every one d3-README.md lists but `unseen-count`: `waiting-list`, `widget-list`, `alert-run`, `action-page`, `notice-open`, `action-lanes`, `decoded-card`, `wait-count`, `device-log`, `device-log-link`, `value-targets` and `hand-check`. No check S-020 runs uses `unseen-count`;
- one kind added by the checks for S-019 and kept, `alert-job`.

J4's entry has nine kinds: `card`, `question`, `gate`, `pull request`, `deploy`, `handover`, `hold`, `merge` and `missing card` (d3-lib.mjs `J4_KINDS`).

## The adapter contract, the additions (the checks for S-019's, kept)

The same adapter, run the same way. Every addition is optional for a case, so S-018's cases stay valid.

- **Addresses (J13).** Every timeline place is under `#/t/` (specs/S-020.md:717). d2-README.md:60, :64 and "AC55's places" read with `#/t/` in place of `#/` for every timeline place, and d3-README.md:23's `notice-open` address is `#/t/p/<repo>/s/<kind>/<id>` (:775). `view` adds to its result `"surface": "timeline" | "core"`, which part of the desk the address opened. An address of `""` is the start address with no fragment (src/public/manifest.webmanifest:5, `/`) and `"#"` an empty fragment (the bare open); both must land on `#/t/` (AC9). Of a core place (`#/`, `#/p/<name>`, `#/waiting` and the rest) the checks read only `address`, `surface`, `screen` (`"home"` for the core home, `"project"` for the core project page), `project` and `text`. The `do` tap `"open the core home"` follows the timeline's one link to the core home (AC9).
- **`waiting-list`** (J4, AC20). A J4 entry's `kind` is one of the nine; its `name` one of J4's fourteen (d3-lib.mjs `J4_NAMES`). Each row of `views.core.<screen>` is `{ "project", "id", "kind", "name", "state" }`, J4's kind and name for that entry (AC20, AC53), and each row of `views.home` adds `"state"`; `state` is J2's state value the row shows for that step, one of J2's closed set (`queued`, `running`, `waiting on you`, `passed`, `failed`, `stalled`, `cancelled`, `done`, `unknown`, `other`; specs/S-020.md:706, s018-lib.mjs `STATES`), not the words the row draws: the adapter reports the value even where a row form draws no state word, and a core screen keeps its existing row form and words (AC20). A core row's `state` is the value the timeline's row gives the same step (AC20, :467: "the same steps, states and count"; round 2's R2-A).
- **`alert-run`** (J5, AC23, AC50; :787). Input may add `"config": { "projects": [ { "repo": "<owner/repo>", "deploysNeedOwner": true | false } ] }` (the connected projects as src/config/projects.json lists them when the run starts; absent, the desk's own file applies, Service-Desk marked, :787), `"state_key": "<the job's state key; a test value>"` and `"sealed": [ { "run", "artifact" } ]` (the earlier runs' artifacts the route can find, each as that run returned it) in place of `logs` (`logs` stays allowed: it hands the lines as opened, as S-018's standing J5 tests do); per project `"may_merge": [ "pr:<n>" ]`, `"held": [ "question:<name>" ]`, `"runs": [ <GitHub run objects the read holds> ]` and `"pulls": [ <GitHub pull request objects the read holds> ]`, by which the sender tells an outside author (J4 :708, src/lib/waiting.js:105-106 as the spec cites it). The result adds `"sealed": "<this run's artifact>"` and `"clear_log": "<its log in the clear>"`; `lines` are the sealed record's lines as the desk opens them; every notice's `steps` holds exactly one step, and it adds `"words"`, the notice's text: the step's `name` and its `title` (J5 :709, AC53's words), but for a pull request whose author is outside, whose `title` the sender leaves out (J4 :708). A record "whose signature does not match" is made by a run holding another `state_key`, never by changing an artifact's characters.
- **`alert-job`** (AC62, AC63; new). One whole run of the alert job, its lists made by the card-making code from what it reads: `{ "kind": "alert-job", "run", "at", "now", "interruption", "config", "state_key", "sealed", "reads": { "<owner/repo>": { "job_key": <responses>, "workflow_token": <responses> } } }`, where `<responses>` is part 1's project entry or `{ "status": 404 }`, GitHub's answer to every read of that project made with that credential: the job's own read-only key (J5; the owner's answer to open question 33) or the workflow's own token. The adapter answers each read the code makes by the credential the code makes it with. AC62's cases hand every project's responses, Service-Desk's own included, to the job's key only, and a read with the workflow's token gets GitHub's 404, so a build that still reads any project with the workflow's token fails (AC62, :478: "through the key's read path, handed sample responses"; J5, :709: "one run in Service-Desk reads every connected project with it"; settled by the Chief of Staff, round 1's K2-I; round 2's R2-B). A project whose responses are 404 under both is outside the key's reach. Result: as `alert-run`'s.
- **`action-page`** (J6; :710). `target` may be `{ "kind": "hold" | "merge" | "missing card", "id" }`, with the case's `projects`; button `"Open on GitHub"`; `opens` is the page.
- **`decoded-card`** (AC57). `card.parts` adds `"kind_line"`, the one line on what a kind S-019 adds is, in the desk's words (null for the six), and `card` adds `"actions": [ "<words>" … ]`, the actions the card offers.
- **`wait-count`** (AC40; :518). The result adds a list `"apart"`: the three kinds S-019 adds are listed there, never in `waits`, untimed (`timed: false`), each with its `kind`, `project`, `id`, `start` and `reason`, in the form of a wait (open point S19-6, settled). A case's `scratch` commit may add `"remove": [ <path> … ]`, and a file's text may hold `{{head}}` and `{{tip:<branch>}}`, which the test fills in.

## S-020's cases (S-019's, copied)

Every case names its sources; samples and altered copies say so in their `about`, `sample` or `note`.

- `cases/j4/` (J4, AC18, AC20, AC44, AC53, J6, J13, AC57's records): Service-Desk's main at 40d198f0 (30 November: its newest hold card queue/ci-hold-36132341d06c.md, run 46428537474 failed on the head) and 6bcce6e4 (run 46538063921 succeeded: the hold leaves); at 821406df, ALTERED (queue/P-004-dor-fail-1.md taken out: status/P-004.toml waits on a card whose file is not on main) and as it is; at 2730c0ce with a SAMPLE merge card queue/Q-028-merge-by-hand.md or -merge-conflict.md in the model's own form (Personal-Org-Operating-Model tools/orchestrator_git.py:3003-3013 at 0dcfbad7) on Q-028's real tip 5765c857, and at 6d7bc3d9 after Q-028's real merge c587bcd5; the portfolio's main at 7ca0159c, ALTERED, with Service-Desk's real stop card placed as queue/Q-026-stop-1.md. Files are main's queue/, questions/, dispatch-log/, specs/ (but S-001), docs/projects/, status/*.toml and, of decisions/, the answer and notes files of queue cards and the answers of questions; commits and runs are GitHub's objects, read 5 December 2026, personal e-mail addresses redacted.
- `cases/ac62/` (AC62, AC63): a recipe, built by s020-lib.mjs `ac62Reads` when the test runs: the four connected projects as S-018's J4 cases hold them, and a fifth project, `shumpmaster/Fifth-Sample`, ALTERED: Service-Desk's main at 02e5c964 (with its hold card queue/ci-hold-36132341d06c.md) with pull request #473 (author_association OWNER), renamed (no fifth project is connected today). Its expected steps are listed by hand in the case's `expect_sent`: P-005-stop-6, P-004-dor-fail-1, question:P-005-s012-pr-counted, question:P-005-s012-pr-return, ci-hold-36132341d06c and pr:473, each with its `why` from the records. Each run must send exactly these for the fifth project (the critic's review of these checks, finding 3). The same adapter's `waiting-list` on those records at the case's `now`, with J4's alert route's filter applied, is kept as a cross-check. It must equal the hand list, and it gives each step's title and open_key for the notice's words.
- J5's chain (s020-j5-alerts.test.mjs; d3-README.md:38 as :778 changes it): S-018's cases/d3-steps, read in place, with the real hold card ci-hold-36132341d06c, the SAMPLE merge card Q-028-merge-by-hand and the portfolio's card as J4 lists them on `cases/j4/`; Personal-Org-Operating-Model's real pull request #66 (GitHub's object from S-018's cases/d3-ac40/S018-D3-AC40-po-29nov-1dec.json, author_association OWNER, ALTERED to stand open) and a SAMPLE copy of it by an outside author, pr:9066.
- `cases/ac40/` (AC40): Service-Desk's full history to 821406df and three SAMPLE commits after it (a hold card, a merge card on an unmerged sample branch, P-004's card taken out), with run 46654567598 set on the scratch head (altered).
- `cases/ac57/` (AC57): the hold, merge and missing card of `cases/j4/`, with no batch 1 record; and the hold and merge cards with a SAMPLE batch 1 block in the form S-018's cases/d3-ac57b use.
- S-018's cases are read in place, unchanged.

## What each S-020 check supersedes, and what moves

Superseded S-018 tests are skipped by line when S-020's runner runs S-018's files (s020-supersede.mjs holds the list; s020-ledger.test.mjs holds it to the section). A copy (`s020-d2-*`, `s020-j13-*`, `s020-j6-*`, `s020-d3-ac45-*`) is S-018's file with only the superseded tests kept, each address written out moved under `#/t/` and nothing else, but for the lines the section names in it.

| S-020 check | supersedes (S-018) | spec |
|---|---|---|
| d2-lib.mjs (copy) | d2-lib.mjs:39, :66, :184-186 (and :13, its import); every test that builds an address through them changes with them and runs from S-018: d2-ac11-paging :24, :36; d2-ac47-numbers :111; d2-j15-at-work :15, :107; d2-j3-screens :33, :43, :109 | :772 |
| s020-j13-addresses.test.mjs | d2-j13-addresses.test.mjs: every test (:24, :32, :38, :44, :50, :57, :63, :72, :78, :89, :98, :110, :121, :134, :150); and S-019's own J13 and AC9 tests | :773, :801 |
| s020-d2-ac9-14-16-54-home.test.mjs | d2-ac9-14-16-54-home.test.mjs:23, :28, :36, :48, :61, :78, :99, :111 (the tests holding :24-127's addresses) | :774 |
| s020-d2-ac12-13-53-56-words.test.mjs | d2-ac12-13-53-56-words.test.mjs:41, :80, :96, :116 (reads :114), :129, :155 (with :190, :193 and the cases at :153-154; :190 also leaves out the four names v56's Words sheet does not hold, by the owner's answer in decisions/questions/P-005-m7-red-checks.md), :216 (with :223, changed by the owner's answer in decisions/questions/P-005-research-cut.md); and S-019's AC53 check on the core Waiting screen | :774, :783 |
| s020-d2-j14-last-look.test.mjs | d2-j14-last-look.test.mjs:33, :54, :65, :77, :86 | :774 |
| s020-d2-j17-not-recorded.test.mjs | d2-j17-not-recorded.test.mjs:80, :164 (its helpers :346, :352, :354 build through d2-lib.mjs) | :774 |
| s020-d2-j7-outside-check.test.mjs | d2-j7-outside-check.test.mjs:23, :38, :56, :70, :79 (:23 and :70 read :19's places) | :774 |
| s020-j6-actions.test.mjs | d3-j6-actions.test.mjs:109 (AC24, :102-126); and `join-test: S-020/J6`'s three Open on GitHub pages | :775, :801 |
| d3-lib.mjs (copy) | d3-lib.mjs:72, :73-77, :80-87, :94-96 (nine kinds); :207-216 (`unseen()`, moved: it throws) and :13, :16 (imports) | :778, :781 |
| s020-j4-waiting.test.mjs | d3-j4-waiting.test.mjs:77-90, :121-147, :149-172, :194-201 | :779 |
| s020-j4-waiting.test.mjs:56 (one entry of each of the nine kinds, the hold, merge and missing cards among the samples), with README.md's `waiting-list` line above | the contract's lines d3-README.md:19 (the J4 entry's kinds, six → nine), :85 (the J4 test's row, ":77 (one entry of each of the six kinds)" → nine) and :124 (the row "One entry's `id` and `name` of each of the six kinds", its samples gaining a hold card, a merge card and a missing card: S020-J4-sd-hold-open, -merge-by-hand, -merge-conflict, -missing-card) | :778 |
| s020-j5-alerts.test.mjs:179 (J5's chain), with "S-019's cases" above | the contract's line d3-README.md:38 (`cases/d3-steps/`, "real steps of all six kinds" → nine where main holds one: the real hold card, SD-F02; a merge card and a missing card optional, the merge card put in as a marked sample). S-018's case cannot be edited, so S-019's steps are added in J5's chain; AC22's and J9's tests that read cases/d3-steps stand (:803) and read it as it is | :778 |
| s020-ac57-card.test.mjs | d3-ac57-card.test.mjs:25, :40; d3-ac57b-card.test.mjs:52 | :784 |
| s020-j5-alerts.test.mjs | d3-j5-alerts.test.mjs:127-140; and holds :79's and :104's logic on the sealed record's lines with J5's new cases (:79 and :104 stand and run from S-018) | :787 |
| s020-ac62-fifth-project.test.mjs | (new) `join-test: S-020/AC62` | :801 |
| s020-ac63-shared-code.test.mjs, s020-ac63-probe.mjs | (new) `join-test: S-020/AC63` | :801 |
| s020-ac40-new-kinds.test.mjs | (new) AC40's case for the three kinds; d3-ac40 and d3-ac40b stand | :801 |
| s020-j11-experiments.test.mjs | s018-j11-experiments.test.mjs:26, :42, :47, :52, :58, :63, :73 (:32 and :68 stand) | :791, :801 |
| s020-d3-ac45-notes.test.mjs | d3-ac45-notes.test.mjs:32 (its :32-34 without the `unseen count` entry and words) | :781 |
| checks/S-020/review-rubric-d3.md D3-R12 | checks/S-018/review-rubric-d3.md:29 (without "and AC41's") | :781 |
| s020-ac61-census.test.mjs | (new for S-020) AC61's one expected finding; s018-ac61-census.test.mjs stands, its :27 allowed only that finding | :795-798 |
| s020-supersede.mjs `NEEDS_COPIES`, `requireCopies` (run by s020-node-test.mjs) and s020-ac40-new-kinds.test.mjs | (new for S-020) the 19 standing AC40 tests that read the copies, and S-020's AC40 case, fail on a missing copy | :794 |
| s020-ac63-shared-code.test.mjs, its planted-violation tests, with cases/ac63-planted/ | (new for S-020) AC63's probe proven by three planted violations | :799 |

**Moved to the weekly count's own spec (L-0073), not run for S-020:** d3-ac41-unseen-count.test.mjs, whole (:780), with cases/d3-ac41/; d3-j9-device-log.test.mjs:110, :115, :120 and :123 (its :109-126, the count's side), with its header :2-6 and the `unseen` import on :10 (S-019's d3-lib.mjs keeps a named `unseen` that throws, so :10 still loads); d3-ac38-limits.test.mjs:20's `unseen-count` case (its :16), skipped by name; d3-ac45-notes.test.mjs:32-34's `unseen count` entry; d3-lib.mjs:207-216; checks/S-018/review-rubric-d3.md:29's "and AC41's"; and the contract's lines d3-README.md:27, :41, :80, :88's four tests and :164 (:781). No check is written for the weekly count.

**Stand, run from S-018 as they are (:803):** every other test of every S-018 file, d3-README.md's other lines read with S-019's additions above, and checks/S-018/'s three rubrics but D3-R12.

## What AC63's checks do not see

AC63's static check (s020-ac63-shared-code.test.mjs) follows the `import`, `export … from`, `import('…')` and `require('…')` statements whose specifier is a string literal. It follows those starting `.` that land under src/lib/, from every file under src/notify/, then onward through src/lib/. It checks only those src/lib/ files, as the spec words it: "every src/lib/ file src/notify/** imports" (specs/S-020.md:801). It does not see the following (the critic's review of these checks, finding 4):
- **src/notify/**'s own files.** They are not checked for the forbidden imports. Whether they should be is the spec's ruling, not the Check author's (open point S19-13, kept).
- **Computed imports.** An `import(x)` or `require(x)` whose specifier is not a string literal is neither followed nor checked.
- **JSON imports.** A JSON import is followed only like any relative import. Its contents are not code and are not checked.

The run-time check (s020-ac63-probe.mjs with d3-trap.mjs) records a variable read, file read or global `fetch` only when its immediate caller is a file in that closure. It sees only the code paths that the chosen runs reach: J4's list on records holding all nine kinds, and AC62's alert job. Sockets are refused and logged whoever opens them.

**The probe proven by planted violations** (item 3, specs/S-020.md:799). Two tests run the same probe and the same `closure()` on a fixture held in this directory, never under src/. Both need no adapter and no src/, so they run now.

The fixture is cases/ac63-planted/:
- `notify/entry.mjs` is a stub entry in the place of src/notify/. It imports three stub src/lib/ files:
  - `lib/reads-env.mjs` reads `process.env`;
  - `lib/reads-file.mjs` reads a file through `node:fs`;
  - `lib/calls-fetch.mjs` calls the global `fetch`.
- `run.mjs` stands where the adapter stands and runs the entry, under S-018's d3-trap.mjs and s020-ac63-probe.mjs.

The two tests:
- The first requires the probe to report each of the three, naming its file, what it did and the line. It fails if any one is not reported, or if anything outside the closure is reported.
- The second requires the static check to report exactly `lib/reads-file.mjs imports node:fs`.

The run-time check of the real code (above) is unchanged.

## Open points (never resolved by choice)

S-019's open points are kept where they still hold, renumbered to the spec's lines. What they say of "S-019's" checks reads S-020's.


- **S19-1.** specs/S-020.md:710 heads J6 "**J7 —**", so `v3_checks.py joins` reads two joins J7 (:710, :711) and none J6; S-019's J6 test is marked `join-test: S-020/J6`, as :801 names it, and the joins check still asks for `S-019/J7` at :710.
- **S19-2.** `v3_checks.py joins` asks for a `join-test: S-020/<J>` marker for every join J1-J17, but :801 names new tests for J4, J5 (its test text, :709), J6, J11 and J13 only, and :803 says the others stand as S-018's. The check exits 1 listing J1, J2, J3, J7 (twice), J8, J9, J10, J12, J14, J15, J16 and J17. Writing markers the section does not name is outside this brief.
- **S19-3.** The section's :778 counts d3-lib.mjs's lines at S-018's numbering; S-019's copy has an 8-line header, so its lines sit 8 lower; s020-ledger holds the copy to S-018's numbering.
- **S19-4.** :783 names d2-ac12's :190 and :193 but not :153-154, the cases :193's sample reads; S-019's AC53 sample adds the three kinds only if those cases add S-019's J4 cases, so the copy changes :153-154 too. Likewise d2-ac12's :116 test and d2-j7's :23 and :70 hold no address of their own and read :114's and :19's, which the section names; they are superseded through those lines.
- **S19-5.** The spec names no S-019 adapter; S-019's checks use S-018's adapter path, tests/desk/S-018/adapter.mjs, with the additions above.
- **S19-6 (settled by the Chief of Staff under the owner's ruling on pace, L-0070).** AC40 lists the three new kinds "apart" (:518), and S-018's standing d3-ac40 and d3-ac40b tests (:801, :803) accept no kind outside six in `waits` (d3-ac40-wait-count.test.mjs:39), their windows holding real hold cards (Service-Desk's queue/ci-hold-*.md). So the three are listed in `apart`, never in `waits`: the contract (`wait-count` above) and s020-ac40-new-kinds.test.mjs are pinned to `apart`.
- **S19-7.** No main has held a merge card or a card that went missing, and the portfolio holds no queue/; those cases are samples on real ids or altered records, marked so.
- **S19-8.** AC57 asks for each part's value with the batch 1 records, but no form is fixed for a batch 1 block in a status file (a card that went missing reads its status file); its card is checked with no batch 1 record only.
- **S19-9.** J5's `notified` keeps "the pairs already in the notified set it took whose entries are still on the waiting list" (:709); whether an entry whose `changed_at` moved keeps its old pair is not said. The check neither requires nor forbids the old pair.
- **S19-10.** "Words used throughout" lists a portfolio queue card apart in AC40 with its own reason (:409), but the section names no check for it; none is written.
- **S19-11.** d3-lib.mjs's changes go beyond the cited lines by inserted lines: the three names after :76, the three id rules after :86 and a merge card's name-by-step check after :96 (s020-ledger allows insertions within the cited ranges only).
- **S19-12 (settled by specs/S-020.md:794).** The Orchestrator provides the three copies and the portfolio at every gate and Build run ("The three repository copies" above). AC40's tests fail, never TODO, without them. S-019's text follows, kept as the record: **S19-12.** Whether `S018_CLONES`, with full clones of Service-Desk, Personal-Org-Operating-Model and Model-Lab, is provided to whoever runs the Build gate's suite is not this lane's to settle. Without it, AC40's 19 standing tests and S-019's AC40 case are TODO, not run, and AC40 is not checked for the build ("Which tests may be red").
- **S19-13.** Whether AC63's static check should also scan src/notify/**'s own files, beyond "every src/lib/ file src/notify/** imports" (:801), is for the spec ("What AC63's checks do not see").
- **S19-14.** Round 1's K2-A asked that AC62's expected steps not be copied. The critic's review of these checks, finding 3, asked for a hand-listed set. Both are kept: the hand list in `expect_sent` decides, and the same adapter's `waiting-list` must agree with it.
- **S20-1. E1 must be re-pointed before J11 passes.** S-020's J11 test reads experiments/P-005-E1.md as S-020's draft 4 says it now stands (specs/S-020.md:61: line 3 and the rule's references re-pointed to S-020, with an amendment note dated 6 December 2026, :53). The registration is not in this pack, so the Check author could not run J11 against it. If E1 still names S-019, `join-test: S-020/J11` fails, and should: the spec says E1 is re-pointed before E1 runs.
- **S20-2. d3-README.md:11's figure** (the draft 9 review's note 1; specs/S-020.md:781: "the figure falls by that kind, the rest of :11 standing; the Check author confirms the figure against the file"). :11 says part 3 adds "eleven kinds". The file's contract (d3-README.md:19-33) names 13: `waiting-list`, `widget-list`, `alert-run`, `action-page`, `notice-open`, `action-lanes`, `decoded-card`, `wait-count`, `unseen-count`, `device-log`, `device-log-link`, `value-targets` and `hand-check`. That is 12 entries, `device-log-link` sharing `device-log`'s line. So "eleven" fits the file under neither count, before or after `unseen-count` leaves. Read for S-020, the figure falls by one, from 11 to 10, as the spec says. Counted from the file, the kinds S-020 keeps are 12 by name (11 entries). The list above names them, so no check depends on the figure. d3-README.md is locked and is not edited.
- **S20-3. AC61 and S-018's message cut.** S-018's :27 shows at most 60 lines of the census's output. S-020's runner allows its failure only when fewer than 60 lines are shown, all of them the finding. Sixty or more merge or portfolio queue cards on the main branches would therefore fail :27, while s020-ac61-census.test.mjs, which reads the whole output, passes. Today no main holds one.
- **S20-4. The portfolio pattern's width** (round 3's note 3 on S-020; specs/S-020.md:35). `^PF origin/main queue/[^/]+: no group$` allows any file directly in the portfolio's queue/, a README.md included, "whatever its name's form", as the spec writes it. The note asks the review of the checks to confirm it hides no stray non-card file. The portfolio's main branch holds no queue/ today (7ca0159, specs/S-020.md:409), so it hides none now. The check prints every allowed line at the gate, so a stray file would be seen there.

