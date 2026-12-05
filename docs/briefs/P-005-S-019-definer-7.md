# Brief: the Definer writes S-019 draft 7: the count's leftover tests moved out

*Written by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. Earlier briefs hold. Read /home/user/Service-Desk/reviews/S-019/_plan-review-draft6-critic.md and /home/user/Service-Desk/decisions/questions/P-005-s019-draft6-stop.md (L-0075).*

Worktree and branch as before (tip a7de3350). First set your uncommitted freeze edits aside (`git stash`), so draft 7 is committed with `status: draft`; the freeze comes after the review passes. Commit with `Agent-Session: session_01QBwHGMvQCRMb5u8iJENsG6/definer-S019-7`, `Spec: S-019`, `Outcome:`. In scope: specs/S-019.md only. Do not push or merge.

## What to do (one commit)
1. **Finding 1:** in the locked-check list, name as moving with the weekly count to its own spec: d3-j9-device-log.test.mjs:109-126 (J9's count side; the rest of the file stands), d3-ac38-limits.test.mjs:16 (the `unseen-count` kind), d3-ac45-notes.test.mjs:32-34's `unseen count` entry, and d3-README.md:41 and :80; take them off "Stand unchanged". Say whether cases/d3-ac41/ moves with them. J9 (:608) says in one line, as AC41 does at :439, that S-019 builds the device log and its link only, and that the count's reading of the logs is the count's spec's. Add J9's count side and AC38's count kind to "What depends on the count" (:79).
2. **Note 2:** the header (:9), "Plan review" (:296) and ruling F (:925) say the freeze is gated by one focused review (L-0074, L-0075), not "no further review round".
3. **Note 3:** the risk, limit, M8-reading and join lines the Critic names (:359, :561, :780, :794, :795, :802, :803) each say, briefly, that the count they lean on is the weekly count's own spec (L-0073), so the mitigation waits for it.
4. **Add nothing:** no criterion, rule or check. "What changed from S-019's draft 6" lists every line moved or reworded and says so. Header and "Plan review": draft 7 after L-0075.

## Return
The six-part contract; one line per item; and the list of lines moved or reworded.
