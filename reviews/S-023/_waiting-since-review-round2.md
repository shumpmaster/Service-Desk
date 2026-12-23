Verdict: PASS
Outcome: Both blocking points are closed at 2297a5d6. One slow spot is worth a line before the merge: a new phone doesn't have Service-Desk's final count for 60 seconds, because the last pages are read one at a time.

This is my verdict on the code only. S-025's locked run on this commit is still to come, and I would not merge without it.

## My two points, tried again

| Trial | Before | Now |
|---|---|---|
| A question after 40 pushes | 7 min | 60 s, as on main |
| A question after 120 pushes | 21 min | 60 s, as on main; one page of main read |
| A hold card and a question past page 30 | All 57 pages | 34 pages, the depth needed; shown at 60 s |
| Ten hold cards, only the newest counted | About 31 pages | 10 pages on Service-Desk's real history |

- **At the next opening it costs nothing.** In my second opening it read no page of main, because each step's time is kept on the phone. Pushes that bring no step cost nothing either.
- **A visit to home leaves no part-read list** on the phone, so the project's page can ask early again.

## Should fix before the merge, not blocking
**The first minute on a new phone.** I ran a first visit with Service-Desk's real commits and dates:
- The pages came as 1, then 2 to 7, then 8, then 9, then 10. Those five calls and the histories' use up the minute's six.
- So the question shows at once, but the project says "Checking", with the plus sign, until 60 seconds. With the question alone it was ready at 1 second in the same trial. On main, a similar trial with ten hold cards was ready within 5 seconds.
- **AC6 isn't broken:** it allows the plus sign until every source is in. But S-027 gave the owner estimates of 8 and 14 seconds for the plain number.
- **Mend:** once the commit is known to lie further back, always ask for the next six pages. By my count that is three calls, within the first minute.

## The other limits you named
- **Does it delay the project's page?** I saw no more pages of main read when the page is opened first: 57 with or without this change, and 10 calls against 8 in the first minute. I did not try it with a ready-made list.
- **A question brought back:** while the desk is open it now waits anew. If it was answered and brought back while the desk was shut, a phone that had already dated it keeps the first time. So two devices can disagree.
   - **How rare:** one of 384 real files was ever brought back. The new rule gave the right merge for all 384.
   - **The reading needs a ledger entry.** S-023 says "the first commit … whose tree holds that record" and doesn't speak of a second time. The Check author's reading, in a README, is fair but is a reading of a frozen word. Put the limit in the same entry.

## Still open from last round
- The portfolio's cards still show the branch's time. The ledger should say so.
- The pull request should tell the owner that the board and the timeline can show different times for one question.
- S-028 still conflicts, in the same three files. It merges cleanly with main and with #615.

## What I ran
- Seven desk test files, one at a time: 92 passed, none failed. The build passed.
- The new locked case, 3436dbb5, on this code: 5 of 5.
- My own trials on the real code in Node, and the check against Git on the frozen copies.

## Not checked
- The older locked runners. I have not compared their reds with L-0126's list; I take that from you.
- Any browser, iPhone or weak signal. My stand-in GitHub answers at once, so real first visits are slower than these times.

My copies are deleted and nothing of mine is running. Nothing here came from memory.

**Open questions:** none. If the Builder makes the six-page mend, I need only that commit and one first-visit trial.

