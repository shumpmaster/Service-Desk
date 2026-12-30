Verdict: FAIL

This is the first browser part, on 2fb64f5e. Most of it holds up. The newest steps lose their grey, the rest follow, and at ordinary text sizes the row you are reading does not move. Two things fail on their own. A checked commit looks almost the same as an unchecked one, and grey is the only visible sign on any row. The line "back to 23 December" also gives the wrong day: checked steps from 22 December stand right there. The other mends you listed (put-right line, screen reader, card heading) wait for the new head.

I used the real records and this branch's own maker, with Chromium at 390 wide unless I say otherwise. Judge no timings from this.

## Blocking

**1. Checked and unchecked commits look alike (checklist 13, colour alone).**
- I opened the changes folded into step 6848. Commit 6846 is unchecked and 6847, right below it, is checked.
- Both titles have the same colour: rgb(90,92,96) in light, rgb(152,152,159) in dark. Only the small icon differs, at 55% strength against full.
- The top line says "Those in grey are still being checked", so it is untrue of a checked commit, whose title is also grey.
- On other rows the title colour does differ, but only the colour. "Older steps are still being checked" marks the boundary, yet it can't help with an unchecked step among checked ones, as 6846 is.
- In this sample all the commits concerned sit behind "Show". No checked commit stood in the open list.

*Smallest answer I recommend:* a 14 px dashed circle just left of the time, on unchecked steps only. It goes when the step is checked.
- Contrast is 6.25:1 in light and 7.33:1 in dark on the page's ground. I did not compute it on the blue row under the pointer.
- I tried a ring round the icon first. It collides with the filled merge icons.
- Placed in the text line, it changed the height of 1 of 21 marked rows at 360, and 1 of 21 at 320 with large text (none at 390 or 414). The Builder should place it so it takes no room, or rows will shift when it goes.
- I drew it only in my test browser.

**2. The day in the top line is in UTC (checklist 20, America/Chicago).**
- The line says "back to 23 December", while the oldest checked row reads "22 Dec, 6:09 pm".
- Cause: `src/public/lib/tl-page.js:1691`, `longDay` uses `timeZone: 'UTC'`. The check author's stand-in page (`s038-standin-page.mjs:35`) uses America/Chicago. The locked check at `s038-page.test.mjs:22` expects "6 December"; I did not run it with the zone changed.

## What I saw, by item

- **1, the two states:** seen in Service-Desk, light and dark, and at 320 with large text in light. On the map, checked dots on main are clearly darker; dots on branches barely differ. Model-Lab and Personal-Org-Operating-Model are not cut by the maker today, as they weigh too little. They go from all grey to all checked in one draw, and I saw no half-checked state there.
- **3, a push during the check:** all rows went grey and the line became "As of 12:53 pm, checking for anything newer". About 3 seconds later the checked rows were back, with the new step. No row on screen moved. Nothing says why it turned grey again. One push tried, from an older step.
- **4, jumps, frame by frame:** no row moved by more than 2 px at either end of the grey, on an older step, a folded line or an unchecked step far up. At Now the row at the pointer held, and only "Ahead" below it moved 16 px at the last end. The same held at 360, at Now and on an older step.
  - At 320 with large text, at Now, the longer top line grows the card. The Now line moves 21 px down, then 26 px up at the end, together with the pointer. An older step does not move.
- **5, focus and what is open:** focus on a title link, on "Show" and on a milestone heading survived both draws. An opened "Show" stayed open with its 11 changes. An open card kept its height and the first 520 letters of its words, which I compared.
- **6, with S-049:** the ring sits on the right dot for a checked step (3.3.1638) and an unchecked one (3.4.2). "Not on this map" works in both states. The "Fold" bar shows. Opening and folding 4.1 while half was grey worked, and it stayed folded through the last draw.
- **8, the portfolio's page:** the same words as on main after 14 seconds, and the two pictures look the same. Both were still checking.

## Not blocking

- At 320 with large text, the 21 and 26 px moves at Now (above).
- The slow-connection sentence makes the top line four lines long at 390. It fits, and the card grows a little.
- At 320 with large text the count badges clip their "2". I did not compare this with main.

## Not checked

- Items 2 and 7, which wait for the new head.
- The half-checked state in the other two projects.
- Keyboard focus inside an open card: my click was scripted, so focus never entered it.
- Milestones left open, whose steps wait until all the grey is gone.
- In one run a row away from the pointer moved 219 px about a second before the last draw, just after my own folding and scrolling. The row at the pointer held. A simpler second run (fold, wait, last draw) did not show it, so I can't say what caused it.

## Open questions, for the owner

1. May unchecked steps carry the dashed circle?
2. If so, may the top line's second sentence change from "Those in grey are still being checked." to "Those with a dashed circle are still being checked."? I recommend yes to both. With the circle alone, the sentence stays untrue of commits. The sentence is in the frozen S-037 AC4 and a locked check looks for it, so both would need changing.

## Pictures

- For the owner, Service-Desk only: /tmp/claude-0/s/833008158648/scratchpad/S-038-mark-beside-today.png
- The boundary, and the wrong day: /tmp/claude-0/s/833008158648/scratchpad/dr55-shots/s1.png
- The mark at 360, and at 320 with large text: /tmp/claude-0/s/833008158648/scratchpad/dr55-shots/s6.png
- The ring on a checked step, before and after the last draw: /tmp/claude-0/s/833008158648/scratchpad/dr55-shots/s8.png
- The ring on an unchecked step, then around the push: /tmp/claude-0/s/833008158648/scratchpad/dr55-shots/s9.png
- Grey again after the push, and 320 with large text: /tmp/claude-0/s/833008158648/scratchpad/dr55-shots/s10.png
- The portfolio's page, new and main, with the two other projects: /tmp/claude-0/s/833008158648/scratchpad/dr55-shots/s11.png

---

