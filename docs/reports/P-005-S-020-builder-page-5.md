Outcome: Seven of the eight round-4 faults are fixed and the eighth (the stand-in phone timing) is within S-025 AC5, with no older test broken. The corrected locked checks are merged in, and s025-reads AC1 now passes. s025-page AC6 (later open) still fails: its rows include the Now row's "Now · <time>", which F1 and S-025 AC5 require to change every minute.

Branch: build/builder/S-020-page, pushed normally (0f16030a..3c77bfff). It has three commits, all as builder with your trailers:
- ea45e3f8: the round-5 fixes.
- b7c1925b: `git merge --no-ff` of origin/item/P-005 at 964a83d9.
- 3c77bfff: drops the tree-read fallback.

## What changed, by file, and why
Each src/lib file and its src/public/lib copy are byte-identical (checked with cmp).

### src/lib/scheduler.js
- **F1 (the time beside Now):**
  - The page reader keeps `checked`, which is set by its head read, and the built list.
  - pageReads returns these fields:
    - `at`: the as-of time of the read shown. On a later open that is the kept read's time.
    - `keptAt`.
    - `done`, which now also requires `checked`.
    - `failing`.
    - `built` and `setBuilt`.
  - `st.pageAsOf` moves on only when a cycle ends with the page checked and done, so restoring the kept read does not count as a new read.
  - savePage keeps `version` and `built`.
- **B1 (can't read when a read keeps failing):**
  - strike() keeps the time of the first failure.
  - The new `reader.stuck()` returns the earliest first-failure time among commit-list pages, branches and compares that have failed 3 or more times, and null once they are read.
- **N1:** a page-only call's failure fails the project's read only if it is a refusal (rate limit, token or signed out).
- **B2 (the reserve):** the reserve is now margin 100 plus `ownPrice(st)` (scheduler.js:738). Each kind of the desk's own reads is priced at the most it can make:
  - **Poll** (:740, pollPrice :764):
    - 10 on a cold poll: branch 1, open pulls 3, two run events at 3 each.
    - Otherwise: 3 for the open-pulls list with no ETag, 3 per run event with no ETag, 1 per owner check not asked before, and, when the jobs are due, 1 for the asks-merge runs plus 1 per new head's list.
  - **Records** (:743): 1 per blob and 2 per history, with the compare and the optional records included.
  - **Pulls** (:746): PULLS_COST times each page still to come, up to PULLS_MAX_PAGES on a cold read, else 1.
  - **Extras** (:748): files 3 each, closed 3, PRs 1 each, usage 5.
  - **Commits** (:750): 3 each for first, retry and wait.
  - **Deploys** (:751, deploysPrice :783): `deploysDue(st, Infinity)`, so there is no cut at 8. Each deployments read costs 1 + max(8, the held list's length), plus 1 per statuses read due.
  - **Verdicts** (:752, verdictsPrice :794): 1 per verdict sha due.
  - **Waited** (:753, waitedPrice :815): 3 per waited PR.
  - **Jobs, the staged judgment** (:754, jobsPrice :829): 21 (1 + 5 + 5×3) when jobs are possible and there are candidates.
  - `desk.ownPrice` shows the breakdown, and `desk.redraw` was added for the worker.

### src/lib/recordevents.js
- **F2 (ledger dates):** the new `ledgerFirstHeld` walks main's first-parent line, oldest first, through the ledger versions the page read (files_at). It ties each `## L-nnnn` entry to the first commit that holds it. `ledgerAdder` uses that tie first.

### src/lib/tl-page.js
- **F4 (one Checking line):** the list's own "Checking <project>…" line shows only when the page line does not already say it (`m.line`).
- **F5 (the grey dot):** At work now gives no words while unread under that line, with the pulsing grey dot class `d reading`. It says "Checking X…" only when runs or sessions are unread.
- **F3 (speed):**
  - Per-input memoization (WeakMaps): listParts (plans, events, tree, rows, timed sorted once), countEvents and reachOf.

### src/public/timeline.js and the new src/public/tl-build.js
- **F3 (speed):**
  - The list is built in a module Worker (tl-build.js), off the main thread.
  - The kept built list is drawn at once from `pr.built`.
  - A finished build is kept with `pr.setBuilt` and drawn through `desk.redraw`.
  - If the worker fails, the next drawing builds in place.
  - Node keeps the synchronous build.
- **F1 and B1:** deskWorld and pageOf use `pr.at`, show `failing` as the can't-read state ("Can't read since <first failure>") until it is read, and use keptAt.

### src/public/timeline.css
- `.tl-list-checking .spin` now shares the Now spinner rule (the optional 0×0 spin mark).
- `.tl-work .d.reading` is grey.

### src/lib/github.js
- The TREE_BY_COMMIT fallback is gone. The poll reads the tree only by its tree sha (3c77bfff), as you asked.

### tests/desk/s020-first-open.test.mjs (B3)
- The fake now:
  - sends `Link rel="last"` for the commit list and path histories;
  - honours a history's sha param;
  - serves `/contents/docs/LEDGER.md?ref=`.
- The test waits for `pageReads().done` and asserts:
  - more than 10 ledger versions;
  - a commit count equal to `git rev-list --count`;
  - nothing unread;
  - more than 1000 files dated.

### tests/desk/s025-page-round5.test.mjs (new)
- 7 tests: F4 ×2, F5, F1, F2, B1 and B2.

## What I ran, with figures

### Locked runners
All four ran at the merged state (3c77bfff) with S018_CLONES=/home/user. TMPDIR was emptied after each run. Results compared by test name with 0f16030a:

| Runner | Tests | Pass | Turned red | Turned green |
|---|---|---|---|---|
| S-025 | 576 | 355 (baseline 346; round 4's own run had 353) | 0 | 9 vs baseline, 2 vs round 4's run |
| S-020 | 518 | 292 | 0 | 0 |
| S-023 | 525 | 306 | 0 | 0 |
| S-024 | 533 | 314 | 0 | 0 |

No test went missing in S-020, S-023 or S-024. In S-025:
- **s025-reads AC1 passes** under its corrected name.
- The new git/trees test passes.
- E3 stays red, as before.
- **s025-page.test.mjs item 3 AC6 (later open) fails**. Details under "Left open".

### Other checks
- **`npm --prefix src test` with S018_CLONES:** 1782 tests, 1782 pass, 0 fail.
- **The first-open test with clones:** passes. 4752 commits (git also says 4752), 85 open branches, 1580 files dated, 47 ledger versions.
- **`npm --prefix src run build`:** PASS (54 page modules in step).
- **surface_guard over 0f16030a..build/builder/S-020-page:** FAIL, 2 violations. Both are commits brought in by the item/P-005 merge you asked for: 526facaf by check-author and 863b5829 by orchestrator. My own ranges pass: 0f16030a..ea45e3f8 is OK and b7c1925b..3c77bfff is OK.

### F2 on all three projects
- Personal-Org-Operating-Model: all 141 ledger rulings are dated, from L-0001 at cce4767 to L-0172 at 811d01f.
- Events with no time: 0 on Model-Lab (1918 events), 0 on Service-Desk (6049) and 0 on Personal-Org-Operating-Model (1542).

### F1 simulation
- On a first open, Now moves each minute.
- A later open shows the kept read's time.
- When the kept read fails, the page shows "Now · 17 Dec, 9:04 pm" and "Can't read since 17 Dec, 9:04 pm".

### B1 simulation
The Reviewer's probe failed the commit list 8 times. Can't read shows from the third failure (minute 2 to minute 7) and clears when the list is read at minute 8.

### F3 timing
Measured with the Design reviewer's hp.js and perf.cjs, copied unedited, on my store at a load average of about 1:

| Throttle | Opening to paint | Longest tasks | A minute with no change |
|---|---|---|---|
| 1× | 144–164 ms | 86 ms, 56 ms | 7–8 ms |
| 4× | 712–853 ms (parse 285–371, restore 71–84, deskWorld 44, view 253–291) | up to 351–450 ms | 34–42 ms |

- At 4×, a rebuild off the main thread costs 301 ms on the main thread, and every task stays at or under 378 ms. The list is built at 2.8 s and painted at 3.3 s.
- Before the change, under load, deskWorld alone took 13–15 s at 4×.

## Left open

### 1. s025-page AC6 (later open, b9aPush) does not pass
- **The error:** "minute 1's rows differ from the last view's."
- **The cause:** I probed it. The only change at minute 1 is the Now row, "Now · 8:00 pm" becoming "Now · 8:01 pm". From minute 3 on, after the push, the rows change once, as the test wants, and then only Now's time moves each minute.
- **The conflict:** the test's listRows/listKey includes the Now row's title, and so its time. S-025 AC5 says "A minute's passing changes only the words that name times ('Read 1 min ago', 'Now · <time>')", and F1 requires the time to move on as reads land. In round 4 the time was frozen, which F1 calls a fault, so the test passed then. I did not freeze the time, because that would break F1 and AC5.
- **A fix the Check author could make:** leave the Now row's time out of listKey.
- **A side point for the Reviewer:** the page makes no branches read of its own until the push at minute 2. Its as-of time moves at minute 1 on the desk's head answering 304, which confirms the kept head. Say if the as-of should wait for a branches round of the page's own.

### 2. Smaller points
- Under Can't read, a green dot still shows beside "pipeline unknown". It was there before this round, and I did not touch it.
- On a first open, "Can't read since" uses the desk's last finished read (AC11), so its time moves on each minute.
- At 6× throttle (not a requirement), opening takes 1250 ms with one 607 ms task.
- The baseline's S-025 pass count differed between runs: 346 in my 0f16030a run, 353 in round 4's own run.
