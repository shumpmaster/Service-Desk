Verdict: PASS
Outcome: S-034 can go ahead at 1e9db6ef, once the owner has said yes to the seven locked tests that expect the old move. Release pull requests now stand in "Waiting on you" beside the ordinary ones. When their waiting times land, no list changes its order under the owner's finger. A few small things are left for later; none blocks.

**Reviewed:** 1e9db6ef. Round 1 was 5c791d88 against main f4de2f75; round 2 was e9756f4a.
**How:** Chromium with touch, on sample projects, with the ready times held back and then let in. In round 3, home and most of round 2's between-landings runs had the browser's own scroll anchoring switched off, to imitate older Safari. I judged as if the owner had said yes to the seven tests; he had not when I wrote this.
**Pictures:** scratch/dr34/ (out34, out35, out36)

**Must fix:** none. M1 is mended.

## The three rounds in short

- **Round 1, 5c791d88: failed on M1.** On a new phone the times landed about a minute after the cards. The list then re-ordered: #701 moved 573 px, #840 moved 365 and #842 moved 289. A tap could open another pull request. This went against S-028 AC4: a read moves no card under the owner's finger.
- **Round 2, e9756f4a: mended in Needs you and the panel, by L-0217.** Cards kept their order. Home's project cards still changed places, which the Code reviewer found. I also refuted the claim that a tap just after "never" opens another pull request (N1 below).
- **Round 3, 1e9db6ef: home is mended too.** The order is let go after five minutes hidden, and a return from a card's sheet keeps it.

## Round 3, what I measured

**Home, three projects with something waiting.** 18 landings at 390, 440, and 320 with 150% text: each project card in turn, with a finger held on it, or a tap in its middle just after.
- The order stayed the same in 18 of 18, and the aimed card moved 0 px.
- The project aimed at opened in 18 of 18.
- A card whose first waiting time lands grows by 23 to 25 px. In these runs that was the last project card, so nothing below it was aimed at; N2 covers that case.

**The desk hidden, then shown again**

| | 4.9 minutes | 5.05 minutes |
|---|---|---|
| Home | old order | new order |
| Needs you | old order | new order |
| Panel | old order | new order |

- With a card's sheet open over Needs you and the desk hidden for 5.05 minutes, the way back shows the new order.
- Going from home to Needs you and back also gives home its new order.

**Back from a card's sheet.** I opened #843 and went back, twice from Needs you and twice from the panel. The order was the same and #843 moved 0 px in all four. In round 2, #840 had stood in its place.

**Needs you and the panel, once more.** 24 landings at 390 and 440, aimed at #842, #840 and #701. All matched round 2.
- The order was kept and the numbers ran 1 to n in 24 of 24.
- Finger held: the button moved 19 px, and its own sheet opened in 12 of 12.
- Tap just after: #701 opened its own sheet; #842 and #840 opened nothing, because their buttons had moved 76 and 38 px. No other pull request opened.
- With no finger down, the first card in sight moved 0 px.

## What passed in rounds 1 and 2

Not run again at 1e9db6ef unless it is listed above.
- **Where they show:** release pull requests stand in Needs you, the panel, the counts, the board, and the timeline's rows and button, with the same words and buttons as ordinary ones. The bell's sheet lists no waits, as before, and links to Needs you.
- **The project page:** nothing on it moved as the times landed.
- **A refused time:** no line and no gap; the card stands last of its rank and opens normally.
- **Many at once:** 13 pull requests among 22 waiting were in the right order, with nothing off the screen.
- **Longest titles** (about 250 characters) wrap at 390, 440, and 320 with large text, light and dark. Buttons are at least 44 px high.
- **Two landings**, with a card coming and a card going in between: the order and the numbers held.
- **The panel's tap outside** closed it in all 150 tries. What caused the earlier failure is not known.

## Not blocking

- **N1. Rarely, a tap just after can open the pull request above.** At 440, with nine waiting and one-line titles, I aimed at #846 and #845 opened. The tap was 14 or 20 px above the button's middle. In a sweep it was 313 of 22,632 aims (1.4%) in Needs you at 440, and none in the panel, at narrower widths or with longer titles. It opens a sheet that names its pull request. The handover now says this. Measured in round 2.
- **N2. On home, a card that grows pushes what is below it down by 25 px when no finger is on the screen.** A tap 6 or 15 px under the top of the project row below opened nothing; at 30 or 45 px it opened the right project. No wrong project opened. I did not try a second waiting project's card directly under the one that grows.
- **N3. A card that goes still moves the others, as today.** If it was the first in sight, the next pull request can come under the finger. L-0217 leaves this as it is.
- **N4. The plan says a row reads "Waiting on you"; it reads "Waiting for your decision".** Ordinary pull requests read the same.
- **N5. The board and the timeline count from different moments.** The board counts from the opening ("1 d 20 h"), the timeline from when it was marked ready ("1 h"). This is as planned.
- **N6. On the bell's sheet at 390, the "Needs you" button covers part of the close cross.** This change does not touch it. I did not check whether main does the same.

## For every project the desk shows

On home I used sample pull requests in Service-Desk, Model-Lab and Personal-Org-Operating-Model, and the times and the order held for all three. The portfolio had nothing waiting. In Needs you and the panel, the pull requests whose times I held back were all Service-Desk's; other projects go through the same code.

## Not tried on an iPhone

- Where Safari sends a tap when a card moves.
- Coming back to the desk after five minutes in another app. I imitated the hiding.
- How the new order feels on coming back; no words say it has changed.
- The panel's tap outside, VoiceOver, the iPhone's own larger text, and the phone's notice.

## Also not checked

- The checks and the test suite; I did not run them.
- Whether the desk's key may read the ready times on the real projects, and how long that really takes.
- A tap outside the panel at the moment the times land.
- "Verdict in. Next, the merge" on the board.
- That keyboard focus survives the redraw. I read that code but did not try it.

**Open questions:** none on the design. The seven locked tests are the owner's to answer.

Nothing was changed in any repository, and my browsers are closed. `scratch/dr34` can be deleted once this is filed; the pictures are in it.
