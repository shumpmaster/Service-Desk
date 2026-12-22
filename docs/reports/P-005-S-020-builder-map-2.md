## What this means for you
Round 2 of the map card (piece 11) is built and pushed: build/builder/S-020-map at 368155fa.

- **Every blocking item from the two failed reviews is fixed:**
  - the map's cache;
  - the minute redraw;
  - lane names;
  - the panel's height and its opaque background;
  - "Checking";
  - the Research cut, now the sixth filter, as the owner answered.
- **The minute redraw is back under the 50 ms budget.** In Chromium at 4× throttling, a minute in which nothing changed took a median of 11–28 ms across the four cases, and no minute took more than 49.8 ms. The reviewer had measured 56–71 ms.
- **The map is no longer rebuilt every minute.** The map's elements are kept between minutes; this was true in every case measured.
- **No locked test changed result.** I ran four locked suites at base cee6618f and at head, and compared them test by test. The result was identical, with 0 tests that stopped passing. AC56 passes with "Research" drawn.
- **The desk suite passes:** 1865 of 1865.
- **Not done:** gate lines and captions, and the words under main and in the window. No record places them.

## 1. What changed, by file
- **Merge 080b8b17:** item/P-005 at cee6618f, with the corrected AC56 check, merged --no-ff as builder.
- **src/lib/tl-map.js** (its copy in src/public/lib is byte-identical):
  - **B1.** The map's cache is keyed on what the pull-request lookup returns for this list's pull requests, not on the function. When the desk makes a new lookup function each minute but the answers are the same, the cache is reused.
  - **Lane rows:** a row is not given to a new lane until the previous name has room, so names on one row never overlap. The map's width also allows for the names.
  - **Names:** cut to 22 letters, with the full name in a tooltip.
  - **New placeLabels():** puts each name in the visible window, steps a name left when it would sit under the filter button, and hides a name that has no room (class nr).
  - **Main's word** is now a span inside the frame, away from the selection outline.
  - **Summary line:** says "Checking" whenever the desk's own read or the list is unread, and otherwise takes the page's own phase.
  - **Research:** all six cuts are drawn (DRAWN_CUTS = CUTS).
  - **Small fixes:**
    - the chip reads "2.2 M6 ×", and it is hidden while the map is greyed;
    - the filter button is kept even when the phase has no events;
    - Main's switch hides every event on main's line, merges and decisions included;
    - N1: a comment says that an event with no recorded time gets no station;
    - N5: the comment is corrected.
  - **B2 (the redraw):** the frame carries a signature (data-sig) and its HTML. installMap's fill(), run from a MutationObserver, moves the elements already on screen into the new frame.
- **src/public/timeline.js** (four hunks from cee6618f, the allowed number): the import, centreY, installMap, and domOf. In domOf, a frame whose signature is already on screen is built as a light stand-in carrying `_html`. sandbox.js's morph then skips its children, and on the replace path fill() moves the old elements in.
- **src/public/timeline.css:**
  - name halo: paint-order stroke in var(--map-card);
  - `.lb.nr` is hidden;
  - `.tl-bm-main`;
  - the panel gets max-height 60vh and its own scroll; the JS also caps it above the tab bar;
  - the panel background is opaque (surface-popover over surface, no backdrop-filter);
  - the chip's code style;
  - transitions apply only once a frame has been placed (N4: no slide-in on a redraw).
- **tests/desk/fake-dom.mjs** (shared test file): cloneNode, mutation notices, and a MutationObserver.
- **tests/desk/s020-map.test.mjs:** updated for the phase in the summary line, the chip, and six cuts.
- **tests/desk/s020-map-2.test.mjs** (new, 9 tests):
  - B1, through createDesk → deskWorld → pageOf: the map is reused across minutes even though the lookup is new each minute. A no-plan project is reused when the answers are the same and rebuilt when they differ.
  - B2 in the fake DOM: the very same svg element is kept across a minute, and a cut click rebuilds it.
  - B3: names never overlap, fit the map, and clear stations; placeLabels cases.
  - B4 and B5: CSS assertions.
  - "Checking".
  - Main's switch, the chip, main's word, and the kept filter button.

## 2. Why
The round 2 brief (P-005-S-020-builder-map-2.md): Reviewer B1 and B2, Design B1–B4, the owner's answer on the Research cut, and the small non-blocking fixes.

## 3. What I verified (commands and results)
- **Locked runs** with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`, base cee6618f and head 368155fa. Base and head were identical, and `python3 scripts/cmp.py out-base2 out-head2` found 0 regressions and 0 newly passing tests:

  | Suite | Pass | Fail | Skip |
  |---|---|---|---|
  | S-025 | 389 | 106 | 25 |
  | S-024 | 347 | 105 | 25 |
  | S-023 | 338 | 106 | 25 |
  | S-020 | 324 | 114 | 25 |

  AC56 (ok 438) passes.
- **Desk suite:** `npm --prefix src test`, run with the fixed clones, gave 1865 tests, 1865 pass, 0 fail.
- **Build:** `npm --prefix src run build` gave "build: PASS (3 connected projects; 56 page modules in step)".
- **Copies:** `cmp` of every src/lib/tl-*.js against src/public/lib found no difference.
- **Surface guard:** `python3 governance/checks/surface_guard.py diff --range cee6618f..build/builder/S-020-map --branch build/builder/S-020-map` printed "OK: 12 commit(s) checked (1 merge skipped)". timeline.js has 4 hunks from cee6618f.
- **Chromium bench of a no-change minute,** 4× CPU throttling, a new lookup function each minute, last run at load average about 9–14 (earlier runs were noisier):

  | Case | Base median / max (ms) | Head median / max (ms) | Map kept at head |
  |---|---|---|---|
  | 175 stations, 1 lane | 15.4 / 34.8 | 13.7 / 35.2 | yes |
  | 175 stations, 50 lanes | 14.8 / 23.5 | 26.7 / 49.8 | yes |
  | 500 stations, 1 lane | 9.2 / 16.4 | 11.1 / 21.1 | yes |
  | 500 stations, 50 lanes | 11.1 / 19.9 | 27.9 / 38.0 | yes |

  - Base has 0 stations in its DOM, because the map is not on base.
  - Before this fix, head measured 52–74 ms at 175/1 and 121–160 ms at 500/50.
  - The head is still slower than base in the 50-lane cases, but every minute measured is inside the 50 ms budget.
- **Chromium layout check:**
  - Cases: 12 and 3 sprints with long names, at 360×740 and 414×896, light and dark, scrolled to 0 and 600 px.
  - Lane names: 0 overlapping, 0 cut at the edge, 0 under the button, 0 on stations. No sideways scroll.
  - The panel ends above the tab bar (650 < 658 px; 806 < 814 px), its last switch can be reached, and it scrolls itself.
  - The panel's background is opaque: rgb(255,255,255) in light, rgb(28,28,30) in dark.

## 4. What is undone
- **Gate lines and captions, and the words under main and in the window.** No record places a gate on a phase's map, and the merge words belong to the list, so these are not drawn.
- **An event with no recorded time** gets no station. This is now said in a comment (N1).

## 5. Needed outside my lane
- **sandbox.js:** the minute fix depends on its morph skipping children when `_html` is equal. Anyone changing that morph should know this.
- **Design note 7** (it predates this piece): on the real Service-Desk page, the map never meets the list.

## 6. Open questions (for the reviewers)
- Is it acceptable to hide a lane name that has no room? It becomes visible once its lane is in view.
- Is the halo acceptable with --map-card as the stroke, given that colour may be translucent?
- Is the stand-in frame plus fill() design acceptable, or should the reviewers prefer a change to the morph? sandbox.js is out of my scope.

## Housekeeping and identity
- All commits are by builder <builder@agents.invalid>, each ending with the trailers Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-11b, Spec: S-020 and an Outcome line.
- Nothing was amended or force-pushed.
- Pushed with `git push -u origin build/builder/S-020-map`, aeaf4d59..368155fa.
- Stopped my http.server (PID 21328) and the desk-suite run I had started too early (task bjwqzceka).
- Removed the base worktree b-map/base2 and emptied TMPDIR.
- The worktree is /tmp/claude-0/s/370755368728/scratchpad/wt-map; scratch scripts and outputs are in /tmp/claude-0/s/370755368728/scratchpad/b-map.

## Memory
Nothing new worth saving.
