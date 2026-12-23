Verdict: FAIL
Outcome: f9825cc3 finds the right merge. But with the desk left open, a new question can keep Service-Desk on "Checking" for many minutes. A new phone also reads thousands of main's commits because of old hold cards. Both can be mended without touching the rule.

## Blocking
1. **A new question can wait minutes before it shows.** Once home has placed one step, every later push queues a comparison, and none is read until the next step has to be placed. They are then read one at a time, about six a minute. I left home open on the real code, pushed, then filed a question:

| Pushes since | Shown after, now | Shown after, on main |
|---|---|---|
| 0 | 60 s | 60 s |
| 10 | 120 s | not run |
| 40 | 7 min | not run |
| 120 | **21 min** | 60 s |

   - Main's time didn't change with the pushes: 60 s at 0, 20 and 60 as well.
   - The queue is kept on the device, so it can also build up over days of openings (by reading).
   - S-027 AC6 says a step shows as soon as its own records are in.
   - **Mend:** when no page of the project is shown, make one comparison from the last head read to the newest, or keep up as pushes come.
2. **Cards that no longer wait make a phone read far back.** `waitingFiles` takes every file in `queue/`, answered ones too.
   - **Hold cards:** the desk reads the history of all ten, and only the newest is a step. The oldest is on page 28 of main, so each new phone reads about 31 pages instead of about 13.
   - **Soon, all of main:** past page 30 (`LIST_PAGES_HELD`) the code can't tell that it has read far enough. With two old hold cards in my test it read all 57 pages. At today's pace, about 80 commits a day, that is a few days away.
   - **The first minute:** those pages take six calls, which is the whole first minute's allowance (AC6).
   - **A phone used for weeks** may also hold histories of cards long answered.
   - **Mend:** place only what is on the waiting list now, and make the check work past page 30.

## Should fix soon
- **A visit to home can slow the first opening of a project's page.** Home now saves a part-read page on the phone. `early.js` sees it and doesn't ask for the ready-made list early (S-027 AC4). With #615's mend the desk still asks, but only once its code has loaded.
- **The portfolio still shows the branch's time,** though S-023 AC1 names its cards too. The code says so; the ledger should as well.

## The hardest points
- **Is the merge found right? Yes.** I checked every question and card ever filed against Git: 383 of 384 right, 318 of them added on a branch. Reading only the pages needed gave the same.
   - The one miss is a Model-Lab question removed and added again: 42 minutes late, because GitHub's history leaves out the first time.
   - A merge inside a merge is right in the Builder's test; commits straight on main are in the 384.
- **GitHub requests:**
   - First visit: one for each page of main back to the oldest file counted. One page was enough for a recent question; all 57 were read for one 3,000 commits old, which then showed after 60 s.
   - Each check: none more while nothing new waits, then one for each push queued.
- **"Checking" or "Can't read since" for good?** I found none that lasts for good. A main that can't be read turns to "Can't read since" and recovers, in the Builder's test. If main were rewritten, a kept time would stay (by reading).
- **Frozen words:** AC1's rule is met but for the portfolio. S-027 AC6 is broken by the two blocking points, and AC4 is weakened as above. I found nothing against S-024 or S-025 AC4, by reading only.
- **The board's older time:** saying so is enough for this change, because its rule is S-001's. Tell the owner in the pull request that the board and the timeline can show different times for one question.
- **Merging:** clean with a6a310c8. With S-028 (febcf365) there are three small conflicts: two lines added at the same place in `scheduler.js` and its copy, and two import lines in `timeline.js`. Keep both sides.

## What I ran
- Six desk test files, one at a time: 76 passed, none failed. None of them covers many pushes or old hold cards.
- My own trials on the real code in Node, and the check against Git on the frozen copies.

## Not checked
- **The locked runs.** You say they were red on main too, so nothing locked vouches for this yet. I would not merge before that is explained.
- Any browser or iPhone, and the times of AC1 and AC6 on weak signal.

My copies are deleted, those in `/dev/shm` too, and nothing of mine is running. Nothing here came from memory.

**Open questions:** none. For the next round I need the two mends, each with a test: many pushes and then a question, and old hold cards past page 30.

