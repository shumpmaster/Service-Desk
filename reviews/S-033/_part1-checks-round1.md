Verdict: FAIL
Outcome: S-033 part 1's locked checks (cb2a1014) hold AC1 and J2 well, but for one gap. A desk that still counts locked time on a real phone can pass "the phone locked". One added check per place mends it.

Base path: scratch/ca33/tests/acceptance/. L-0184 is in scratch/join36/docs/LEDGER.md.

## Blocking
**The phone is hidden, but never really locked.** The three "phone locked" checks (S-033/s033d-list.test.mjs:35, for both ways of asking, and s033d-records.test.mjs:26) use S-027's `hide` (S-027/s027-phone.mjs:41). It differs from a locked iPhone in two ways:
- **The page's timers go on running.** On a locked phone they can stop. A desk that only looks at the clock every so often and moves its mark on "while hidden" passes here. After a real minute's lock it would find 60 seconds gone and drop the request at once.
  - The proof's own "right" desk works that way (s033d-standin.mjs:15), so the proof can't show the fault.
- **It also sends `pagehide` and `pageshow`.** Locking a phone may bring only `visibilitychange`. A desk that listens only for the other two passes here and could fail on the phone.

AC1 says "Time with the page hidden doesn't count. Shown again, the 30 seconds start afresh", and J2 names "the phone locked and opened again".

**Mend:** give S-033 a `hide` of its own; S-027's is locked and stays as it is.
- It sends `visibilitychange` alone and holds the page's timers while hidden.
- When the page shows, it sends the event first and then lets the held timers run. That asks nothing of the build beyond the frozen words.
- Use it for the list in both ways and for the records. `phone()` already takes an `init` script to put it in.
- Mend the "right" stand-in to match, and add two faults: the clock-watcher, and the desk that hears only `pagehide`.

## The wrong builds you named
- **A timer never started:** caught, by `never`.
- **Only one of the two places mended:** caught both ways, by `ninety-early` and `ninety-late`.
- **The file thrown away at the end:** caught. After the last piece the rows must show, or the grey must go, with only one request ever made.
- **Hidden time counted:** caught only while the timers run, as above.

## A right build failing
I found no case on a quiet machine. The 28 to 37 seconds is a fair margin at 6 times the wall's clock, and the README says to run a red file alone first. Asking for the list again within 75 seconds fairly allows both of S-027 AC5's readings.

## Red on today's desk
The reasons are the right ones. The trickles and the steady line end at 90 seconds while still arriving. "Nothing at all" and "a stop half way" end at 90 seconds from the request, not 30 from the last piece. The locked phone's request ends about 10 seconds after it is shown. The lost connection is rightly a guard that passes today.

## L-0184, 3½ minutes to 4
**I think it is right, and lets little slip.** What the owner approved, that the records land and the grey goes, is held apart from the time and on the first request. 10.3 MB at 0.4 Mbit/s is about 206 seconds before any work by the page, so 221 to 223 is believable and 3½ minutes was wrong. The room left is about 17 seconds, or some 0.85 MB of extra reads. A build could add that much unseen, but S-027's own limits would feel most of it.

## Can wait
1. The steady line has no delay and no slowed processor (README :30), so a real phone will take longer than 4 minutes suggests. Say so when the owner is told of the change.
2. S-032's 90 seconds beside a file still arriving is rightly left out (README :59). Someone must carry it into S-032's checks, or it will be held nowhere.

**Not checked:** I only read; nothing was run. I took the README's fault table and the 221 to 223 seconds as reported. How iOS orders the wake-up event and the held timers I don't know, so the mend asks for the gentler order.

**D-050 flag:** 3½ minutes was my own figure, from my review of S-033 draft 4. I summed only the list and the records and missed the desk's other reads, so I'm judging the correction of my own mistake. I also passed S-033's plan and S-027's checks, whose `hide` is the one at fault here.
