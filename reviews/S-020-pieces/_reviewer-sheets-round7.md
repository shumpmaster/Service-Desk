Verdict: PASS
Outcome: The fix gives the page's sheets and reader every record file the desk has read, on a first open and on a later open from the kept read, and the merge of piece 10's later-open fix breaks no test that passed before it.

**What I ran**
- Checkout: /tmp/claude-0/s/314175813734/scratchpad/wt-review12, detached at ca6e2e4b. It was clean before and after. I edited nothing in any repository.
- For f1aa46c6 and e9408f66 I used `git archive` exports in /tmp/claude-0/s/314175813734/scratchpad/rv12/r7/base and /tmp/claude-0/s/314175813734/scratchpad/rv12/r7/e94. I added no worktree.
- TMPDIR was /tmp/claude-0/s/314175813734/scratchpad/rv12/tmp/<run>, emptied after each run. It now holds no files.
- I set `PYTHONDONTWRITEBYTECODE=1` for the governance scripts, so they wrote no `.pyc` files.
- My scripts and the push probe are in /tmp/claude-0/s/314175813734/scratchpad/rv12/r7s/. The run outputs (`*.tap`, `head-desk.txt`) are in /tmp/claude-0/s/314175813734/scratchpad/rv12/r7/.

**Findings (none blocking)**

1. **Every record file reaches the sheets and the reader.** Not blocking.
   - The page's files now come from `pageFiles()` (src/public/timeline.js:274-290; the call is at :349).
   - `pageFiles()` takes `pr.form().files`, which holds every record file whose text the desk's page reads hold (src/lib/scheduler.js `form()`, ~:2567-2580). The newest ledger version is included. The plans from the drawn list are laid over them.
   - The new test drives the real `createDesk` and `deskWorld`, on a first open and on a later open from a kept read that went through JSON. The readiness card shows "Your choices" and both Answer buttons. The handover's four parts have their text. The reader shows a review file, not "not read".
   - This is the same set as at d0826af6 (`pr.files`), plus the ledger.
   - Session lines are not in `files`, which was also true at d0826af6. They reach the session views through `sessions`.

2. **Piece 10's page states are unchanged.** Not blocking.
   - 41038dfd changes only the `files:` value in deskWorld. It does not touch `unread`, `listAt`, `failing`, `keptAt`, the "Can't read" logic or the `ready` rule.
   - `git diff-tree --cc ca6e2e4b` is empty, so the merge took each file whole from one side and resolved nothing by hand. `git diff 41038dfd ca6e2e4b` holds exactly f1aa46c6's changes: scheduler.js and its copy, s025-later-branches.test.mjs, the S-025 lib correction and three review records.
   - S-025's piece 10 checks pass at both commits:
     - item 3, AC6, later open (549)
     - AC5 (550, 551)
     - AC11, Can't read since (556)
     - item 2 (566, 568)

3. **AC4: the full texts stay on the main thread.** Not blocking.
   - `pageFiles` keeps its result only in a per-desk WeakMap (timeline.js:278). Nothing passes it to `setBuilt` or `postMessage`.
   - The kept built value is still `{ events, levels, sessions, plans }` (timeline.js:247, :263).
   - The diff adds no storage, `setBuilt` or `postMessage` call.
   - For the record, not caused by this change: the Worker's build input already held the full form texts through `pageForm` (timeline.js:102-113, :245, :251). The kept read already holds the record texts (`texts` in `keep()`), as AC4 provides.

4. **The cache does not show a stale file set after a read changes.** Not blocking.
   - The cache key is `head|version|keptAt` (timeline.js:283).
   - Every change to what `form().files` returns bumps `version` in scheduler.js:
     - the tree taken (:2317)
     - a rewrite (:2285)
     - a blob or ledger text read (:2524, :2525)
     - a compare or history finishing (:2439, :2521, :2538)
   - I confirmed it with a probe on the real desk (/tmp/claude-0/s/314175813734/scratchpad/rv12/r7s/probe/push.mjs). After a first open was read whole, a push changed one review file's text and added another. At the next minute the page's files held the new text and the new file (version 7 to 10). They stayed correct over the following 11 minutes.
   - The test asserts that the files object keeps the same identity between drawings while nothing changes. That holds.

5. **Small lags, for the record.** Not blocking.
   - While a newer list is being built, the drawn list's `plans` (timeline.js:289) can be one read older than the other files. The plan text then lags the other records until the build lands, while the page is greyed.
   - After an ahead compare, `l.versions` is null until `done()` recomputes it. For that time `form()` leaves the ledger out, so the reader on docs/LEDGER.md may say "not read" for a moment. This is by reading the code; I did not probe it.

6. **The new test fails before the fix and passes after it.** Not blocking.
   - At e9408f66 (the test file copied into the export) it fails: "first open: the readiness card's sheet has its choices".
   - At ca6e2e4b it passes, 1 of 1.
   - The test does not cover a read that changes the file set. My probe in finding 4 covered that.

7. **Locked runners, compared by test name.** Not blocking.
   - Runs took 19:18:59 to 20:24:42 UTC, with `S018_CLONES=/home/user`, base and head in parallel.
   - In every runner the test names match exactly, and no test that passed at f1aa46c6 fails or goes missing at ca6e2e4b. Every change is not ok to ok.

   | Runner | ok f1aa46c6 | ok ca6e2e4b | not ok f1aa46c6 | not ok ca6e2e4b | skip |
   |---|---|---|---|---|---|
   | S-025 | 356 | 390 | 140 | 106 | 80 |
   | S-024 | 314 | 348 | 139 | 105 | 80 |
   | S-023 | 306 | 339 | 139 | 106 | 80 |
   | S-020 | 292 | 325 | 147 | 114 | 79 |

   - Of S-025's own "item" tests, 37 pass at both commits. The one failing at both is "item 1, waits for E3".
   - Pushes during the runs: origin/build/builder/S-020-sheets was updated by push at 19:14:59, before the runs, and is still at ca6e2e4b. origin/item/P-005 is still at f1aa46c6 (pushed 17:12:57). origin/main is still at f602fccb (13:43:08). No result is put down to a push.

8. **`npm --prefix src test`:** 1842 tests, 1841 pass, 0 fail. Not blocking.
   - The one skip was "S-023 Risks, S-020:553: the first-open request count for Service-Desk", because I had not set S018_CLONES for that run.
   - Re-run alone with `S018_CLONES=/home/user` it passes.
   - `npm --prefix src run build`: PASS (3 connected projects; 55 page modules in step).

9. **`diff -rq src/lib src/public/lib`:** every shared file is identical. Not blocking. The only differences are access.js, api.js, configcheck.js and github.js, which are server-only and have no public copy.

10. **`v3_checks.py scope --base 225de94f`:** FAIL with 6 flags, all the expected owner-approved shared-code flags. Not blocking.
    - src/lib/tl-sheets.js on 5401afdf, 35a742c0, d7e93535, c1fd9324 and d0826af6.
    - src/lib/sessionevents.js on 35a742c0.
    - No others appear. 41038dfd is not flagged.

11. **Surface guard:** clean on both ranges. Not blocking.
    - `e9408f66..41038dfd`: OK, 1 commit checked.
    - `f1aa46c6..ca6e2e4b`: OK, 9 commits checked, 2 merges skipped.

**Open questions**
- My standing instructions say to follow docs/archive/OPERATING_MODEL_v2.5.1.md §12 (citing L-0112), and to fail a PR body that does not open with "What this means for you".
  - Neither the file nor docs/archive/ exists in the checkout or in /home/user/Service-Desk. docs/LEDGER.md has no L-0112. governance/OPERATING_MODEL_VERSION reads 3.10.0.
  - This review has no PR body: it is a builder branch and a merge.
  - I applied neither rule and raised no finding from them, as at round 6. Should either apply to these reviews?
- Should a test cover a push that changes the file set (finding 4)? Today only my scratch probe shows it.
