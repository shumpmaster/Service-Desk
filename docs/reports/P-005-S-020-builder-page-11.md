Builder, piece 10 round 11 (P-005, M7, S-025). B3 is fixed: a page that draws no list now says "Can't read", with no time, no "after <time>" and no time on the Now row. The branch build/builder/S-020-page is pushed, ba7d5160..7573724e. It holds two commits:
- 52c49483: the --no-ff merge of item/P-005 at b1f0304f.
- 7573724e: the fix and its tests.

**1. What changed**
- **The merge and its conflict.** The one conflict was in stateNode, in src/lib/tl-page.js and its copy. Piece 14 had moved the can't-read time into `cantSinceOf` in tl-ahead.js. Round 9 had added the page-only rule in the same spot (no desk time while only the page's own reads fail, `read.page`). I kept both: stateNode calls `cantSinceOf`, and `cantSinceOf` (src/lib/tl-ahead.js and its copy) now carries the page-only rule. The block and piece 14's summary line therefore give the same time.
- **Fix, three small changes:**
  - **`savePage`** (scheduler.js, about line 691): when this opening has not set its own read time (`pageAsOf`), a first opening falls back to its desk read's time only if the list is whole (`reader.done()`). A kept read that was never whole now keeps no `keptAt`. This closes the Reviewer's first cause.
  - **`desk.pageReads`** (scheduler.js, about line 941): `at` is null unless the reader holds a list to draw (the same `drawable` it already returns). A kept read dropped by a rewrite of main no longer names its time. This closes the second cause.
  - **`deskWorld`** (src/public/timeline.js): a page that draws no list gets `listAt = null`. The page's `listAt` and its `keptAt`, which comes from `pg.listAt` (about line 419), are therefore null with no list. tl-page.js needed no change: with those inputs null, it gives no time. This covers the third cause the Reviewer named.
  - Both scheduler.js copies are byte-identical. The desk-read failure path (`hp.keptAt`, home's `keptAt` from `pr.keptAt` and the lastGood entries) is unchanged.
- **New test file** tests/desk/s025-cant-read-no-list.test.mjs, with 3 tests. Each runs 14 minutes at both opens. Once the block shows (at least 5 minutes, with at least 5 distinct desk reads), each checks at every minute that the head line is exactly "Can't read", that the second line has no " after ", that there is no Now time, no list time and no events.
  - **nolistkept**: the list fails at both opens. The kept read also has no `keptAt`.
  - **partialkept**: page 2 of a two-page list fails at both opens. The test also checks that page 1 was kept and the list was never done, and that there is no `keptAt`.
  - **laterrewritelistfail**: the first opening reads everything and keeps it. At the later open, main is at a rewritten head, the compare gives 404 and the new list read fails. The kept list is dropped at minute 0, and no time shows from then on.

**2. Why**
The round 11 brief gives the rule (L-0093, B3): the time names only a read the drawn list holds. The brief also asked for the smallest change, with B1, Q2, B2, the third condition and the desk-read failure path all kept as they are.

**3. What I verified (commands and results)**
- **The new tests fail at ba7d5160.** I ran them in a detached worktree at ba7d5160, since removed. All 3 fail at the later open's minute 0, each with "no list is drawn, so the list has no time, not 2026-12-10T18:13:00.000Z". At my head, 3 of 3 pass. The first opening's checks already passed at ba7d5160, so B1 holds.
- **Full desk suite.** `S018_CLONES=<scratchpad>/clones TMPDIR=<scratchpad>/b10/tmp-desk11 npm --prefix src test` gave 1875 tests: 1875 pass, 0 fail. Log: /tmp/claude-0/s/370755368728/scratchpad/b10/out11-desk.log
- **Build.** `npm --prefix src run build` printed "build: PASS (3 connected projects; 56 page modules in step)".
- **`cmp`.** All 56 files in src/public/lib match their src/lib originals. access.js, api.js, configcheck.js and github.js are server-only and have no copy.
- **Surface guard.** `python3 governance/checks/surface_guard.py diff --range b1f0304f..HEAD --branch build/builder/S-020-page` printed "OK: 9 commit(s) in b1f0304f..HEAD checked (4 merge(s) skipped, 0 exempt, 0 human)".
- **Locked runners at base b1f0304f and head 7573724e.** The base ran in a detached worktree, since removed, with `S018_CLONES` set as briefed. Each S-025 run was a job of its own. Every job had its own TMPDIR, emptied only after its run finished.

| Runner | Base ok / not ok | Head ok / not ok | Test names (base, head) | Names whose results differ |
|---|---|---|---|---|
| S-025 | 470 / 106 | 470 / 106 | 520, 520 | 0 |
| S-024 | 428 / 105 | 428 / 105 | 477, 477 | 0 |
| S-023 | 419 / 106 | 419 / 106 | 469, 469 | 0 |
| S-020 | 404 / 114 | 404 / 114 | 463, 463 | 0 |

  Every runner exits 1 on both sides, with the same figures as round 10. The TAP files and summary.txt are in /tmp/claude-0/s/370755368728/scratchpad/b10/out11/, and the script is /tmp/claude-0/s/370755368728/scratchpad/b10/run11.sh.

**4. What is undone**
- N4 and N5, as ruled before. N5 remains a follow-up for the piece 15 sweep.

**5. Needed outside my lane**
None.

**6. Open questions**
- **A desk read that fails at a later open after a never-whole first opening.** The rule "a kept read that was never whole gives no keptAt" has a side effect there. Before, the desk path showed "Can't read since <the first opening's desk time>". Now the device holds no read, so under AC9 the project stays "Checking…". No existing test covers this, and I did not change the desk path's code. Please confirm this is what you intend.
- **The merge resolution.** Because `cantSinceOf` now carries the page-only rule, piece 14's summary line also gives no desk time while only the page's own reads fail. That matches the block. Please confirm piece 14's owner accepts it.

Commit trailers: one paragraph per commit, with `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-10k` and `Spec: S-025` on consecutive lines. Commits are as builder <builder@agents.invalid>, with no model names and no co-author lines. Nothing was amended or forced.

Files:
- /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/lib/scheduler.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/public/lib/scheduler.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/public/timeline.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/lib/tl-ahead.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/public/lib/tl-ahead.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/lib/tl-page.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/public/lib/tl-page.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/tests/desk/s025-cant-read-no-list.test.mjs

I used nothing from memory and have nothing new to suggest saving.
