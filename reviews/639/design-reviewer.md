Verdict: PASS

(S-041, bff2a76b..8f426a02, with the mend a964f8ca; joined head 2226758e)

When a project's page opens, what's planned next now stands right under Now, as in the picture the owner chose (L-0255, version 2). The icons and their explanation close the page. Now still lands exactly where it did, and at the very end nothing hides behind the bottom buttons. A small mend came with it: a running scroll could stall when the page's height changed under it, and it no longer does. I found nothing that must be mended. One thing is for the owner to decide later: two paragraphs at the plan's end say almost the same.

I rendered the page at 8f426a02 on the checks' sample projects, at opening and at the very end. From there to 2226758e the page's code changes only by the mend, which touches scrolling and no layout. I compared the mend's scrolling on both commits.

**1. The order as a reader meets it (AC1, L-0255): pass**
- Below the list stand Now, the session box, the plan and the icons, in that order. I saw this on Service-Desk, Model-Lab, the operating model and the portfolio.
- The plan opens with "What's planned from here, in your order." The sentence about estimates follows the plan, before the icons.
- The portfolio, which has no plan, opens with "What comes next for portfolio." and has no such sentence.

**2. Where Now lands (AC2): pass**
- I measured 4b06cc22 and 8f426a02 the same way at 440 by 956. Now's top is the same on both, from the opening and from the round button:

| Project | Now's top, before and after | Plan's heading, before | Plan's heading, after |
| --- | --- | --- | --- |
| Service-Desk | 593 px | 913 px | 711 px |
| Model-Lab | 517 px | 819 px | 635 px |
| portfolio | 402 px | 630 px | 520 px |

- On Service-Desk, Now also opens at 593 px at 2226758e.
- The first planned step starts at 800 px on the sample; the bottom buttons start at 874. In the Builder's picture of the real Service-Desk it starts at about 860, as in the owner's.

**3. Nothing moves when the icons' line changes (AC2): pass**
- I held the checks file back, once at Now (390, light) and once at the page's end (440, dark).
- The line went from "aren't read yet" to "Shown…". Now, the first step, the plan's end and the icons all stayed on the same pixel, and so did the pointer.

**4. The page's end and the bottom buttons (AC3): pass**

| Page | Text | Icons end at | Buttons start at |
| --- | --- | --- | --- |
| Service-Desk 440, light and dark | normal | 688 | 874 |
| Service-Desk 414 | normal | 658 | 814 |
| Service-Desk 390 | normal | 632 | 762 |
| Service-Desk 390, dark | 150% | 631.5 | 762 |
| Service-Desk 360, dark | normal | 580 | 658 |
| Service-Desk 320 | normal | 453 | 486 |
| Service-Desk 320 | 150% | 452.5 | 486 |
| Model-Lab 440, dark | normal | 688 | 874 |
| Model-Lab 440 | 200% | 688 | 874 |
| operating model 440 | normal | 688 | 874 |
| operating model 360 | normal | 580 | 658 |
| portfolio 440 | normal | 688 | 874 |

- The pointer keeps the plan's last row on every page: the two buttons, or "Not milestones yet" on the portfolio. With the map open, the map stays on the plan.
- There is no sideways scroll on any of these pages.

**5. Light and dark: pass.** The moved sentence has a contrast of 6.25:1 in light and 7.33:1 in dark, measured on the Builder's pictures, which were taken before 8f426a02.

**6. The library card: pass.** It is committed in 291ad556, and its changed lines are the same as in the patch I read. The card's text, its preview and its source all split the sentence the same way.

**7. The mend: a running scroll goes on (a964f8ca, S-027 AC2): pass**
- The desk holds the row being read in place when the page's height changes. Before the mend it could take the owner's own scroll for such a change and undo it.
- I began each scroll with real touch events. The test browser adds no glide of its own, so a script carried the scroll on for 60 frames, 489 px in all, while the height changed.
- The table shows how far the page moved during that part. Figures above 489 include the last few px of the finger's own movement.

| Scroll | Height change | 8f426a02 | 2226758e |
| --- | --- | --- | --- |
| up from Now, 440 light | below, every frame | 46 px, still in 49 of 60 frames | 523 px, never still |
| down from Now, 390 dark | below, every frame | 0 px, still in all 60 | 489 px, never still |
| up from the page's end, 440 dark | below, every frame | 42 px, still in 49 | 527 px, never still |
| up from Now, 440 light | 40 px above, once | 301 px, still in 40 | 563 px, never still |

- The page never jumped back when the scroll ended.
- Plain touch drags moved the page the same distance on both commits, also with the checks file held back.

**Checks**
- I ran s027-read and s041-end at 2226758e: 21 of 21 pass.
- The Builder ran s041-page (6 of 6) and s035-look (12 of 12) at 8f426a02. I read those results and did not run them, and I have seen no run of either at 2226758e.

**Not blocking**
1. **Two paragraphs nearly repeat each other.** The plan's foot says "No rough finish is on record for these milestones… it is an expectation, never a deadline (your ruling, 18 Oct)". Right under it: "No rough finish is estimated yet; when your Chief of Staff makes one, it is an expectation, never a deadline." Both are true, and the frozen spec keeps both. A reader will take the second for a mistake.
2. **On a small phone with the map open, the map covers the icons at the very end.** At 320 by 568 only the last lines of their explanation show, and at 150% text almost nothing. Folding the map or scrolling back brings them out. The map card covered that much before this change.
3. **The side tab lies over the end of "Deploy"** at 360 px, and over some line ends with large text. It already covers whatever passes under it, but the icons now come to rest there. Scrolling frees them.
4. **The first planned step only just shows** on the real Service-Desk: about 14 px above the bottom buttons, which cover part of its title. That is how the owner's picture has it.
5. **A height change above the reader in the middle of a glide now shows as one jump of that height** (40 px in my trial). The mend accepts this, and it is far better than a scroll that stalls. At rest the row is still held.

**Not checked:** a real iPhone or Safari, and so the phone's own glide after a flick; a session at work; the plan not yet read, a reload at the end, and closing the Words sheet (the Builder's s041-page run covers these three); reduced motion; the whole desk suite.

**Open question for the owner:** should one of the two paragraphs at the plan's end go, and which? The second is the one this change moved there.

Pictures, in /tmp/claude-0/s/833008158648/scratchpad/dr41-shots, all at 8f426a02:
- Se-440-light-1-open.png, Se-440-light-1-end.png, Se-440-dark-1-end.png
- Se-390-dark-1.5-end.png (150% text), Se-360-dark-1-end.png, Pf-440-end.png
