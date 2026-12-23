Verdict: FAIL

Outcome: on #613 at a8cc3f6f, one point is left, and it needs a decision from the owner, not a code fix. The one-minute retry breaks a frozen rule in S-001 that only the owner may change. My round 1 fault is fixed, and I found no fault in the row hold or the jumps. If the owner agrees to the one-minute retry, record it and add it to the PR; I then have nothing blocking. `src` and `tests` are the same at a8cc3f6f as at d01e8f03, where I tested.

## Blocking: the one-minute retry
- **The frozen rule:** specs/S-001.md:15975-15983 says a failed read of the pull requests is tried again after 5, 10, 20 and 40 minutes, then every 60. While it waits, "the page makes no J12 read, head change or not".
- **S-027 does not except it.** It lists the frozen rules it changes and says "Only the owner may change these". Its one exception to the retry rules is for parts of the ready-made file. L-0070 also keeps "a frozen spec's meaning" for the owner.
- **The new locked tests now enforce the retry.** I put the five-minute wait back in my own copy. Three of the four "refused" and "still out" tests in s027-gaps then failed, because they allow only 5 minutes after the read is free again. That is more than the spec asks.
- **I recommend keeping the one-minute retry:**
  - Otherwise one failed read keeps the list grey for at least 5 minutes, and longer after each failure.
  - It applies only to a page on screen whose list came from a set and isn't confirmed yet.
  - It adds at most one call a minute, which stays inside the daily limit by my arithmetic (about 6,700 of 10,000).
  - GitHub's own rate limit is still waited out for 60 minutes.
- **To close it, either:**
  - get the owner's yes, record it in the ledger against S-001 J12, and add one line to the PR; or
  - go back to five minutes, and have the Check author lengthen that limit.

## The Design reviewer's point: does not block
The page's reason is true, but it is not the whole reason.

| Reads refused | What the page says | Was the stop record read? |
|---|---|---|
| Merged pull requests only | "Can't read … pull requests since 12:00 pm" | Yes |
| Service-Desk's open list, or both | "Can't check whether this list was withdrawn" | No. The whole Service-Desk check fails, so it is never asked for |
| Model-Lab's open list, or both | "checking for anything newer", still there after 12 minutes | Yes |

The Model-Lab row is the weaker one: every check fails and the page never says so. It stays grey, so no row is wrongly confirmed. Fix it in a later change.

## "None within 30 seconds": the test's clock is late, not the desk
- **At normal speed,** today's reading began 30.0 s after the request with the page shown, 30.4 s offline and 30.4 s hidden. A failed second part was asked for again after 0.04 s.
- **At the test's 5 times speed, run alone:** 31.2 to 31.7 s.
- **Inside the whole file:** 46.1 and 49.6 s, both red. The page was first drawn 15.3 and 19.0 s after the request, and today's reading began 30.8 and 30.7 s after that.
- **Cause:** the file opens many pages at once, so the code takes about 3 real seconds to load, and the test counts them as 15. The 7 s retry fits the same cause; I did not reproduce it.
- "No set at all" also went red in both of those runs, on its 4-second limit.
- **The Check author should fix this:** run these tests alone or at normal speed. The limits themselves are right.

## Your five questions
1. **The grey and the pull requests: closed.**
   - All six cases pass: first and later opening, with the read answering, still out or refused.
   - With `src` from d2d3d6e0, 25 of the 28 s027-gaps tests fail, including the four on this fault.
   - A pull request closed unmerged while the desk was shut is handled by the check of open ones. I confirmed that by reading only.
2. **The row hold: no fault found.**
   - With a real touch drag held through the join, the row stayed exactly with the finger, with scroll anchoring on and off.
   - After lifting, nothing jumped, and there were no scrolls in the next 20 seconds of desk time, so no loop.
   - A jump tapped as a push came in landed on its step and stayed there after the next check.
   - A jump opened on a grey list held its row as 17 events joined.
3. **Waiting for a call still out: it can't wait for ever.** I left one unanswered. It ran out at its 30 s limit, the text was asked for again, and the grey went 34 s after the call was sent.
4. **The operating notes match the code and the workflow.** I checked file names, sets kept, times, running by hand, withdrawing, stopping, "all" and the processor-time steps.
5. **s027-gaps** otherwise asks what AC2 and AC6 say, and its 1 px allowance is fair. One gap: the "says why" tests check only for "As of" and a time. The desk's own test checks the reason for a refused read.

## The PR's words
The opening paragraph is plain and now covers my points 2 and 3: the weekly check, the processor time and what follows, and the two false flags. Add two things:
- the one-minute retry, if the owner is to approve it;
- who reads the processor time, since the body doesn't say.

## What I ran
- **Locked:** s027-gaps 28/28; s027-refuse 27/29 twice, as above. I did not repeat the other S-027 files.
- **Desk tests:** pulls 7/7, read 12/12, jumps 19/19, loading 11/11, map 14/14, rows-2 34/34. The build check passes.
- **Scope guard:** OK over 88 commits.
- **CI on a8cc3f6f:** build, pr-body and owner-signal pass. Governance fails with 3 violations; the two I could read are the missing owner's and reviewer's verdicts.

## Not checked
- A real iPhone, or a true fling: my drag was Chromium's touch input.
- The speed measurement, which I did not repeat. Service-Desk on weak signal is close to its limits: 9.5 of 10 s and 55.0 of 60.
- The older suites.

My worktree is removed, and I changed nothing in /home/user/Service-Desk.

