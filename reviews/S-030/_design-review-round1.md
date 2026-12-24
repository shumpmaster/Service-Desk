Verdict: FAIL
Outcome: S-030 at 6fc327e5 looks like the picture the owner approved and works on the real list, but two small things must be mended first: a pull request's number is too pale in light mode, and a branch's name can stay on the map after its line has gone.

This change gives each pull request its own line on the branch map. On Service-Desk's real list the lines, curves, merges, arrow, chip and switches are clear in light and dark, from 360 to 414 px. Both faults are in how names are drawn. Neither needs a new design.

## Blocking

**B1. The number after a lane's name is too pale in light mode (part A, item 10: text at least 4.5 to 1).**
- "#619", and the words "open", "draft" and "closed", are 11 px text in #6b6d71 (`timeline.css:744`, `.lb .cd`).
- Where the window lies over the chosen milestone, I measured 4.22 to 1 against the name's pale edge and 3.80 against the tint beside it. That is how a reader usually sees it, as M7 is chosen when the page opens.
- On the milestone's tint alone it is 4.6 against the edge and 4.3 beside it. Dark mode passes (4.57 or more).
- This is new. Before, the number had the words' own colour, and the approved picture draws it in #46484d, about 8 to 1.
- AC3 allows 3 to 1 for the lines, not for text. It says only "in grey" for the number. The library's `text-2-on-field` (#5a5c60) would give 5.46 at the same spot.

**B2. A name stays on the map after its line has left it (AC1: "A project with no plan keeps its map, but for AC2"; item 6, every project).**
- On Personal-Org-Operating-Model at 360 px, 17 of 60 scroll positions showed a name over empty space. Examples are "build/tools-bu…" with its branch ending 28 to 32 px left of the map, and "claude/c…" with its branch 65 px left. It reads as a branch that runs there.
- `placeLabels` (`tl-map.js:776`) keeps room for the whole name past the lane's end. Its own comment says a name "whose lane is out of sight" is not drawn. In the code at f070f46a the same case gives no name.
- Service-Desk showed none in 120 positions at 390 px, but a short lane there goes through the same rule.

## Non-blocking

- **N1. "List all 180 branches" throws the panel back to its top** (nearest: item 15, keeping the scroll position).
  - At 375 by 667 the panel went from 528 px down to 0. On a 360 by 640 screen the owner would see only the cuts, with nothing to show that the tap worked.
  - A switch tapped deep in the long list also moved the panel, from 2500 to 2327. The next tap at the same spot would hit a different branch.
  - From reading the code, the redraw behind this was already there, but the long list makes it matter. I would mend it with B1 and B2.
- **N2. In the long list a number sits as close to the next title as to its own.** Some rows are hard to tell apart. The spacing is not new; 180 rows make it show.
- **N3. A curve still passes behind some names** ("#318", "Handoff part 8 of t…"). The approved picture does the same, and the names can be read.

## What I looked at

I used the real Service-Desk list (180 lanes) over the GitHub stand-in, in one browser, plus the two sample projects.

| Asked | Seen |
| --- | --- |
| Lanes, merges | Lines are 2 px and main is 3. Merges into main sit on main, and the lane curves down to them. Inner merges sit on lanes. #621 and #594 say "open", #573 says "closed", and none of them comes down. |
| Line contrast, light | 4.9 on the card, 4.3 on the milestone's tint, 3.8 on both tints. Dark is 4.6 at worst. |
| Names | None lay over another in 160 positions across the four widths. The title shortens first and the number goes last. Whole titles are in the switches and in each name's title. |
| The arrow | It points up under a lane's mark and down above main's. Its box overlaps the box of the name below by 1 px at a few places. Enlarged, it touches no letter. |
| Chip and Needs you bar | The chip and its × stand at the left, beside "main". No control lies under the bar at 360 by 640, 375 by 667, 390 by 844 or 414 by 896. I looked at 375 by 667 with both showing, and it is clear. |
| Height | 278 px in Build, and the same in Discovery. The card ends at 418 px. At 360 by 640 about one row of the list is readable above the tab bar; at 390 by 844 there are two or three. That is the owner's answer A. |
| Folding | The handle folds the map to one line and back. |
| Filter | It lists Main, the lanes on screen and any branch switched off. "List all" brings the rest, newest first, and closing the panel shortens it again. Every control I measured in the panel is at least 44 px. "299 more pull requests belong to no milestone" shows. |
| Cuts and switches | "Only what was merged" keeps inner merges. Main off hides only what sits on main. |
| Greyed, then confirmed | The greyed map is already 278 px. In the draw that ends the grey, the row being read stayed on the same pixel (309). |
| Few or no lanes | Model-Lab's map (main only) and the no-plan project's map (238 px) draw well, but for B2. The past line at Ahead takes main's grey. |
| Sideways scroll, page errors | None. |

The builder's 16 checks passed, and so did all 26 locked S-030 checks from the check author's branch, run on my copy. Neither set catches B1 or B2.

**Not checked:** a real iPhone, times (as told), an open draft on the real list, and a map growing by a row as the grey ends on the real list, since it was already at full height. The locked checks cover the growing.

## The library text (section 6)

Mostly right. Please correct:
1. **BranchMap, "its number in grey":** name the grey once B1 is mended.
2. **BranchMap, projects with no plan:** say they keep their branch names (v50). As written, every lane is named by a title.
3. **Colour notes:** `map-lane`, `map-main` and `map-dot` in `tokens.json` still say "3 wide", "4 wide" and "small dot" on the branch map. That will no longer be true, and section 6 leaves them out.
4. **BranchToggle, "List all 172 branches":** the count changes (180 today), so write "List all N branches". Add that closing the panel brings back the short list.

## Open questions

None for the owner.

---

Verdict: PASS
Outcome: S-032's trial page at ed5866c6 is clear and readable, and nothing on it is cut. One screenshot will hold the answer but not all three tries.

I opened it at 393 by 852 in light and dark, at 360 by 640, and at 393 by 660, which is about what Safari leaves on screen. A stand-in gave the desk's answers.

- **The three answers** each come in large dark words under the button: "Yes. Your phone can read the list while it is still arriving", "No. Your phone could only read it once all of it had come", and "Too fast to tell. Try again on a weaker signal".
- **Failures** are in amber and say what to do next. I saw no list, sign-in run out, GitHub's limit, answer 503 and a dropped connection.
- **While it runs** it says "Try 1 of 3…" and the button greys.
- The button is 140 by 48 px. Nothing scrolls sideways, and there were no page errors.

**Non-blocking (criterion: "sends a screenshot of"):** with all three tries the page is about 1,030 px tall. A screenshot at the top holds the answer, the first try and part of the second. If the times of all three matter, ask the owner for a second screenshot after scrolling down, or put the tries closer together.

**Not checked:** a real iPhone, larger text, and the 90-second limit's message.

---

I changed nothing in any repository. My copies and pictures are in scratch/dr34 and can be deleted. The browsers I started are closed.
