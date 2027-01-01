*Recorded verbatim by the Orchestrator from the helper's return (builder-mainline-8), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Round 8 is done: commit **8ede4500** sits on top of f1dc6f43 and is pushed to build/builder/S-020-mainline. A stale push record from an older store no longer dates an event: the Reviewer's case now gives no event instead of P1. All tests pass, and the locked runners give the same results as at f1dc6f43.

**1. What changed**
Files: /tmp/claude-0/s/249873984055/scratchpad/wt-mainline/src/lib/scheduler.js, copied byte for byte to src/public/lib/scheduler.js, and tests/desk/s020-mainline-kept.test.mjs.
- **`restore`:** a kept record that has `at` is kept as it is. A record without `at` is kept, with `at` set to its own commit, only where that commit is the tree the store was kept at (`x.sha === s.filesAt`). Otherwise it is dropped. The store version is unchanged.
- **`form()`:** it calls `pushedChanges(p)` only where the record's `at === s.filesAt`. A stale record dates nothing, however it came to be held.
- **Comments:** the two comments the brief named (the `pushed` field and the fold comment in `takeTree`) are rewrapped to the file's 120-column comment width. The only comment lines still over 120 are lines 24 and 36, which this branch did not touch.
- **Test 17:** a store shaped like f67bfe74's. Drafted at H, P1 freezes (`frozen_at: 2026-11-15`), then one push of R1 and R2 on 11-15 edits and restores the body. The store is kept at R2 holding P1's record without `at`. The record is dropped on restore and there is no event, while a fresh device gives R2. The same store with a stale `at: P1` injected also gives no event, which exercises the `form()` check on its own.
- **Test 18:** a record without `at` kept at its own commit, P1. It is restored with `at` set to P1 and dates the freeze at P1, as a fresh device does.

**2. Why.** This is the Reviewer's round 5, finding 1. f1dc6f43 restored a record without `at` as if it were sound, and `form()` did not check `at`.

**3. What I verified**
- `S018_CLONES=… npm --prefix src test`: 2002 tests, 2002 pass, 0 fail, 0 skipped.
- Build: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: identical.
- `surface_guard.py diff --range f1dc6f43..HEAD --branch build/builder/S-020-mainline`: `OK: 1 commit(s) … checked`, rc=0.
- The kept-device test file passes 18 of 18.
- Revert check: on a throwaway worktree with f1dc6f43's scheduler.js, test 17 fails. With its record-size check removed, it fails on the event itself, giving `specs/S-040.md@7777…` (P1) where none is expected. Test 18 passes on both, as intended.
- Locked runners at f1dc6f43 and at 8ede4500 (S-025 not run):

| Runner | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| S-020 | 518 | 333 | 106 | 79 |
| S-023 | 525 | 347 | 98 | 80 |
| S-024 | 533 | 356 | 97 | 80 |

  The counts are the same at both commits. Names, pass/fail status and failure messages are identical after removing paths, durations and stack-frame lines. Every runner exits 1 at both commits, because of those failures.
- The scratch worktrees are removed and the TMPDIR is empty. I started no background processes.

**4. Limits that remain** (as in round 7)
- A multi-commit push or a merge that leaves the spec alone drops the record. A later freeze then gives no event on the kept device where a fresh device gives one.
- A recorded merge that froze the spec folds as before.
- `heldHolds` walks only the first-parent line.
- An old record without `at` kept away from its own commit is dropped even where it was in fact sound, so such a device gives no event there until history is read again.

The Outcome trailer claims only these behaviours.

**5. Needed outside my lane.** None.

**6. Open questions.** None.

Nothing new to save to memory.
