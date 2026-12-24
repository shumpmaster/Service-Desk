Verdict: PASS
Outcome: S-030 at 8756beaf draws each pull request as its own line on the branch map, as in the picture the owner approved. Both faults that failed 6fc327e5 are mended, and I found nothing that blocks.

I judged it on Service-Desk's real list (180 lanes) over the GitHub stand-in, plus the two sample projects, from 360 to 414 px, in light and dark. The lines, merges, names, arrow, chip and filter are clear at every size.

## Blocking

None.

## The earlier points, looked at again

| Point | Now |
| --- | --- |
| **B1. The number and "open", "draft", "closed" were too pale** (item 10) | Mended. Where the window lies over the chosen milestone, light measures 5.46 to 1 against the name's pale edge and 4.91 against the tint beside it. It was 4.22 and 3.80. Dark is 4.73 and 4.57. |
| **B2. A name stayed after its line had left** (AC1, item 6) | Mended. In the same 60 positions on Personal-Org-Operating-Model at 360 px, no name was left alone at the left (it was 17) and none at the right. The same holds in 140 positions on Service-Desk at 360 and 414 px. |
| **N1. The filter panel jumped** | Mended. "List all 180 branches" leaves the panel where it was (566 before and after at 375 by 667, 468 at 360 by 640), and the newest branches appear right there. A switch tapped at 2500 leaves it at 2500. |
| **N2. A number sat too close to the next title** | Mended. A number touches its own title and stands 12 px from the next. |

**A short lane's name running on past the lane's end does not read as wrong.** The name starts over the lane's first mark, so it is plain which line it belongs to. The approved picture's names work the same way. At the left edge a name can stand over half a dot until that dot goes. That is brief and still true, so I would keep it.

## Everything else

| Asked | Seen |
| --- | --- |
| Lanes and merges | Lanes are 2 px and main is 3. Merges into main sit on main and the lane curves down to them. Inner merges sit on lanes. Open and closed ones carry GitHub's word and do not come down. |
| Line contrast | Light: 4.9 to 1 on the card, 4.3 on the milestone's tint, 3.8 on both tints. Dark is 4.6 at worst. The rule is 3. |
| Names | None lies over another. The title shortens first and the number goes last. |
| The arrow | It points up under a lane's mark and down above main's. Enlarged where it comes closest to a name, it touches no letter. |
| Chip and Needs you bar | The chip and its × stand at the left, beside "main". No control lies under the bar at any size, including 375 by 667 with both showing. |
| Height | 278 px in Build. At 360 by 640 about one row of the list is readable, and two or three at 390 by 844, as the owner's answer A accepts. |
| Folding | The handle folds the map to one line and back. |
| Filter | It lists Main, the lanes on screen and any branch switched off. "Only what was merged" keeps the inner merges. |
| Greyed, then confirmed | The map is 278 px in both. The row being read stayed on the same pixel. |
| Few or no lanes | Model-Lab (main only) and the project with no plan both draw well. |
| Sideways scroll, page errors | No sideways scroll and no page errors. |

## Non-blocking

- **One locked check can fail on a busy machine.** The first part of `s030-switches.test.mjs` failed in two of three runs at 8756beaf and passed in one. On 6fc327e5 it passed both times.
  - The panel opens with Main alone and adds the lanes on screen a moment later. The check waits a fixed 300 ms.
  - In six openings of each version the lanes always came, in 59 to 213 ms, and the new version was no slower. I read it as the machine's load, not the mend.
  - The check author should make it wait for the switches instead, or it may turn the full run red.
- **A curve still passes behind some names.** The approved picture does the same, and they can be read.

The other 22 locked S-030 checks pass, and so do the Builder's 19 in `s030-lanes`.

**Not checked:** a real iPhone, times (as told), an open draft on the real list, and a map growing by a row as the grey ends on the real list. The locked checks cover the growing.

## The library text

It is right now, but for one point in two places. BranchMap says dots are "on main in `ink-dot`", and `map-dot` in `tokens.json` says "or ink-dot on main". In a project with a plan, only a **merge** on main is `ink-dot`. On Service-Desk, 126 other marks on main are `text-2-on-field`, as AC3 asks. In a project with no plan, every ordinary mark on main's line is `ink-dot`. Please write "and `ink-dot` for a merge on main (for every mark on main where there is no plan)".

## Open questions

None for the owner.

**To know:** the file you pointed me to for section 6 also holds the Builder's own summary, which my role should not see. I read the whole file before testing. The measurements above are my own. Next time, please give me the library text in a file of its own.

---

**S-030 at 0ed69e87, a second look**

Verdict: PASS
Outcome: S-030 at 0ed69e87 still passes: in dark, a pull request's number stays a quiet second word beside its name, and the filter panel opens at its top again.

- **The number in dark.** I looked at it on Service-Desk's real list at 360 and 390 px.
  - The name is semibold in #bdbdc3 and the number is regular in #a7a7ad. The name still reads first at every height I saw, up to a name in the fourth row, under both the window and the chosen milestone's tint.
  - At the very top of that tint, where the card is lightest, the number now measures 5.31 to 1, and the name 6.80. The old grey was 4.44 there, just under the 4.5 the checklist asks (item 10). **My earlier 4.57 was measured lower down and missed this.** The change is right.
  - Light has not changed: 5.46 to 1 against the name's pale edge and 4.91 beside it.
- **The filter panel.** Scrolled to 400, closed and opened again, it stood at 0. "List all" and a switch deep in the list still leave it where it was (566 and 2500).
- **Not checked in a browser:** the panel on another project. From the code it opens at its top there too.
- **The library text needs one more line.** It still gives the number `text-2-on-field`. In dark it is now #a7a7ad.

---

**The glass map's trial page (S-031)**

Verdict: PASS
Outcome: The glass map's trial page at d365e70e is ready for the owner: the chip now stands beside "main" and reads clearly, the steps are always one tap away, and nothing is cut.

I opened it at 393 by 852 and 360 by 640 in light and dark, and at 393 by 660 in light, against the approved mockup (docs/design/mockups/fading-buttons.html). This replaces my FAIL at 979e8a20.

## Blocking

None.

## The earlier points

| Point | Now |
| --- | --- |
| **B1. The chip stood on main's line** (S-031 AC4, item 10) | Mended. "main", "3.2 M3" and the × stand in one row under the line, on one solid ground. No mark lies under the × at any place I scrolled to, in light or dark. Its touch area is 44 by 44 px and ends where the row below begins. |
| **The steps were hard to get back to** | Mended. A "Steps" button stands above "Glass" and "Count". It opens the steps, and it rests during a count. |
| **Steps 3 and 4 were inexact** | Mended. Both now say what to tap and what the button should read. |
| **Step 4's two questions had to be remembered** | Mended. They stand on the result once both versions are counted. |

## The page as a whole

- **Can the owner do it alone, in about three minutes?** Yes, in my judgement. The five steps fit one screen at 360 by 640, and every count gave a result.
- **Which version is on?** It is plain: "Glass" on a plain button, "Solid" on a filled one. The result names it too.
- **The frame rate** reads clearly: "Glass: 0.3 in 100 frames late, at 60 frames a second", with both versions together after the second count.
- **The glass** matches the mockup in light and dark. The icons' pale edges now go all the way round, and Now's mark has its ring.
- **The fading** is as drawn: away on scrolling down, back on scrolling up or stopping, with a 12 px slip.
- **Nothing is cut** and nothing scrolls sideways. The trial's own buttons are at least 44 px. There were no page errors.

## Non-blocking, for S-031's build

- **In the top lane a name can touch its own mark (S-031 AC4: a name stands "clear of its own marks").** At 360 px, "#133 Open" starts right under its first icon and laps its lower edge. Both can still be read, and it doesn't affect what the trial asks.

## Not checked

- **A real iPhone:** whether the buttons flash, and the strip by the clock. Those are the owner's own two questions.
- **The late-frame and frame-rate figures** as a measure, as my machine was shared.
- **The sentence shown when one version draws fewer frames.** Both ran at 60 here, so it never came up.
- **Reduced motion, reduced transparency and larger text.**

## Open questions

None for the owner.

I changed nothing in any repository. The browsers I started are closed.
