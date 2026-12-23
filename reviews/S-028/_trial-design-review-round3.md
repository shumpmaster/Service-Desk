Verdict: PASS
Outcome: B2 is mended. A failed recording now gives its real reason, and a clean pair still covers the same rows. The trial can go to the owner. I suggest one wording change first, but it does not block.

I read the change at 9fa93673 and made one short Chromium run on sample data, not on an iPhone.

## B2, checked myself

| What I did | What the page said |
|---|---|
| Part 5, touched while scrolling | "The screen was touched, so this doesn't count. Please start again. Delete this recording." |
| Part 5, touched while getting ready | The same, no longer "too short" |
| Part 5, one row taken away during a run | "Not a fair comparison: the list changed. Please delete the recordings and scroll again with both." |
| Then a clean run with glass | "The scrolling with glass is over. Stop the recording now." |
| Then a clean run with solid | "The scrolling with solid is over, over the same rows as the other. Stop the recording now." |
| Part 2, one row taken away | "Not a fair comparison: the list changed. Please scroll again." |
| Part 2, page left | "The page was left, so this doesn't count. Please start again." |

- **The colours match:** failures are red and clean runs green.
- **The clean pair is fair:** same first and last row, 39 rows drawn and 3,010 px in both. It came straight after three failed runs, so a failure does not spoil the next try.
- **How I forced two of them:** I hid a row for "list changed", and signalled the page as hidden for "page left". Neither was a real event on a phone.
- **"The two went different ways":** I saw this only in the Builder's picture, where it reads correctly. I did not repeat it, or the "too short" case in part 5.

## The other changes
- **N6, mended:** neither stopping touch opened anything on the page. An ordinary tap on a row afterwards still opened its sheet.
- **The gap after the Settings note:** 10 px in the code. I did not measure it drawn.

## Not blocking
**N7. "Then flick up the list a few times" can be read the wrong way.** Flicking a finger up moves the list down. That is the direction already recorded, and the bar's glass stays away. The point is to go back up, when the bar returns with its glass. It also needs the panel closed first, which the line does not say. I suggest: "Then close this panel and scroll back up the list a few times: does it stutter? Say so in your message."

## What I could not check
Anything in Safari, and the page behind the preview's sign-in.

I changed nothing in the repository, and my scratch folder is deleted.
