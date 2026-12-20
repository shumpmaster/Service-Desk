Builder, piece 10 round 9 (P-005, M7, S-025). Branch build/builder/S-020-page, pushed: 82bb1e0a..7abe5e29.
- f8260c51: merge of origin/item/P-005 (c6462c87) with --no-ff, carrying the trailer paragraph.
- 7abe5e29: the fix.

B1 is fixed. Q2 was real, and it is fixed. N1 and N3 are done. N2 is left as it was.

**1. What changed**
- **B1** (src/public/timeline.js, `pageOf`): a failure of only the page's own reads now hands `read: {..., failing: true, page: true}`.
- **B1** (src/lib/tl-page.js, plus its byte-identical copy in src/public/lib):
  - `stateNode` no longer falls back to `read.ok` or `read.failed` when `read.page` is set. It uses only `keptAt`, which is the list's time or the kept read's time. With neither, it draws "Can't read" and "So nothing from <project> shows, …", with no "after <time>".
  - `nowWords` gives no time when `read.page` is set and there is no `listAt`.
  - The desk-read failure path is unchanged. The sessions sheet's "as of" is not touched.
  - The pageModel doc comment now names `read.page`.
- **Q2** (src/lib/scheduler.js, plus copy, at about line 1863): while `st.page.failing`, `pageAsOf` still holds. It now moves only when a finished read finds the reader's `version` changed since `pageAsOf` was last set. That happens when a read added to the list, such as a compare bringing a push's commits. The new field `st.pageAsOfVersion` records the version at that moment, so the time holds still again afterwards.
- **N1:** the comment on `pageReading` now says "a page shown in this opening". It also says rounds stop with the opening, not when the page is left, because `pageWanted` stays set as J12's does. The behaviour is unchanged.
- **N3:** `branchesDue`'s doc comment is back above `branchesDue`.
- **New test file** tests/desk/s025-cant-read-first-open.test.mjs, with two tests:
  - B1: branches fail from minute 0 with no kept read. Each can't-read minute has `listAt` null, the head "Can't read" exactly, no " after " in the second line, and no time in the Now row. Meanwhile the desk's own read keeps finishing (at least 5 distinct times).
  - Q2: the list is read whole at minute 0, branches fail from minute 5, and a push lands at minute 8 (H2, committed 18:07). The compare brings it into the list. Then the list's time is at or after the push. "Can't read since", "after <time> shows" and the Now row agree. The time holds still once the push is read.

**2. Why**
The L-0093 ruling and the round 9 brief. Q2: before the fix, the new test failed with "minute 8: the list's time (2026-12-10T18:04:00.000Z) is before the events it shows", while the push's event (18:07) was drawn. The block's words were untrue, so I made the smallest change the brief suggested: the held time moves when a read adds to the list. The B1 test failed before the fix with "Can't read since 12:02 pm".

**3. What I verified (commands and results)**
- New tests plus round 8's tests (`node --test` on the two s025-cant-read-*.test.mjs files): 4 of 4 pass at head. Both new tests failed before the fix.
- `S018_CLONES=<scratchpad>/clones TMPDIR=<scratchpad>/b10/tmp-desk npm --prefix src test`: 1847 tests, 1847 pass, 0 fail.
- `npm --prefix src run build`: "build: PASS (3 connected projects; 55 page modules in step)". `cmp` of every src/lib file that has a src/public/lib copy: all 55 identical.
- `python3 governance/checks/surface_guard.py diff --range c6462c87..HEAD --branch build/builder/S-020-page`: "OK: 6 commit(s) in c6462c87..HEAD checked (3 merge(s) skipped, 0 exempt, 0 human)".
- Four locked runners, `S018_CLONES=<scratchpad>/clones`, TMPDIR=<scratchpad>/b10/tmp emptied after each run. Base is c6462c87 in a detached worktree (since removed); head is 7abe5e29.

| Runner | Base ok / not ok | Head ok / not ok |
|---|---|---|
| S-025 | 470 / 106 | 470 / 106 |
| S-024 | 428 / 105 | 428 / 105 |
| S-023 | 419 / 106 | 419 / 106 |
| S-020 | 404 / 114 | 404 / 114 |

  - Every runner exits 1 at both base and head.
  - Compared by test name: the same names on both sides (520, 477, 469 and 463). No name's set of results differs between base and head.
  - 55 names run more than once in each runner, with mixed ok and not ok on both sides. Because of them, a naive "ok at base, not ok at head" count shows 16 false hits; compared as sets of results there are 0 regressions.
  - TAPs and summary are in /tmp/claude-0/s/370755368728/scratchpad/b10/out9/. The desk TAP is /tmp/claude-0/s/370755368728/scratchpad/b10/out9-desk.tap.
  - The first base run was stopped at the 30-minute background limit before it wrote its summary. I reran it with a longer limit. The figures above are from the full rerun.

**4. What is undone**
- N2, left as ruled: the follow-up stays recorded.
- The version-based move in Q2 also moves the held time when a read gives up on a blob or history entry after a list is whole. Such a give-up does change the drawn list, so I left it.

**5. Needed outside my lane**
None.

**6. Open questions**
None blocking. If the Reviewer wants Q2's move tied strictly to the compare finishing rather than to any reader version change, that is a one-line change.

Files:
- /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/lib/scheduler.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/lib/tl-page.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/public/timeline.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/tests/desk/s025-cant-read-first-open.test.mjs

Nothing from memory was used, and I have nothing new to suggest saving.
