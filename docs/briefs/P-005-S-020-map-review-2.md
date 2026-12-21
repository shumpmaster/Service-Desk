# Brief: Reviewer and Design reviewer, piece 11 (the map card), round 2 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

Round 1 (aeaf4d59) failed both of your reviews. Your round 1 verdicts, and the brief that answers them, are in /tmp/claude-0/s/370755368728/scratchpad/pending/:
- reviews/S-020-pieces/_reviewer-map-round1.md and _design-map-round1.md;
- docs/briefs/P-005-S-020-builder-map-2.md.

The owner answered "Correct the one (Recommended)" (decisions/questions/P-005-research-cut.md). The AC56 check now looks for the whole word "search", so the Research cut is drawn as the sixth filter.

**What to review.** The range aeaf4d59..368155fa on build/builder/S-020-map:
- 080b8b17: merges item/P-005 at cee6618f;
- fe5bed07, d708ca6d, 2ff3b8be, 66b2434a and 368155fa: the round.

The checkout is /tmp/claude-0/s/370755368728/scratchpad/wt-rev-map, detached at 368155fa, with `npm --prefix src ci` done. Locked runs: base cee6618f (`git worktree add --detach <your folder> cee6618f`, removed when done), head 368155fa, with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`. TMPDIRs as round 1, emptied after each run. Stop only processes you started. Do not read the Builder's returns. Edit nothing; touch nothing outside your own folders.

**Known and not findings:**
- At cee6618f, the "ledger: each S-020 copy…" locked test fails. My join caused it, and it is fixed on item/P-005 at c6462c87.
- Read `surface_guard` over cee6618f..368155fa; earlier ranges hold other roles' item/P-005 commits.
- At the join, the map's summary line will call piece 14's exported `summaryLine`. Piece 14 owns those words. Judge only that the map's line follows the page's own phase and says "Checking" while the desk's read or the list is unread.

**Calls the Chief of Staff made, to test:**
- timeline.js may carry four hunks against cee6618f (the fourth lets the map's DOM be reused across redraws).
- The redraw keeps the map's elements through a stand-in frame with a signature (`data-sig`, `_html`), which sandbox.js's morph skips, and `fill()` moves the old elements in. sandbox.js is not changed. Judge whether this is sound, and whether any path can leave a stale or empty map.
- A lane name with no room is hidden until its lane is in view.
- Gate lines and captions, and the words under main and in the window, are not drawn, because no record places them.

**Reviewer:** check every round 1 finding (B1, the cache by lookup identity; B2, the no-change minute against the 50 ms limit), and try to refute against S-020's map criteria, AC56, AC55 and S-025 AC5's limits. Measure a no-change minute yourself in Chromium at 4× throttling, at 175 and 500 stations with 1 and 50 lanes. Then run:
- the locked runners S-025, S-024, S-023 and S-020 at cee6618f and 368155fa, compared by test name;
- `npm --prefix src test`, the build and `cmp`;
- `surface_guard.py diff --range cee6618f..368155fa --branch build/builder/S-020-map`;
- a check of the authors and trailers of every new commit.

**Design reviewer:** check every round 1 point (B1–B4 and the rest). Then render at 360 and 414 px, light and dark:
- the map with long lane names, scrolled;
- the filter panel open, its height above the tab bar and its background opaque;
- the six cuts, Research among them;
- the chip;
- main's word;
- the greyed map;
- Checking.

Words must be plain, contrast 4.5:1 or better (the halo over a translucent --map-card included), tokens only, and nothing drawn from no record.

**Return.** First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran, and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file.
