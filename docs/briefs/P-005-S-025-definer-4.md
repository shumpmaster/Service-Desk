# Brief: Definer, S-025 draft 4 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026.*

Owner's answer to the S-025 stop card, verbatim: "Add it, review once more (Recommended)" (card questions/P-005-s025-stop.md, #548).

Plan review round 3: reviews/S-025/_plan-review-round3-critic.md in /home/user/Service-Desk (read it whole). Continue specs/S-025.md on `build/definer/S-025` from 9d1463cf in /tmp/claude-0/s/314175813734/scratchpad/wt-definer. Change only what follows:

1. **B1:** add to AC4 that a first open's page reads are pinned to main's head when the page is first shown (the head at `page_shown_at`), whether or not any of them has begun; make the locked case "A push during a first open" hold for any call order on that basis.
2. **N1:** "made again" means the same path at the same sha; the ledger's history and version reads are logged under J2's `ledger` kind.
3. **N2:** say in AC4 or Known limits which adding commit the page shows when the kept one and the oldest from the new head differ; ask the Check author to check with git that no record file's oldest commit differs between the start and end of each locked range.
4. **N3:** the push figure's baseline: a first open at e88db7f8 with no move, same harness and floor setup.
5. **N4:** list the two design removals and E3 in "Open questions for the owner" (or a freeze list), and add the S-023:59 reading beside reading 10.
6. **N5:** the capped read's 12,000 scratch commits touch no record file.

Commit as before (`git -c user.name=definer -c user.email=definer@agents.invalid commit`), trailers `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/definer-S025-4`, `Spec: S-025`, `Outcome: <one plain sentence>`. No Co-Authored-By or Claude-Session lines; never force-push or amend a pushed commit. Run `spec_check.py status` and `facts --base origin/item/P-005`, and surface_guard on your range. Push. Return `## Outcome` first, then what changed for each finding in plain English, and open questions.
