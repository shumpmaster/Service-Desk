# Brief: the Critic's focused review of S-019 draft 8 (the plan review the freeze gate reads)

*Written by the Chief of Staff (session_01QBwHGLxL1Y4CMTUWrrEXuK), 5 December 2026.*

**Why:** the reviews of drafts 6 and 7 each failed S-019 on a leftover of the weekly alert count, which the owner moved to a spec of its own (L-0073). The owner then chose "Full sweep next session (Recommended)" (L-0076): the Definer searches the spec and every locked test, case, library and contract file for every trace of the count, moves or notes each in one draft adding nothing, and one focused review follows. On a PASS your return is recorded as S-019's plan review and the spec freezes with no question to the owner; a FAIL goes back to the owner.

**What you review:** S-019 at d8300c79 (draft 8), in the checkout /tmp/claude-0/s/177609107540/scratchpad/wt-critic8 (no docs/briefs/ or docs/reports/). Read-only. Also read in /home/user/Service-Desk: reviews/S-019/_plan-review-draft7-critic.md and decisions/questions/P-005-s019-draft7-stop.md, and, for the earlier rulings, reviews/S-019/_plan-review-draft6-critic.md, decisions/questions/P-005-s019-count-stop.md and decisions/questions/P-005-s019-draft6-stop.md.

**Focus:**
1. **The sweep is complete. Check it by your own search, not by the spec's list.** Search specs/S-019.md and tests/acceptance/S-018/ (tests, cases, d3-lib.mjs, d3-README.md), case-insensitive, for `unseen`, `unseen-count`, `d3-ac41`, `AC41`, `weekly count`, "AC41's count", "both counts", "the V7 and V8 counts", and any other name the spec gives the count. Every hit must be one of: named as moving in the locked-check list; a spec line that says the count is its own spec's (L-0073) so what rests on it waits; or recorded data no test S-019 keeps reads as the count.
2. **Every test S-019 keeps as standing can still load and run** once the named moves are made: check each kept test file's imports, line by line, against what moves out of d3-lib.mjs and the cases (the draft 7 review's finding 1 was an import).
3. **Nothing was added:** no new criterion, rule, check or behaviour ("What changed from S-019's draft 7" lists the changes).
4. **The draft 7 review's findings 1 to 5 and its two open questions** are fixed as that section says, with no new fault.
5. **The Definer's two open points:** d3-README.md:27 (the `unseen-count` kind's contract) is noted, not moved; the J12 sample case's two V8 lines are classed as recorded data. Say whether either is a fault, and whether blocking.
Report any other blocking fault you see, but do not re-review what earlier rounds passed. A fault is blocking only if it would lock a check that cannot run or contradicts the spec, leave S-019 building, scheduling or reading the count, or add something new.

**Return:** `Verdict: PASS` or `Verdict: FAIL` as the first line, then `Outcome: <one plain sentence>`, then numbered findings, each BLOCKING or non-blocking with line numbers, then open questions. Say which files and lines you read and which searches you ran. Do not write the words "Verdict:" anywhere but the first line.
