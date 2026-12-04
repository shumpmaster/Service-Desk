# Brief: Triage on S-016's plan-review round 3 FAIL (P-005)

*Written by the Chief of Staff (session_01QBwHGMumkGccqsZYqqubbL), 1 December 2026, for a fresh Critic acting as Triage (.claude/agents/critic.md). Read-only. Return the six-part contract (AGENTS.md §2) with the routing and the root cause. Never write a verdict marker in the middle of a line.*

## The failure
- S-016's plan review round 3 returned `Verdict: FAIL` with one blocking finding, A, and six non-blocking ones, B to G: reviews/S-016/plan.md on the worktree /home/user/wt-orch-S016 (branch orch/P-005-S016-d2, 441c18ed). Rounds 1 and 2 passed (reviews/S-016/_plan-review-round1.md, _plan-review-round2.md there). Round 3 reviewed draft 3, which wrote in the owner's answers to open questions 12 to 21 and round 2's notes A to F.
- The desk's stop rule counts plan-review rounds, a pass not resetting them (governance/checks/orchestrator.py; triage/P-005-S-015-round3.md on main read it so).

## The chain to trace (all readable)
- The spec as reviewed: /home/user/wt-orch-S016/specs/S-016.md (draft 3, e30b841e); draft 2: /home/user/wt-definer-S016-d2/specs/S-016.md (its open question 20 at :432).
- The question as put to the owner: questions/P-005-s016-choices.md as filed (`git -C /home/user/Service-Desk show 28b95e34:questions/P-005-s016-choices.md`), and the card it was put with: the scenario card's version 2, saved at /tmp/claude-0/-home-user/0b40cbf9-b8fd-5a05-9380-38da86a9606d/scratchpad/scenario-card.html (its "Ten choices" section, item 20). The owner's answer: /home/user/Service-Desk/decisions/questions/P-005-s016-choices.md.
- The brief draft 3 was written from: /home/user/Service-Desk/docs/briefs/P-005-S-016-definer-3.md. Do not read the Definer's reports in docs/reports/; you must not see them.
- The records finding A cites: /home/user/Service-Desk/reviews/ (M3B, HD1, P-00x-*/critic.md, P-001/, P-003/), the card map docs/design/cards/README.md, and the dispatch log dispatch-log/ (main checkout).

## What to answer
1. For A and for each of B to G: which stage failed (the Chief of Staff's question or card, the Definer, an earlier review, the design, or the records), and where the fix belongs.
2. A's root cause, as far back as the records allow. In particular: was the owner's answer to 20(a) given on a question whose examples were wrong, and if so, does that answer still stand for experiment checks, or must 20(a) be put again? Say what exactly the owner must decide, in one question a non-expert can answer.
3. Anything that implicates an earlier Critic or Triage check (flag it, D-050).
4. Whether the stop rule truly fires here.
5. Which of the stop card's routes the records support (re-specify, criteria-wrong, confirm, re-scope, drop), with the evidence for and against each. "confirm" is one focused check by the checker of the spec as it stands, with no rewrite in between (governance/checks/orchestrator.py:881). Do not weigh the owner's preferences; you have none on record beyond the files above.
