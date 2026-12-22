# Brief: Critic, plan review of S-025 draft 1 (P-005, M7), round 1

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026.*

Review specs/S-025.md (draft 1, commit 4e681b6b) in /tmp/claude-0/s/314175813734/scratchpad/wt-critic, a detached checkout of build/definer/S-025 with docs/briefs/ and docs/reports/ removed. Judge it against its standard: specs/_TEMPLATE.md, AGENTS.md, and the specs it extends (specs/S-020.md, S-022.md, S-023.md, S-024.md in the same checkout), with their locked checks under tests/acceptance/.

Records to read in /home/user/Service-Desk: the owner's stop card questions/P-005-piece10-stop.md (the answer, verbatim: "Short spec, then finish (Recommended)"); the six review verdicts on piece 10, reviews/S-020-pieces/_reviewer-page-round1.md to -round3.md and _design-page-round1.md to -round3.md (the faults this spec answers). Do not read docs/briefs/ or docs/reports/. You may read the Builder's code at build/builder/S-020-page (225de94f) through `git show` in the checkout.

Check in particular:
1. Each blocking fault in the round 3 verdicts is answered by a criterion with a check that can be locked: record files dated, never "time not recorded" and never next to Now; branches placed without a cap that turns into "Checking" for good; reads kept on the device so later openings do not pay the first-open cost; first draw on a mid-range phone within a stated time; milestones never claim "Not begun" or renumber while records are unread.
2. The budget: every figure (per call, per cycle, first open, later open, a push) is stated, consistent with what the reads cost, and where it exceeds S-020:553 or open question 30 the exact words read narrowly are named for the owner's freeze. Check the arithmetic.
3. GitHub's behaviour relied on (a path's commit history listing off-first-parent adding commits; compare of main with a branch head; conditional requests) is checked, or registered as an experiment; say whether "read today with gh" on one file and two heads is enough.
4. The carried answers (AC8 to AC12) keep S-020's, S-022's and S-023's meaning, or are named as needing the owner.
5. The design changes are only the two removals named, and no criterion's meaning, screen, word or colour changes beyond what the owner's freeze will approve.
6. The checks the spec asks the Check author for can be written without seeing the work.

Return: `Verdict: PASS` or `Verdict: FAIL` on the first line, `Outcome: <one plain sentence>` on the second, then findings each with its route (Definer, Check author, owner, or Chief of Staff), and the files you read.
