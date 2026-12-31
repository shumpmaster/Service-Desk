# S-055's locked checks: a dashed circle marks the steps still being checked

Written by the Check author from specs/S-055.md (frozen 30 December 2026, L-0297) before the Builder starts. Not edited once locked; a new spec supersedes them.

**Run:** `node --test tests/acceptance/S-055/` from the repository root, Node 22, about two and a half minutes, with one browser. It needs S-038's build. Until the circle is in, all six are red, first of all on the new sentence.

## What the Builder provides

**The circle's one name is `data-still`.** An element of its own with that attribute, one for each row, inside the row it belongs to (`data-event`). It stands in the page only while its row carries the circle, hidden or not. `data-checked` stays the mark of a confirmed row.

The checks also find a row's parts by names the page has today: `.ln1` or `.meta` its first line, `.tm` the time, `.prn` the pull request's number, `.tx` the words' column, `.tl-ki` the icon and `.mk` its corner mark, `.rolled` a row brought back by "Show", `.session` a session's row, `is-centre` the row at the pointer, `data-roll` the "Show" button.

## What is held (s055-page.test.mjs)

| AC1 | How |
| --- | --- |
| Who has one, and when | None while all is grey. Half checked, one on each unchecked step's row, older ones and those behind "Show" too, and nowhere else: headings, map, "At work now", the plan ahead. None at the end. Every frame drawn is looked at, so it comes and goes in the same draw as the row's state |
| After a push | Every step grey again, no circle, in no frame |
| Its place | Worked out for each row from how it stands without the circle, by (a) to (d), at 320, 360, 390 and 414 px, and at 320 and 390 with text at 150%, one after the other on the same page. A row where neither place fits is red, "the work stops" |
| No room taken | Every word, tag, icon and row stands to the half pixel as it does without the circle; and as high, with the same words at the same places in it, once all is checked. So room kept on unchecked rows alone is seen too. A row whose pull request's number came or went between the two readings is left out of that second comparison (S-056), and how many is printed: 0 of 218 at each size, at f8c738a6 |
| 3:1, dashed | Two pictures of its place, with it and without: at least 12 dots at 3:1 against what lies under them, and four gaps or more. One row of each kind and place at 390 and 320 px, and the blue row at the pointer in both places, light and dark |
| Not heard, no tap | What a screen reader is given is the same with and without it, compared both ways. The browser adds to it for a while by itself, so each reading waits until two in a row are the same, 40 at most, and the one with the circles must come back the same; each such row says "still being checked" once; a tap goes through |

**My readings, where the plan leaves a measure open:** "about 14 px" is 12 to 16. "Left of" is within 12 px. "The line's usual gap" is the first line's own column gap. "Large text" is 150%.

**The sample** is S-038's, with a session's row, a handover's and two reviews. Every third of the newest steps is left out of the names the job proved, so a checked and an unchecked row of most kinds stand side by side. The session's and the handover's rows are placed by the list alone, so they aren't compared with the end.

**It prints** how many rows take the place under the icon at each width, sessions apart. On this sample, with the stand-in: 2 to 4 of 149 at 390 px, 24 at 320, 7 to 10 at 320 with large text, 43 or 44 at 390 with large text; sessions always. The owner's numbers come from the real history, not from here.

**AC2** has no check here: the limit's timing is S-038's, and a miss is reported, not red. "None confirmed before the whole list was in" stays held by s038-page.

## Proof

The stand-in (s055-standin.mjs) lays the circle over a build that has the early end of the grey and no circle, at first 65e8f15c, and 5549e831 after the review of b03951f9: `S055_PAGE=right`, or one fault. All six are green with `right`. Each fault was run against the one check that should see it, and seen:

| Check | Faults |
| --- | --- |
| Who and when | no circle; on checked rows too; on a heading; on the map; not behind "Show"; while all is grey; a second late; one left at the end; the old sentence |
| Its place, no room | between the number and the time; always left; always under; not found again at another width; set in the line; 9 px; room kept beside the time on unchecked rows |
| As drawn | faint; faded with the icon; not dashed |
| Heard, tapped | named for a screen reader; taking the tap |

The push has no fault of its own. No stand-in shows the change of place when a number and the time part, nor rows this sample hasn't got: a deploy's, a check's, a gate's.
