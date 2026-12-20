# Brief: Reviewer and Design reviewer, piece 11 (the map card), round 1 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

Piece 11 of M7's sizing order: the map card (MapCard: ProjectSummary's line, BranchMap with MilestoneSelect, MapFilter with BranchToggle, MapFold; S-020 AC9, AC12's stations, FixedCentre's station on the map, J3's order), as mockup v56 and library 72 draw it. v57's map-leads-the-list is not in this build (decisions/questions/P-005-map-leads-v57.md): the list drives the map, never the reverse. The Builder's brief: /tmp/claude-0/s/370755368728/scratchpad/pending/docs/briefs/P-005-S-020-builder-map.md.

Range 3fe8bd6c..aeaf4d59 (build/builder/S-020-map, 6 commits). Checkout: /tmp/claude-0/s/370755368728/scratchpad/wt-rev-map, detached at aeaf4d59, `npm --prefix src ci` done. Locked runs: base 3fe8bd6c (`git worktree add --detach <your folder> 3fe8bd6c`, removed when done), head aeaf4d59, `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` (a fixed snapshot). Reviewer TMPDIR=/tmp/claude-0/s/370755368728/scratchpad/rv-map/tmp; Design reviewer TMPDIR=/tmp/claude-0/s/370755368728/scratchpad/dr-map/tmp; empty after each run. Stop only processes you started, by their id. Do not read the Builder's returns. Other helpers run at the same time: touch nothing outside your own folders. Edit nothing.

Known, to weigh, not to take on trust:
- The design's "Research" cut is not drawn: S-020's locked AC56 check (tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs:213) takes any control whose name holds "search" as a search control. That locked-test question goes to the owner; judge the rest of the filter as drawn.
- Piece 14 (the summary line's words, About and Ahead) is built on another branch at the same time and has its own summary-line function; the two meet at the join. Judge this piece's line against ProjectSummary and S-025/L-0093's states.
- The Builder notes: gate lines and captions on the map, the words under main and in the window, and PlanAheadMap's hiding are not drawn; a minute's redraw at 5,500 events rose from 0.3 to 2.0 ms in Node, and the browser's DOM cost is not measured.

**Reviewer:** try to refute the piece against AC9, AC12, J3 and FixedCentre, S-025 AC5's limits (measure the redraw in a browser if you can: a minute's redraw stays under 50 ms) and AC6's single Checking line. Locked runners S-025, S-024, S-023, S-020 at 3fe8bd6c and aeaf4d59 compared by test name; `npm --prefix src test`, build, `cmp`, `surface_guard.py diff --range 3fe8bd6c..aeaf4d59 --branch build/builder/S-020-map`, every commit's identity.

**Design reviewer:** render a planned project's page (Service-Desk's real records through the locked fake GitHub, as you did for piece 14, and a crafted case), a project with no plan, and a long phase, at 360 and 414 px, light and dark: the band, the map's stations, lanes and main, the window and arrow following the list, the selected milestone's outline and chip, the filter panel and its cuts and switches, the fold. Against v56 and library 72; words plain, 4.5:1 or better, tokens only, motion only under prefers-reduced-motion's allowance, nothing from no record.

Return `Verdict: PASS` or `Verdict: FAIL` on the first line, `Outcome: <one plain sentence>` on the second, then what you ran and the findings, each blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file. Edit nothing.
