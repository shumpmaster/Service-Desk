# Brief: the Definer writes S-016 draft 4 after plan review round 3's FAIL

*Written by the Chief of Staff for the Orchestrator's dispatch (session_01QBwHGMumkGccqsZYqqubbL), 1 December 2026. The record of what the Definer was told (docs/briefs/README.md). Follows docs/briefs/P-005-S-016-definer-3.md. Route: plan-fail (S-016's first failed round; triage/P-005-S-016-round3.md on main, point 4).*

spec: specs/S-016.md (draft 3 → draft 4)   surface owner: definer   budget: one session
Branch: `build/definer/S-016-d4`, from the local branch `orch/P-005-S016-d2` (tip a8a54b80, which holds draft 3 and round 3's record), in a worktree of your own (`git worktree add /home/user/wt-definer-S016-d4 -b build/definer/S-016-d4 orch/P-005-S016-d2`). Commit as `definer <definer@agents.invalid>` (`GIT_COMMITTER_NAME=Claude GIT_COMMITTER_EMAIL=noreply@anthropic.com git -c user.name=definer -c user.email=definer@agents.invalid commit`), with the trailer paragraph `Agent-Session: session_01QBwHGMumkGccqsZYqqubbL/definer-S016-d4` and `Spec: S-016`. No model names anywhere. Do not push, merge or touch another branch.
Locked checks (read-only): none yet.   In scope: specs/S-016.md; experiments/P-005-E1.md (finding D's line only, E1 not having run).   Out of scope: everything else.
Return: the six-part contract, then one line for each of round 3's findings A to G saying what you did and where (draft 4 line numbers).

## What to read
Round 3, verbatim: reviews/S-016/plan.md in your worktree. Triage's routing of each finding: /home/user/Service-Desk/triage/P-005-S-016-round3.md (on Service-Desk's checked-out branch), parts 1 and 2. The owner's answer: /home/user/Service-Desk/decisions/questions/P-005-s016-choices.md.

## What draft 4 must do
1. **A (blocking).** J1 (iii) applies the owner's 20(a) answer to experiment checks only, and says how the desk tells an experiment's check (for example a directory named for a registration in experiments/; Triage notes reviews/EXP-007/ and EXP-008/ hold verdict files, and P-005-E2's registration is on the item line only: say what the reader does there). The Critic's cold readings (reviews/P-00x-<topic>/critic.md) and gate views (reviews/P-001/, reviews/P-003/) are events as the frozen design draws them ("The Critic reads a card cold", "The Critic's view of a gate case", docs/design/cards/README.md:112, :122): write that, citing the design, as reading the design, not as a choice. The milestone plan and stage reviews (reviews/M3B/, HD1/ and the like: list every such directory on main) go into open question 22, widened, with no recommendation. Correct draft 2's examples where the spec quotes them, and declare in "What changed" that 20(a)'s examples in draft 2 were wrong and that the answer as put to the owner named none (Triage point 2).
2. **B.** J1 (iv): name the dispatch-log outcome line and its time; one event per failed outcome line, which is the plan.md event when plan.md still holds that FAIL; its Records hold the `_` file for that round where one exists, else plan.md at the commit the line follows; add these cases to J1's test. What a hand-run failed round with no log line shows (P-005's own S-015 and S-016 rounds have none) is not settled by the answer: put it in open question 22 or a new 23, with no recommendation.
3. **C, E, F, G** as round 3 states them, routed by Triage part 1. For E, say that J1's interim (no event) is choice (i)'s outcome, and what choice (iii) gives where no log line exists.
4. **D.** Add to experiments/P-005-E1.md the line listing an owner question asked only in a session (no question file) as untimed with its reason, as AC40 does under answer 14 (i); add it to J11's test. Change nothing else in E1.
5. **What changed and plan review.** "## What changed in draft 4", one line per change, each saying whether a criterion's meaning changed. "## Plan review": round 3, FAIL (A blocking; B-G not), verbatim at reviews/S-016/plan.md, and where each is fixed.

## Must not
Choose anything the owner's answer or the frozen design does not settle; add recommendations (the Chief of Staff adds those). Change any design file, ruling, status, ledger, result or test.
