Verdict: PASS
Outcome: The plan puts the owner's answer (L-0296) into approved words exactly: four of Service-Desk's limits and nothing else. Two small additions, worded below, go in before the freeze.

File: specs/S-054.md, draft 1 at 7386045f.

## Must go in before the freeze
**1. One approved place still holds the old numbers and isn't named: S-035 AC5 (specs/S-035.md:83-87).** "Every time limit holds", with its own row for Service-Desk: whole list 4 / 12, the grey goes 20 / 60. Add a line to "What this changes":
"**S-035 AC5** (specs/S-035.md:87): Service-Desk, normal: whole list 4 s, the grey goes 20 s | 5 s and 28 s".

**2. Which limits count for later builds (:39).** The plan says the older timing tools don't decide **S-038's** timing. It says nothing of the builds after it, and S-047 and S-049 were each held to S-036 AC8, whose row changes here. The latest such tool, s049-measure.mjs:20, still holds 4 and 20. Add after "They don't decide S-038's timing":
"nor any later build's: from now on Service-Desk's limits are AC1's, as in s038-judge.mjs".

With these in as written, I don't need to see it again.

## What I tried to refute
- **Does it change more than the owner approved? No.** Whole list 5, newest 20 and 28 for all on normal, and 33 for the newest on weak are the four numbers in L-0296 (docs/LEDGER.md:4216-4217). The rest of Service-Desk's row is as before.
- **Does an approved place still contradict it?** Only the one in point 1. I searched the desk's plans from S-027 on, the handover notes and the project records for the old limits. specs/S-038.md:106 repeats "20 and 60 s", but only to say what stays from S-037. Nobody will time by it, so naming it is optional.
- **Are L-0282, L-0286 and the other two projects untouched? Yes.** They keep 3.5 and 20 on normal and 40 on weak, with their first rows on weak by turns. In s038-judge.mjs:10-11 these stand apart from Service-Desk's numbers.
- **Does it say what wasn't measured? Yes, plainly:** the other two on a normal signal (:64), and the year ahead, whose 30 seconds "may well be missed" (:66).
- **Is each cited line what it says?** Yes, for those I opened: S-027:23, S-032:34 and :37, S-036:120 and :127, S-037:43, :53, :87 and :119, S-038:18 and :23, the ledger, the judge and its test, the timing tools' limits, s027-pulls.test.mjs:15 and the guide's line 21.
- **Can the Check author act on it? Yes.** Four numbers in one line of s038-judge.mjs, and one in its test: 29.95 becomes 32.95. By reading, no other line of that test needs a change. The year's 30 is given apart (s038-measured.mjs:96), so it doesn't move by accident.

## Tell the owner before the final timing
Neither needs a change to this plan:
- **The year ahead will probably miss.** Its limit is 30 seconds, and today's shorter history already takes 29.1. A miss stops the work (:22). By L-0296 they weren't told. Better to say so now than after a long timing run.
- **Luck plays a part on a normal signal.** In one of three openings the newest steps weren't confirmed early. If that is the true rate, five openings have fewer than three good ones about 1 time in 5, *worked out*. Three openings are too few to know the rate. A miss that way still counts, and isn't to be run again for a better answer.

## Lesser
- **The guide (:35):** its sentence is about every project. Write "about 20 seconds, and 28 for Service-Desk", not just the new number.
- **Line 3** has no `frozen_at: none`, which the other plans had as drafts.

## What stays unproven
- That S-038 meets the new limits. The figures are medians of three in a test browser, and the final timing takes five.
- That s027-pulls.test.mjs holds at 20 seconds. The plan is right to run it first, and to stop and ask if it is red.

## Not checked
I read only and ran nothing. I didn't see the timing runs behind L-0296's figures, or S-038's build. I didn't open every line cited only as "stays".

**D-050 flag:** I reviewed S-027, S-032 and S-035 to S-038, whose limits prove too tight here. The first ones rested on worked-out times, and I passed them. I also passed the year ahead's 30 seconds.

No fact here came from memory.

