All five items are built on `build/builder/S-020-ahead-map`, head 89334f00: 2 commits on c0c964e4, not pushed. The desk suite has no known failure, and the locked results match the base.

## 1. Changed
Worktree: /tmp/claude-0/s/833008158648/scratchpad/b15
- **src/lib/tl-planmap.js** (new; added to the module list in src/tools/build.mjs): draws the plan-ahead map from Ahead's own model.
- **src/lib/tl-map.js**
  - Turns the card as the "Ahead" divider passes the pointer.
  - Places the window, the pan and the arrow there.
  - Makes the phase pill follow the row at the pointer.
- **src/lib/tl-ahead.js**: each row of Ahead has its own key, and each phase heading an id.
- **src/lib/tl-page.js**: the phase menu has the gates between phases. A phase after the current one goes to its heading in Ahead (TopPills v53).
- **src/public/timeline.js**
  - The pointer marks Ahead's own rows, and its mark is put back after each redraw. Before, a redraw dropped it.
  - Opening a project slides its page in.
- **src/public/timeline.css**: the drawing, the menu, 44 px touch areas and the slide.
- **tests/desk/s020-ahead-map.test.mjs** (new): 11 tests.

src/public/lib is regenerated.

## 2. Why
- **Map (AC52, PlanAheadMap):** it shows done so far to a blue Now, the rings in Ahead's order and the gates, with yours in blue. A project with no plan gets the README's own words. The card keeps the branch map's height, so the list never jumps. It adds no reads.
- **Pill (AC9):** the library settles it.
  - TopPills: "As the list scrolls, the pill follows the phase at the FixedCentre".
  - v54: "the phase pill keeps the current phase (Design) while Ahead's later phases are in view".
  - I built both. A row in no phase leaves the project's own phase showing.
- **Slide (AC9, Motion M4 and v34):**
  - It runs from home or Needs you into a project; Back to home reverses it, from mid-way if it is still moving.
  - The page is fully drawn before it moves, and nothing moves with reduced motion on.
  - It costs browser work: Back took roughly 70 to 135 ms against 45 to 90 ms with no slide. Opening varied too much to tell them apart.
- **Touch (AC17):** menu rows, the summary line and event titles reach 44 px by touch area only.

## 3. Verified
- **Browser, on real records (local clones):** no page errors and no sideways scroll.
  - At 360, 414 and 1280, light and dark: the turned map on Service-Desk, Model-Lab and the operating model.
  - At 360 only: the pill, its menu, the folded map and the touch sizes. My sweep found no control under 44 px on home or Service-Desk's page.
  - The slide at 360 light and 1280 dark, both ways; reversed mid-way at 360.
  - Two minutes of redraws left the pill, the pointed row and the scroll where they were.
- **Desk suite, once, in four parts:** 2,217 tests, 2,215 passed, 1 skipped, 1 failed. The failure was my own CSS selector form. It is fixed, and that file passes.
- **After my later small edits:** I reran only the S-020 desk tests on the final code: 542 tests, 541 passed, 0 failed.
- **Locked files:** 28 files, not S-025's, 272 results, 41 red on both the base and my branch. None differ by name or message. This ran before two small edits (the map's pan, and moving the slide's code), so it was not repeated on 89334f00.
- **Checks:** the build, surface_guard and scope all pass.
- **Joins:** trial merges with orch/P-005-merge-main (bd3bbb17), builder-13 (f60e8bb0) and builder-14 (9bc2d46d) are clean as text. I did not run the joined code.

## 4. Undone
- **Not on record, so not drawn:**
  - a proposed milestone's dotted ring;
  - each phase's percent in the menu;
  - short names written for the map. Plain names are cut to twelve characters, as v56 cuts long ones, with the whole name in the ring's title;
  - the "done, now, next" line on the card. AC52's interim line stays until its record exists.
- **Folded card:** it does not turn at Ahead; it keeps its one line.
- **No slide** when the address opens a sheet or reader over the page, because a sheet is fixed to the screen.

## 5. Needed outside
Nothing.

## 6. Open question
Should the branch map also change to the phase in view? TopPills says the pill follows the phase at the pointer, "and so does the map (MilestoneSelect)". MilestoneSelect says the map "always shows the whole current phase". I left the map on the project's current phase. So beside rows of an earlier phase it still shows the current phase, with no window.

Nothing here came from memory.
