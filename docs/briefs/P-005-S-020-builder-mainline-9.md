# Brief: Builder, main-line dating round 9, hidden change-and-restore before any record, and old stores (P-005, S-020)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 21 December 2026.*

**Where.** /tmp/claude-0/s/249873984055/scratchpad/wt-mainline, on build/builder/S-020-mainline at 8ede4500. Touch only src/** and tests/desk/**.

**Fault 1 (the Reviewer's round 6, finding 1, blocking).** A spec history held from an earlier read is marked whole (`grown`) up to the tree last taken (src/lib/scheduler.js:2417-2418) even when the move to that tree was several commits, which may have changed the spec and restored its text unseen. The push record is dropped on such a move (:2402-2408), but the held history is never marked incomplete. Case (a): kept at X2 (freezes, frozen_at 11-15); one push R1+R2 (11-15) unfreezes and refreezes with the same text; X4 (11-16) edits the body: fresh R2, kept X2. Case (b): kept at H (drafted); one push X2 (freezes, frozen_at 11-15) + X3 (reverts to the draft); X4 (11-16) refreezes with the same text: fresh X3, kept H. **Fix:** on any tree move that is not exactly one single-parent commit on the tree last taken, treat every held spec history as no longer whole: no `grown` is set or kept across it, every push record is dropped, and a later event needs a history read as now. Add tests for (a) and (b): no event, never X2 or H.

**Fault 2 (finding 2).** A store written by 397501c9 or f67bfe74 can hold a history already folded wrongly, with a record that looks current. No build on main has ever written a page store (PAGE_STORE_VERSION 2 exists only on this branch), so **raise PAGE_STORE_VERSION to 3** with the store name `<project>#page-v3` and delete the v2 name as 7c3ecee5 did for v1; every store from this branch's earlier builds is discarded. Update the store-name tests. Keep round 8's restore rule.

**Not in this round.** `frozenBy`'s day rule (recordevents.js:324-326), which dates a freeze at the last change on or before `frozen_at` even where line 3 was not yet frozen there, predates this branch; it will be its own item. Do not change it.

**Identity, run, return.** As round 8, with `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-9`, TMPDIR under /tmp/claude-0/s/249873984055/scratchpad/bm9-tmp, surface_guard over 8ede4500..HEAD, the locked runners S-020, S-023, S-024 at 8ede4500 and at your head, a revert check. Say plainly which earlier kept-device tests change answer and why. The Outcome must claim no more than holds. Never amend or force. Return the six-part contract.
