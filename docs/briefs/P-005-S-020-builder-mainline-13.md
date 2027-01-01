# Brief: Builder, main-line dating round 13, a spec removed and added back (P-005, S-020)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 21 December 2026.*

**Where.** /tmp/claude-0/s/249873984055/scratchpad/wt-mainline, on build/builder/S-020-mainline at bc401d22. Touch only src/** and tests/desk/**.

**Fault 1 (the Reviewer's round 9, finding 1, blocking).** When a spec leaves the tree, src/lib/scheduler.js:2416 clears `files`, `adding`, `histLast` and `pushed` but keeps `changes`, `grown` and `dirty`; on re-add the loop at :2441 skips it, so neither step enters `dirty`, and where the desk already holds the adding commit no history read clears the state. `heldHolds` then treats those steps as not changing the spec. Probe: draft X1 read; freeze X2 as a one-commit push (`frozen_at: 2026-12-20`); same-day merge M leaving it alone; one-commit pushes R (removes the spec) and A (re-adds the same text), all on 12-20: bc401d22's kept phone gives X2 at A; 35106a22's gives no event; a fresh phone gives A, or no event. An older form already existed at 35106a22 (a history read whole at X2, no `grown`, then the same remove and re-add gives X2). **Fix:** at a removal, clear `changes`, `grown`, `dirty` and `histFirst` for that spec too, so a re-added spec holds no history until it is read again (no event rather than a guess). Test both forms.

**Fault 2 (finding 2, not blocking; take it).** At restore (:2309-2314), a store whose `dirty` lacks the spec or holds a malformed value for it gets `[]`; make it `[[grown, filesAt]]`, the safe default already used for a store with no `dirty`. Test it.

**Also.** Put a blank line between the `Outcome:` paragraph and the `Agent-Session:` / `Spec:` trailer paragraph? No: keep this branch's commit form as before (one trailer paragraph with Outcome, Agent-Session, Spec), as the repository's other commits do. The Outcome must claim no more than holds.

**Identity, run, return.** As round 12, with `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-13`, TMPDIR under /tmp/claude-0/s/249873984055/scratchpad/bm13-tmp, surface_guard over bc401d22..HEAD, the locked runners S-020, S-023, S-024 at bc401d22 and at your head, a revert check. Never amend or force. Return the six-part contract.
