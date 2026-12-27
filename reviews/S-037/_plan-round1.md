Verdict: FAIL
Outcome: The idea is right, and safer than S-033's first draft. But by its own figures it doesn't last a year, the page would call unchecked steps checked, and pull requests are in neither the new file nor its proof. The owner also isn't told that another plan is due by about mid-February.

I judged draft 1 (44e2a10d) by reading, in scratch/df37/. I ran nothing. Line numbers are specs/S-037.md's unless named.

## Must fix

**1. The new records hardly depend on days, so the cut may stop working as the project grows.**
- They are 1.13 MB for 14 days and 1.09 for 7 (:126). Half the days saves 4%. So "they hold fewer days" (:52) gives almost nothing back.
- Much of the file goes in whole, whatever the days: the plans, the ledger with all its older versions, the dispatch log (:98).
- With S-036 it is 1.2 MB against a cap of 1.5. Over the cap at three days, "nothing is cut and the page waits as today".
- AC2 tests a year with "plans and ledger alike" five times as long. If those are even a third of the 1.2, they alone pass 1.5 MB. AC2 then fails its own test, and the owner's "stay under 30" is untrue.
- *Mend:* give the file's size by part, and at 3, 7 and 14 days. Then cut what grows, such as old ledger versions and finished plans, and show the year's sum.

**2. The page would say steps are checked that aren't.**
- "Checked back to 12 December" (:62) stands over about 1 newest step in 40 that is still grey, and over steps the phone couldn't build at all.
- *Mend:* "Newest steps checked, back to 12 December. Those in grey are still being checked."

**3. Pull requests are missing from the new records and from the proof.**
- J1's list (:98) doesn't name pull requests, or S-036's checks and deploys. They are among the newest steps that matter most.
- The 1,350 of 1,385 was counted with "no pull requests or session files, nothing newer" (:127). So the 1 in 40 told to the owner isn't yet known for the real page.
- *Mend:* say which file holds them and add their size. Count again with them in before the owner is given the figure.

**4. A list's step can lose its grey while something newer changes it through an old record.**
- The job proves its names with nothing newer. AC3's guard, "names no record, commit or spec that isn't here" (:58), covers only steps newer than the list, not the list's own.
- Example: something newer names a record left out, and through it changes where a step from last week belongs. The phone can't see that. Its own building and the job's list still agree, so the grey goes.
- *Mend:* if anything newer touches or names a record that isn't here, every step it could bear on stays grey. If that can't be told, all do.
- Add to J2's cases: a revert; a pull request merged, closed or renamed since; a branch rewritten or deleted; a session ended or opened again since. First step 2 must run them too. It is a good test, and "one that isn't stops the work" is the right rule.
- Say also what happens to a step the phone makes and the list lacks. There were two (:127). It must not pass as "newer".

**5. The owner's question leaves out four things.**
- **It isn't lasting for the whole list.** The 12 seconds come back "in 5 to 10 weeks" (:131), and the sign "Time to leave old steps out" comes in late January to mid-February (:73). So another plan is due then.
- **A checked step can still prove wrong.** "Nothing looks checked before it is" is too strong beside AC4's "1 step was put right after the full check". Say both, and that the aim is none.
- **Faults get harder to place.** S-029 told the owner that "a fault can still be traced by name" (specs/S-029.md:94), as something better than promised. Short names take that back. Give the gain, about 0.3 seconds.
- **The 19 seconds** leave out the "not known" 3 seconds of your own table (:22). Say "about 20 to 25, not yet tried".

**6. Model-Lab's miss would hold up everything, and the plan says otherwise.**
- "Its merge isn't put to the owner" (:49) sounds like one project waiting. But the new desk asks only for version 2. Without Model-Lab's version 2 set it falls back to the slow reading, about 5 minutes.
- *Mend:* say that nothing is merged or deployed in any project until all three pass.
- **A cheap way to more room:** Model-Lab is worked out at 5.4 with a head and 4.9 without, and about 150 KB puts it right on the edge. Raise that threshold, say to 200 KB packed, so that it stays without one.

## Your questions

- **Can a step lose its grey too soon?** Mostly guarded: the phone builds it, the list agrees, and everything newer is read first. Point 4 is the hole. A session silent for 24 hours is worked out by the phone's clock, so that holds.
- **Do two weeks suit all three?** For Service-Desk the days hardly matter (point 1). The other two aren't cut today. But the operating model gave 29 of 43, under AC5's 9 in 10. So it wouldn't be cut even past 1.5 MB, and has no lasting mend. Say so.
- **The older steps' time:** told honestly: 45 seconds, a minute by the end of January, 3 to 4 minutes in a year. **A cheap end to it:** make the sign a promise. At 8 MB of old records it comes to roughly 80 seconds by your 6.6 a MB. Tell the owner: "We come back to you before it passes about 80 seconds."
- **Approved words not named:**
  - S-031 AC6 (:167) and S-032 AC5 (:60): one draw ends the grey.
  - S-033 AC5 (:48): a bad packed file means "today's two files alone".
  - S-033 J1 (:67): the order the files go up.
  - S-029:75 and :94: a fault traced by name.
- **Can each check fail?** Yes. AC5's comparison and AC4's count of steps put right are good.
- **The sums:** the weak and growth figures hold together, but for the 19 seconds.
- **On a phone:** one question is right. A's paragraph is long; split it into gain and cost.

## Can wait

1. **"If under 9 in 10 agree, nothing is cut":** steps that don't agree stay grey anyway. One busy day could then put the wait back to 45 seconds. Consider cutting all the same, and only raising a sign.
2. **AC6's fallback:** if the iPhone doesn't hand over a packed list in pieces, the whole list takes about 11.7 of 12 seconds. Try that on the iPhone before the build, not on the finished preview.
3. **The stop at 60 seconds:** all confirmed is back there about the end of January. If the build ends later, AC1 stops it for growth alone. Say what happens then.

**Not checked:** the sizes, the trials in Node, the locked tests named, and S-036's draft 4.

**D-050 flag:** I passed S-027, S-029's later uses, S-031, S-032 and S-033, whose words and sums this rests on. S-033's "Kept for later", which this plan carries out, passed my review without anyone asking how much of the records depends on days.
