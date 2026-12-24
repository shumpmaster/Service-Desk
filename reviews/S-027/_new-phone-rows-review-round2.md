Verdict: PASS
Outcome: The blocking fault is gone. When GitHub refuses the pull requests, a phone with its own list shows main's new steps again and says why some may be missing. AI sessions and handovers still stay. No blocking points.

This covers b8c1b6e7 on top of e0ac6d65: the mend, test 3 and the new case. S-025's locked run on it is still to come, and I would not merge without it.

## The three changes
1. **The mend: right, and a little wider than the one I tried.** The check that the drawn list already holds the pull requests is gone too. So a list drawn without them also waits while their first read is still to come. I looked for harm and found none:
   - **Own list kept without them:** it waited, greyed. Once GitHub answered, my next look, a minute later, had the pull requests and the new steps together, with no draw in between that lacked them.
   - **GitHub never answering:** old and new code gave the same result.
   - **By reading:** the real page ends such a call after 30 seconds and counts it as failed, so the wait ends there. The stand-in has no such limit, so I did not see that happen.
2. **Test 3: right.** The case the real desk never gives is gone. The test fails if I take the rule out, so it does guard it.
3. **The new own-list case: right.** It runs on the real scheduler and covers the wait, the refusal with the new step and the sentence, and the return within 65 minutes. It fails on e0ac6d65's code, as you said.

## Can wait
- On a refusal, an own-list phone still loses its old pull requests from the list until GitHub answers and the wait ends, up to an hour. #615's code does the same, and the page says so. You have named this for later.

## What I ran
- Four desk test files, one at a time: 57 passed, none failed. They are `s027-sessions` 3, `s020-pull-words` 10, `s027-pulls` 7 and `s020-live-gaps` 37.
- The two counter-trials above, and stand-in openings with the pull requests refused, silent and answering.
- The scope guard passed on both commits. It merges without conflict with b7905f7d.

## Not checked
- The locked tests, the whole desk suite, the build and the other governance checks.
- The real-records comparison of sessions, which I ran on e0ac6d65 only. The session code has not changed since.
- The branch together with "Waiting since": if they go in as one, the merged head needs the desk suite and S-025's locked run.
- Any browser or iPhone.

My copies are deleted, the worktree is untouched, and nothing of mine is running. Nothing here came from memory.

**Open questions:** none. For #615 I am waiting for S-025's locked result.

