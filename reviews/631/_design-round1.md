**My browser work is done, and the machine is free for your timing.** No browser or run of mine is left.

Verdict: FAIL
Outcome: Release pull requests now show everywhere they should, and their cards look right. But when the waiting times land, the list re-orders under the owner, and a tap can open another pull request. That needs one small mend (M1).

**Reviewed:** orch/P-005-S-034 at 5c791d88 against main f4de2f75, in dr42.
**How:** Chromium on sample projects, one browser at a time.
**Pictures:** scratch/dr34/out34/ (N-390l, N-390d, N-440, N-320, S3)

## Must fix

**M1. The waiting list re-orders after it looks finished.**

*How late the times land.* I slowed GitHub and the phone as the desk's own measure does.

| Opening | Signal | Times land after the cards show |
|---|---|---|
| New phone, Needs you | Normal | **About a minute.** Everything was read at 7 s; the times came at 65 s. |
| New phone, Needs you | Weak | **About a minute.** 19 s, then 77 s. |
| Phone that has opened the desk before | Normal or weak | About 1 s |

On a new phone the first opening uses up its calls, so the times wait for the next minute's read.

*How far cards move.* With four pull requests waiting:
- #701 went up 573 px, past three other cards.
- #842 went up 289 px, and #840 went down 365 px.
- The three cards #701 passed went down 191 px each.
- With a single new release it stays last, but an older pull request beside it still jumped 573 px.

*What a tap then opens:*

| Where | Finger already down as the times land | Tap just after they land |
|---|---|---|
| Needs you | On #842, it opens **#840**. On #701, it opens **#842**. On #840, nothing opens. | The same |
| The "Needs you" panel over a page | #842 and #701 stay put and open rightly. **#840, near the list's end, moves 273 px** and the tap opens nothing. | On #842, it opens **#840**. On #701, it opens **#842**. |

- **Harm:** the wrong pull request's sheet opens, under its own title. Nothing is approved or merged by it. But this is the screen where the owner decides, and the order changes once it looks finished.
- **Why it blocks:** S-028 AC4 says a read doesn't move the card under the owner's finger in the panel, and #840 breaks that. S-034 J2 lets "the row move" when a time lands, but not under a finger. By the code, main does not do this, because there the opening time is known from the start.
- **Mildest mend:** when times land on a list already on the screen, add the "waiting" lines but keep the cards in their order until that list is next opened. Keep the first card in sight still as the lines appear. Do the same in Needs you and in the panel.
- **Not enough alone:** waiting for the finger to lift, because a tap already aimed still misses.
- **Test:** hold the times back, put a finger on the last and the first pull request, let the times land, lift. The same pull request must open.

## What passes
- **Needs you, the panel, the counts and the board:** release pull requests stand beside ordinary ones with the same words and buttons.
- **Home and the bell's sheet:** home's count includes them. The bell's sheet lists no waits, as before, and links to Needs you.
- **The timeline:** its rows and "Needs you" button show them, and the page did not move when the times landed.
- **A refused time:** the card has no "waiting" line and no gap, and stands last of its rank.
- **Many at once:** 13 pull requests among 22 waiting. The order was right and nothing ran off the screen.
- **Longest titles** (up to about 250 characters): they wrap whole at 390 and 440, and at 320 with large text, light and dark. Buttons are at least 44 px high.
- **The panel's tap outside:** I could not make it stay open. It closed in all 150 tries, at 320, 390 and 440, on home and on a project, from 0 to 0.9 s after opening. The cause of the earlier failure is still unknown.

## Not blocking
- **N1.** The plan says the timeline row reads "Waiting on you"; it reads "Waiting for your decision". Ordinary pull requests say the same, so only the plan's wording differs.
- **N2.** The board shows time since opening ("1 d 20 h") where the timeline shows time since ready ("1 h"). The plan asks for this, but the owner may wonder at it.
- **N3.** With more than eight waiting, the times are read in two calls, so by the code the list could move twice. M1's mend covers it.
- **N4.** On the bell's sheet at 390, the "Needs you" button covers part of the close cross. This change doesn't touch it. I did not run main.
- **N5.** The handover note says the time usually comes "a moment later". On a new phone it is about a minute.

## Not tried on an iPhone, any of it
- Where Safari sends a tap when the card moves under the finger; my results are Chromium's.
- How the re-order looks and feels.
- The panel's tap outside.
- VoiceOver, and the iPhone's own larger text (mine was imitated).
- The phone's notice.

## Also not checked
- **Other projects:** I looked at pull requests in the sample Service-Desk only. Model-Lab and Personal-Org-Operating-Model use the same code. The portfolio's page keeps no list of steps.
- Whether the desk's key can read the ready times in each real project.
- The real desk's own delays; the seconds above are from samples.
- A tap outside the panel at the very moment the times land; in my tries they had not been asked for.
- "Verdict in. Next, the merge" on the board.
- The checks and tests, which I did not run.

**Open questions:** none.

I changed nothing in any repository; dr42 is clean at 5c791d88. Please keep scratch/dr34 for the re-check.

