# Brief: Reviewer, the Builder's S-023 and S-022 round, round 2 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 12 December 2026.*

Your round 1 verdict: /home/user/Service-Desk/reviews/S-020-pieces/_reviewer-due-round1.md. The round 2 rulings: /home/user/Service-Desk/docs/briefs/P-005-S-020-builder-due-rulings-2.md (round 1's still stand). The checkout /tmp/claude-0/s/314175813734/scratchpad/wt-review is now at 1375dfa8, one commit on 256d1c5f. Do not read the Builder's return.

Recheck findings 1, 2, 3 and 6 against the new commit, with your probes in /tmp/claude-0/s/314175813734/scratchpad/rev1/. Run both locked runs and compare by test name against a6b0fbf4 and 256d1c5f; `npm --prefix src test`; the build; `cmp` of the copies; `surface_guard.py diff --range a6b0fbf4..1375dfa8 --branch build/builder/S-020-due`.

Chief of Staff's readings to check, not to take on trust: a deployment whose statuses name no run is never the run's own (S-023 AC1: never a neighbouring record); a decision card whose notes changed after reaching main stays undated, and its project at "Checking", because the earlier version is not a read S-020:553 allows (a stop the Builder reports, going to S-024's Definer).

The Design reviewer is not asked again: this commit changes no drawing (src/lib only, with its src/public/lib copies). Say if you find otherwise.

Return `Verdict:` and `Outcome:` lines first, then what you ran and the findings.
