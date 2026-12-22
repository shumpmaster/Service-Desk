## What this means for you

A project's page now fills from live reads instead of saying "Checking <project>…" for good. Once the page is shown, the desk reads three things:
- **The main line's commits**, 100 to a page, newest first, going further back when you tap "Earlier".
- **The branches.**
- **The runs GitHub lists as queued, in progress or waiting.**

Each read is an optional part of the two existing calls. Any part still being read shows "Checking <project>…" wherever it is drawn, never "None…", "No run…" or "No AI session…". Taps redraw again, Escape closes the sessions sheet, and the Design points are done. All 13 rulings are applied except part of ruling 8, which conflicts with a locked case.

- **Locked tests:** no test that passed at 2a2109ac fails now, in either run. One test now passes in each: "AC14: the live label gives the as-of time, and each project's list ends with Now and how long since it was read".
- **First open of Service-Desk (mocked read):** the desk's own first read took 153 calls to the desk function and 1,463 GitHub requests. Showing the page adds 7 GitHub requests at first, then 3 at each poll while it stays shown, plus 3 when the branches are re-read every 5 minutes.
- **What you need to decide:** the ruling 8 conflict and the scope flags (below).

Tip: **58a336cd** on build/builder/S-020-page (two commits on 2a2109ac: 418a5569 with `Spec: S-023`, then 58a336cd with `Spec: S-020`). Nothing pushed or merged. Since round 1: 553 lines of source added and 77 removed (not counting the byte-identical copies in src/public/lib), and 638 lines of tests added.

## 1. Changed (by file)
- **src/lib/github.js**
  - `keptCommit`, which cuts each commit to sha, parents, message, author name and dates.
  - `MAIN_PAGE`, `MAX_MAIN_PAGES` (5), `BRANCH_PAGES` (3) and `ACTIVE_STATUSES`.
  - `BRANCHES_QUERY`: one fixed GraphQL query, at the GraphQL address J12 already uses, that lists branches 100 to a page with each head commit.
  - Two new addresses: `urlsFor().mainCommits` and `activeRuns`.
  - `readBlobs` gains `mainLine` and `branches` parts. A failure gives a null answer, and only a rate limit or a 401 stops the call.
  - `pollProject` gains an `active` part, read last. It makes one conditional request for each status and is answered `null` when it would take the call past 30 requests.
- **src/lib/api.js**: checks `mainLine` (a sha and at most 5 pages) and `branches` (at most 3 cursors), each counting 1 of the 25. The poll's `active` part is never refused; a malformed one reads nothing.
- **src/lib/scheduler.js**
  - New per-project page reads: `desk.pageReads`, `desk.wantPage` and `desk.wantEarlier`.
  - These reads happen only once a project's page has been shown, or when a missing card needs the main line. Without that gate, existing call-count tests broke.
  - At most 2 main-line pages a call and 50 an opening. The branches are read again every 5 minutes.
  - The deployment reads are clamped to the room left in the call's 25 (N5). A full page of 100 is marked as needing more.
  - The history cache key moves to `desk-history-v2` and keeps `oldestSha`; the v1 key is removed.
- **src/lib/records.js**: `parseHistory` returns `oldestSha`.
- **src/lib/tl-waiting.js**
  - `reachedMainOf` is exported. With no main line read, it now reports what it needs.
  - `deployDue(…, more)` reports the rest of a list as needed when a deployments list or a statuses list was a full page (N5).
- **src/lib/events.js**: a merged pull request with no `Milestone:` line falls back to the `milestones:` line of the spec its merge commit's `Spec:` trailer names (N6).
- **src/lib/tl-page.js**
  - Each part (events, runs, sessions) is tracked as read or unread. Sessions count as unread while the events are, because where a session is placed depends on the events.
  - The phase pill menu, the sessions sheet (its count line, the list, The pipeline and Handover needed) and At work now each say "Checking <project>…" for an unread part.
  - The phase pill takes the page's own phase, the latest phase the list draws, with the phase number inside the ring. "No phases yet" ends in a ` yet` that can be hidden.
  - Now is a hairline line: the blue dot, "Now · <time>", then "Nothing newer. Read <ago>.", or a spinner with "Checking for anything newer…".
  - Ahead's full sentence is restored.
  - The "Earlier" row also shows when the desk holds more of the main line than it has drawn.
- **src/public/timeline.js**
  - `deskWorld` fills `world.pages` through `pageForm`. It runs the event reader over the main line, the open branches, the pull requests J12 keeps and the session lines rebuilt from their parsed records.
  - It also sets `oldestMain` on each status file history through `withOldestMain` (N4).
  - The redraw fix: it no longer wraps an element that is already an element, and logs a failure instead of swallowing it.
  - Escape closes the sessions sheet. "Earlier" asks the desk for the next main-line page once nothing hidden is left to draw.
- **src/public/timeline.css**
  - Words on `--fill` use `--text-2-on-field`.
  - While being read, only icons and tags fade to .55 and text turns `--text-2`.
  - Font weight 500 becomes 600 (including two home rules).
  - The Now hairline.
  - Below 400 px no ring for "No phases yet"; below 370 px the ring and number alone, or "No phases".
  - The project name is no longer cut.
  - The pill's 44 px hit height is unchanged.
- **src/public/lib/**: byte-identical copies of events.js, records.js, scheduler.js, tl-page.js and tl-waiting.js.
- **tests/desk/s020-page-2.test.mjs** (new, 14 tests): the rulings, including the DOM-path redraw test. I checked that this test fails with the old line put back. **tests/desk/fake-dom.mjs** (new): a small DOM, since the desk has no dependencies.
- **tests/desk/s020-first-open.test.mjs** (new): the first-open measurement. It runs only when `S018_CLONES` is set and takes about 25 minutes.
- **tests/desk/s020-page.test.mjs**: the Now wording updated to "Now · 11:59 am".

## 2. Why
These are the round-2 rulings: B1, B2, N3 to N6, and Design 1 to 7. Ruling 11 (keep AC51's placement), ruling 12 (leave the build as it is for the two red locked tests) and ruling 13 (scope flags) needed no change.

## 3. Verified (commands and results)
- **Locked runs before**, at 2a2109ac, `S018_CLONES=/home/user node --test tests/acceptance/S-023/`: 525 tests, 305 pass, 140 fail, 80 skipped. For S-020: 518 tests, 291 pass, 148 fail, 79 skipped.
- **Locked runs after**, at the working tree committed as 58a336cd: S-023 525 tests, 306 pass, 139 fail, 80 skipped. S-020 518 tests, 292 pass, 147 fail, 79 skipped.
- **Compare by test name** (/tmp/claude-0/s/314175813734/scratchpad/b10r2/cmp.py on the TAP files): 0 regressions in each run; the one newly passing test in each is named in the summary.
- **`npm --prefix src test`**: 1761 tests, 1760 pass, 0 fail, 1 skipped (the first-open measurement, which needs `S018_CLONES`).
- **`npm --prefix src run build`**: "build: PASS (3 connected projects; 54 page modules in step)".
- **`cmp`**: each changed copy in src/public/lib (events, records, scheduler, tl-page, tl-waiting) is identical to its src/lib file.
- **`python3 governance/checks/surface_guard.py diff --range 69f0fa21..build/builder/S-020-page --branch build/builder/S-020-page`**: "OK: 4 commit(s) … checked".
- **`python3 governance/checks/v3_checks.py scope --base 69f0fa21`**: FAIL with 11 violations. Round 1 had 6; 58a336cd adds 5, because src/lib/api.js, events.js, records.js, scheduler.js and tl-page.js are outside S-020's Areas touched. Under ruling 13 I did nothing about these.
- **`git status`**: clean.
- **First-open count** (`S018_CLONES=/home/user node --test tests/desk/s020-first-open.test.mjs`), with GitHub served from Service-Desk's origin/main through the real `api.js` handle and `github.js`:
  - The desk's own first read took 22 minutes, 153 function calls and 1,463 GitHub requests: 676 blob, 695 history, 22 branch, 22 open-pulls, 44 run lists, 1 tree and 3 J12 pages.
  - With the page shown for 4 more minutes: 9 calls and 43 requests, of which 15 were runs-at-work requests, 1 a main-line page and 3 branches pages. The rest were the ordinary polls and their blob calls: 6 branch reads, 6 open-pull-request reads, 12 run lists and 25 blobs.
  - The page held 100 main-line commits (more available), 230 branches and 0 runs at work.
  - Limits of the mock: J12 is answered as 3 empty pages, and the run lists and deployments are empty.

## 4. Undone
- **Ruling 8 is only partly applied, because of a locked-check conflict.**
  - The locked case tests/acceptance/S-023/cases/S-020/j4/S020-J4-sd-missing-card.json, in its `expect_waiting` (the same case is at tests/acceptance/S-020/cases/j4/), expects status:P-004 due at 2026-11-04T20:54:17Z, the own time of 2a09981a. That commit is older than the one-commit main line the case's read holds.
  - Reporting it as needed, as ruling 8 asks, turned that case red in tests/desk/s020-home.test.mjs, which runs S-023's copies of these cases. The read is the same one the locked J4 checks read.
  - So `reachedMainOf` (src/lib/tl-waiting.js:101) keeps the own time for a commit older than the whole line held. It reports what it needs when no main line is read, or when no merge the read holds brings a branch's commit that is within the line.
- **Record files' own events, and plan names and levels on the live page.** The desk does not keep file text, except the session lines, which are rebuilt from their parsed lines. So the live page draws GitHub's own kinds and the sessions; a number that needs a plan falls back to the project's own level.
- **The portfolio's page** still has no page reads and stays "Checking".
- **Not kept on the device:** the page reads last for one opening only. S-023 Risks names keeping them (AC38).
- **Lists past the pages read:** a deployments or statuses list that needs more is reported as needed, not read further. A branch list longer than 3 pages is kept with `more` set, but the page does not say so.
- **Branches merged before the main-line read reaches them** are counted as open until the read reaches them.

## 5. Needed outside my lane
- **Owner and Check author:** the ruling 8 conflict with the S020-J4-sd-missing-card case.
- **Owner, at merge (ruling 13):** a ledger entry with `extends_scope` for the 11 scope findings.

## 6. Open questions
- Should a commit older than the whole main line the read holds be dated at its own time (as the locked case has it) or reported as needed (as ruling 8 asks)?
- Should the desk keep the page reads on the device to cut later first opens (AC38)?
- The Definer still has the Design open question on AC51's placement and the three earlier design questions.
