**Builder return: the live desk's gaps (briefs/P-005-m7-live-gaps-builder), the key's note, and the Reviewer's points 1, 2 and 5**

Branch `build/builder/S-020-live-gaps`, `4680532f..5f1b356a`: 11 commits, worktree clean, nothing pushed or merged. Everything on your list is built. The S-025 locked files were stopped part way, as you asked.

**Three things to know first**
- **The key did not exist.** The brief and your addition both assumed it did, but no branch draws it. I built it with its note. The frozen words don't say where it sits.
- **The desk suite's one run ended with 1 file failed.** `ac88-dark.test.mjs` was killed (SIGKILL) while the kernel log shows out-of-memory kills. It then passed twice on its own, 15 of 15.
- **The branch conflicts with S-020-rows and S-020-portfolio-waits**, which now holds S-020-actions. The conflicts are small and listed under "Needed outside my lane".

## 1. What changed
Copies in `src/public/lib` are in step throughout.

| Commit | Item | What | Files |
|---|---|---|---|
| `c903e51b` | 4 | A merged pull request's who, session, head commit and commits come from its merge commit's parents. | new `src/lib/pullcommits.js`, `events.js`, `timeline.js`, `tools/build.mjs` |
| `fada79c2` | 2, 3 | Pull requests past the newest 300, and all merged ones of Personal-Org-Operating-Model, are rows built from merge commits, marked reconstructed. A real row replaces one, never doubles it. | `pullcommits.js`, `events.js`, `scheduler.js`, `timeline.js` |
| `874e95e4` | 5 | "Can't read <project>'s pull requests since <time>, so some may not show here." The list is still drawn under it. | `scheduler.js`, `tl-page.js`, `timeline.js` |
| `325f26bf` | 6 | Home's strip draws the dots of every project whose list the device holds. | `tl-home.js`, `timeline.js` |
| `7b8fd25e` | 9 | "Not milestones yet" reads `intake/later-work.md`. | `scheduler.js` |
| `cc300f0d` | 8 | A missing card is dated from its status file's history. If that can't be read, the project says "Can't read". | `model.js`, `tl-waiting.js`, `scheduler.js`, `api.js`, `github.js`, `timeline.js` |
| `f474f626` | 10 | Gate cases and question files open in the reader, read only when opened. | `recordevents.js`, `scheduler.js`, `tl-sheets.js`, `tl-page.js`, `timeline.js` |
| `187eb3fd` | key | Two rows, eleven kinds, one tap to the Words sheet, and "Checks and deploys are not shown yet." | `tl-sheets.js`, `tl-page.js`, `timeline.css` |
| `8ee97577` | Reviewer 1 | The sheet and the map's `pullHead` look branches up in the same joined list the page draws. | `tl-sheets.js`, `timeline.js` |
| `ca313f31` | Reviewer 2 | Tests only. Item 5 already covered a failed page 2, which is now tested, and test 6 no longer fixes the silence as right. | tests |
| `5f1b356a` | Reviewer 5 | A pull request closed unmerged between two reads stays, marked closed. | `pulls.js`, `scheduler.js`, `timeline.js` |

New tests are in `tests/desk/s020-live-gaps.test.mjs` and `live-desk-fixture.mjs`; `s020-pull-words.test.mjs` is extended.

## 2. Why, and the readings I took
- **Home's strip (6).**
  - A project with no list held gets no strip at all, or only its wait's stretch with no line behind it.
  - Where the kept list is older than now, the line stops at that list's time. That is my reading of "draw nothing that reads as nothing happened".
- **Closed pull requests (Reviewer 5).**
  - I found no frozen wording that asks for the row to vanish.
  - "Closed" is shown only once main has stood still through the next poll. If main moved, the row stays as last read until the next read says what became of it.
  - This is held in memory for the opening. After a reload, one closed since the last full read can still go until the next read.
- **Pull request #28 on Service-Desk.** Two merge commits name it (`ebabdfd7`, `15db2ff5`). It is one row resting on both, with "not recorded" where they disagree.
- **Titles.** 29 Service-Desk, 16 Model-Lab and 9 Operating-Model merges carry no title in their message, so those say "not recorded".
- **Recoverable from the real clones:** 528, 125 and 68 merged pull requests.

## 3. Verified
**Requests on the live path** (`createDesk` and `deskWorld` over a small made-up repository, polls excluded, `4680532f` against `5f1b356a`):

| | Before | After |
|---|---|---|
| First open | 8 | 8 |
| A push | 3 | 3 |
| Later open, nothing changed | 1 | 1 |
| Opening a gate case | not read | 1, once in an opening |
| Home with a card missing | 8 | 10 (one history, one earlier version) |

- **Missing card:** the count grows by one request for each earlier version it must walk back. It is asked at most two at a time, within the cycle's six calls, and priced in the desk's reserve.
- **Later-work list:** at most 1 request, only for a project where the desk doesn't already read that file, plus 1 when the file changes.

**Locked files your change can reach** (13 files, under the S-025 hooks): 176 tests, 152 pass, 8 fail, 16 skipped. `b8-cmp.py` found no difference from `4680532f` by name or failure message, so they are the same 8 failures.

**S-025, partial run:**
- 17 of 28 tests finished, all passing, before I stopped it.
- The first open on real data was unchanged: 3,376 counted, 239 calls, whole at minute 25 (limit 4,500).
- A push counted 140 against its figure of 191, also unchanged. That line is printed by a test that had not finished when I stopped it.

**Desk suite** (`npm --prefix src test`, once, on the final head):
- 2,057 tests: 2,055 pass, 1 fail, 1 skipped.
- `ac88-dark` peaks at about 2.2 GB on its own. The kernel also killed two node processes of 10 and 13 GB that I did not identify.

**Revert proofs:** taking back each fix makes its own live test fail.

**Checks:** `surface_guard.py diff --range 4680532f..HEAD --branch build/builder/S-020-live-gaps` says "OK: 11 commit(s) … checked". `v3_checks.py scope --base 4680532f` says "OK: every spec-scoped commit stays inside its spec's Areas touched". The build passes.

**The key** was looked at once in a browser, at 375 wide in light: seven names on one row, four on the next. I rendered it in dark but did not look at that picture.

## 4. Undone or not run
- **S-025's last 11 tests** did not finish. They cover failed reads, the later unchanged open, pushes and a rewritten main. They are left to your full run on the joined head.
- **After M7, as ruled:** checks and deploys, gaps 7 and 11, and the strip for a project not opened on the device.
- **Not built, by the brief:** gaps 1, 12, 13 and 14.

## 5. Needed outside my lane
**Joining S-020-rows (`d775ce45`):**
- `tl-page.js`: imports only.
- `timeline.js`: imports and the object `deskWorld` returns. Keep both sides.

**Joining S-020-portfolio-waits (`ec80a437`, includes S-020-actions):**
- `events.js`: a commit's links are `withRun(slug, (pullsOfCommit.get(c.sha) || []).map(pullUrl), runOf(…))`.
- `recordevents.js`: keep their `run:` and my `known.has(casePath)`.
- `tl-page.js`: the reader's text is `files`, then `held`, then `opened`; also pass `state`.
- `tl-sheets.js`: keep both sets of words.
- `timeline.js`: keep both sides' imports and inputs, and `BUILT_FORM = 3`.

I resolved the portfolio-waits join this way in a throwaway copy, before the three Reviewer commits. Its S-020, S-023, S-025 and S-026 desk tests gave 508 pass, 0 fail. The same files conflict at the final head. I read the S-020-rows conflicts but did not run that join.

**Design reviewer:** please check the key's look and place.

## 6. Open questions
1. Is the foot of a project's timeline, under Ahead, the right place for the key? AC4 gives its rows and its tap, not its place.
2. Should a pull request closed between two reads also survive a reload? That means keeping it in the stored pull request list, whose contents S-001 fixes, so I did not do it.

I used nothing from memory, and have nothing to suggest saving.
