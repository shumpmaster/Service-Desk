Verdict: PASS

(The next pull request, about #641, at 225809c2, against main 1767cb4a: the plan row held through a redraw, c5f9e35f under S-041 AC2 and L-0277; and S-047's kept file lists.)

What the owner is reading in the plan no longer jumps when a newer read takes a milestone away above it. On main the same moment threw the page by 107 px at normal text, and by 296 px on a small phone with large text. Now the row at the pointer doesn't move at all. The kept file lists change nothing I could see: first and second openings look the same as on main. I found nothing to mend.

**1. The row at the pointer is held (S-041 AC2): pass**

I opened Service-Desk's sample, put the pointer on a plan row, then let in the newer read that takes the first milestone away. I measured every frame.

| Page | Pointer on | Its top on main | Its top on the new code |
| --- | --- | --- | --- |
| 440, light | Launch gate, mid-plan | 500, then 393 | 500, stays |
| 440, dark | the two buttons, page's end | not run | 390, stays |
| 390, dark | Launch gate, mid-plan | not run | 444, stays |
| 390, light | the two buttons, page's end | not run | 334, stays |
| 320, light, 150% text | Launch gate, mid-plan | 259.5, then -36.5 | 259.5, stays |
| 320, dark, 150% text | the two buttons, page's end | not run | -100, stays |

- The pointer keeps its row in all six. On main it slipped to another row: "Launch" at 440, "Not milestones yet" at 320.
- What moves now is above the row being read: the phase's heading comes down to close the gap.
- At 320 with large text the two buttons lie behind the map card at the page's end. S-041 AC3 allows that.
- There is no sideways scroll on any of these pages.

**2. The pointer's own row goes: pass**
- The next milestone takes its exact place, and the pointer marks it. At 440 its top goes from 592 to 485, where the first one stood; at 320 with large text from 502.5 to 206.5.
- The rows below move up by the height of the row that went. The heading above stays where it was at 440.
- At 440 this is the same as on main. It reads naturally: the milestone at the pointer is gone and the next one stands there.

**3. Now's landing: pass.** Its top is the same on both versions, at a first and a second opening:

| Page | Service-Desk | Portfolio (no plan) |
| --- | --- | --- |
| 440, light | 517 | 402 |
| 390, dark | 461 | 402 |
| 320, light, 150% text | 292 | 292 |

**4. The page with no plan: pass.** The portfolio's page has the same words and places as on main. At its very end the pointer keeps "Not milestones yet" (locked check).

**5. First and second openings (S-047): pass**
- The list's words are the same on both versions in all twelve openings: two projects, three sizes, first and second.
- At 440 the pictures are the same pixel for pixel, apart from the clock beside Now.
- "Checking" stays up about as long on both, 62 to 64 seconds on Service-Desk, and the page makes the same number of calls (19, then 11). That wait is older than this change.

**Checks I ran at 225809c2:** s041-page, all 7 cases, and s041-end, all 6. All pass.

**Not blocking, and older than this change:** where the list is short, as on the portfolio's sample at 440 and 390, the page can't scroll far enough to bring Now to the pointer. It then opens with the pointer on the "Ahead" heading. Main does the same.

**Not checked:** a real iPhone or Safari; a finger on the page at the moment the row goes; a plan row that is added, or that goes below the pointer (s041-end covers both); S-047's own checks, and a kept list that is damaged; the operating model's and Model-Lab's pages; the change to S-030's checks, which is no part of the page.

**Open questions:** none.

Pictures, in /tmp/claude-0/s/833008158648/scratchpad/dr49-shots ("before" and "after" the newer read; "new" is this change):
- mid-440-light-before-new.png, mid-440-light-after-new.png, and the same two for main
- end-440-dark-before-new.png, end-440-dark-after-new.png
- mid-320-large-before-new.png, mid-320-large-after-new.png, end-320-large-before-new.png, end-320-large-after-new.png
- own-440-light-before-new.png, own-440-light-after-new.png
- open2-Service-Desk-main.png, open2-Service-Desk-new.png, open2-portfolio-main.png, open2-portfolio-new.png

