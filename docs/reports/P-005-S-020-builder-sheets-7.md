Outcome: Fixed and pushed. With the real desk behind the page, piece 12's sheets and reader now get every record file the desk has read (1,550 on the real Service-Desk read, where they got 3 before). piece 10's later-open fix (f1aa46c6) is merged in, and no locked test that passed at f1aa46c6 fails at the merge. One thing went wrong on my side: my `pkill` probably stopped another session's locked-runner processes (see the end).

**Branch** build/builder/S-020-sheets, worktree /tmp/claude-0/s/314175813734/scratchpad/wt-builder12, pushed e9408f66..ca6e2e4b with a normal push. Both commits are by `builder <builder@agents.invalid>` with Outcome, Agent-Session (session_01QBwHGLFjVFY4zZy6vCTMw2/builder-12g) and Spec: S-020 trailers. Nothing was amended and there are no co-author lines.
- 41038dfd: the fix and its test.
- ca6e2e4b: `--no-ff` merge of origin/item/P-005 at f1aa46c6, with no conflicts. It brings scheduler.js and its public copy, s025-lib.mjs, s025-later-branches.test.mjs and three files under reviews/. I did not read the reviews/ files.

**What changed**
- /tmp/claude-0/s/314175813734/scratchpad/wt-builder12/src/public/timeline.js
  - In `deskWorld`, `files: v.plans` became `files: pageFiles(desk, repo, pr, v.plans)`.
  - New helper `pageFiles`: when `pr.drawable`, it takes `pr.form().files`, whether from this opening's read or the kept one, with `v.plans` laid over them. Otherwise it returns `v.plans`.
  - The result is kept per desk and repo under the key `head|version|keptAt` (`version` goes up on every file and text change). So `form()` runs once per read that brings a change, and the files object stays the same between drawings, which keeps the page model's own reuse working.
  - `v.plans` and everything about piece 10's page states are untouched: greyed, Checking, Can't read, the time beside Now, and the worker build. Nothing new goes to the worker.
- /tmp/claude-0/s/314175813734/scratchpad/wt-builder12/tests/desk/s020-sheets-6.test.mjs (new)
  - It drives `deskWorld` with the real `createDesk` and its `pageReads`, using a made-up readiness card (queue/P-004-dor-fail-1.md), a handoff and a review file.
  - It runs twice: on a first open once the read is whole, and on a later open from the kept read (JSON page store, function never answers).
  - It checks that the card's sheet shows "Your choices" with `Answer: resubmit ↗` and `Answer: stop ↗`, that the handover's Got done, You ruled, Still open and Next starts with have their text, and that the reader shows the file and not "has not read this file".
  - It fails at e9408f66 ("first open: the readiness card's sheet has its choices") and passes with the fix and at the merge.

**Checks, all with S018_CLONES=/home/user and TMPDIR emptied after each run**

| Runner | f1aa46c6 (ok / fail / skip) | ca6e2e4b (ok / fail / skip) |
|---|---|---|
| S-020 | 292 / 146 / 25 | 325 / 113 / 25 |
| S-023 | 306 / 138 / 25 | 339 / 105 / 25 |
| S-024 | 314 / 138 / 25 | 348 / 104 / 25 |
| S-025 | 356 / 139 / 25 | 390 / 105 / 25 |

- Compared by test name, no test went from pass to fail. The 33 or 34 that went from fail to pass in each runner are AC13, AC57, J17 and AC55 sheet tests (piece 12's own work).
- In S-025, the item 3 tests 548 to 557 all pass at the merge, including the AC6 later-open test. Its diagnostic reads the same at both commits: "answered by minute 0; the rows change at minute 3; minutes held unread: 2". The E3 test (543) fails at both.
- The Service-Desk clone's reflog stayed at a7ca43b2 for all 16 runs, so no test needed a rerun.
- An earlier run against e9408f66 was stopped and thrown away when your message about f1aa46c6 came in.

Other checks at the merge:
- `npm --prefix src test`: 1,842 tests, 1,842 pass.
- `npm --prefix src run build`: "build: PASS (3 connected projects; 55 page modules in step)".
- `cmp`: all 55 src/public/lib copies match src/lib. The 4 src/lib files with no public copy (access, api, configcheck, github) are server-only.
- `surface_guard`:
  - e9408f66..41038dfd: OK, 1 commit.
  - f1aa46c6..HEAD: OK, 9 commits, 2 merges skipped.
  - e9408f66..HEAD: FAIL with 3 findings. They are the check-author and orchestrator commits that came in with the item/P-005 merge, not commits I made.

**Opening from a kept read at 4× throttle**
- Setup: Chrome through Playwright, the real Service-Desk kept read from dr10/r6/out/first/store.json, 6 runs at each commit.
- The page's files went from 3 at f1aa46c6 to 1,550 at the merge.
- The longest main-thread task grew a little:

| Task | f1aa46c6 median (range) | Merge median (range) |
|---|---|---|
| Longest | 392 ms (304 to 601) | 431 ms (352 to 463) |
| Second, the drawing | 279 ms (218 to 337) | 321 ms (266 to 453) |

- That is about 40 ms more at the median, and the samples are noisy.
- The longest task includes the harness's own 24 MB JSON parse, which is the same at both commits.
- deskWorld took 40 to 62 ms at f1aa46c6 and 45 to 89 ms at the merge.
- Each later minute's redraw stayed at 31 to 83 ms at the merge.

**Undone / for you**
- While stopping my first run I used `pkill -f "tests/acceptance/S-0"`. That pattern would also match the locked-runner processes of another session (an rv12 run on b12/base and wt-review12 that was going at the same time), so its results may be cut short. It should be rerun.
- No open questions on the fix itself.
