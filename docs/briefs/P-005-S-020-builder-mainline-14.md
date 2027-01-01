# Brief: Builder, main-line dating round 14, discard this branch's earlier v3 stores (P-005, S-020)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 21 December 2026.*

**Where.** /tmp/claude-0/s/249873984055/scratchpad/wt-mainline, on build/builder/S-020-mainline at ce8525c9. Touch only src/** and tests/desk/**.

**The finding (the Reviewer passed ce8525c9; its finding 1, not blocking, taken).** A v3 store written by an earlier build of this branch (bc401d22 or before) can carry a removed spec's old history, and `restore` (src/lib/scheduler.js:2304-2306) keeps `changes`, `histFirst` and `grown` for a path not in the kept `files`, so a phone that opened a preview of an earlier round can show the pre-removal date after a re-add. **Fix:** raise PAGE_STORE_VERSION to 4 (`<project>#page-v4`), add `#page-v3` to the old names deleted at load, and at restore drop held-history entries (`changes`, `histFirst`, `grown`, `dirty`, `pushed`) for any path not in the kept `files`. Update the store-name test and add one for the orphan drop. Change nothing else. The Outcome must claim no more than holds.

**Identity, run, return.** As round 13, with `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-14`, TMPDIR under /tmp/claude-0/s/249873984055/scratchpad/bm14-tmp, surface_guard over ce8525c9..HEAD, the locked runners S-020, S-023, S-024 at ce8525c9 and at your head, a revert check. Never amend or force. Return the six-part contract.
