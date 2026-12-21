# Brief: Definer, S-024 draft 2 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 12 December 2026. Plan-review round 1: FAIL (reviews/S-024/_plan-review-round1-critic.md on the records branch claude/chief-of-staff-p005-m3mm0f; copy at /home/user/Service-Desk/reviews/S-024/_plan-review-round1-critic.md). Round 2 of at most 3 before the stop rule.*

Work on build/definer/S-024 in /tmp/claude-0/s/314175813734/scratchpad/wt-definer, draft 2.

1. **B1, B2, B3 and N1 to N6**: answer each as the Critic routes them to you; say for each what you changed, at which line. Check every fact you add with git or `gh api` (GET), and for B2 settle the list against GitHub itself.
2. **N7 (Chief of Staff's ruling):** S-023's README holds no S23-3. S-024's README states the point in the Check author's words (docs/reports/P-005-short-j4-cases-check-author.md) and records it closed; say so, not "closes an existing point".
3. **N8:** reviews/S-023/plan.md is on item/P-005 (the Critic read main). No change needed; S-024 cites it as on item/P-005.
4. **One more short case (the Builder's report, ruled in docs/briefs/P-005-S-020-builder-due-rulings-1.md, ruling 1):** tests/acceptance/S-018/cases/j1/S018-J1-experiment-checks-and-x.json expects "A spec is frozen" at 76c6e0f1, but holds no `files_at` for the spec's line 3 at the commits S-022 AC9 (specs/S-022.md:67) needs, so a build that follows AC9 cannot give that event. Audit it, and any other j1/j2 `read` case whose expected :120 event lacks those versions, and add each as an item, in the same pattern. Name in the freeze-card wording every kind of locked change (entries added, tightened, moved; `files_at` added).

Commit as definer, trailers `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/definer-S024-2`, `Spec: S-024`, `Outcome:`. Push. Return `## Outcome` first, then each finding and what you did, then open questions.
