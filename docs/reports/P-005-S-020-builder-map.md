## What this means for you
Piece 11, the map card, is built and pushed. The branch is `build/builder/S-020-map`, head aeaf4d59, 6 commits on 3fe8bd6c. A project's page now has a floating band holding:
- the summary line,
- the branch map: the current phase's events as stations, sprints as lanes, merges on main,
- the outline and chip for the selected milestone,
- the filter, with its cuts and branch switches,
- the fold.

The list drives the map; the map never drives the list.

Every locked check gives the same result at base and at head, test by test. No test went from passing to failing, and none newly passes. The desk suite runs 1,856 tests with 0 failing.

**Your call:** the design names one filter cut "Research", but S-020's locked AC56 check treats any control whose name holds "search" as a search control (tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs:213). Drawing it failed that check on every page, so the panel shows 5 cuts, not 6, until the Check author or the owner settles it. The Research filter logic is still there.

## Six-part return

### 1. What changed, by file
- **src/lib/tl-map.js** (new, 640+ lines) and its byte-identical copy in src/public/lib/:
  - `summaryOf`: the summary line. While being read it says "Checking". When the page's own reads fail it says "Can't read since <time>", and the time stays still, per the owner's "Hold the time still". Otherwise it says "<phase> · n things wait on you", or "No plan yet".
  - `mapBase` / `mapModel`: stations 30 apart and 26 from each end. Lanes are the sprints, and a single lane keeps main 64 below it. A project with no plan maps main and its recent branches, each named by its branch.
  - Selection: the outline and chip for the milestone the page opened on, with a cross to clear it.
  - Filter (`CUTS` / `DRAWN_CUTS`, `cutCounts`): the cuts with their counts, plus branch switches with "Show all".
  - The fold.
  - `installMap`: on the page itself it places the window over the rows in view, the pan, and the arrow at the pointer's station. It handles taps, a tap outside or Escape closing the panel, and toggle-selects.
- **src/lib/tl-page.js** (and its copy): builds the map from the list's parts.
  - A cut or branch switch hides rows, and the nearest heading says "n hidden".
  - When nothing open matches, one line says "Nothing open matches “…”".
  - Pills and the map sit in `div.tl-band`.
  - pagePlaces gains `project summary`.
- **src/public/timeline.js** (3 hunks): the import, centreY for FixedCentre, and installMap.
- **src/public/timeline.css**: one appended block. It uses tokens only, and all motion sits in one prefers-reduced-motion block.
- **src/tools/build.mjs**: tl-map.js added to PAGE_LIB.
- **Tests:**
  - tests/desk/s020-map.test.mjs (new): 14 tests, including two that drive the page's DOM (cut, a tap outside, Escape, the cross, a branch switch, Show all, the chip's cross, the fold handle; milestone open and fold).
  - tests/desk/s020-page-3.test.mjs: a `pillsOf` helper, because the pills moved inside the band. That is 5 diff hunks for one change: over the three-changes rule if test files count as shared.
  - tests/desk/fake-dom.mjs: window dispatch passes its init, which is backward compatible.

### 2. Why
This is the brief's piece 11: MapCard, ProjectSummary's line, BranchMap with MilestoneSelect, MapFilter with BranchToggle, MapFold, AC9, AC12's stations, FixedCentre's station, J3, per mockup v56. Where no record holds something, it says "not recorded" or uses the plan's words.

### 3. Verified, with commands and output
- **Locked runs** (`S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`, the Chief of Staff's fixed snapshot; TMPDIR emptied after each run), at 3fe8bd6c and at aeaf4d59, compared by test name:

| Suite | Tests | Pass | Fail | Skipped | Unique names: pass / fail / skip, base = head |
|---|---|---|---|---|---|
| S-025 | 576 | 390 | 106 | 80 | 390 / 105 / 25 |
| S-024 | 533 | 348 | 105 | 80 | 348 / 104 / 25 |
| S-023 | 525 | 339 | 106 | 80 | 339 / 105 / 25 |
| S-020 | 518 | 325 | 114 | 79 | 325 / 113 / 25 |

  - Result: 0 regressions and 0 newly passing tests in all four suites.
  - Earlier runs against the live clones were discarded after your message. The first head run showed one real regression, AC56, which I fixed (see "Your call" above). It also exposed 249 desk failures from my map listeners on documents that can't be searched (core screens), now fixed.
  - S-025 took 2,982s at base and 2,873s at head. The first head run of S-025 hit my 3,000s timeout and I reran it with 6,600s. The item 3 page tests took the same time at base and head (82→79s, 81→81s, 99→83s).
- `npm --prefix src test` (with S018_CLONES): 1,856 tests, 1,856 pass, 0 fail. Base was 1,842 / 1,842; the 14 extra are mine.
- `npm --prefix src run build`: "build: PASS (3 connected projects; 56 page modules in step)".
- `cmp src/lib/tl-map.js src/public/lib/tl-map.js` and the same for tl-page.js: identical. All 8 tl-*.js copies are identical.
- `python3 governance/checks/surface_guard.py diff --range 3fe8bd6c..build/builder/S-020-map --branch build/builder/S-020-map`: "OK: 5 commit(s) … checked". That was run before the last commit, which is a test-only change in my lane.
- **S-025 AC5 figures** (scratchpad script b-map/scripts/measure.mjs; synthetic one-phase project; base 3fe8bd6c vs head):
  - What it hands the Worker: nothing added. The map is built on the main thread from the list's parts, and tl-build.js is unchanged.
  - Once per list built, in Node:

| Events in phase | Model ms, base → head | Nodes ms, base → head | Nodes added |
|---|---|---|---|
| 500 | 12 → 6 (noise) | 29 → 29 | about 4,850 |
| 2,000 | 22 → 35 | 15 → 76 | 19,280 |
| 5,500 | 89 → 158 | 19 → 293 | 52,970 |

  - A minute's redraw (median of 20): 0.3ms at base vs 2.0ms at head for 5,500 events, and 0.2 vs 0.8ms for 2,000. The map's drawing and counts are kept and reused rather than rebuilt (commit dd9b31f5).
  - Not measured: the browser's DOM cost. Each redraw still makes every node into elements again, about 9.7 per station, because timeline.js's redraw replaces the whole place. There is no browser here.
- **Contrast** (tokens, light/dark):
  - map-card-word on the card: 7.48 / 8.30.
  - text-2 on the card: 4.96 / 6.49.
  - Counts in text-2-on-field on the panel: 5.55 / 4.86.
  - text-2 on the popover: 5.03 / 5.16.
  - All are checked by the stylesheet test, which also checks the 44px controls.

### 4. Undone
- Not drawn: gate lines and captions on the map, the words under main and in the window, and the summary line's chevron and About tap (piece 14 owns About and the summary's words).
- Not done:
  - hiding Ahead's PlanAheadMap;
  - stepping a lane name left when it sits near the filter button. Room is kept above instead (top 48).
- The Research cut is not drawn (see "Your call").

### 5. Needed outside my lane
- **Check author:** settle the AC56 check against the "Research" cut.
- **Optional:** reuse elements in timeline.js's whole-place redraw, if a long phase's map proves slow in a browser. My three timeline.js changes are used up.

### 6. Open questions
1. Should the summary line be tappable now, or wait for piece 14?
2. Is a chip on its own row always right?
3. What should the filter counts be based on? They count the list's event rows with the branch switches applied.
4. What counts as "Your decisions"? It is now decisions made by the owner plus anything waiting on the owner.
5. With no plan, a pull request whose head branch is unknown is named "Pull request #n".
6. Could a branch or lane title containing "search" trip AC56 through a switch's "Hide <title>" name? None of the check's worlds has one.

**Memory:** nothing new worth saving from this task.

**Housekeeping:** I removed the base worktree (b-map/base) and emptied the TMPDIR. Only processes I started were stopped, by task id.
