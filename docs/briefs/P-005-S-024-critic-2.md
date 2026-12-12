# Brief: Critic, plan review of S-024 draft 2 (P-005, M7), round 2

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 12 December 2026.*

Review specs/S-024.md (draft 2, commit e6a29ff6) in /tmp/claude-0/s/314175813734/scratchpad/wt-critic, a detached checkout of build/definer/S-024 with docs/briefs/ and docs/reports/ removed. Judge it against its standard: specs/_TEMPLATE.md, AGENTS.md, and the specs it extends (specs/S-020.md, S-022.md, S-023.md in the same checkout), with S-023's locked checks under tests/acceptance/S-023/ and the locked cases it names under tests/acceptance/S-018/ and S-020/.

Records to read in /home/user/Service-Desk (main): the owner's card questions/P-005-s024-short-cases.md (the answer, verbatim: "S-024, real runs (Recommended)"); reviews/S-023/_critic-checks.md (finding 1, the fault this spec answers); reviews/S-023/plan.md. Do not read docs/briefs/ or docs/reports/.

Check in particular:
1. Every entry it completes is short under S-020:708 and S-023 AC1 to AC3, and no listed entry in a case the runner runs is left short (the reason S-023's list failed was a count, not an audit).
2. The owner's choice is carried exactly: the four November cases take their real runs; AC62's fifth project moves one hold card from `expect_sent` to `expect_sent_not`, named as the one locked expectation that changes.
3. The Definer's own rulings (run 43242825939 altered to its state at `now`; the two deploy runs past 30 days given their deployments; AC3 per project; the d3-lib `projectAt` from the clone; `reading: [project]`) keep S-020's, S-022's and S-023's meaning, or need the owner.
4. The supersede layering cannot break S-023's ledger test or S-020's runner; the Build gate's run is named.
5. No criterion's meaning, screen, word or colour changes beyond what the owner approved.

Return: `Verdict: PASS` or `Verdict: FAIL` on the first line, `Outcome: <one plain sentence>` on the second, then findings each with its route (Definer, Check author, owner, or Chief of Staff), and the files you read.

**Round 2:** your round 1 verdict is /home/user/Service-Desk/reviews/S-024/_plan-review-round1-critic.md. Recheck each of B1 to B3 and N1 to N8 against draft 2 (its "Plan review" section says how each was answered), and judge the new item 12 (S018-J1-experiment-checks-and-x, from the Builder's report: a "spec is frozen" event whose versions the case lacked) as you judged the others. A FAIL at round 3 stops the work for the owner (the plan stop rule), so name every blocking finding now.
