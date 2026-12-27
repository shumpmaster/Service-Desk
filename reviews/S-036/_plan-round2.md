Verdict: FAIL
Outcome: Four of the five first-round points are mended, and the fifth nearly is. Three things the changes opened still need words: a failed check of main would usually show late, the speed stop contradicts itself, and question 3 isn't ready. None needs a new design. Ask questions 1 and 2 now and drop question 3, and the owner need not wait for S-037.

I judged 520054aa (its header says "Draft 3") by reading, in scratch/df36/. I ran nothing. Line numbers are specs/S-036.md's unless named.

## The five points

1. **Checks and deploys: mended.** The words are settled, S-028 is named, and the job reads the checks, not the phone. I read `verdict_status` (governance/checks/owner_signal.py:148-181): "Owner verdict needed" is posted only when all else passed, as AC5 says.
2. **Calm line: mended.** "Nothing needs you." and the read time stay, sessions at work are named, and the change is in the table.
3. **Gaps put off: mended.** Every gap on the card has a row. The frozen date is in AC2, and the key's line says what isn't shown.
4. **Speed: nearly.** All six rows, both signals and two timings are there. See must-fixes 2 and 3.
5. **Approved words: mended.** J2's five new words, S-028 AC7 and AC54 are named.

## Must fix

**1. A failed check of main would usually not show until the next merge, and the owner isn't told.**
- The list's job starts on the same push to main as the checks do (.github/workflows/desk-ready-list.yml:10-12, governance.yml:11-13). Unless the checks finish first, that push's failure isn't in the list.
- The job's six-hourly run doesn't mend this: it makes nothing when main hasn't moved (desk-ready-list.yml:80-95).
- `scrub-proof` runs on Mondays without any push, so its failure waits too.
- So main can be broken while the timeline shows nothing. Question 2 says only that "a line can be out of date". Here there is no line at all.
- The same holds for a pull request with a newer commit, or with checks unfinished when the list was made: its line is missing, and nothing says why.
- *Mend, one of two:*
  - Let the job make the list again when a counted check of main finishes. Say what that costs in runs, and that it changes the workflow the owner approves anyway.
  - Or say it plainly in question 2 and in the key's line: "Checks as they stood at the last merge. A newer failure isn't shown yet."

**2. The stop rule is strong enough to stop, but it stops for the wrong thing and doesn't bind S-037.**
- **The sum leaves no room.** From 858 KB to 990 at 6.6 seconds a MB adds 0.87 seconds to 11.1. That is 11.97, not 11.9, before the phone's own work and 0.06 a day.
- **So the first timing will probably miss.** Then "a miss stops the work", or question 3's answer takes out promised steps. Yet S-037 is to mend just this. Model-Lab's known miss gets an exception for that very reason (:96), and Service-Desk's whole list doesn't.
- **Nothing says what happens with S-037.** The room is asked only for going before it. Its duty to shorten the list stands only in Facts (:170).
- *Mend, in AC8:*
  - Say plainly that part 2 goes live with S-037. By your own sums it can't meet the 11.5 needed to go first.
  - Treat Service-Desk's whole list on weak like Model-Lab's first rows: a miss holds back the merges, not the build. Any other miss stops the work.
  - Time the finished code of both plans together, all six rows. Nothing goes to the owner unless every row is within its limit, with a named room.
  - Say what happens if S-037 isn't approved or falls short: part 2 stays unmerged and comes back to the owner.

**3. Question 3 should go, or tell its true cost.**
- It says "if the timeline gets too slow". The plan's own sums say it is at the limit already.
- It doesn't say that the next plan is meant to mend this. So A gives up two promised things perhaps for nothing, and B's "waits until the page is faster" sounds worse than it is.
- I asked for this order in round 1. S-037 sharing the version changes that.
- *Mend:* drop it. Nothing goes out. If the two plans together still miss, ask then, with measured figures. That spares the owner a question. The gap table's row (:35) and first step 2 (:141) follow.

## Your questions

- **Is asking before S-037 fair?** Yes for 1 and 2: neither answer depends on it. No for 3. The text must then say in one plain sentence that these mends reach the owner's screen only with the shorter grey, whose plan they haven't seen. The closing paragraph (:204) only hints at it.
- **Are the questions plain and complete on a phone?**
  - **1:** yes. Both costs are true to the counts in Facts.
  - **2:** plain, and complete once must-fix 1 is in.
  - **What the yes also approves:** "The cut" and "What this changes" are 13 rows of codes, unreadable on a phone. On the card, give the promises that get smaller in a few plain sentences.

## Can wait

1. **AC5's table has holes.** No row fits a check that was cancelled or timed out. Nor one where the status says "Owner requested changes", which is a recorded reason, so "reason not recorded" would be untrue.
2. **The colours:** AC5 says "none" for two of the new words, and the J2 row says grey for all five. Use one.
3. **The calm line will seldom name a session,** since the one at work since 21 December has no file on main (:178). Add that to "To know".
4. **The room:** 11.5 on the whole list gives about 8 days of growth, not the two weeks given for the grey. This falls away if part 2 goes with S-037.

**Not checked:** the counts in Facts and the figures from GitHub, how long main's checks take beside the list's job, the operating model's and Model-Lab's own workflow files, the locked tests named, and S-035 and S-037.

**D-050 flag:** must-fix 3 corrects my own round 1 advice to ask for the order now. I also reviewed S-032 and S-033 earlier, whose limits and sums must-fix 2 rests on.
