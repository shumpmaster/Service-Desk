Verdict: FAIL
Outcome: The cut is right, and most of the owner's gaps are mended well. But the checks would show false failures, home's calm line loses part of what was promised, some gaps are put off without the owner being told, and the speed check misses the part of the file that decides the grey. All five points can be mended in the plan's text.

I judged draft 1 (79fb250a) by reading it and its sources in scratch/df36/. I ran nothing. I did not open the Definer's report, because my role may not see a writer's own summary. The gap list is questions/P-005-m7-accept.md there.

## Must fix

**1. AC5's checks and deploys would show failures that aren't failures.**
- **A question it had to settle first.** S-028 (frozen) says the item that reads checks in "must settle both first" (specs/S-028.md:169, :185):
  - A pull request's checks go red only because a verdict is missing or says FAIL. The owner ruled that this is not a break (L-0137).
  - Whether a deploy the owner refuses is recorded as failed.
  - The plan settles neither, and doesn't name S-028 at all.
- **"As GitHub gives them" makes it worse.** The one result the desk asks for today (src/lib/github.js:84) also counts commit statuses, by my knowledge of GitHub. So `owner-verdict` would be in it, which S-028 AC7 says is never red. A pull request that only waits for the owner could read "Checks failed", in red.
- **A result can go stale.** Checks can finish or fail with no change to the pull request. The phone asks "only for those changed since" (AC6), so "Checks running" could stand for good.
- **The key.** The plan says no record tells whether the desk's key gets the checks. One does: library/facts/F-gh-fgpat-limits-01.md says keys of this kind can't call the Checks API, and S-020:554 repeats it. Cite it, and say who then reads the checks: the job or the phone.
- *Mend:* say which checks count, how a missing verdict and a refused deploy read, and how a result is kept true after the list is made.

**2. Home's calm line is watered down, and the change isn't named.**
- The owner was told the gap is "the sessions at work and the count of quiet projects" (L-0129). S-020 AC54 also says "what the AI team is at work on".
- AC7 says only where work was last recorded. The table names only the meaning of "quiet" as changed.
- *Mend:* name the sessions the records show at work, and fall back to "Last work recorded" when there are none. If that can't be done, put it to the owner as a change. Also say that "Nothing needs you." and the time of the last read stay.

**3. Gaps are put off, or may be dropped, without the owner being asked.**
- **Checks that ran for no pull request** move to part 3, those on main included. Question 2's A gives as its only cost that earlier failures don't show. It must also say that a failed check on main won't show. The key's line that checks aren't shown (L-0123) can't simply go. It must say which still aren't.
- **"A frozen plan's date can be wrong"** was on the owner's list. The plan says only, inside Facts, that no date shown is wrong today. Mend it, or put it in part 3 and tell the owner.
- **Single commits on branches, then library facts,** are cut if a limit is passed, "and the owner is told". Both were promised as the next item (L-0123). Ask for that order now, in the questions, or ask before cutting.

**4. Part 2 could miss the grey's 20 seconds, and the plan may find out too late.**
- **Only the list's first file is sized.** The grey hangs mostly on the second, the records: 46 of 60 seconds on a weak signal (S-033, "problem"). The plan gives no figure for what the new steps add there.
- **The new reads aren't counted.** The grey waits until every newer branch and pull request is read. Part 2 adds one compare for each branch that moved, and there are 74 branches.
- **No weak-signal grey is given,** for any project. Its limits are 60 and 40 seconds.
- **The room is small.** The median is 17.0 seconds and the slowest 19.1, before the growth until part 2 is built.
- **The one timing comes first,** before the phone's part exists. *Mend:* time it again with the finished phone code, on both signals and in all three projects, before anything goes to the owner. Say that a miss then stops the work too.
- **The grey's own plan.** S-033 says it "should be the first plan after M7", and by its sums the 60 seconds are passed around the end of January. Here it only "could join". Say plainly which goes first, and why.

**5. Approved words change that the table doesn't name.**
- S-020 J2 (:706) is a closed set of states. "No end recorded" isn't in it.
- S-028 AC7, by point 1.
- S-020 AC54's "at work on", by point 2.

## Your other questions

- **Can each criterion's check fail?** Yes for AC1 to AC4 and AC6, and the counts in Facts make good checks. AC5 can't be judged until point 1 is settled.
- **Is a value guessed?** No. The 24 hours rest on counted silences, and the choice is the owner's. "No end recorded" is true. But all 14 sessions had handed over, and that is on record. "Handed over, no end recorded" would say more.
- **Are the three choices the owner's?**
  - **1:** yes, and plain.
  - **2:** yes, since it narrows approved words. Its cost is incomplete (point 3).
  - **3:** yes, since it moves a limit. But 5.7 seconds was measured on 25 December, on Model-Lab alone. The operating model has no figure with the new form. Say so, or ask once both are timed.
- **Is the cut right?** Yes. One version, three merges and one preview deploy is the fewest I can find.
- **The private project:** I found none of its record names or words, only its counts.

## Can wait

1. **AC7's strip:** say whether home fetches one file or both, and whether a strip drawn from an unchecked list is greyed. Give the owner the download, about 1 MB a day for Service-Desk on each device.
2. **The portfolio in the project list:** the weekly sample reads that list and the portfolio's own entry (src/tools/weekly-sample.mjs:450-455). The Builder checks every reader of that file.
3. **AC3:** "its pull request's outcome sentence" is not defined. Say which line it is.
4. **AC4:** L-0121 counted 100 missing reviews. Confirm that none of them is from before 6 December, since those stay out.
5. **The header** names M7, which is already reached. Say "M7's recorded gaps".

**Not checked:** the counts in Facts, the locked tests named as changing, and the figures from GitHub. I did not see S-035.

**D-050 flag:** I reviewed S-033, S-032 and S-028 at earlier stages, and points 1 and 4 rest on their words. I have not judged this plan before.
