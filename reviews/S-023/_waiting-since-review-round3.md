Verdict: PASS
Outcome: The slow first minute is gone: with Service-Desk's real commits, a new phone's count is final at 1 second in the stand-in, not at 60. The weekly sample now gives a waiting step the same time as the desk. No blocking points.

This covers the three commits up to b7905f7d. S-025's locked run on it is still to come, and I would not merge without it.

## The three commits
1. **a72ce457, six pages at a time: right.**
   - On Service-Desk's real commits and dates, home read page 1, then 2 to 7, then 8 to 13. Both steps showed and the count was final.
   - The cost is at most five pages past the one needed, once for each step on each phone.
2. **6f661681, the locked case: right.** The merge is exactly what Git makes of the two sides. The case passes 5 of 5 on this code.
3. **b7905f7d, the weekly sample: right.**
   - It asks Git itself which commit of main last added the file, by a different way from the desk's. So it also checks the desk's rule.
   - I ran both on the 66 question and card files on Service-Desk's main today: they name the same commit for all 66.
   - The portfolio's cards keep the time they were written, as on the desk and in L-0161.

## Points from last round
- The "asked again" reading and its limits, the portfolio and the board are in L-0161. Closed.
- The pull request should still tell the owner that the board and the timeline can show different times for one question.

## Can wait
- **A rewritten main:** a step whose old commit is no longer on main would stay "Checking" on a phone that keeps the old history. By reading only. Main is not normally rewritten, so a line in the known limits is enough.

## What I ran
- The one first-visit trial, and the comparison of the sample with the desk.
- Four desk test files, one at a time: 47 passed, none failed. They are `s023-waiting-since` 15, `s020-weekly-sample` 12, `s027-weekly` 16 and `s027-count` 4.
- The build passed. It merges cleanly with main and with #615's head, 1f7f220a.

## Not checked
- The scope guard and the governance checks on this branch.
- Your count of 322 of 400 files.
- Any browser, iPhone or weak signal. The stand-in answers at once, so a real first visit takes longer than 1 second.
- S-028, which conflicted last time; I did not try it again.

My copy is deleted and nothing of mine is running. Nothing here came from memory.

**Open questions:** none.

