## What this means for you

All 11 points in the round-3 brief are fixed in one commit, **225de94f** on build/builder/S-020-page (not pushed).

- **Plans and record files:** once the page is shown, the desk now reads the files the event reader needs. It reads the plans and spec headers first, so the plan's phases and milestones get drawn. Until every file is read, the phase pill, its menu and the list say "Checking <project>…". "No phases yet" appears only when the read shows there is no plan.
- **Locked checks:** both locked runs give exactly the same result for every test name as at 58a336cd. Nothing that passed before fails now.
- **Desk tests:** `npm --prefix src test` passes 1775 of 1775.

Things you should know:
1. **Cost for Service-Desk.** After the desk's own first read, showing Service-Desk's page took 75 more function calls and 1623 GitHub requests over 10 simulated minutes, mostly 1486 file reads and 47 main-line pages. The plans and specs were read in the first minute. The 47 pages are there because an old branch head can't be placed until the main line is read far enough back. GitHub's commit list returns every reachable commit, not just the main line, so that meant the whole history: 4680 commits.
2. **Speed.** Turning all of that into events takes about 3.1 s in the test machine. A redraw from the kept answer takes about 15 ms. While parts are still unread, the list is rebuilt at most every 10 s. Whether 3 s is acceptable on a phone is an open question.
3. **Disk.** The machine's disk filled up during my first run (0 MB free). The cause was the locked test tests/acceptance/S-020/s020-ac40-new-kinds.test.mjs: at line 39 it creates /tmp/s020-ac40-scratch-* clones and never removes them. There were 132 of them at about 248 MB each, from this and earlier runs. I deleted those older than 5 minutes, which freed 32 GB. I ran my own locked runs with a temporary folder I emptied afterwards. The leak is in checks/acceptance, outside my lane, and needs the Check author.

## Changed
- `src/lib/scheduler.js` (and its copy in src/public/lib/):
  - `pageFileClass` sets the read order: 0 plans, 1 specs, 2 queue/decisions/dispatch-log/ledger, 3 reviews/research/experiments/triage/handoffs. Library entries are left out because their events need commit file lists, which no read holds.
  - The files ride the blob call's `blobs`, each costing 1, in whatever room the call has left. They are kept in memory for this opening, and blob answers fetched for the desk's own reads are kept too.
  - `pageReads` now returns `files`, `filesUnread`, `planUnread`, `activeFailed` and `version`.
  - When a branch head can't be placed, the main line is read further back.
  - A per-cycle count of blob calls is reset at each poll, and `wantEarlier` counts against the cap of 6.
  - J15: an answer of null clears the runs list, and a failed status sets `activeFailed`.
- `src/lib/tl-page.js` (and copy):
  - New `unreadParts` input (plan, records, branches); `parts.main` and `parts.events` now cover all of them.
  - The pill and menu say "Checking" while reading. The pill names the phase of the newest event, or the plan's first phase if no event is in a phase yet.
  - The window counts only the rows the owner can see, and `shown` is exposed for the "Earlier" button.
  - A fold the page opens itself is marked `data-auto`, and the owner can close it (`view.closed`).
  - `runsFailed` makes the pipeline "unknown". The list gets its own "Checking" line.
  - "Earlier" is not drawn while the main line is unread. The sessions sheet says "Checking" once.
- `src/lib/tl-waiting.js` (and copy): `>=` becomes `>` in reachedMainOf (point 8). An earlier deployment whose statuses fill one page now counts as needing the rest (point 10).
- `src/public/timeline.js`:
  - `pageForm` adds the read files and `branch_commits`.
  - New `openBranches` applies the branch rule (head not on the main line read and not a parent of a commit on it; a head it can't place is counted as unread).
  - The reader's answer is cached per desk.
  - The page gets `unread` and `runsFailed`.
  - The "Earlier" tap now always grows the window past the rows drawn; the fold toggle handles auto-opened folds.
- `src/public/timeline.css`: while the page is being read, only icons fade (`.ic`, `.i`, the At-work dot). Tags keep their colours. Titles go to text-2 with a selector that beats `html.tl-page .tl .tl-ev a.t`. "At work now" and other words on the fill use text-2-on-field.
- Tests:
  - New file `tests/desk/s020-page-3.test.mjs`, 14 tests, including a DOM test that checks each tap shows more rows and a CSS test for specificity and 4.5:1 contrast in both themes.
  - `tests/desk/s020-page-2.test.mjs`: two assertions changed to the new rules (Checking said once; "No phases yet" only with no plan).
  - `tests/desk/s020-first-open.test.mjs` now measures the page-file reads.
- Lines added since 58a336cd: 488 in src (including the copies), 379 in tests.

## Why
These are the brief's blocking points 1 to 6 and its non-blocking points 7 to 11, under the round-3 rulings. The contrast change departs from timeline-v56-craft.html:3191 in favour of library 72's ProjectStates rule, as ruled.

## Verified
- **Locked runs:** `S018_CLONES=/home/user node --test tests/acceptance/S-023/` gives 525 tests, 306 pass, 139 fail, 80 skipped. `…/S-020/` gives 518 tests, 292 pass, 147 fail, 79 skipped. Both are identical to a clean run at 58a336cd, compared as (name, result) pairs: 0 tests lost, 0 gained. These baselines are higher than round 1's figures (247 and 234 passing).
- **`npm --prefix src test` (with S018_CLONES):** 1775 of 1775 pass.
- **`npm --prefix src run build`:** PASS (3 connected projects; 54 page modules in step).
- **`cmp`:** each of scheduler.js, tl-page.js and tl-waiting.js is byte-identical between src/lib and src/public/lib.
- **`surface_guard.py diff --range 58a336cd..build/builder/S-020-page`:** OK, 1 commit checked.
- **`v3_checks.py scope --base 58a336cd`:** FAIL with 2 violations, src/lib/scheduler.js and src/lib/tl-page.js outside S-020's Areas touched. These are the same scope flags as rounds 1 and 2, left as is by the brief.
- **First-open count** (`s020-first-open.test.mjs`, a mocked GitHub served from Service-Desk at origin/main):

| Stage | Function calls | GitHub requests | Main detail |
|---|---|---|---|
| Desk's own first read (22 minutes) | 153 | 1463 | 695 histories, 676 blobs |
| Page shown, 10 more minutes | 75 | 1623 | 1486 blobs, 47 main-line pages, 9 branch pages, 33 runs-at-work |

  At the end, 1550 page files were read with none unread, the plans and specs by minute 0, and nothing on the page was still unread.
- `git status` is clean.

## Undone
- Nothing from the brief.
- Still left as the brief says: the portfolio's page staying at "Checking", keeping page reads on the device (AC38), the pill following the centre, ruling 11, the two red locked tests, and the scope flags.

## Needed outside my lane
- The leak in tests/acceptance/S-020/s020-ac40-new-kinds.test.mjs:39-49: it never removes its scratch clones. This needs the Check author.
- The scope flags for src/lib/scheduler.js and src/lib/tl-page.js need a ledger entry at merge.

## Open questions
1. Is it acceptable that one first page read takes about 3 s of reader time for Service-Desk's full history (4680 commits, 1550 files)?
2. Is it acceptable to read the whole commit history (47 pages) to place old stale branch heads?
3. For a plan with no event in a phase yet, I made the pill name the plan's first phase rather than say "No phases yet". The brief only rules out "No phases yet" when a plan exists. Is that the right choice?

Files: /tmp/claude-0/s/314175813734/scratchpad/wt-builder10/src/lib/scheduler.js, /tmp/claude-0/s/314175813734/scratchpad/wt-builder10/src/lib/tl-page.js, /tmp/claude-0/s/314175813734/scratchpad/wt-builder10/src/lib/tl-waiting.js, /tmp/claude-0/s/314175813734/scratchpad/wt-builder10/src/public/timeline.js, /tmp/claude-0/s/314175813734/scratchpad/wt-builder10/src/public/timeline.css, /tmp/claude-0/s/314175813734/scratchpad/wt-builder10/tests/desk/s020-page-3.test.mjs, /tmp/claude-0/s/314175813734/scratchpad/wt-builder10/tests/desk/s020-first-open.test.mjs. The result lists for the compare are in /tmp/claude-0/s/314175813734/scratchpad/r3/ (S-023-before.txt, S-023-after.txt, S-020-before.txt, S-020-after.txt).
