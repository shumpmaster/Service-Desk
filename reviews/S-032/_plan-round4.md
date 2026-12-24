Verdict: FAIL
Outcome: One blocking matter, your point (4), and a few sentences mend it. The draft is honest that the 60 seconds is missed, but the owner's questions leave out what this plan adds to it, and AC1's half second can't be checked as written. The rest passes.

**Must fix: the grey**
1. **Question 1 doesn't say the plan makes the grey later.** AC1 allows up to half a second more on a limit already missed (:37). Question 2 says only that the plan "doesn't shorten it". The owner's yes would freeze an allowance they weren't told of. Put it under "What you give up": about 0.3 seconds later, half a second at most.
2. **Question 2's B lets a frozen limit slip without saying so.** The owner approved the 60 seconds in S-027. With "Wait", this build isn't held to it and no plan is set to mend it. Say that B means accepting that S-027's limit stays missed until then.
3. **AC1 doesn't say which other grey limits hold.** Draft 3 kept S-027's limits for the grey everywhere. Draft 4 names only Service-Desk's 60 on weak and the other two projects. Say that Service-Desk's 20 seconds on normal still holds this build. It is met now, at 17.5 to 18.6.
4. **"At most half a second" more than what?** No baseline is given.
   - The list grows by half a second a day, so an older figure can't serve.
   - S-027's build report shows five weak runs spread over 1.5 seconds (docs/reports/P-005-S-027-build.md:18), so two separate medians can differ by more than the allowance by chance.
   - Say how it is measured: the same list with and without its head, on the same machine, in turn. Or hold what causes it, such as the bytes added before the records start, with the 0.3 seconds worked out from them.
   - Say too that S-027's measuring script will end red on this grey, and that this alone doesn't stop the build. Otherwise the Builder meets a red run with no rule for it.

With those in, (4) is a fair thing to ask. This plan can't mend the records' download, and it says so.

**Your other points**
- **(1) The owner approves first, then the trial: right.** Nothing else is built before the answer, and a No comes back to the owner.
- **(2) The mark: sound.** The first eighth is more than the head needs, and a No needs all three tries.
- **(3) The new figures:** they agree with each other. I couldn't find reviews/S-030/_build-report.md in the places I looked, so I haven't checked them at the source.
- **My three earlier corrections: all in.** The merge and the deploy approval are named, a head is drawn once for each set in an opening, and the two clocks are told apart.

**Can wait**
1. Line 99 lists "when the first piece came" twice.
2. The page says a large "No" after a single failed try, though you don't count that as a No. Question 1 says "If the answer is No, nothing more is built", so the owner could take one failed try for the end. Have the page say No only when all three fail, or tell the owner that you read the table.

**Not checked:** I ran nothing, and I rechecked no figure but the one cited above.

**D-050:** I passed draft 3, which held this build to S-027's grey limit, and I didn't ask whether that limit was being met. I also passed S-027's plan, whose 60 seconds was only modelled.
