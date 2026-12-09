Verdict: PASS

Outcome: The Check author made items 1 to 9 of S-023's "What changes in the locked checks" and nothing beyond them. The runner hands every loader the completed copy and skips only item 7's test, and the AC14a test checks the owner's exact words. One gap remains: some listed waiting entries still lack the record their due time comes from. That gap belongs to the spec, not to these checks.

**Limits of this check.** I had only Read, Grep and Glob, so I could not run git or node. Two things are therefore unverified by me, and the Orchestrator should confirm them before merging:
- That no file under tests/acceptance/S-018, S-019 or S-020 changed in 9f2a7ac8..2b4c7622. Run `python3 governance/checks/surface_guard.py diff --range 9f2a7ac8..2b4c7622 --branch build/check-author/S-023`.
- That the ledger passes before the build: `node --test tests/acceptance/S-023/`. s023-ledger.test.mjs is meant to pass now.

I checked everything else by reading. On disk, the files under S-023/ are only the 11 case copies, the table, hooks, node:test stand-in, runner, package.json, README, d2-lib copy and three tests.

**Per item (all done as listed)**
- **Item 1** (S-023/cases/S-020/j4/S020-J4-sd-merge-{by-hand,conflict,merged}.json):
  - Holds 984f4bc7, committed 2026-11-13T05:36:25Z, adding queue/P-005-dor-2.md (merge-by-hand.json:239-310).
  - Holds ba691710, a merge commit at 05:22:15Z, adding docs/gates/P-005/design-gate-1-case.md (:312-416). The gate case file is in `files` with sources (:1449-1464).
  - The added entry is P-005-dor-2 due 05:36:25Z, with a why naming AC1's gate rule (:1491-1502).
  - Every date is before `now` (06:20Z, and 14:10Z for -merged).
- **Item 2** (S020-J4-sd-missing-card.json):
  - 3a78b9a1 is added (:372).
  - `file_history` runs 2a09981a, 7f62d93c, 51633938, newest first (:677-806).
  - `files_at` holds a6c41854's status/P-004.toml: `state = "dispatched"`, no gate, no card (:807-811).
  - The `altered` note is added; `expect_waiting` is unchanged.
  - Minor: README.md:39 defines `file_history` as "every page", but the copy holds three commits. That is enough for AC2, which needs only the commits after the wait began. If GitHub's list goes further back, the README wording overstates it. Non-blocking.
- **Item 3** (deploy-waiting.json and its from-d3 twin):
  - Deployments 8002602958 (production, 15:12:31Z) and 6921141774 (preview, 21:18:46Z) are added, each with its first `waiting` status only (:547-617).
  - Run 37686411421's `pending_deployments` is corrected to preview, environment id 23696227712 (:669-677).
  - Both alterations are noted under `altered` (:767-768).
  - The deployment objects keep GitHub's `updated_at`, which reveals that later statuses exist; the altered note says so openly. Non-blocking.
- **Item 4:** 8b6f2cdf (14:29:35Z) and 2e68a77e (08:18:34Z) are added (sd-2026-11-12-failure.json:235-346), both before `now` of 15:00Z, and `expect_waiting` is unchanged.
- **Item 5:** both `due_choice` values are narrowed to `["2026-11-16T00:38:17Z"]`, each with a why naming AC1's question rule (sd-2026-11-17.json:1168-1185).
- **Item 6:** no copy was made (s023-supersede.mjs:43).
- **Item 7:** s023-d2-ac9-14-16-54-home.test.mjs:36-46 is S-020's test at :45-55 with only :53 changed.
  - The new capture is `/Nothing waits on you in (.*?)(?=\s*(?:Checking |Can[’']t read|\.|\n|$))/` on `r.text`, as item 7 gives it, and the `short()` check stays.
  - The ledger checks this line for line (s023-ledger.test.mjs:142-161).
- **Item 8:**
  - S-023/d2-lib.mjs differs from S-020's only at :81, which adds `opened_at` to `view`. `kept` travels inside `projects`.
  - The test s023-ac14a-late-first-open.test.mjs:23 holds the owner's exact words: "Late: no read has worked in the ${n} minutes since the desk opened. The desk reads every 2 minutes, so nothing here is known yet." It checks them with n=5 on '#/t/', '#/t/needs' and a project page, and checks that "Late: the last read was" is absent (:37-46).
  - A second view, with a kept read 5 minutes old, checks for AC14's words, the kept read's time, and no AC14a words (:48-54).
- **Item 9:**
  - The table names the 11 locked files, item 7 at `at: 45`, and the spec line for each (s023-supersede.mjs:29-51).
  - The loaders list is the spec's list plus s020-ac62-fifth-project, which reads a case through `fifth_from`. README open point S23-1 discloses this and it is harmless.
  - Both sentences item 9 asks for are in the README (README.md:21, :23).

**Supersede mechanism (sound)**
- run.cjs:29-30 registers S-020's hooks and then S-023's. Hooks registered later run first, so S-023's run first and pass everything else on.
- run.cjs:43-44 installs `redirectCaseReads` before any test loads. It patches readFileSync, readFile and promises.readFile, then calls syncBuiltinESMExports, so every way of loading a case reaches the copy: by folder, by explicit path (including `../../../S-020/cases/j4/…`), and through records_from or fifth_from (s023-supersede.mjs:111-119).
- s023-hooks.mjs:18-19 sends `./d2-lib.mjs` (for S-018 files and S-020's own test files) to S-023's copy. That copy's `../S-018/s018-lib.mjs` import still resolves correctly.
- s023-hooks.mjs also sends `node:test` (for S-020's own test files only) to s023-node-test.mjs. That stand-in skips only the call at s020-d2-ac9-14-16-54-home.test.mjs:45 (s023-node-test.mjs:23-28).
- S-020's own test files import only `{ test }` from node:test (checked by grep), so the stand-in's exports are enough. S-018's standing files keep S-020's stand-in and its supersede rules unchanged.

**Findings**

1. **Some listed entries still lack their due record; this goes to the spec, not these checks.** Non-blocking for this merge; routed to the Definer and Chief of Staff, then to the owner.
   - **My ruling on the Check author's open point:** it is not a defect of these checks. S-023:71 says "exactly as listed". Its stop rule (S-023:145) sends any change to a locked check beyond those named back to the owner. Adding records to other cases would have broken the spec, so this needs a further spec, or the owner's ruling to amend S-023.
   - **The gap reaches S-023's own copies too, not only cases outside its list.** These copies hold queue/ci-hold-36132341d06c.md without its adding commit 3a78b9a1:
     - merge-by-hand.json:133, and likewise merge-conflict and merge-merged
     - S-018/d3-j4/S018-D3-J4-sd-2026-11-12-failure.json:114
     - sd-2026-11-17.json:138
   - sd-2026-11-12-failure.json:115 also holds questions/P-003-baseline-proof.md with no answer record and no adding commit.
   - The locked S-018 cases sd-main, sd-main-pulls, sd-handover-{real,sample,taken}, sd-pr473-back-at-ready and sd-session-{at-work,done} each hold three hold cards (lines 140-142) and none of their adding commits.
   - **What follows:** wherever those entries are listed, a build that follows AC1 and AC3 cannot give an RFC 3339 `due_at`. S-020/d3-lib.mjs:119 rejects every entry without one, so those tests stay red. README.md:21's sentence ("A J4 case's read holds the record behind every listed entry's `due_at`") is not yet true of every case S-023's runner runs.
   - **Root cause:** the spec's case list came from the Check author's count of tests failing against the current build (S-023:137, "this draft did not run the suite"). Nobody audited every listed entry's record under AC1 and AC3.
   - **Ask:** the Check author should add this as a README open point, S23-3, so the Build gate reads it as a known risk. The gate's case should also carry it as a risk.
   - **Self-implication flag (D-050):** this finding implicates the Critic's plan review of S-023, round 2 PASS (reviews/S-023/plan.md), which accepted the item list as complete.

2. **Locked files unedited and real GitHub records: partly unverified.** Routed to the Orchestrator.
   - Every added record I read is in GitHub's form, is dated no later than its case's `now`, and matches S-023's Facts: the shas, times, environments and status ids above.
   - I could not compare the records against GitHub or git, and could not diff the range (see "Limits of this check").

Files:
- /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/tests/acceptance/S-023/s023-supersede.mjs
- /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/tests/acceptance/S-023/s023-hooks.mjs
- /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/tests/acceptance/S-023/s023-node-test.mjs
- /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/tests/acceptance/S-023/run.cjs
- /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/tests/acceptance/S-023/README.md
- /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/tests/acceptance/S-023/s023-ac14a-late-first-open.test.mjs
- /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/tests/acceptance/S-023/s023-d2-ac9-14-16-54-home.test.mjs
- /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/tests/acceptance/S-023/s023-ledger.test.mjs
- /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/tests/acceptance/S-023/d2-lib.mjs
- /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/tests/acceptance/S-023/cases/ (the 11 copies)
