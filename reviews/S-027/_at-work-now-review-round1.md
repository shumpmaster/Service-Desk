Verdict: PASS
Outcome: On a new phone "At work now" is known at the first look instead of after two minutes, with no more calls than before. Nobody is told as at work or as ended on the set's word. One of your four points does not hold: on Model-Lab a phone with no list does not keep today's order. It harms little, but I would mend it before the merge.

This covers 37329334 alone. S-025's locked run on it is still to come, and I would not merge without it.

## Your hardest points
1. **At work, or not, on the set's word against main: no.**
   - I opened a phone, then moved main on so that one session ended, one was opened again and one was new. While GitHub refused those three files the page said "Checking" and named nobody. Once they were read it told them from main.
   - The same held for a phone whose kept set has no session fingerprints, as one filled by #615 will have.
   - This also mends a fault in b8c1b6e7: by reading, before the list was built again there, the page could take who is at work from the set.
   - **Still so, and not from this commit:** a session main holds as open is named by no project's "At work now". The code comments give S-025 AC8's locked check as the reason. In my trial the page said nobody was at work while one was open. The session opened again after its end is told as ended, as you say.
2. **Calls: inside the allowance.** I merged b7905f7d into copies of both commits, without conflict, and counted a first open filled from a set, on the small stand-in:

| | b8c1b6e7 | 37329334 |
|---|---|---|
| Calls in the first 60 s | 10 | 10 |
| Most in any 60 s (at most 12, S-027 AC8) | 11 | 12 |
| Calls in all | 20 | 20 |
| Who is at work known at | 120 s | 1 s |
| Last record text asked for at | 120 s | 120 s |

   This stand-in did not make "Waiting since" read far back on main, so its longest reads were not in the count.
3. **Does anything come later?** Slightly.
   - What dates a waiting step still goes first, and the count was final at 1 second in both.
   - The session files go before all the other optional records, not only the verdicts: the log, specs, requests and project plan too. At most 25 files move ahead, so those records come about one call later. The histories follow all the texts, as before.
4. **A phone with no list keeps today's order: no, not in a project with 25 session files or fewer.** With no list, every session file counts as "not known". Model-Lab has 23, so all go first and its specs and requests move back by up to one call. The stand-in showed the changed order with one session file. Service-Desk has 84, so nothing moves there.

## Mend before the merge
- Move the files forward only when there is a list: `if (list && at.length <= BLOB_BATCH)` in `stillMissing`. I did not try it. Add a case with no list and few session files that fails today.
- Correct the comment beside it, "before the many review verdicts": it is before every other optional record.

I do not block on this: no criterion fixes that order, and the cost is about one call.

## What I ran
- Six desk test files on the merged copy, one at a time: 48 passed, none failed. They are `s027-at-work` 3, `s027-sessions` 3, `s027-pulls` 7, `s027-unfinished` 16, `s023-waiting-since` 15 and `s027-count` 4.
- `s020-first-open` ran no tests: it needs `S018_CLONES`, which I had not set. Please run it, since it counts the first open on Service-Desk's own files.
- The scope guard passed. The three served copies equal their sources.

## Not checked
- The first minute on Service-Desk's real size, where the call count matters most.
- The locked tests, the whole desk suite, the build and the other governance checks.
- Any browser, iPhone or weak signal. The stand-in answers at once, so a real phone takes longer than 1 second.

My copies are deleted, the worktree is untouched, and nothing of mine is running. Nothing here came from memory.

**Open questions:** none. For #615 I am waiting for S-025's locked result.

