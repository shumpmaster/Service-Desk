# S-031: the locked checks

Written by the Check author from specs/S-031.md (frozen 2026-12-24), before any work exists. Run: `node --test tests/acceptance/S-031/`, or one file at a time. They open the real desk in Chromium at 390 by 844, on S-027's sample projects and stand-in for GitHub, with S-030's sample pull requests and three more that overlap, two of them waiting, so that the map has five rows of lanes and the uppermost runs behind the top buttons.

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
- **"main" is a word of the card,** in the page or in the map's drawing, either way: it is found by reading "main" and nothing more.
- **The seam for a broken map:** src/public/lib/tl-map.js exports `mapBase` (the lanes), `mapModel` (what the card shows of them) and `mapNode` (the drawing, the plan's map included); tl-page.js imports the three from there, and they are called on the page, not in a worker. The checks serve that module with one of the three throwing when called.

Everything else is found by what it is or read as drawn.

## How contrast is measured

A kind of word or mark is painted in another colour and photographed again. The points that change are its ink, and the two picture points (1 px) beside them, clear of any other mark, are what it is seen against. So a casing, a disc or the bare glass is judged by what is there. The rows of the list are painted, in turn, as a solid button, an amber row and a red row, right across, and the page goes up by 20 px a step, so each of them passes behind every part of the card. This is harsher than the real list, whose solid button is narrower.

Left out, as no reader would see them: the dots of a shortened name's "…" and of a "·", because Chromium leaves a hole in a wide edge beside a dot so small, and up to four device pixels round any one word or mark. A reading counts as low only when a second look, 0.4 s later, finds it again. A mark or name drawn faint while no filter is on fails. A dot that pulses is stopped and read in its full colour. The window's own thin edge counts as a mark where a line crosses it, not as the line's ground.

## The proof

`S031_DESK=right` lays s031-standin.mjs over a desk on which S-028 and S-030 are built, and the checks should pass; `S031_DESK=other` is a second right desk, which makes other choices the plan leaves open (below), and the glass files should pass on it too; `S031_DESK=<fault>` breaks one thing, and its check should fail. The faults: `never`, `late`, `slowfade`, `nofade`, `noslip`, `bigslip`, `taps`, `hidden`, `backfades`, `motion`, `pillstays`, `menufades`, `sheetshows`, `focusfades`, `mousefades`, `stripstays`, `nostrip`, `thinveil`, `thickveil`, `thintop`, `mapflat`, `contrastglass`, `glassmenu`, `round`, `nodown`, `widehandle`, `underbar`, `panelruns`, `nocasings`, `thincasing`, `fullcase`, `mainbare`, `nameup`, `namesmeet`, `pointerslips`, `rowgoes`, `rowtaps`, `redrawn`, `nonamecase`, `casingsheard`, `casingslag`, `noring`, `oldarrow`, `greyline`, `blank`, `blankline`, `jumps`, `twice`, `pillchecks`, `plancolour`, `selfscroll`, `nobar`, `thinedge`, `dimname`, `emptyline`, `noclose`, `closescrolls`, `bigcover`, `longline`, `deadline`, `lateplain`.

Run on the joined desk of S-028 and S-030 (0ed69e87) on 24 December. With the right stand-in every file but s031-broken passes whole, and each fault turns its own check red. s031-broken is red on that desk without a stand-in, for its own reason: where the map can't be drawn the page says "Can't show the desk" and shows nothing else.

The pointer's place is held to the pixel. The page rounds the middle of the list's window, read from drawn edges, so a tab bar measured a hair off its place in the middle of its slip can move the pointer by one pixel. The page must read the places as they are when shown.

The stand-in can't show a page that stands while its map is broken: today's page draws nothing at all then. So AC8's checks have no right desk to pass on before the build, only today's desk to fail on.

The stand-in says only what the page itself says at that moment, moved to the card's row, so a check that asks for words too early fails on it too. Where a check waits for an answer that must arrive, the page's clock runs at 5 times, not 20: at 20 the page's 30 s limit on a read is 1.5 s, which a busy machine misses. Making a desk stops the test's own process, which also answers the page's reads, for seconds; so files that make one in each case (s031-broken, s031-checking, s031-glass-foot, s031-glass-grey) run their cases one at a time, and s031-fade draws one page at a time. A check that only needs the desk to be checking takes the slow connection's words too, which rightly come after 15 s.

## Open to the build

- **The ring round an amber or red dot** may be a stroke, border, outline or unblurred shadow, or on the map a circle of its own.
- **The casing of the plan's dashed lines, and of a dot or icon,** may be 2.5 to 3 px a side; a lane's is 2.5, the chosen milestone's dashed edge 3. An outline in the card's own colour round a mark is no part of the mark.
- **A milestone's code inside its ring** may stand in ink with no casing.

`right` and `other` differ in each of these.

## Read here, not said in so many words

- While the project can't be read, the row reads "Can't read since <time> · tap for what to do" with the red dot, and below 380 px "Can't read since <time>" (L-0195, S-020 AC16 and AC17); the time is that of the last whole read, and the line still opens About this project.
- The page ends a read after 30 s and then rightly shows other words and colours, so what is looked at while a read is held is looked at with the page's clock at a tenth, and s031-glass-grey begins a check for each of its four parts.
- The filter's panel has a close button, 44 by 44 px to a finger, that stays while the panel scrolls; closed by it, the focus is on the filter button (L-0196).
- A fade is timed from the picture before it to the first one after it, so two pictures' length is allowed on top of 380 ms, up to 150 ms.
- "At the same moment" as the bar: within 60 ms, the middle of three tries. "A quarter of a second": 170 to 380 ms, as pictures are drawn.
- A mouse pointer "on" an away button is one over the place where it stands.
- The card's words and controls keep 16 px from the sides. The names on the lanes, and "main", are not held to it: they belong to the lanes, which run on past the sides, and the mockup has them at 8 px. "main" is held to those 8 px, and to a casing of 3 px like any name.
- 20 px of clear page under the card: at the start of the list, from the card's foot to the first words; at its end, at Now, from the card's foot to the last row, which stands at the pointer then. Where a tall row stands at the pointer its upper part passes under the card, as rows do, so no other place at the end can be measured.
- Folding keeps the row that was at the pointer where it stands. The pointer itself moves, as the list's window grows, so another row may then be at it.
- The name of a lane behind the top row starts just below the buttons' edge: 16 px down, not the plan's 12, where the buttons' shadow greys its number to 4.24 to 1. It ends up to 22 px under its line (L-0179). The next lane's name stands at the same height then, so where the two come to one place they are shortened by AC4's rule.
- With a slow connection the card's row says it is slow and that the desk is still trying (S-027 AC3's words), at 15 seconds without an answer.
- The page's top shows the buttons within 0.9 s of reaching it: S-028's bar is full once the page rests there.
- A scroll the owner didn't make is one that no touch, wheel or key began. S-028's bar draws back on it; the buttons may not.
- The pointer stands within 12 px of the middle of the list's window, and at the same distance from it in every state but one: when a later read makes the map taller, the pointer keeps its line, with the same row at it, until the owner scrolls (S-030 AC4, S-027 AC2).
- More (`#/t/more`) opens no sheet on the sample desk today, only the tab bar on an empty page, so nothing stands behind it to hold; if it has one, it is checked as the others are.
- The desk's own scroll in a finger's glide is a jump begun just after a short scroll: a read that moves the page by itself in the same moment can't be timed.

## Not covered here

- **A dot that waits, and Now's mark, as the page's own data draws them on the lanes.** The desk draws neither for any event of the sample: an open pull request the list calls "Waiting for your decision" is a plain grey dot on the map. So the checks give plain dots the page's own classes for them, `wait` and `now`, on `[data-n]`, and read the colours the drawing then has. The page must go on having these two classes.
- **The planned rings on the branch map, and their names.** They are drawn only for a phase that holds no event with a time, and the map shows the phase that holds the newest such event, so that phase always has a mark. Five plans, a gate and a list whose times could not be read were tried on the sample desk, and none drew a ring. The rubric has a line (S31-11), and the Builder holds the ring's colour and its names in a desk test on the drawing itself (`branchSvg`). The rings of the plan's own map, below Now, are checked here.
- The bounce past the page's ends, which Chromium does not draw: a push past the end that moves nothing stands in for it.
- Safari's own drawing of a fading glass, and how smoothly the iPhone scrolls: the rubric.
- "A fault in the list itself still shows as today": there is no seam for it.
