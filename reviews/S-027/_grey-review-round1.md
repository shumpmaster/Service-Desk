Verdict: PASS
Outcome: The stop record now comes with Service-Desk's first calls, so the other projects' grey goes at once. No call limit rises, and a record that isn't had still never reads as "not stopped". No blocking points.

I judged **8ce945cf** over main 15c9e231. It is still the head of build/builder/P-005-grey.

## The measure
Model-Lab's page on a stand-in, with Service-Desk holding made-up open questions. I ran main's code and this branch side by side. Opening the page first or home first gave the same result.

| Questions on Service-Desk | Grey gone, before | Grey gone, now |
|---|---|---|
| 2 | at once | at once |
| 30 | 60 s | at once |
| 80 | 120 s | at once |
| 200 | 240 s | at once |

Here "at once" means by my first look, about 10 s after opening. AC1's 20 seconds on a real phone needs the real measure.

## Your points
- **Calls a minute: unchanged.** Never more than 6 a minute for Service-Desk in any of the 16 cases on this branch, and never more than 25 requests in a call. With few questions it makes one call fewer than before.
- **Refused, missing or failing: right.** The grey goes only when the record is read, in its form, and allows the list.
  - With the record failing for four minutes, the grey stayed throughout and the page said it can't check whether the list was withdrawn.
  - By reading: a missing record, or one not in its form, also keeps the grey.
- **A stop filed while the page is open: seen as soon as before,** by reading. Once the first count is whole, the new path is no longer used. The old reads at each check stand, with the same conditions.
- **What is starved now?**
  - Record answered: nothing. Service-Desk's waiting steps were known at the same moments as before, with 2, 30, 80 and 200 questions.
  - Record failing: the same with 2, 30 and 80. With 200, only 97 were known after four minutes; before, all were.
  - Service-Desk's own page keeps the old order.
- **Kept list:** the same rule holds for it, by reading.
- **Served `scheduler.js`:** equal to its source.

## Should be mended, not blocking
1. **A failing stop record can spoil the call it rides in.**
   - It is sent among the call's `blobs`. In the desk's function, a failed blob stops every read not yet begun, so histories behind it come back empty and count as failed. This happens once a minute until the count is whole.
   - The new test does not show it, because its stand-in still answers those histories. I made mine stop as the real function does; the figure for 200 questions comes from that.
   - Sending it in the call's `page` part would avoid this. A failure there stops nothing else, except a rate limit or a refused key.
   - At the least, the test's stand-in should stop the call as the function does.

## Can wait
2. **On home, with no project's page open, the record is now read too.** Usually that is one more request in a call already made. Where every first call is full, it takes one of the six, although nothing on home needs it yet. It makes a page opened next quicker, so I would keep it and say so in the pull request.

## What I ran
- One at a time: `s027-grey` 5 and `s023-waiting-since` 17. All passed.
- The trial above: 16 cases on each version of the code.

## Not checked
- S-027's locked files, AC8's limits among them, the whole desk suite, the build and the governance checks. This pass rests on the Builder's runs of them.
- A real phone, a browser or GitHub.
- A stop filed while a page is open: read only, not tried.
- S-029: `scheduler.js` goes into the joined file, so whichever merges second needs a new sync of `src/joined.json`.

My copies are deleted, nothing of mine is running, and the repository is unchanged. Nothing here came from memory.

**Open questions:** none.
