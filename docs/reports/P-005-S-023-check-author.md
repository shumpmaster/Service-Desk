## Outcome
S-023's locked checks are written exactly as items 1 to 9 list them. They are committed as check-author in 2b4c7622 on build/check-author/S-023, cut from origin/item/P-005 at 9f2a7ac8, with trailers `Agent-Session: session_01QBwHGMqJcjZ5yHMTcjdg5Y/check-author-S023` and `Spec: S-023`. The branch is pushed.

- No file under tests/acceptance/S-018 or S-020 is edited.
- The surface guard passes: `OK: 1 commit(s) … checked`.
- The governance join check finds both `join-test: S-023/J1` and `join-test: S-023/J2`.
- I did not read src/ or tests/desk/.

**Does it load and run?** Yes. With `S018_CLONES=/home/user node --test tests/acceptance/S-023/`, 525 tests ran: 223 pass, 222 fail, 80 skipped. S-020's own runner on the same checkout gives 518 tests: 215 pass, 224 fail, 79 skipped. Comparing the two runs test by test, the only differences are:

- **Item 7's test at s020-d2-ac9-14-16-54-home.test.mjs:45** is skipped as "superseded by S-023", and its S-023 copy passes on the current build.
- **Three J4 tests now pass on the copies:** S018-D3-J4-deploy-waiting, S020-J4-sd-missing-card-found, and "a deploy awaiting the owner's review…".
- **Expected failure for want of the build:** AC14a's first test. The current build shows no AC14a words. Its second test (a kept read shows AC14's words) already passes.
- **The four ledger tests pass.** They also pass when run on their own.

**Failures for want of the build, all expected.** Each shows `due_at "not recorded"` even though the copy now holds the record:
- P-005-dor-2 in the three merge cases (item 1). This also fails the J4 leave-pair test, J4/AC18 for the three kinds, and J6 for the merge card.
- status:P-004 in -missing-card (item 2), and J6 for the missing card.
- The two questions in sd-2026-11-17 (item 5), dated by 99560d9e.
- Q-033 in po-q033-open (item 6; 2981b9d is in its read). This one case also fails J4 nine kinds, AC18/AC58, AC20, AC44, AC59, and J4 changed_at.

The other roughly 190 failures are the same tests failing the same way under S-020's runner (J3 rows, AC11, J15, J17 and others). They have nothing to do with S-023.

## What each file holds (all under /tmp/claude-0/s/954784658202/scratchpad/wt-check/tests/acceptance/S-023/)
- **cases/S-020/j4/S020-J4-sd-merge-by-hand.json, -merge-conflict.json, -merge-merged.json (item 1):**
  - Adds the commit objects 984f4bc7 and ba691710, and docs/gates/P-005/design-gate-1-case.md in `files` as it stands on the case's main.
  - Adds one expect entry: P-005-dor-2 due 2026-11-13T05:36:25Z. It carries `present: true`, because the J4 test reads an entry without it as "must be absent".
- **cases/S-020/j4/S020-J4-sd-missing-card.json and -missing-card-found.json (item 2):**
  - Both add 3a78b9a1.
  - -missing-card.json also adds `file_history` for status/P-004.toml (GitHub's list: 2a09981a, 7f62d93c, 51633938) and `files_at[a6c41854…]` (`state = "dispatched"`, no gate or card).
  - It also adds the `altered` note about 2a09981a's `files`.
- **cases/S-018/d3-j4/ and cases/S-018/d2/from-d3/S018-D3-J4-deploy-waiting.json (item 3):**
  - Adds deployments 8002602958 and 6921141774, each with only its first `waiting` status (8002602958's id 22938675844).
  - `pending_deployments` for run 37686411421 is corrected to `preview` (id 23696227712, taken from that run's own approval record).
  - Two `altered` notes are added.
- **cases/S-018/{d3-j4,d2/from-d3}/S018-D3-J4-sd-2026-11-12-failure.json (item 4):** adds commits 8b6f2cdf and 2e68a77e.
- **cases/S-018/{d3-j4,d2/from-d3}/S018-D3-J4-sd-2026-11-17.json (item 5):** `due_choice` is narrowed to 00:38:17Z, with `why` naming AC1's question rule.
- **How the records were checked:**
  - Every added record is GitHub's own object, read through `gh api` on 9 December, dated before its case's `now`, and named in the case's `sources`.
  - My conversion reproduces byte for byte the 3a78b9a1, 884ce48d and 2a09981a objects the locked cases already hold, and deployment 6921141774 with its waiting status from S018-D3-AC40B-sd-deploy.json.
  - Each d3-j4 copy is identical to its from-d3 copy.
- **s023-supersede.mjs:**
  - `CASES`: the 11 locked files, each with its copy and spec line.
  - `SUPERSEDED`: S-020 home test, `at: 45`, superseded by line :83.
  - `LOADERS`: 19 test files with how each loads the cases.
  - `redirectCaseReads()`: while the runner runs, `fs.readFileSync`, `readFile` and `promises.readFile` read the copy in place of a locked file.
  - `readLocked()`: reads a locked file's own text regardless of the redirect.
- **s023-hooks.mjs:**
  - Registered after S-020's hooks, so it runs first.
  - `./d2-lib.mjs` from S-018 files and from S-020 test files resolves to S-023's copy.
  - `node:test` from S-020 test files resolves to s023-node-test.mjs, which skips only item 7's test.
- **run.cjs and package.json:** run every test S-020's runner runs, then S-023's own tests. run.cjs carries the `join-test: S-023/J1` marker, since J1 is covered by s020-j4-waiting running on the copies.
- **d2-lib.mjs:** S-020's file line for line, except that `view` also carries `opened_at` to the adapter.
- **s023-d2-ac9-14-16-54-home.test.mjs (item 7):** S-020's lines 10-31 and 45-55, with only :53 changed to the spec's lookahead regex, matched on `r.text`.
- **s023-ac14a-late-first-open.test.mjs (item 8, `join-test: S-023/J2`):** checks the AC14a words with n=5 on #/t/, #/t/needs and a project page, and that AC14's words are absent. A second view with a kept read 5 minutes old must show AC14's words and that read's time.
- **s023-ledger.test.mjs:** checks that:
  - each copy adds exactly its item's records and changes nothing else;
  - items 7's copy and d2-lib each differ from S-020's in exactly one line;
  - a search finds exactly the loaders in `LOADERS`;
  - a child process with the redirect on hands every loader the copy;
  - the README holds item 9's line and the d3-3 sentence.
- **README.md:** how to run, the case table, the field definitions (`file_history`, `files_at`, view `opened_at`, per-project `kept`), and the open points.

## Open questions
1. **Records still missing from cases S-023 does not list.** The current build also gives `due_at "not recorded"` in S-018 J4 cases outside items 1 to 6, where the read truly lacks the record:
   - ci-hold-36132341d06c appears in sd-2026-11-12-failure, -11-13, -11-17, -11-17-answered and -11-18-answered. Those reads have neither 3a78b9a1 nor any governance run.
   - ci-hold-5c01bb4f4ce3 and ci-hold-821406df0efa appear in the eight ffbefc49 cases. Neither their adding commits nor any runs are in the read.
   - questions/P-003-baseline-proof.md in sd-2026-11-12-failure has no adding commit in the read.

   A build that does not guess still cannot pass these cases after S-023, including item 4's own failure case. Fixing it needs a new spec or ruling (should these cases hold the commits and runs, or should the hold card not be listed?). It is not mine to fix, and I did not.
2. **One loader beyond the spec's list.** s020-ac62-fifth-project.test.mjs reads S018-D3-J4-sd-2026-11-17 through `fifth_from` / `ac62Reads`. It is named in `LOADERS` (open point S23-1). Item 5 changes only `expect_waiting`, which that test does not read.
3. **Item 2 form choice.** I hand over the version at a6c41854 (`files_at`) plus the file's history, not a `patch` on 2a09981a, so the locked commit objects stay as they are (open point S23-2).
4. **Field naming.** The new read fields `file_history` and `files_at`, the view field `opened_at`, and per-project `kept: true` are my naming, fixed in S-023's README. The Builder's adapter must read them.
5. **Attribution lines.** I left out the Co-Authored-By and Claude-Session lines from the commit. Earlier check-author commits carry none, and CLAUDE.md says to add no AI co-author lines.

Scratch build script, not committed: /tmp/claude-0/s/954784658202/scratchpad/s023/build.py. Run logs: /tmp/claude-0/s/954784658202/scratchpad/s023/run2.tap (S-023) and /tmp/claude-0/s/954784658202/scratchpad/s023/base20.tap (S-020).
