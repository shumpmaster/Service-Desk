Round 8 is done. When only the page's own reads fail and the desk's own read keeps working, "Can't read since <time>", the block's second line ("So nothing from <project> after <time> shows") and the Now row now all hold the time the list was last read whole. Before, that time moved every minute. When the desk's own read fails, the page reads as before. No locked test got worse: on the fixed clone snapshot, every test name has identical results at 3fe8bd6c and at my head. Pushed to build/builder/S-020-page at 82bb1e0a.

One open point: on a first open where the list has never been read whole and there is no kept read, there is no such time, and the page still shows the desk's moving read time (open question 1).

**1. Changed (by file)**
- **Merge fc98e38a** (as builder; trailers Outcome / Agent-Session session_01QBwHGKFNPTY6QySCjruJAp/builder-10h / Spec S-025): `git merge --no-ff origin/item/P-005` at 3fe8bd6c, which brings L-0093 and its records (ledger, digest, decision file).
- **Commit 82bb1e0a**, "Hold "Can't read since" at the time the list was last read whole while only the page's own reads fail" (same trailers):
  - `/tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/lib/scheduler.js`
    - The page reader gains `failing`. It is true while a commit-list page, a branches page or a compare has failed at least once and has not been read since. These are the same kinds `stuck()` counts, but from the first failure rather than the third.
    - The cycle's as-of update becomes: `if (outcome.ok && st.page && st.page.checked && st.page.done() && !st.page.failing) st.pageAsOf = st.lastSuccessAt;`
  - `/tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/public/lib/scheduler.js`: a byte-identical copy.
  - `/tmp/claude-0/s/370755368728/scratchpad/wt-builder10/tests/desk/s025-cant-read-since.test.mjs` (new). Two end-to-end desk tests, drawn through `deskWorld`, `pageOf` and `pageNode`:
    - **Page-only failure.** The branches fail from minute 5 while the desk's read keeps finishing. Over at least 5 minutes in the can't-read state, the heading takes a single value. The second line gives the same time, and so does the Now row. That time is the minute-4 read, the last read at which the list was whole.
    - **Desk-read failure.** The poll answers `cant-read` from minute 5. The heading gives the desk's last finished read, as built.

**2. Why**
- This is the owner's ruling L-0093 ("Hold the time still").
- The fault was in the scheduler, not the drawing. `timeline.js` already hands `listAt` as `keptAt` for a page-only failure, and `stateNode` already prefers it. But `pageAsOf`, which becomes `listAt`, moved forward with every desk read, because `done()` stays true once a branches list is held.
- With `pageAsOf` held, the block and the Now row both read the time the list was last read whole, so they agree. `timeline.js` and `tl-page.js` are unchanged.
- The desk-read failure path is untouched: `outcome.ok` is false there, so `pageAsOf` never moved on that path anyway.

**3. Verified (commands and results)**
- **The new tests.** `node --test tests/desk/s025-cant-read-since.test.mjs`: 2 pass. With the previous scheduler (`git show HEAD:src/lib/scheduler.js`), test 1 fails with nine different times, from "Can't read since 12:07 pm" to "12:15 pm", and test 2 passes.
- **Desk suite.** `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones npm --prefix src test`: 1845 tests, 1845 pass, 0 fail. An earlier run with `/home/user` gave the same.
- **Build.** `npm --prefix src run build`: "build: PASS (3 connected projects; 55 page modules in step)".
- **Copies.** `cmp` of every src/lib file against its src/public/lib copy: no differences.
- **Surface guard.** `python3 governance/checks/surface_guard.py diff --range fc98e38a..HEAD --branch build/builder/S-020-page`: "OK: 1 commit(s) in fc98e38a..HEAD checked (0 merge(s) skipped, 0 exempt, 0 human)", exit 0.
- **Push.** `git push origin build/builder/S-020-page`: cecafeb6..82bb1e0a, a normal push.
- **Locked runners.** Base was a detached worktree at 3fe8bd6c, now removed. Run with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and TMPDIR `/tmp/claude-0/s/370755368728/scratchpad/b10/tmp`, emptied after each run. Results are in `/tmp/claude-0/s/370755368728/scratchpad/b10/out8s/`.

| Runner | 3fe8bd6c (pass / fail / tests) | head (pass / fail / tests) |
|---|---|---|
| S-025 | 390 / 106 / 576 | 390 / 106 / 576 |
| S-024 | 348 / 105 / 533 | 348 / 105 / 533 |
| S-023 | 339 / 106 / 525 | 339 / 106 / 525 |
| S-020 | 325 / 114 / 518 | 325 / 114 / 518 |

- **Comparison.** I compared, for each name, the full list of its results, since 55 names run twice. No name is missing or new at head, no name passes fewer times, and none passes more.
- **Runs thrown away.** My first base run and part of a head run used `/home/user` before your message about the snapshot. I stopped the head run by its task id and threw both away; none of their figures are reported.

**Correcting my round 7 report**
- In round 7 I said 5 S-025 item 2 tests failed at base and passed at my head. They pass at 3fe8bd6c here too, on the fixed snapshot. So they were flaky because the live clones moved, not fixed by round 7.
- In round 7 I ran a bare `git stash -q` and `git stash pop -q` in the worktree, once, around a no-op command. Nothing was lost, but your later note warns that the stash list is shared with other sessions. I have not used it since.

**4. Undone**
- The first-open case above: with no list ever read whole and no kept read, `listAt` is null and `stateNode` falls back to the desk's moving read time. L-0093 names no time for this case, so I left it as built.
- Home's project row is unchanged. The ruling names only the page.

**5. Needed outside my surface**
- None.

**6. Open questions**
1. A first open whose page-only reads fail before the list was ever read whole: should the block say "Can't read" with no time, or keep the desk's read time as now?
2. The list's time now holds from the first failed try of a commit-list page, branches page or compare, not only from the third. So during the first two tries the Now row's time also stays still, before the can't-read block appears. I chose this because that time is the last read at which the list was whole. If the hold should begin only at the third failure, it is a one-word change from `failing` to `stuck()`, but then the time shown would be the second failing minute, not a whole read.

**Memory:** none used, and nothing new to save.
