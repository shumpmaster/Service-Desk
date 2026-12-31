# S-056's locked checks

A pull request's number and a card's heading stay grey until everything is checked. By the Check author, from specs/S-056.md (frozen 2026-12-31), before the build. Run: `node --test tests/acceptance/S-056/`. One browser, a minute and a half to two minutes.

| s056-page.test.mjs | What it holds | At f8c738a6 |
| --- | --- | --- |
| AC1, to the end | Half checked, every number on a row and every heading has the grey, on and over checked rows too. Every frame drawn is looked at: all have it while "Show" has it, none once it hasn't. What stands in the same place before and after has the same size, and so has its row | **red:** #613, #640 and #641 on checked rows; the headings of #613, #661 and #662 |
| AC1, a new push | All go grey again, and plain together at the end, in every frame | green, a guard: a push turns every step grey, so its number too |
| AC1, it can be read, light and dark | The grey, and 4.5:1 or more on each ground the sample has, the coloured one of a row that waits and the one at the pointer among them | **red**, both, for the grey; no contrast is too low |
| S-055 AC1, as changed | A review, still being checked, that stands on its pull request's card gets the number when the map's filter leaves it alone, and loses it when all is back. The circle stands right each time | green, a guard: that already works |

**The grey** is the colour that the word "Show" has at that moment on a fold's line, not one written here. **A heading's own number** has it at all times, so it isn't asked for. **The blue row at the pointer** has inks of its own; of it only the contrast is asked.

**What is held elsewhere.** AC2: S-038/s038-number, and the row's words through S-038/s038-desk.mjs. AC3: S-038/s038-sheet, unchanged. That a heading is grey to the end: S-038/s038-page too.

**Not held here:** 320 px and large text (the Design reviewer's, by the brief), and red grounds, as the sample has no failed row with a number.

**The sample** is S-038's, with two verdicts on #613 and thirteen open pull requests, #661 to #673, each with its branch's row and its own on one card. The first two are checked early. The job doesn't name the others, so they stay grey. #665 has a review filed in the second it was opened, so the list puts it right under its own row.

**By name in the page:** `.prn` the number on a row, `.tl-chd` a heading, `data-map-cut` a filter's button, `cd` a row of a card, `data-checked`, `is-centre`, `data-roll`.

**The proof.** All five are green on S-038's stand-in page, on main's code from before the build (7ecd6fdf): `S038_MAKER=<…/S-038/s038-standin-maker.mjs> S038_FAULT=page S038_PAGE=right`. The first turns red with `heads` (a heading goes plain with its pull request's row), `first` (with its card's first row) and `numbers` (a checked row's number goes plain with the row). Each run also plants its own faults in what was read: one number or heading plain too early, grey for good, or of another size, a draw that comes too early or too late, and a circle left where it was.
