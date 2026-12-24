Verdict: PASS
Outcome: S-032 draft 5 (9cdf1530) mends all four parts of my FAIL on draft 4. I found nothing that must change before the owner sees it.

Paths: the plan is scratch/d32/specs/S-032.md; the build report is scratch/join35/reviews/S-030/_build-report.md.

**The four parts**
- **Question 1 (:133)** says the grey goes later: about 0.3 s, half a second at most when built, about one second with some twenty old steps waiting. The sums hold at 1.5 Mbit/s: 58 KB is 0.31 s, 94 KB 0.50 s, 183 KB 0.98 s and 200 KB 1.07 s.
- **Question 2's B (:138)** says the 60 s limit stays missed until then.
- **AC1 (:37)** sets apart only Service-Desk's weak 60. Its 20 s on normal and the other projects' limits still hold, and it says which red stops the build.
- **AC1 (:38)** holds the half second by bytes added, which can be tested without the noise of timings.

**94 KB against 200 KB: no contradiction.** 94 KB binds Service-Desk's real list when this is built. 200 KB is the ceiling for any list later, including AC2's made-up one (129 KB with ten waiting). Today's real head, with one step waiting, is 66 KB.

**S-030's figures match the source:** 8.5 / 60.3, every weak opening missing both limits, 45.9 of 60.7 s, and normal rows 2.6 to 2.8 with grey 17.5 to 18.6. All stand at :13-17 as cited.

**The trial page (:100-102)** has the doubled phrase gone, and says No only when all three tries fail.

**Can wait**
1. By the plan's own figures each old step waiting adds about 9 KB, so with more than about four waiting on the build day the head passes 94 KB. AC3 fixes what the head holds, so the Builder couldn't trim it and the stop rule would apply. Tying the 94 KB to the list at the freeze, as AC1's times are (:36), would avoid that.
2. The build report (:16) also has one normal opening at 20.2 s, with #622 alone. The median limit isn't broken, but the room under 20 s is thinner than "17.5 to 18.6" suggests. Worth adding to Facts (:117).
3. The page can say "Yes" while the table shows the first piece came late (:102). The plan admits this but doesn't say what happens then. One line would do: it counts as not clear, and is tried again.

**Not checked:** I only read; nothing was run. I read the changed parts and their surroundings, not the whole plan again. I took the head's sizes (66, 145, 183, 129 KB) from the plan's Facts. I compared the S-030 figures with the build report, not with the raw timings behind it.

**D-050 flag:** this judges my own earlier work. I reviewed drafts 1 to 4, and passed draft 3 without asking whether S-027's grey limit was met. I also passed S-027's plan, which set the 60 s.
