Verdict: PASS
Outcome: B1 is mended. A list being read offline now stays, with the reader's row beside the pointer, while the connection comes and goes and until the ready-made list takes its place. The owner's half-read phone and a new phone still look right.

My browser is closed and nothing of mine is running.

I judged pull request #615 at 1f7f220a, whose `src/` is the same as 29ef8b43, against main at 69906540. I used Chromium on sample data, not an iPhone. I did not open the pull request's text or rely on it.

## B1, repeated: mended
Same phone as before: a whole list that had given up on two files, opened offline, scrolled up to a row, at 393 by 852 in light. Then online, offline, online, and the set landed.

- **Rows:** never fewer than 20 in 781 frames, and the reader's row was there in every one.
- **Place:** the row stayed 54 px above the pointer throughout.
- **One small shift on the screen:** the row and the pointer moved down 18 px together when the set landed, because the map card grew from 136 to 172 px.
- **Joining:** the two newer rows came in without moving the reader's row.

## The 92 px move: I did not see it, on this branch or on main
I tried an ordinary whole list at three scroll positions, with the browser's scroll anchoring on and off, on both versions. All twelve runs matched: the row and the pointer moved down 18 px together, and the row's distance from the pointer never changed.

So I can't say main does the same as the Builder's 92 px. I found no difference between the two versions. If the Builder can name the row and scroll position, run that one case on main. If the pointer moved the same 92 px, S-027 AC2 is still met.

## Seen again

| Phone | Result |
|---|---|
| **Owner's half-read phone,** 393 light | "Checking Service-Desk…" with no rows, then 20 greyed rows in one draw with Now at the pointer, then the map. No undated row |
| **New phone,** 375 dark | The same steps. The rows come in one draw and nothing moves as the waiting cards arrive |
| **Phone with a whole list,** 375 dark | Its rows are drawn from what it kept, and the set is not asked for again |

On this branch, Now still drops about 13 px on the first two phones just after the grey goes, staying at the pointer. Main did the same on a new phone last round.

## Leaving N1, N2 and N3 until after M7: no objection
- **N1,** "Checking for anything newer…" at Now until about a minute: the same on main.
- **N3,** the offline list not greyed: the same on main. "Can't read" at Now does tell the owner.
- **N2,** "Can't check whether this list was withdrawn" after coming back online: I would take this one first. It lasted about 44 s of desk time after GitHub was answering again, so it was not only my test holding things back. It gives a wrong reason while the desk is in fact checking. The list stays grey meanwhile, so nothing unconfirmed is shown as confirmed.

## What I could not check
- A real iPhone and a real loss of signal. The owner's own phone on the preview is still the test that matters, as L-0157 says.
- This round I did not repeat the no-set case, or the offline case in dark or at 375.
- I did not run the project's tests.

## Open questions
None for the owner.

I changed nothing in the repository, and my scratch folder is deleted.
