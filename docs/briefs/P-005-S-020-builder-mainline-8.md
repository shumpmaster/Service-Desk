# Brief: Builder, main-line dating round 8, an old kept record without `at` (P-005, S-020)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 21 December 2026.*

**Where.** /tmp/claude-0/s/249873984055/scratchpad/wt-mainline, on build/builder/S-020-mainline at f1dc6f43. Touch only src/** and tests/desk/**.

**The fault (the Reviewer's round 5, finding 1, blocking).** `restore` (src/lib/scheduler.js:2299) gives a kept record without `at` the value `at` = its own commit, and `form()` calls `pushedChanges` without checking `at === filesAt`. A store written by f67bfe74 or 397501c9 can hold a record already stale across a hidden change-and-restore: drafted at H, freezing P1 with `frozen_at: 2026-11-15`, one push of R1 and R2 (11-15) editing and restoring the body, keep with f67bfe74, restore with f1dc6f43: kept gives P1, fresh gives R2.

**The fix.** In `restore`, keep a record without `at` only where its own commit is the tree the store was kept at (`x.sha === k.filesAt`); otherwise drop it. Also make `form()`'s use of `pushedChanges` require `at === filesAt`, so no stale record can date an event whatever restored it. No store version bump. Add a test with a kept store shaped like f67bfe74's (a record without `at`, behind a hidden change-and-restore): no event, never P1; and one where the record without `at` sits at `filesAt`: dated as a fresh device. Rewrap the comments at :2256–2257 and :2386–2388 so no line runs past the file's usual width. The Outcome must claim no more than holds.

**Identity, run, return.** As round 7, with `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-8`, TMPDIR under /tmp/claude-0/s/249873984055/scratchpad/bm8-tmp, surface_guard over f1dc6f43..HEAD, the locked runners S-020, S-023, S-024 at f1dc6f43 and at your head. Never amend or force. Return the six-part contract.
