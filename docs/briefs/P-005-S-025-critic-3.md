# Brief: Critic, plan review of S-025 draft 3 (P-005, M7), round 3

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026.*

Review specs/S-025.md (draft 3, commit 9d1463cf), with specs/_S-025-github-checks.md and experiments/P-005-E3.md, in /tmp/claude-0/s/314175813734/scratchpad/wt-critic, a detached checkout of build/definer/S-025 with docs/briefs/ and docs/reports/ removed. Same standard and records as rounds 1 and 2 (docs/briefs/P-005-S-025-critic.md, -critic-2.md), plus your round 1 and 2 verdicts in /home/user/Service-Desk/reviews/S-025/. Do not read docs/briefs/ (other than your briefs) or docs/reports/.

**This is round 3: a FAIL stops the spec and goes to the owner.** Be exact: block only on what would let a correct build fail its locked checks, let a wrong build pass, or change a meaning the owner has not been asked to approve. Name everything else non-blocking, routed.

Check in particular:
1. Round 2's B1 to B3 and N1 to N5 against draft 3.
2. The new locked case for a push during a first open: it starts at 131984fa~10 and is bounded at 60 minutes after the reset. Is that bound right, and does the case catch a build that drops reads on a head move?
3. AC2's order: plan and spec headers now come after both lists. Does that change anything AC6 or earlier specs promise?
4. Nothing else changed since draft 2 beyond what round 2 asked.
5. The list of items for the owner's freeze is complete: every passage of S-020:553, S-020:437 and open question 30 read narrowly or sized, the first-open wait on a new device, the growth (one and a half to two weeks), the two design removals, AC8 and AC12's answers, E3.

Return: `Verdict: PASS` or `Verdict: FAIL` on the first line, `Outcome: <one plain sentence>` on the second, then findings each with its route, and the files you read.
