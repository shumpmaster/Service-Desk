Verdict: FAIL
Outcome: The glass map, the fading buttons and the greyed map look as the owner approved, in light and dark. Three small faults block. The open filter panel covers its own button, so nothing visible closes it. The small arrow at the foot of the map is too faint. At larger text sizes the milestone's tag covers the start of the checking line.

I judged 5d22d34b. While I worked, the branch moved to 1e14bdbd, which has mended checks and two small product fixes. I ran eight of its check files on a copy. It doesn't change the code behind B1, B2 or B3, so all three stand there too.

Pictures are in scratch/dr34/out31/.

## Blocking

**B1. The filter panel covers its own button, and it has no close control.** (Checklist 15: a visible close control on every sheet and bubble. Library, MapFilter README line 6: "The panel opens under the button".)
- **Size:** at 440, on the sample, the button stands at 278 to 322 px and the panel covers 58 to 866 px. None of the button can be seen or touched.
- **A second tap** where the button was leaves the panel open. I saw this at 440 and 360 on the sample, and at 440 and 390 on the real list, where the finger lands on the panel's note.
- **What does close it:** a tap outside, Escape, or picking a cut. Nothing on the screen says so, and the branch switches don't close it.
- **New with this change:** on main the panel opens 38 px down, below the 30 px button. Here the button moved to the foot and the panel now starts at the top (src/public/timeline.css:840).
- **The spec allows part of this:** AC4 lets the panel open over the map and the list, but says nothing about hiding its only visible close.
- **Pictures:** b440l-filter.png, b360l-filter.png, f440-open.png, f440-second.png, f390-open.png

**B2. The small arrow at the foot is grey, not ink.** (AC4: "The filter's icon, the handle and the small arrow are ink", every mark 3 to 1.)
- **Colour on the page:** `rgb(126,128,132)` in light and `rgb(142,142,147)` in dark. The filter's icon beside it is ink in both.
- **Contrast:** the locked icon check reads as low as 1.68 to 1 in light and 2.05 in dark, with a solid button, amber or red passing behind. It fails in both modes at 1e14bdbd.
- **Cause:** `.tl-mrow .cv` (timeline.css:766) sets ink, but `.tl-sum .cv` (:916) has equal weight, comes later and wins.
- **Picture:** z5.png (light above, dark below)

**B3. At larger text the milestone's tag lies over the words in the row.** (AC6: "At a larger text size the line may grow, once"; AC4: every word stays readable.)
- **What happens:** the line grows upwards, but the tag stays 66 px from the card's foot (timeline.css:868). With no connection at 135%, "Checking" is mostly hidden behind "3.2 M2".
- **At ordinary size nothing overlaps,** at 440, 390, 375 or 360.

How far the tag reaches down over the words, on the real list with the words put in by me:

| Text size | "Checking…, no connection", longest project name, at 440 | The same at 360 | "Can't read since…" at 440 |
|---|---|---|---|
| 100% | 0 px | 0 px | 0 px |
| 115% | 4 px | 20 px | 0 px |
| 125% | 10 px | 27 px | 1 px |
| 135% | 14 px | 33 px | 5 px |

- **Pictures:** z4.png (close up, sample page with no connection), d440-135-off.png

## Your question: is the Builder's order in the card's line right?
Yes.
- **An ordinary list:** a failed read says "Can't read since…". It also stayed when I then cut the connection.
- **A ready-made list:** its own reason comes first (can't check for withdrawal, pull requests can't be read, no connection). That reason explains why the list is still grey, and the block above still says "Can't read since…". I judged this part from the code, not on the screen.
- L-0195 sets the words, not this order, so nothing in it is broken.

## What I looked at

| Part | Seen | Pictures |
|---|---|---|
| Names in the top lanes, real list, 440, 390 and 360 | Just below the buttons, clear, number always kept | t440.png, t390.png, t360.png |
| Glass over the real list's rows | Lines and names stay clear; like the mockup | s440l.png, s440d.png, mock.png |
| Glass over amber, red and solid buttons (sample) | Everything passes but B2's arrow | S-a440l-1.png, S-a440d-1.png, el-solid.png |
| Greyed map while checking | Map, lanes and names stay; card height unchanged; pill keeps its phase | S-a440l-2.png, S-small.png |
| Folded map | Readable, also while checking and when it can't be read | S-b2.png, S-b5.png |
| Plan below Now | Full colour at rest, grey while checking and after a failed read | S-b3.png |
| "Can't read since…" | Red dot. Two lines at 440 inside the 44 px row | S-b2.png, S-b3.png |
| "Can't show the map" | The list and the rest work; card slim | S-b3.png, S-b5.png |
| Row left out ("can't show the desk") | Card 44 px shorter, nothing overlaps. I removed the row by hand | el-norow.png, ed-norow.png |
| Home, Needs you, a page with no map | Whole, buttons fade the same way | S-b1.png, S-b4.png |
| Reduced motion | Buttons go at once, no slip | ed-rm.png |
| Reduced transparency | Card solid | el-solid.png, ed-solid.png |

No sideways scroll and no page errors in anything I opened.

## Locked checks at 1e14bdbd
**Pass:** fade, broken map, casings, foot, screens.

**Fail:**
- **s031-glass-icons:** B2, a real fault.
- **s031-glass-grey:** most likely the check. It holds a read open for longer than the page's 30 s limit. The page then rightly says "Can't read since…" and the map gets its colour back. I timed this: names were grey until 25 s and coloured at 30 s.
- **s031-checking, "can't be read", at 360 px:** the check wants the long line, but the page shows "Can't read since 12:02 pm". S-020 AC16 allows that short form. This is the check author's to settle; I don't hold it against the build.

My earlier run on 5d22d34b had more failures. I count only the ones above, because the checks were mended since.

## Non-blocking
- **N1. Library (rubric S31-10):** the branch I reviewed has no library change. "Design library 76" is a separate commit, 7701bc95, which I did not review. Its MapFilter page should say where the panel now opens once B1 is mended.
- **N2. Tall maps on short phones:** in my copy of the real list, the tallest phase makes a 464 px card, which leaves little list on a 360 by 640 screen. The map has no height cap by ruling (L-0099), and the card is 74 px shorter than before.

## Not checked
- **A real iPhone.** Chromium stood in for it, and larger text was simulated by scaling text only. The owner's iPhone may enlarge text differently, so B3's exact sizes may differ there.
- **More contrast** by eye.
- **On screen:** a ready-made list's "As of…" lines at ordinary size, and a first open with nothing read. For these I have only the locked checks.
- **At 1e14bdbd:** the folded, lanes, names, pills and map check files, and the desk tests. On 5d22d34b the first four and the main map file passed.
- **The two product fixes in c4e54043** by eye. I read the code, and the broken-map check passes.

## Open questions
None for the owner. For the check author: the 360 px short form above.

I changed nothing in any repository. My browsers and runs are ended. My scratch is scratch/dr34 and can be deleted once the pictures are filed.
