# Brief: the Critic's focused confirmation of S-019 draft 9 (the plan review the freeze gate reads)

*Written by the Chief of Staff (session_01QBwHGLxL1Y4CMTUWrrEXuK), 5 December 2026.*

**Why:** the focused review of draft 8 found the sweep by search complete in its scope but failed it on one locked line outside it: checks/S-018/review-rubric-d3.md:29 (D3-R12) still requires AC41's count (reviews/S-019/_plan-review-draft8-critic.md). The owner chose "Name it, confirm, freeze (Recommended)" (L-0078): the Definer names that line as moving, moves d3-README.md:27, widens the search to every locked file in tests/acceptance/S-018/ and checks/S-018/, and a fresh Critic checks only that change. On a PASS your return is recorded as S-019's plan review and the spec freezes at draft 9 with no question to the owner; a FAIL goes back to the owner.

**What you review:** S-019 at 502a278d (draft 9), in the checkout /tmp/claude-0/s/177609107540/scratchpad/wt-critic9 (no docs/briefs/ or docs/reports/). Read-only. Also read /home/user/Service-Desk/reviews/S-019/_plan-review-draft8-critic.md and /home/user/Service-Desk/decisions/questions/P-005-s019-draft8-stop.md. The diff from draft 8 is `git -C /tmp/claude-0/s/177609107540/scratchpad/wt-critic9 diff d8300c79 502a278d`.

**Focus (only these):**
1. The draft 8 review's finding 1 is fixed: D3-R12's AC41 part is named as moving, in the locked-check list and "Stand unchanged, by file", and the list's head names checks/S-018/ among S-018's locked checks.
2. Its notes 2 and 3 are applied as "What changed from S-019's draft 8" says (d3-README.md:27 moved; "recorded or sample data").
3. Your own search, case-insensitive, over all of tests/acceptance/S-018/ and checks/S-018/ (`unseen`, `d3-ac41`, `AC41`, `weekly count`, "both counts", "V7 and V8 counts", `unseen count`): every hit is moved, noted, or data no kept check reads as the count.
4. Nothing was added; the change to the surface owner's brief line (:1323, "Locked checks" now naming checks/S-018/) only matches the new head of the list.
Do not re-review what draft 8's review passed. A fault is blocking only if it would lock a check that cannot run or contradicts the spec, leave S-019 building, scheduling or reading the count, or add something new.

**Return:** `Verdict: PASS` or `Verdict: FAIL` as the first line, then `Outcome: <one plain sentence>`, then numbered findings, each BLOCKING or non-blocking with line numbers, then open questions, then what you read and searched. Do not write the words "Verdict:" anywhere but the first line.
