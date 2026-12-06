# Brief: the Definer writes S-019 draft 4: round 3's fixes and the owner's answers

*Written by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. The three earlier briefs still hold. Round 3 failed draft 3 on three small blocking faults; the plan stop rule sent it to the owner, who chose to fix them and run one focused confirmation review, answered open questions 28 to 37, and approved the freeze once that review passes. Read in full: /home/user/Service-Desk/reviews/S-019/_plan-review-round3-critic.md and /home/user/Service-Desk/decisions/questions/P-005-s019-stop-and-open.md (the owner's words and "What it means for S-019"); ledger L-0071.*

Worktree: /tmp/claude-0/s/639346606870/scratchpad/wt-definer, branch build/definer/S-019 (tip b874769d). Commit as `definer <definer@agents.invalid>` with `GIT_COMMITTER_NAME=Claude GIT_COMMITTER_EMAIL=noreply@anthropic.com`, a plain-title subject, and the trailer paragraph `Agent-Session: session_01QBwHGMvQCRMb5u8iJENsG6/definer-S019-4`, `Spec: S-019`, `Outcome: <one plain sentence>`. No model names. Do not push or merge. In scope: specs/S-019.md and experiments/P-005-E1.md only.

## What to do
1. **Round 3's blocking faults, as the Critic says:** (1) AC23 (:279), M8's reading (:273) and J5 (:518) name the steps the route does not send, and M8's reading lists them as a fifth narrowing, now settled by the owner's answer to 28; (2) J5 is a filter on J4's entries, deploy entries included ("in place of" goes), `notified` is the steps sent plus those already in the set, and J5 gains the case of a pull request held back on one run, then left for the owner and sent on the next; (3) the locked-check list names tests/acceptance/S-018/d3-j4-waiting.test.mjs :121-147 as changed: the rows compare against the kinds the timeline draws, the badge, pills and sentence against the whole list.
2. **Round 3's notes 4 to 8,** as the Critic says (28's statement of the deploys ruling, 33's secrets list, a portfolio card's `name`, 36's interim line, AC63's citation). Where the owner's answer settles a note, say so.
3. **The owner's answers,** written into the criteria as "What it means for S-019" in the decision record sets out: 28 (ii), 29 (i), 30 (i), 31 (i), 32 (i), 33 (i), 34 (i), 35 (ii), 36 (ii), 37 (i). Each open question moves to "Owner's rulings" with the owner's words and what it changes, as open questions 22 to 27 did. Every "Meanwhile" the answer ends is removed or rewritten as the rule. Where an answer brings a file into the areas touched (for example .github/workflows/desk-notify.yml for 29 (i) and 33 (i)), add it and its risk path. Where an answer makes an earlier question's facts moot (for example 29 (i)'s new credential, now 33 (i)'s key), say so.
4. **35 (ii):** AC9 reads that opening the desk (its start address and a bare open) lands on the timeline's home, `#/t/`; the core home keeps `#/` until M10 and is reached by a link from the timeline, its place checked by the Design reviewer against the library, the design staying frozen.
5. **36 (ii):** the whole word family takes v56's words; name every criterion and rule whose words change, and say that no state, colour or rule of who decided changes.
6. **E1:** re-point experiments/P-005-E1.md from S-018 to S-019 (its `spec:` line and its rule's references), with no change to its rule (the owner's answer to 32 keeps it).
7. **Header and "Plan review":** record draft 4 after round 3 and the owner's choice (L-0071); the status stays `draft` (the freeze follows the confirmation review).

## Must not
No recommendations, no design change, no file but the two named. Do not reopen any answered question.

## Return
The six-part contract; one line per item above and per round 3 finding (1 to 8) saying what you did and where; and a list of every line whose meaning changed in draft 4, so the confirmation review can be focused.
