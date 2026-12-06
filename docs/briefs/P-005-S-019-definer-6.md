# Brief: the Definer writes S-019 draft 6: the weekly alert count taken out, then the freeze

*Written by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. The earlier briefs still hold. The focused review of draft 5 failed it on the weekly count (/home/user/Service-Desk/reviews/S-019/_plan-review-draft5-critic.md). The owner chose to move the count to a spec of its own and to freeze S-019 once it is out, confirmed by the diff and the checks with no further review (/home/user/Service-Desk/decisions/questions/P-005-s019-count-stop.md; ledger L-0073). Read both.*

Worktree and branch as before (tip 96981567). Commit with `Agent-Session: session_01QBwHGMvQCRMb5u8iJENsG6/definer-S019-6`, `Spec: S-019`, `Outcome:`. In scope: specs/S-019.md only. Do not push or merge.

## What to do (draft 6: one commit)
1. **Take out the weekly count:** the count that measures V8 (AC41's count: when it runs, where it runs, its totals, its test cases), J12's taking of its totals, draft 5's 35-day keep of the sealed record (the workflow's `retention-days` stays at 7; the line leaves the areas' list of desk-notify.yml changes), and every new check, Known limit, Risk or fact that exists only for the count. AC41's rule of what counts as a miss stays as S-018 froze it, but S-019 builds no count of it.
2. **Say where it went:** one line in AC41 and in "Owner's rulings" (with L-0073's words): the count is a spec of its own, designed around one running sealed record; the rulings on open question 29 and L-0072 carry to it; V8 is unmeasured until it is built.
3. **What depends on it:** name every criterion that read the count's totals or the sealed lines it opened (for example AC50's and AC60's counts, if they did), and say plainly what each shows without the count. Do not invent a new behaviour: where a criterion cannot stand without the count, it moves to the later spec too, and you say so.
4. **Add nothing:** no new criterion, rule or check. "What changed from S-019's draft 5" lists every line removed or moved, and states that no criterion was added.
5. **Header and "Plan review":** draft 6 after L-0073; status stays `draft` in this commit.

## Return
The six-part contract; one line per item; and the full list of lines removed, moved or reworded, so the Chief of Staff can confirm by the diff that nothing was added. After the Chief of Staff confirms, you will be asked for a second commit that sets the freeze.
