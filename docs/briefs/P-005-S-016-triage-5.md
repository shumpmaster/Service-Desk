# Brief: Triage on S-016's plan-review round 5 FAIL (P-005), the third failed round

*Written by the Chief of Staff (session_01QBwHGMfdSfBcgWxEqp5vaC), 1 December 2026, for a fresh Critic acting as Triage (.claude/agents/critic.md). Read-only. Return the six-part contract (AGENTS.md §2) with the routing and the root cause, opening with a plain-English paragraph for the owner. Never write a verdict marker in the middle of a line.*

## The failure
- S-016's plan review round 5 failed with one blocking finding, N, and three non-blocking ones, O to Q: reviews/S-016/plan.md on the worktree /home/user/wt-orch-S016 (branch orch/P-005-S016-d5, 9705d8ba). Rounds 1 and 2 passed; rounds 3 and 4 failed (reviews/S-016/_plan-review-round3.md, _plan-review-round4.md there).
- This is S-016's third failed round. The stop rule counts failed rounds (governance/checks/orchestrator.py:545-546; ROUTING.toml's third-fail route), so the work stops and the owner gets a stop card. The rounds were run by hand, so the machine raises no card; it is filed by hand, as stop-7 was (decisions/P-005/stop-7.md on main).

## The chain to trace (all readable)
- The spec as reviewed: /home/user/wt-orch-S016/specs/S-016.md (draft 5). Earlier drafts are in that branch's history; you have no shell, so read the earlier rounds' citations instead.
- Rounds 3 to 5, verbatim, in /home/user/wt-orch-S016/reviews/S-016/. Round 3's Triage: /home/user/wt-records/triage/P-005-S-016-round3.md (a read-only checkout of a records pull request not yet on main).
- The frozen design's card map: /home/user/Service-Desk/docs/design/cards/README.md (rows :100-129 and their sources :252-281); the dispatch log /home/user/Service-Desk/dispatch-log/; reviews/ on main.
- The owner's answers: /home/user/wt-records/decisions/questions/P-005-s016-choices.md; the earlier stop cards' rulings: /home/user/Service-Desk/decisions/P-005/stop-4.md to stop-7.md.
- Do not read docs/briefs/ (other than this brief), docs/reports/ or any -notes.md file.

## What to answer
1. For N and each of O to Q: which stage failed (the Definer, an earlier review, the Chief of Staff's briefs or questions, the design, or the records), and where the fix belongs.
2. The root cause across rounds 3, 4 and 5. All three blocking findings (A, H, N) are of one class: J1 drops an event the frozen design draws, and an open question asks the owner what the design settles. Why does it keep recurring, and what would stop it recurring? For example: does J1's review source lack a systematic pass of every card-map row against its source, so each round finds the next missing row?
3. Anything that implicates an earlier Critic or Triage check (flag it, D-050). Round 5 already flags its own round-4 suggestion.
4. Whether the stop rule truly fires here.
5. Which of the stop card's routes the records support (re-specify, criteria-wrong, checks-wrong, confirm, re-scope, drop), with the evidence for and against each. re-specify counts as a strike and criteria-wrong does not (governance/ROUTING.toml:413). confirm is one focused check by the checker of the spec as it stands, with no rewrite in between (governance/checks/orchestrator.py). Do not weigh the owner's preferences; you have none on record beyond the files above.
6. Whether open question 23, which round 5 calls accurate and answerable as written, can be put to the owner now, before the spec's next draft.
