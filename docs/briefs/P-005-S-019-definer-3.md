# Brief: the Definer revises S-019 to draft 3, from the Critic's plan review round 2

*Written by the Chief of Staff (session_01QBwHGLLmc6gr4PPrNT6sSH), 4 December 2026. Follows the two earlier briefs, which still hold. Round 2 failed draft 2 on two blocking faults, B1 and B2, both in lines draft 2 wrote; its return is /home/user/Service-Desk/reviews/S-019/_plan-review-round2-critic.md. Round 3 is the last before the stop rule.*

Branch and worktree as before (tip 3c686f28). Commit with `Agent-Session: session_01QBwHGLLmc6gr4PPrNT6sSH/definer-S019-3`, `Spec: S-019`, `Outcome:`. In scope: specs/S-019.md only. Return: the six-part contract; one line per finding (B1, B2, N1 to N9) saying what you did and where; and a list of every line whose meaning changed (as opposed to facts added or wording), so the next review can be focused.

## What to do
- **B1.** Open question 28 names both standing rulings, decisions/questions/P-001-notify-job-merges.md:1 and P-001-notify-deploys.md:1, and More's words (MoreSheet/README.md:5), and says that choice (i) reverses the first. Meanwhile, the owner's standing rulings hold (an earlier ruling holds until the owner changes it): the alert job keeps today's two rules, and AC23's last sentence follows the answer. Say so in Q28, AC23 and J5.
- **B2.** Open question 33 adds, for (ii), the Actions minutes in each private repository against the account's included minutes and the plan's "$0 a month of new spend", with the figures the Critic gives (check them); and for (i), that the key is held by a job of the public Service-Desk, whose run logs anyone can read.
- **N1:** J11 and :703 as the Critic says: E1's baseline sets V7's target when E1 runs, and goes to the owner with the Build gate's case. **N2, N3, N4, N5, N6, N7, N8, N9:** as the Critic says. For N3, under Q37 (i), a step on J4's list keeps AC8's "Yours · waiting" and every other pull request shows `other` with GitHub's word. For N6, no link is built meanwhile; say so. For N8, AC63 reaches every src/lib file that src/notify/** imports, directly or not.

## Must not
As before: no recommendations, no design change, no file but specs/S-019.md.
