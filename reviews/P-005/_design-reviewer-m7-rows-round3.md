## rows (round 3)

Verdict: PASS
Outcome: Old events open among one page of rows at the pointer, a lost address opens with its message in view and keeps your place, and both smaller findings are fixed.

**What I ran**
- The difference d775ce45..3cb38ad5, read in full apart from the public copies. At 3cb38ad5, `s020-rows-2` has 25 pass, 0 fail, and `s020-rows` has 13 pass, 0 fail.
- Both commits rendered from copies of my own, over my own clones, one browser at a time. Landings, reloads, the round button and long words were measured at 360, 414 and 1280. Lost addresses were measured at 360 and 1280, and folds and old events at 360. Fold and old-event screens were also taken in light and dark at all three widths, and I looked at a sample.
- Slow-phone timings use a 4x processor slowdown.

**Your four questions**
1. **Blocking 1 is fixed (AC11).**

| Event | d775ce45 | 3cb38ad5 |
|---|---|---|
| 18 Nov, 2.3.16 | 1,232 rows, 203,271 px, longest freeze 5.3 s | 20 rows, 7,649 px, 2.4 s |
| 12 Nov, 1.4.11 | 1,806 rows, 287,957 px, 6.0 s | 20 rows, 8,233 px, 3.2 s |
| The project's first commit | 11 rows, 2.3 s | 11 rows, 2.2 s |

   - All three events sit exactly at the pointer, and the "Later" row stays on all of them. The remaining freeze is about what the first commit's 11 rows already cost, so it is not the row count.
   - Folds you open: milestone 3.3 (155 events) opens with its newest 20. Each tap adds 20 (40, 60, 80), and the row under your finger does not move. Closing and reopening hold the heading at the same height. A reload keeps the fold, its pages and the scroll position. The milestone holding an addressed event now closes and reopens too; at d775ce45 it would not close.
2. **Blocking 2 is fixed (AC48, AC10).** On a page already scrolled to 3,000, a made-up event and a made-up question both open at the top with the message in view (y 74; it was -2,926). The message survives a reload. The next ordinary visit returns to the kept place, and a tap from home lands on the first waiting row.
3. **Finding 3 is fixed.** The round button lands on the first waiting row on Service-Desk, and on Now on Model-Lab, where nothing waits.
4. **Finding 4 is fixed.** Four- and five-line outcomes show whole, at 72 and 90 px (each took 98 px faded). No list row I saw was long enough to fade, so I did not see that case on screen.

**"Earlier here: N more events, …"**
- It is within the frozen design and needs no word from the owner. AC11 says "opening a fold … loads earlier events in pages", which needs a control inside the fold. This reuses the "Earlier" row (44 px high, 14 px text) and sits at the top, where oldest-first order puts it.
- As far as I found, v56 does not draw it, so tell the owner in the report, as with "Later".

**The two things the Builder saw**
- **The 20 px drift after a reload:** not blocking, and not from this change. It is the same at d775ce45, happens at all three widths, and does not grow on a second reload. While the desk is still reading, milestone 3.6's line says "Checking" and fits on one line. Once read, it says "Not begun" and "No events yet" and takes two (`src/lib/tl-page.js:978`). The scroll number is kept exactly; the content above it is one line shorter. Holding that line's height while checking would remove it.
- **The first waiting row 60 and 31 px from the pointer:** not a finding. The page is already at its very top (scroll 0) at 414 and 1280, and v56 stops there too. The pointer still falls inside the first waiting row, so AC19 holds. At 360 the row is exactly at the pointer.

**Findings**
- **Not blocking (AC11):** rows left out of an opened fold are counted twice. Opening 3.3 raises the page's own "Earlier" row from 5,764 to 5,902, while "Earlier here" counts 135 of those same events (`src/lib/tl-page.js:448-450`). Each row is true by itself, but the two should not be added together.

**Also checked:** closing an event's sheet returns to that event at the same scroll, including after a reload under the sheet.

**Notes**
- The two "can't find" addresses were made up, and my test server adds one made-up pull request to Service-Desk. Every other event and row on screen came from the real records.
- My browser's fake clock hides from the page that it was reloaded, so I supplied the "reload" signal for the reload results on folds, the message and the sheet.
- Nothing came from memory. I did not read the Builder's return.
- I changed nothing in any repository. Your checkout's `origin/main` is still 626502af. My copies of both commits are deleted, and no browser of mine is running.
