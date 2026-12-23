Verdict: FAIL
Outcome: B1 itself is mended, in both orders. One new fault blocks: when a recording fails, the page tells the owner it finished over the same rows as the other. It is one line to fix; everything else is ready.

I read 95eb3019 and made one short Chromium run on sample data, not on an iPhone.

## Blocking

**B2. A failed recording is reported as a good one** (AC8's comparison; design checklist item 4, quiet is honest).

I touched the screen on purpose during a glass recording. It stopped after 1.6 seconds, and part 5 then said, in red:

> "The scrolling with undefined is over, over the same rows as the other. Stop the recording now."

- **It should have said:** "The screen was touched, so this doesn't count. Please start again."
- **Cause:** src/public/glass-trial.js:448. In `cant || glass && solid ? A : B`, the `?` applies to everything before it, so any failure prints message A. The reason needs to be chosen first, on its own.
- **What it hides:** by the code, every failure in part 5 takes this path: screen touched, page left, list too short, list changed, and the two runs going different ways. So the new "Not a fair comparison… delete the recordings" warnings can never be seen there.
- **Why it blocks:** the owner would send a spoiled recording believing it was good. That is the false figure B1's fix was meant to prevent.
- **To show it fixed:** touch the screen during a recording and read the message, then force a changed list and read that one.

Part 2's own failure messages are written separately and read correctly in the code.

## B1, checked in both orders: mended

| | Glass, then solid | Solid, then glass |
|---|---|---|
| Path, both runs | 2,919 to 5,929 px, down only | The same |
| Time | 10.03 s and 10.04 s | 10.03 s and 10.03 s |
| First and last row | The same in both runs | The same, and the same as the other order |
| Rows drawn | 39 throughout, none loaded | 39 throughout, none loaded |
| Page height | Did not change | Did not change |
| Bar drawn back | 99.2% | 99.2% |

The tab bar and round button kept their blur through both glass runs and had none in both solid runs.

My stretch was 3,010 px and the Builder's 4,895 because my sample list was shorter. The page then scrolls more slowly to fill the 10 seconds, but equally in both runs. Service-Desk's real list should be long enough for the full distance.

## Your question: is it still a fair measure of AC8?
**Yes, I read it as you do.**
- The frozen spec itself says the bar is "drawn back to a 5 by 64 px solid sliver, no glass" when scrolling down past 14 px (specs/S-028.md:37). Forcing its glass on would measure a page nobody will use.
- The two pieces that keep their blur while scrolling down are the ones being compared, and they switch cleanly between glass and solid.

**One limit to state in the report:** the figure covers scrolling down only. When the owner scrolls up, the bar comes back with its glass, so a third piece blurs. AC8 does not ask for that direction, so it is no reason to hold the trial. I would ask the owner to flick up a few times and say if it stutters.

## The 6 px gap
**It is drawn, and it looks right.** I measured 6 px between neighbouring questions at 390 light and 360 dark. The buttons are at least 44 by 44, and nothing runs off the side.

One small miss: there is no gap between the grey Settings note and the question after it. At 360, "With Reduce Transparency on…" sits tight under the note and reads as part of it. Not blocking.

## The earlier points
- **N1, mended:** all five questions now read Yes, then No.
- **N2, mended:** the panel has its own question, and the other three pieces have one with the panel closed. Part 4 now says that whether Safari draws the blur is "part 3's to say".
- **N3, mended:** it says where to send things, and what to do if the chat won't take a video.
- **N5, mended in the code:** the thin line takes the full text colour under more contrast. I did not measure it drawn.
- **N4:** left to the real build, as you say.
- **The finished screen** still fits parts 1 to 4 in one screenshot at 390 by 664, in the Builder's picture.

## Also seen, not blocking
- **N6. The touch that stops a run also taps the page.** In my test it opened a row's own sheet behind the panel. The owner would find it there after closing the panel. I did not test starting another run with that sheet open.

## What I could not check
Anything in Safari, and the page behind the preview's sign-in. I did not run part 2, and I did not make the list change during a run.

I changed nothing in the repository, and my scratch folder is deleted.
