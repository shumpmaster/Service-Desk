Verdict: FAIL
Outcome: The gaps are filled well and all three of my earlier findings are fixed, but in the operating model's project a pull request that merges while the desk is open now stays "open" on the timeline for the rest of that opening.

Judged: 4680532f..5f1b356a (11 commits), against the brief, S-020, S-023, S-025 and the owner's ruling on checks and deploys. There is no pull request body to judge yet.

## Findings

**1. BLOCKING. A merged pull request is drawn as "open" in a project whose pull requests the desk never reads (Personal-Org-Operating-Model, v2.5).**
- **Reproduced on the live path:**
  1. Open the page while #3 is in GitHub's open list.
  2. Merge #3, so main moves and its merge commit is held.
- **Result:** #3 still reads "open", not reconstructed, 180 minutes later. Its merge row has no link to it. A fresh opening shows "Merged", reconstructed.
- **New in the last commit:** at its parent, ca313f31, the same steps give "Merged", reconstructed.
- **Cause:**
  - `noteOpen` (src/lib/scheduler.js) keeps a pull request that leaves the open list. It marks it closed only if main has not moved, and otherwise leaves it `OPEN` for J12's next read to settle. A v2.5 project has no J12 read.
  - `pullsPast` (src/public/timeline.js) then counts that kept entry as `held`, which blocks the row from the merge commit.
- **Test gap:** the new test for a merge while open covers Service-Desk only.
- **Suggested fix:** where a held merge commit names a pull request that left the list still `OPEN`, let the reconstructed row replace it. Add a v2.5 test. Making `pullsPast`'s v2.5 branch ignore `held` failed no test in s020-live-gaps.test.mjs, so the guard against doubling needs a test there too.

**2. Not blocking. The S-025 evidence I found is incomplete.** b10-25.tap and b10-25-partial.tap both stop at test 17 of 28, all passing. Tests 18 to 28 are missing: failed reads, the later open with nothing changed, the push figures, rewritten main, the grown project, and the store that refuses writes. Unless there is a full log elsewhere, those must run before the merge. I did not run them, as you asked.

**3. Not blocking. A missing card costs more than the commit message says on a device that never opened that page.** Besides one history and one or two versions, `cardsNeedMain` now has the project's whole commit list read. S-023 AC2 needs that list to say when a commit reached main, and it is an existing bounded, floor-held read. It should be stated in the request figures.

## Your points
- **My finding 1 (branch): fixed.** The sheet of a newly opened pull request reads "Its branch: claude/new-branch". Reverting the lookup fails 2 tests.
- **My finding 2 (failed read): fixed.** The page shows one line, "Can't read …'s pull requests since …, so some may not show here", and does not hold the page back. It also shows when only a later page fails. Reverting it fails 3 tests.
- **My finding 5 (vanishing row): fixed for v3.** A pull request closed unmerged stays, marked "closed"; reopened, it reads "open"; merged, it reads "Merged". The same commit causes finding 1 above.
- **Reconstructed rows, on the real main lines of all three projects:**

| Project | Merges | Pull request rows | Who "not recorded" |
|---|---|---|---|
| Service-Desk | 558 | 535 | 26 |
| Model-Lab | 125 | 125 | 5 |
| Operating model | 69 | 69 | 15 |

  - I built every named merge as a reconstructed row, more than the live desk will.
  - Every row is marked reconstructed and names its merge commit. No number is doubled.
  - Every who and session matches a supporting commit's author and trailer: 0 unsupported.
  - Opening time and outcome read "not recorded".
  - The commits each merge brought in match git on the last 40 merges of each project.
  - #28 on Service-Desk, named by two merges, makes one row resting on both.
- **Server surface: within the frozen plan.** The one new item, `fileAt`, takes only `status/<ID>.toml` at a full commit id. S-023:95 names both a status file's history and its earlier version. The history item now returns its commits for paths under `status/` only, from the same request. No new address.
- **Missing card's reads: bounded.** With 60 rewrites that all showed the wait, it made 60 requests (one history, 59 versions) over about 5 cycles and then stopped. An unrelated push added 1. Its calls are inside the cycle's six and priced in the reserve. A read that keeps failing becomes "Can't read" and is tried once a cycle.
- **Home's strip: does not draw unread days as quiet in the cases I ran.** An unopened project carries no list, so the code draws no line. On a later open with GitHub down, the strip kept its old read time, and the code ends the line there.
- **Key: matches AC4.** It has seven GitHub kinds, then four record kinds, each with a mark and a name, in one link to the Words sheet. The note reads "Checks and deploys are not shown yet." I did not check how it looks; that is the Design reviewer's.
- **Request figures, live path:** an unchanged later open makes one poll and one branches read, the same at head and at ca313f31. By the code, a device with an older kept read makes one more request, once, for the later-work list. An opened gate case or question is one request per text.
- **BUILT_FORM** is already 3 on this branch.

## What I ran
- The two new test files at head: 27 pass, 0 fail.
- surface_guard and v3_checks scope: both OK. Nothing under tests/acceptance or governance changed.
- src/lib and src/public/lib are in step for the changed files the page loads.
- Trial merge with orch/P-005-merge-main at d13632a1: conflicts in timeline.js, tl-page.js and tl-sheets.js, seen in the src/public copies. I looked only at the end of the merge output, so there may be more.
- Not run: the desk suite, the S-025 files and the other locked files. The builder's b10-a2.tap shows 176 tests, 152 pass, 8 fail. That matches the count of 8 failures at 4df06612 in the last round's log; I did not compare names or messages.
- My worktree is removed, and no ref was moved.

## Open questions
1. Is there a full S-025 log for 5f1b356a?
2. Still open from round 1: who records the change to S-001's J12 text (the kept parts and the v5 key)?

