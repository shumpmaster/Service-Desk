Verdict: PASS
Outcome: Both commits are right. "AI sessions: can't check" shows only where the list can't be brought up to date as things stand, and it never says nobody is at work. No blocking points.

This covers 88f7e6f3 and a805cfc2 by themselves. The verdict on S-028 as a whole is still to come.

## a805cfc2: your two questions
**1. Does it say "can't check" while a check is still under way? Only during a retry.**
- The words use the same rule as the Now line above it (`cantCheck`): the pull requests refused or the stop record unreadable while the list is grey, or no connection. So the two lines agree.
- On the stand-in:

| State | The row |
|---|---|
| Pull requests refused | "The pipeline: no run on GitHub · AI sessions: can't check", still mark |
| A retry is out, no answer yet | The same words |
| First request out, nothing refused yet | The pulse, as before |
| No connection, sessions not read | "AI sessions: can't check", still mark |
| Connection back | The pulse again at once |
| Sessions already read, then no connection | Unchanged: "No AI session at work", with the last one |

- During a retry the words are briefly behind. By reading, the real page ends a silent call after 30 seconds, and the first good answer clears the refusal. Going back to the pulse at each retry would make the row flicker, so I would leave it.

**2. Does it hide an open session that is known? Not by this commit, but one can be hidden.**
- The page already names no open session while the session lines count as unread. That came with "At work now" (37329334). This commit only puts words where there was a bare pulse.
- **By reading,** a phone with a ready-made list may have read a session file that says "open" while the pull requests are refused. The list can't be built again, so the row says "can't check" and not that session's name. The sheet can still list the session, as "Began…", if the list already held it.
- That is cautious, not untrue. Naming an open session whose file has been read would be better, and can wait. Please put it in the known limits.

Runs on GitHub are still named, with the moving mark. The sessions sheet says the same words, and leaves out the handover part as it did before.

## 88f7e6f3: right, by reading
- The line stays one line wherever it fits. Otherwise the project's name takes a second line beside the kind, and at large text the kind goes below it, whole. Nothing is cut.
- L-0164 settles the clash inside AC1 between "on one line" and "nothing cut". It is your reading, not the owner's ruling, so the pull request should tell them in one line that a long name may take two lines.
- The new desk test reads only the style rules. The look at 390 and 360 px, and at 200% text, needs the browser.

## What I ran
- Three desk test files, one at a time: 29 passed, none failed. They are `s027-at-work` 6, `s028-rows` 5 and `s020-page` 18.
- One light trial of the row, for the table above.
- The served copy of `tl-page.js` equals its source.

## Not checked
- The locked files. Those of S-025 and S-027 that look at "Checking" while the connection or the pull requests fail matter most here.
- An unreadable stop record: by reading only.
- One thing I did not follow to its end: after the connection went and came back and the pull requests answered, the row still said "Checking Service-Desk…" two minutes later. It was not claiming anything untrue, and I did not compare it with the code before this commit. Worth one look at how long it lasts.
- The whole desk suite, the build, the governance checks, and any browser or iPhone.

My copy is deleted and nothing of mine is running. Nothing here came from memory.

**Open questions:** none new. Last round's question, whether the row may say "No AI session at work" while one is open but not placed in the project, still waits for an answer.

