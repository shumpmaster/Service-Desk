Verdict: PASS
Outcome: The two mends work together: other projects' pages lose their grey in the first minute, and a list read whole stays while a later commit is read. No blocking points; three lines of the pull request's text need mending before the owner reads it.

I judged **e83c8e02**, the head of #617, over main 15c9e231.

## Blocking findings
None.

## Mend in the text, not blocking
1. **The "41 of 48" line names the wrong record.** The figures are right, but they stand in tests/acceptance/S-027/README.md, not in reviews/S-027/_place-build-report.md.
2. **The line on a file GitHub never answers says too little.**
   - With 200 questions waiting, all are known by the check at 6 minutes instead of 4, so two minutes behind, not one.
   - It leaves out that the other projects' ready-made lists stay grey until the file is had.
   - The source for both is reviews/S-027/_grey-build-report.md.
3. **"Stops jumping or flickering" claims a little too much.** The row being read stays still. But where the phone read the list by itself, the plan, records and branches still turn grey for a moment at each new commit. "Stops jumping" is safe.

It would also help to say that the 8 seconds are on normal signal; Model-Lab took 24 on weak signal, within its limit of 40. The rest of the text agrees with the records I read. It opens as it must, has every section, and is the same on GitHub as in your file.

## What held

| Point | Finding |
|---|---|
| The join | The served and source code are exactly what an automatic merge of the two passed branches gives. `scheduler.js` equals its served copy. |
| `s027-opening.mjs`, joined by hand | Right. It holds both sides: any project with Service-Desk beside it, and page reads altered for a test. No other line differs from its two parents. |
| `afterPage` | It runs only when the page's own reads were in the call, so the stop record going along does not mark a list as whole. |
| `whole` | It counts only the page's own parts. A stop record that is missing, failing or late does not change it. |
| The stop record while a list says "checking" | A record not had keeps a ready-made list grey and never reads as "not stopped". A list the phone read itself does not wait for it. |
| A list taken away | It still goes: that clears the mark the still row relies on. By reading. |
| The new desk tests (f95a755b) | They cover both cases I asked for. After a rate limit nothing is asked for until GitHub's time is up. With a record never answered, 18 of 30 questions are known at once and all at 1 minute. |
| The two locked checks | They hold what they say, and their README names what they can't see. By reading only. |
| Surfaces | The surface check passes over the whole range. |

**My own trial of both mends together:** 80 questions waiting in Service-Desk, and a later commit whose record is held back.
- I tried the stop record given, failing and never answered, each with a ready-made list and with the phone's own.
- The 27 rows stayed in all six cases, and became 30 once the commit was read.
- There were never more than 6 calls a minute.
- With the record given, the ready-made list's grey was gone at the first look, 10 seconds in. On main it was still there after a minute.

**Seen, and the same on main:** once a ready-made list is confirmed, it stays without grey while a later commit is read. Its "Read 2 min ago" keeps the time of the last whole read, so nothing untrue is told.

## What I ran
One at a time, no browser, on e83c8e02. All passed.

| Desk test file | Passed |
|---|---|
| s027-at-work | 5 |
| s027-grey | 7 |
| s027-pulls | 7 |
| s027-unfinished | 18 |
| s020-rows-2 | 35 |
| s023-waiting-since | 17 |

I also ran the trial above, partly on main too. My copies are deleted and the repository is unchanged.

## What this rests on, not checked by me
- **The browser runs are yours:** S-027's twelve locked files, the grey check and s027-place, and the whole desk suite. They ran on fb5163c8. No code of the desk has changed since, only tests, their README and a report.
- **GitHub's build and governance checks on e83c8e02 were still running when I looked.** On f68a8b3d the build passed. Governance failed there only for the three verdicts not yet filed: design-reviewer, owner and reviewer. Merge only with both green on the final head.
- **The Critic's passes on the two locked checks are not in reviews/S-027.** I have only your word for them. Please file them with this verdict.
- No iPhone, no real GitHub. AC1's registered times still need five openings for each project and signal; there are three so far.

## For the joins that follow
- **S-028:** its rule for taps on the bar and panel must come before the line that clears `lost`, and each new `deskY` note needs `movedY` beside it.
- **S-029:** its joined file must be made again and its speed measured again after this merge.

**Open questions:** none.
