*Recorded verbatim by the Orchestrator from the helper's return (builder-mainline-14), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Round 14 is done: commit **6b1fe908** sits on top of ce8525c9 and is pushed to build/builder/S-020-mainline. Stores from this branch's earlier builds are now discarded, and a restored read keeps no history for a file that has left the tree. All tests pass, and the locked runners give the same results as at ce8525c9.

**1. What changed**
Files: /tmp/claude-0/s/249873984055/scratchpad/wt-mainline/src/lib/scheduler.js, copied byte for byte to src/public/lib/scheduler.js, and tests/desk/s020-mainline-kept.test.mjs.
- **Store version.** `PAGE_STORE_VERSION` is now 4, with the store name `<project>#page-v4`. `oldPageStoreNames` now also lists `#page-v3`, so a v3 store is deleted at load and never restored, as v1 and v2 are.
- **Restore.** `changes`, `histFirst` and `grown` are kept only for a path in the kept `files`, and push records are restored only for such a path. `dirty` follows `grown`, so all five held-history entries are dropped for a path not in the kept files.
- Nothing else changed in the code.
- **Store-name test (test 4)** now expects version 4. It checks that a v2 read and a v3 read are each not restored, their names are deleted, and the frozen event is read afresh.
- **New test 27:** a store shaped as bc401d22 would keep it after the spec was removed at R. The spec is gone from `files`, but its `changes`, `grown`, `dirty`, `histFirst` and `pushed` are left over.
  - All five are dropped at restore.
  - After the spec is added back at A, with the desk holding its adding commit, the kept device gives no event rather than X2.
  - A store whose path is still in `files` keeps its history and still gives X2.

**2. Why.** This is the Reviewer's finding 1 on ce8525c9 (passed, not blocking), taken by the brief.

**3. What I verified**
- `S018_CLONES=… npm --prefix src test`: 2011 tests, 2011 pass, 0 fail, 0 skipped.
- Build: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: identical.
- `surface_guard.py diff --range ce8525c9..HEAD --branch build/builder/S-020-mainline`: `OK: 1 commit(s) … checked`, rc=0.
- The kept-device test file passes 27 of 27.
- Revert check: on a throwaway worktree with ce8525c9's scheduler.js, tests 4 and 27 fail and the other 25 pass. With test 27's state checks removed, it still fails on the event itself: the kept device gives `S-040.md@f2f2…` (X2) where it should give none.
- Locked runners at ce8525c9 and at 6b1fe908 (S-025 not run):

| Runner | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| S-020 | 518 | 333 | 106 | 79 |
| S-023 | 525 | 347 | 98 | 80 |
| S-024 | 533 | 356 | 97 | 80 |

  The counts are the same at both commits. Names, pass/fail status and failure messages are identical after removing paths, durations and stack frames. Every runner exits 1 at both commits, because of those failures.
- The scratch worktrees are removed and the TMPDIR is empty. I started no background processes.

**4. Limits that remain** (unchanged from round 13)
- A spec added back whose adding commit the desk's own read holds gets no history read again. The kept device shows no frozen event for it until one is read.
- L-0112/L-0113 and the same-day day-rule limit stand.

The Outcome trailer claims only the store discard and the restore drop.

**5. Needed outside my lane.** None.

**6. Open questions.** None.

Nothing new to save to memory.
