# Brief: Definer, S-026 draft 2 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026. Rulings under L-0070.*

Continue on build/definer/S-026 from 508c7366 in /tmp/claude-0/s/314175813734/scratchpad/wt-def26, same identity and trailers as draft 1 but `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/definer-26b`. Plan review round 1 failed. Its findings, as you need them (do not read the review file):

1. **Blocking (B1): the reserve is too small.** It counts only blobs and histories, but the desk's first read also makes counted requests after its required reads: J24's commit reads, deployments and their statuses, the pulls read (J12), the extras and the optional records (scheduler.js:1618-1672 at 225de94f). A page-first order stops at 500 + reserve; the desk then spends the reserve and those reads, ends below 500, and S-025's locked floor case (`floorAll`, s025-lib.mjs:135-136) fails it. **Ruling: take fix (a).** The reserve is every counted request the desk's own reads under way still have to make, of every kind, plus a stated margin for what the desk cannot count ahead (a history longer than one page, a retried read, reads that come due after a head move). Say how the desk computes it and from what. Correct the Known limits sentence that claims S-025's 500 floor covers a short reserve, and make AC1's headline claim no more than the rule delivers. State that the stand-in proof must model the desk's reads outside the blob-and-history count, so it cannot pass with an exact reserve a real desk lacks. Do not narrow S-025's floor case (that would go to the owner).
2. **N2:** the rule is per call, not per request: the page's part of a call is sized to the room above the raised floor, from the remaining GitHub last reported, so a call of up to 30 cannot overshoot. Say what happens where one call carries both kinds.
3. **N3:** state in Facts or Risks that the build does not yet follow AC1: in the second loop `pageDue` takes room (scheduler.js:1631) before the desk's J24 commit reads and optional records (:1637-1645), so the Builder must reorder those under the raised floor.
4. **N4:** the Fact quoting "In 20 of its 40 runs…" cites the Critic's Outcome paragraph, not section 3 B1; fix the citation.
5. **N1:** in plain words near the top, say that the page now waits at 500 plus what the desk's own reads still need, not at 500, so the freeze record can quote it.

Run spec_check facts on a frozen-status scratch copy and surface_guard as before. Return what changed, the commit, both checks' output.
