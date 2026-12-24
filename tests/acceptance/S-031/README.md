# S-031: the locked checks

Written by the Check author from specs/S-031.md (frozen 2026-12-24), before any work exists. Run: `node --test tests/acceptance/S-031/`, or one file at a time. They open the real desk in Chromium at 390 by 844, on S-027's sample projects and stand-in for GitHub, with S-030's sample pull requests and five more that overlap, so that two waiting lanes run behind the top buttons.

| File | Holds |
| --- | --- |
| s031-fade.test.mjs | AC1, AC2; `join-test: S-031/J1` |
| s031-screens.test.mjs | AC3 |
| s031-map.test.mjs | AC4's place, room, touch, fold and solid state; AC5's count; `join-test: S-031/J2` |
| s031-checking.test.mjs | AC6, AC7; `join-test: S-031/J3` |
| s031-broken.test.mjs | AC8 |
| s031-glass-lanes, -names, -icons, -foot, -folded, -grey, -pills, -casings | AC4's table of contrast, light and dark |
| checks/S-031/review-rubric.md | what a person looks at: AC5's two recordings, the fade in Safari, VoiceOver, AC9, the library |

Part A's values are held by tests/acceptance/S-028/. With this spec two locked files changed, as it names: s028-glass.test.mjs (the map's card is the one glass under its veil, and counts among the four that blur) and one line of s030-names.test.mjs (a line is read against what lies 3 px from it; the grounds are still gathered 6 px away).

## What the page must go on having

- **The hooks of S-027, S-028 and S-030,** as their READMEs list them: the card `[data-k="tl-map"]`, the maps `[data-k="tl-branch-map"]` and `[data-k="tl-plan-map"]`, a mark `[data-n]`, the filter's `[data-map-panel]` and `[data-map-cut]`, the list `[data-k="tl-list"]`, the page `[data-k="tl-page"]` with `reading` while greyed, the pointer `.tl-centre`, the row at it `.is-centre`, the round button `[data-k="tl-round-now"]`, the pills `.tl-pill` with `.proj` on the project's.
- **The names a person hears:** "Tabs", "…: switch project", "…: go to a phase", the bell's, "Show or hide the map", "Filter the map and the list", "Clear the selected milestone", "Back".
- **The veils are boxes of their own colour:** each is an element or a pseudo-element with the card's colour, partly clear, as its background colour, not a gradient. The first covers the whole card, the second the top row's height.
- **The casings are an `svg` of their own** in the card, before the map's, under an `aria-hidden="true"`, without any of the hooks above. A line's casing has the line's own shape. A name's is its own stroke, 6 px, painted first.
- **The seam for a broken map:** src/public/lib/tl-map.js exports `mapModel` (the lanes) and `mapNode` (the drawing), tl-page.js imports them from there, and they are called on the page, not in a worker. The checks serve that module with one of the two throwing when called.

Everything else is found by what it is or read as drawn.

## How contrast is measured

A kind of word or mark is painted in another colour and photographed again. The points that change are its ink, and the two picture points (1 px) beside them, clear of any other mark, are what it is seen against. So a casing, a disc or the bare glass is judged by what is there. The rows of the list are painted, in turn, as a solid button, an amber row and a red row, right across, and the page goes up by 20 px a step, so each of them passes behind every part of the card. This is harsher than the real list, whose solid button is narrower.

## The proof

`S031_DESK=right` lays s031-standin.mjs over S-028's and S-030's right desks, and the checks should pass; `S031_DESK=<fault>` breaks one thing, and its check should fail. The faults: `never`, `late`, `slowfade`, `nofade`, `noslip`, `bigslip`, `taps`, `hidden`, `backfades`, `motion`, `pillstays`, `menufades`, `sheetshows`, `focusfades`, `mousefades`, `stripstays`, `nostrip`, `thinveil`, `thickveil`, `thintop`, `mapflat`, `contrastglass`, `glassmenu`, `round`, `nodown`, `widehandle`, `underbar`, `panelruns`, `nocasings`, `thincasing`, `nonamecase`, `casingsheard`, `casingslag`, `noring`, `oldarrow`, `greyline`, `blank`, `blankline`, `jumps`, `twice`, `pillchecks`, `plancolour`.

**None of this has been run yet.** The stand-in was written from the frozen plan, the approved mockup and the hooks above, and will need mending when it first meets the desk.

The stand-in can't show a page that stands while its map is broken: today's page draws nothing at all then. So AC8's checks have no right desk to pass on before the build, only today's desk to fail on.

## Read here, not said in so many words

- "At the same moment" as the bar: within 60 ms, the middle of three tries. "A quarter of a second": 170 to 380 ms, as pictures are drawn.
- A mouse pointer "on" an away button is one over the place where it stands.
- The card's words and controls keep 16 px from the sides. The names on the lanes are not held to it: they belong to the lanes, which run on past the sides, and the mockup lets them come to 8 px.
- 20 px of clear page under the card: measured at the start of the list, from the card's foot to the first words.
- The pointer stands within 12 px of the middle of the list's window, and at the same distance from it in every state.
- The desk's own scroll in a finger's glide is a jump begun just after a short scroll: a read that moves the page by itself in the same moment can't be timed.

## Not covered here

- The bounce past the page's ends, which Chromium does not draw: a push past the end that moves nothing stands in for it.
- Safari's own drawing of a fading glass, and how smoothly the iPhone scrolls: the rubric.
- "A fault in the list itself still shows as today": there is no seam for it.
