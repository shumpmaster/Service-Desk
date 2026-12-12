# Brief: Critic, S-024's locked checks (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 12 December 2026.*

Check tests/acceptance/S-024/ (the Check author's 6dcdbb41 on build/check-author/S-024) against specs/S-024.md (frozen, L-0087), in /tmp/claude-0/s/314175813734/scratchpad/wt-critic-checks: a detached checkout at 6dcdbb41 with src/, tests/desk/, docs/handover/, docs/briefs/ and docs/reports/ removed. Read reviews/S-024/plan.md there, and on main /home/user/Service-Desk/reviews/S-024/_plan-review-round1-critic.md and -round2-critic.md. Do not read the Check author's return.

The Check author's run outputs, for your reading (you have no shell): /tmp/claude-0/s/314175813734/scratchpad/ca24/ (events.txt, the event lists before and after each copy; s024.tap; before-s023.tap and after-s023.tap; search.txt, the loader search).

Judge:
1. Each copy adds exactly its item's records and expectation changes, and nothing else; d3-j4/from-d3 pairs identical; no locked file under S-018, S-019, S-020 or S-023 edited.
2. The ledger's audit (s024-audit.mjs) applies S-020:708 and S-023 AC1 to AC3 as the spec's item 10 says, with main's first-parent line from the clones; its two readings from J4's own text (README S24-1: a merge card whose tip is merged, a deploy that asks no reviewer) and its approximation of S-009's show rule (S24-2) keep the spec's meaning.
3. The supersede layering (s024-supersede.mjs, hooks, run.cjs) cannot break S-023's ledger or S-020's runner, and S-024's runner runs everything S-023's does.
4. **The Chief of Staff's ruling under L-0070, to refute if you can:** the event-list differences beyond the spec's literal list, (a) later events' `number` shifting by 1 or 2 after added events, (b) sd-handover-sample's session-start and handover `recorded_at` dated by the added 339f2c98, and (c) S018-D3-J6-approve-past-30-days and S018-D2-at-work gaining a deploy event from their added deployment (the run's own event replaced in the first), are "events J1 makes from added records that no expectation pins" (S-024 Risks), not a stop: no test changes result by them.

Return `Verdict: PASS` or `Verdict: FAIL`, then `Outcome:`, then findings with routes, the files you read, and any line that must be quoted whole in the Critic-Check record.
