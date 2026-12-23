Verdict: PASS

Outcome: 2b54b3dc closes the "gave up" case, and one file GitHub never gives doesn't make a phone fetch the ready-made list at every opening. One side effect should be mended soon: a phone with a nearly whole list of its own shows nothing while it is offline.

I read that commit only. This PASS does not stand in for the locked check or the browser steps, which I have not seen.

## Your three questions
1. **Does it close the case? Yes.** A read that gave up on files now asks for the set, and no undated row is drawn while it comes. A store from an earlier preview is known by its undated rows. That sign gives no false alarm on today's lists: Service-Desk's (7,938 events) and Model-Lab's (2,126) hold no undated row.
2. **Can one missing file make a phone drop a good list, or fetch every time?** I kept one newer file from ever arriving:

| The phone's list | What happened |
|---|---|
| Drawn from a set, or joined onto one | Drawn at once at every later opening; no set asked for |
| Its own, and a set can be had | Replaced by the set once; nothing fetched at the two openings after |
| Its own, and there is no set | Drawn as soon as that answer comes; asks again at each opening, 3 small requests in 20 minutes |
| Its own, and the set can't be reached | **Hidden for 30 seconds, then drawn** |

3. **A rewritten main: left as it was, and the commit doesn't say so.** A half-read store after a rewrite still keeps its time and asks for no set. In my run the page drew its earlier list throughout, and the next opening was whole at once. Main is not normally rewritten, so I would leave it, but L-0157 or the pull request should say so in one line.

## Should fix soon, not blocking
**Offline, that last phone shows no list at all.** By the code, time without a connection doesn't count towards the 30 seconds, so the list stays hidden until the connection is back. S-027:41 says a held list is drawn before any answer from GitHub.
- **Who it touches:** only a phone whose own read gave up on a file and which has not yet had a set. One good opening ends it.
- **Mend:** also draw such a list while there is no connection.

## Can wait
- The new kept time reads `head.commit.committer.date` with no guard. Other code checks that a commit has a committer. A commit without one would throw while saving. GitHub normally gives it, so `?.` is enough.

## The other change in the commit
A read finished between two checks now takes its newest commit's time. That is right: the time is never later than what the list holds, so "Mark as seen" can't pass over anything.

## One more PR sentence
Add to my earlier six: "If your phone's own list is missing even one file, it waits up to 30 seconds for the ready-made list before it shows. With no connection it shows nothing until you are back online." Drop the second sentence if the mend goes in.

## What I ran
- Eight desk test files, one at a time: 61 passed, none failed. `s027-unfinished` is 14 of 14.
- The build passed, and a trial merge with today's main has no conflict.
- My own trial openings, as above.

## Not checked
- The locked check 335fb680 and its result, any browser, a real iPhone.
- Personal-Org-Operating-Model's list for undated rows.
- A phone truly offline: I ran it with every request failing, and read the offline rule in the code.

My copy is deleted and nothing of mine is running. Nothing here came from memory.

**Open questions:** none.

