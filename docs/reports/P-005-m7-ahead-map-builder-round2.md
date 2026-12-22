All four points are fixed. The branch map now follows the phase in view. Head is b289ca87 on `build/builder/S-020-ahead-map`, 5 commits on 89334f00, not pushed.

**Changed**
- **Ring names (AC17), ecf0f752 and 77903cf7:**
  - Names lose a leading "The" and are cut only between words.
  - Two names that would read the same each take another word. Model-Lab's M12 and M15 are now "Screening runs on…" and "Screening runs from…".
  - Rings spread apart to fit their names, and gate lines keep clear of them.
- **Slide, 9191ca5d:**
  - A sheet or reader opened mid-slide ends the slide at once.
  - A redraw mid-slide carries on from where it stood.
- **Branch map, fe27f91a:**
  - It follows the phase at the pointer, with the pill, and shows the project's own phase in Ahead.
  - Only the card's map parts are drawn again, and only when the phase changes. Between two rows, nothing changes.
  - No frozen criterion or locked test I ran forbids it.
- **Import line, b289ca87:** one import moved, because the branch had begun to conflict with the sessions branch.

**Three effects to know**
- **Card height:** every phase's map is now as tall as the project's tallest, so the list and pointer never move. Model-Lab's card grows from 172 to 216 px, taking 44 px from the list.
- **Cuts and hidden branches:** these now apply to every phase's rows, not only the current phase's. "Only what was merged" therefore keeps earlier phases' merges, which it used to hide.
- **Folded levels:** with no event in view, the map moves to the pointed level's first station, so the arrow shows. As in v56, there is no window then.

**Verified**
- **Real records at 360, light:**
  - No name overlaps another name or a gate line, across Service-Desk's 4 rings and Model-Lab's 7. The operating model has no plan on record, so it has none.
  - Crossing Model-Lab's Discovery to Design edge in 120 steps of 4 px moved no row out of step. The map was redrawn once, with no long task (over 50 ms) recorded.
  - Pill, map and arrow agreed on phases 1 to 3 of both projects.
  - Fold and unfold worked, and there were no page errors.
  - With the slide held mid-way, a redraw kept its position and About opened on screen.
- **Desk suite on fe27f91a:** 2,221 tests, 2,220 passed, 1 skipped, 0 failed. After the import move I reran only the S-020 tests: 545 of 546 passed, 0 failed.
- **Locked files on fe27f91a:** the same 28 files, not S-025's. 272 results, 41 red, the same as the base by name and message.
- **Build and surface_guard:** both pass.
- **Joins:** trial merges with orch/P-005-merge-main (c042b4b2), marks-weights (e8049c2b) and sessions-rollup (d7ad0d6f) are clean. On the sessions-rollup join, the S-020 desk tests also ran with 0 failures.

**Undone:** I did not recheck these changes in the browser in dark, at 414 or at 1280. I did not run S-025's locked files, so its time limits are untested here.

**Needed outside:** nothing. **Open questions:** none.
