# Brief: Definer, S-025 draft 5 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026.*

Owner's answer to the second S-025 stop card, verbatim: "Add it, freeze, check at locking (Recommended)" (questions/P-005-s025-stop-2.md, #548). There is no fifth Critic round: the freeze card goes to the owner next, and the Check author proves the push cases at locking. So change exactly what follows and nothing else.

Plan review round 4: reviews/S-025/_plan-review-round4-critic.md in /home/user/Service-Desk (read it whole). Continue specs/S-025.md on `build/definer/S-025` from d9a410e7 in /tmp/claude-0/s/314175813734/scratchpad/wt-definer.

1. **B1:** add to AC4's `ahead` bullet that the commit list, once a first open's reads are pinned, is read to its end at that first pinned head, whether begun before or after a compare; an `ahead` compare's commits join it, and only the other reads begun after the compare move to the new head. Make both push cases' commit-list assertions follow from that for any order of the desk's and the page's calls, and add to the locked-check list that the Check author must show both cases hold for any call order before locking, or stop.
2. **N1:** add the exception to Words' "A file's adding commit" (the kept one wins when it and the oldest from the new head differ), and add it to the owner's open questions in plain words.
3. **N2:** name the start of the 300-file push case's range and include it in the adding-commit range check, or say that case asserts no adding commits.
4. **N3 (optional):** if it costs one clause, extend the in-turn rule to a later open whose reads wait at the floor; otherwise name it in Known limits.

Commit as before (`git -c user.name=definer -c user.email=definer@agents.invalid commit`), trailers `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/definer-S025-5`, `Spec: S-025`, `Outcome: <one plain sentence>`. No Co-Authored-By or Claude-Session lines; never force-push or amend a pushed commit. Run `spec_check.py status` and `facts --base origin/item/P-005`, and surface_guard on your range. Push. Return `## Outcome` first, then what changed for each point in plain English, and the full list of what the owner's freeze approves (readings and open questions) in plain words.
