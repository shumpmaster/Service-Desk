# Brief: Reviewer and Design reviewer, piece 14 (the summary line, About and Ahead), round 2 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

Round 1 (59151802) failed both of your reviews. Your round 1 verdicts, and the brief that answers them, are in /tmp/claude-0/s/370755368728/scratchpad/pending/:
- reviews/S-020-pieces/_reviewer-ahead-round1.md and _design-ahead-round1.md;
- docs/briefs/P-005-S-020-builder-ahead-3.md.

**What to review.** The range 59151802..98c2cacb on build/builder/S-020-ahead-2:
- 6c52eb85: merges item/P-005 at cee6618f;
- 98c2cacb: the fixes.

The checkout is /tmp/claude-0/s/370755368728/scratchpad/wt-rev-ahead, detached at 98c2cacb, with `npm --prefix src ci` done. Locked runs: base cee6618f (`git worktree add --detach <your folder> cee6618f`, removed when done), head 98c2cacb, with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`. TMPDIRs as round 1, emptied after each run. Stop only processes you started. Do not read the Builder's returns. Edit nothing; touch nothing outside your own folders.

**Known and not findings:**
- At cee6618f, the "ledger: each S-020 copy…" locked test fails. My join caused it, and it is fixed on item/P-005 at c6462c87. It should fail the same way at base and head.
- `surface_guard` over 3fe8bd6c.. names other roles' commits that came in through item/P-005 merges. Read it over cee6618f..98c2cacb.

**Calls the Chief of Staff made, to test:**
- The summary line, About and Ahead follow the phase the page's own pill shows (`pagePhaseOf`), never home's reading.
- `summaryLine` is exported for piece 11's map card, which calls it at the join. A model with only `state: 'checking'` gives "Checking".
- Moves across phases in the order sheet are kept as v56 draws them.
- The order sheet numbers from 2 and names the milestone in progress as staying first.
- timeline.js is back to three hunks against 3fe8bd6c.

**Reviewer:** check every round 1 finding, then try to refute against AC52, AC55, AC57, AC21 and AC38, S-025 AC5's limits and AC6's single Checking line. Look hard at the sheets kept across a redraw (B3): the open sheet, its unrecorded moves, typed words, and what closing clears. Then run:
- the locked runners S-025, S-024, S-023 and S-020 at cee6618f and 98c2cacb, compared by test name;
- `npm --prefix src test`, the build and `cmp`;
- `surface_guard.py diff --range cee6618f..98c2cacb --branch build/builder/S-020-ahead-2`;
- a check of the authors and trailers of the two new commits.

**Design reviewer:** check every round 1 point. Then render at 360, 380 and 414 px, light and dark:
- the summary line in each state (Checking, Can't read since, Can't show, the phase), and never empty below 380 px;
- About, with Checking said once;
- Ahead, with the next gate's edge, milestones to come, the stacked buttons, and the order sheet and the Ask sheet open;
- Ahead with the project unreadable ("· as last read").

Words must be plain, contrast 4.5:1 or better, tokens only, and nothing drawn from no record.

**Return.** First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran, and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file.
