Builder, piece 10 round 10 (P-005, M7, S-025). Branch build/builder/S-020-page is pushed: 7abe5e29..ba7d5160. It is one commit, ba7d5160. item/P-005 is still at c6462c87, so I made no merge.

B2 is fixed. A later open now shows the kept read's time (12:03 pm) in the block, its second line and the Now row until this opening has read the list whole. After that the time is this opening's read. N4 and N5 are unchanged, as you ruled.

**1. What changed** (src/lib/scheduler.js and its byte-identical copy in src/public/lib/scheduler.js)
- **Cause 1, `savePage`:** when `pageAsOf` is null and the read was restored, `keptAt` is no longer set to this opening's desk read (`st.lastSuccessAt`). A first open behaves as before.
- **Cause 2, `loadPage`:** after a restore that succeeds, `st.pageAsOfVersion` starts as the restored read's `version`.
- **A third condition, beyond the two the brief named:** on a restored read, `pageAsOf` now moves only once `st.page.branchesChecked` is true, meaning this opening's first branches round has answered to its last page. A first open is not affected, since `done()` already needs a branches list there.
  - Why it is needed: in the push case, the compare finishes at minute 0 and changes the reader's version. Round 9's version rule then moves the time to 2:00 pm while the branches still fail.
  - I checked this: with only the two named fixes, both push tests failed with "minute 0: the list's time is the kept read's (2026-12-10T18:03:00.000Z), not 2026-12-10T20:00:00.000Z".
- **New test file** tests/desk/s025-cant-read-later-open.test.mjs, with 4 tests. The first opening reads everything and keeps it at 18:03Z (12:03 pm). The page then opens again two hours later on what was kept.
  - Branches fail from minute 0, with no push: at every minute the list's time, the Now row, "Can't read since 12:03 pm" and "after 12:03 pm shows" all hold the kept time. The desk's own read finishes at 5 or more distinct times meanwhile.
  - The same with a push on main at 18:07: the same checks pass, and the push is never drawn.
  - Recovery, with and without the push: branches fail for the first 8 minutes, then answer. While they fail, the time is the kept read's. From minute 10 there is no block, and the time is this opening's last finished read. With the push, the push is drawn.

**2. Why**
The round 10 brief and L-0093: until this opening has read the list whole, the page's time is the kept read's time. All 4 new tests failed before the fix, at minute 0, showing 20:00Z (2:00 pm) instead of 18:03Z.

**3. What I verified (commands and results)**
- New test file: 4 of 4 pass.
- Full desk suite, `S018_CLONES=<scratchpad>/clones TMPDIR=<scratchpad>/b10/tmp-desk2 npm --prefix src test`: 1851 tests, 1851 pass, 0 fail. Log: /tmp/claude-0/s/370755368728/scratchpad/b10/out10-desk2.log
  - The first desk run had 1 failure, and I caused it. While that run was still going in the background, I emptied its TMPDIR. That removed a test's temporary git repo, and the J16 test in notify-j16-jobs.test.mjs failed with "fatal: not a git repository".
  - That file then passed 18 of 18 on its own, and the clean full rerun above passed everything.
- `npm --prefix src run build`: "build: PASS (3 connected projects; 55 page modules in step)".
- `cmp` of src/lib against src/public/lib: all 55 files identical.
- `python3 governance/checks/surface_guard.py diff --range c6462c87..HEAD --branch build/builder/S-020-page`: "OK: 7 commit(s) in c6462c87..HEAD checked (3 merge(s) skipped, 0 exempt, 0 human)".
- Locked runners at base c6462c87 (in a detached worktree, since removed) and head ba7d5160. `S018_CLONES` was set as briefed. Each job had its own TMPDIR under b10, emptied after each run. S-025 ran in jobs of its own (about 71 to 72 minutes each).

| Runner | Base ok / not ok | Head ok / not ok | Test names (base, head) | Names whose results differ |
|---|---|---|---|---|
| S-025 | 470 / 106 | 470 / 106 | 520, 520 | 0 |
| S-024 | 428 / 105 | 428 / 105 | 477, 477 | 0 |
| S-023 | 419 / 106 | 419 / 106 | 469, 469 | 0 |
| S-020 | 404 / 114 | 404 / 114 | 463, 463 | 0 |

  Every runner exits 1 on both sides, and the figures are the same as round 9's. TAPs and the summary are in /tmp/claude-0/s/370755368728/scratchpad/b10/out10/.

**4. What is undone**
- N4 and N5, as ruled. N5 stays a follow-up for the piece 15 sweep.
- I made no change to src/public/timeline.js or tl-page.js. The fix is in the scheduler only.

**5. Needed outside my lane**
None.

**6. Open questions**
- The third condition (a restored read's time waits for this opening's first branches round) goes beyond the brief's two named fixes. It is what "until this opening has read the list whole" requires when a push is involved. Please confirm the Reviewer accepts it.

Commit trailer paragraph: `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-10j` and `Spec: S-025` on consecutive lines. There are no model names or co-author lines, per the project's CLAUDE.md.

Files:
- /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/lib/scheduler.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/public/lib/scheduler.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/tests/desk/s025-cant-read-later-open.test.mjs
- /tmp/claude-0/s/370755368728/scratchpad/b10/run10.sh

I used nothing from memory and have nothing new to suggest saving.
