# Pictures for S-052's question: where should the "Earlier" line stand?

**Nothing here is built.** The line at the gap is a mock, laid over the desk's real page in the browser for the picture. Start with `sheet.png`: it shows all six pictures, each with a title. The question and its two answers stand at the end of `specs/S-052.md`.

| Picture | What it shows |
|---|---|
| `today-gap.png` | Today. The oldest step stands right under "4.1 It's live", and nothing says that 7416 earlier events are left out. |
| `a-gap.png` | A: the line at that place. |
| `a-after-tap-read.png` | A, right after a tap: the step being read has not moved, and new steps stand above it where the line was. |
| `a-after-tap.png` | The same moment, scrolled up: the line stands above the new steps, and its count has gone down to 7360. |
| `a-top.png` | A: the page's top, with the button that is there today. |
| `b-top.png` | B: the page's top without the button. |

**B at the gap has no picture:** it looks the same as `a-gap.png`.

## What is real and what is mocked
- **Real:** the page, its steps, the map, and the earlier steps that come in after the tap. The page itself kept the step being read in place.
- **Mocked:** the line at the gap is a copy of today's button, with its look, words, count and dates. It was put in by hand, above the oldest step. In B, today's button is hidden by hand.
- **Code:** the branch `orch/S-052` at a6d4a090, with S-049 and S-051 in it.
- **Data:** Service-Desk's own records from a copy frozen in December 2026, with the clock set to 23 December, 5:30 am in Chicago. The live numbers differ.
- **Screen:** light, 440 by 956, the size of an iPhone 17 Pro Max, in Chromium and not on a phone. Taken at three times the size, then made smaller with fewer colours to save room. So the soft shapes behind the glass look coarser than on a phone.

## What the pictures don't show
- **The count at A's top is 7360 and not 7416,** because scrolling up to the button already loads some steps, as it does today. The line at the gap would then say 7360 too.
- **At B's top nothing was loaded on the way up,** as the button was hidden. How scrolling up would load steps in B is not decided.
- **The blue mark** stands on another row in B's top than in A's, only because the list there is one line shorter.
- **Steps of a part further up** come in at that part and not at the line. Here all the new ones came in at the line.
