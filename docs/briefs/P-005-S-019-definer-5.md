# Brief: the Definer writes S-019 draft 5: the weekly count's timing

*Written by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. The four earlier briefs still hold. The confirmation review failed draft 4 on one blocking finding (/home/user/Service-Desk/reviews/S-019/_plan-review-confirm-critic.md, read it in full); the owner chose the fix (/home/user/Service-Desk/decisions/questions/P-005-s019-confirm-stop.md; ledger L-0072).*

Worktree and branch as before (tip 7292f0e2). Commit with `Agent-Session: session_01QBwHGMvQCRMb5u8iJENsG6/definer-S019-5`, `Spec: S-019`, `Outcome:`. In scope: specs/S-019.md only. Do not push or merge.

## What to do
1. **The finding:** the alert job keeps its sealed record 35 days (`retention-days: 35`, .github/workflows/desk-notify.yml:106, already in the areas touched); AC41's weekly count, inside the job, runs when that week's device log lands under value/P-005/ (say how the job knows: for example a run on the push that adds the log file, under the workflow's existing `push` trigger), counting that week from the sealed records still kept. Say what happens when no log lands within the 35 days (the week counts nothing as shown, with the cause "no device log", as AC41's rule already says). Carry it through every place that names the count's timing or the 7 days: AC41, J5, J12, the Known limits, Risks, the locked-check list (the AC41 check), the owner's ruling on 29, and "What changed".
2. **The two non-blocking notes:** the ruling on 28 says in one line that in a marked project only J4's deploy entries are sent (narrower than today's sender, which sends every waiting run there); the two lines that said each kept question's "Meanwhile" was replaced say instead that each is superseded by its ruling and kept as it was put.
3. **Header and "Plan review":** draft 5 after the confirmation review and L-0072; the status stays `draft`.

## Must not
No other change; no recommendations; do not reopen any answered question.

## Return
The six-part contract; one line per item; and every line whose meaning changed in draft 5.
