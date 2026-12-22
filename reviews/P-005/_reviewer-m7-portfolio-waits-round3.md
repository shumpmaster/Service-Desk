Verdict: PASS
Outcome: Session rulings no longer cost repeat reads, a dispatch-log month that cannot be read now says "Can't read since", and nothing starves or loops in any likely case.

This is round 3 and covers 529b0818..4b837454 only. The two test files pass (26), `surface_guard` is OK, and I ran live-path probes at 4b837454 and 529b0818. For the failing-text probes I made the stand-in stop a call as the real function does: six reads at once, and anything already read is still answered.

**What you asked me to check**
- **30 session rulings:** the second and third opens make 0 history reads in 2 blob calls, as at ec80a437. The blocking finding is closed.
- **A file that arrives, leaves and returns:**
  - Arriving with an empty history, it says "Can't read".
  - Once it leaves, the project reads fine.
  - When it returns, it is asked for at once and dated.
  - Leaving and returning again costs no further read.
- **Starvation, one unreadable log month:** 30 other texts and both cards' histories were all read. At 529b0818 neither card's history was ever asked for in 60 minutes. The core screens' read stayed good throughout.
- **Looping:** with one or eight unreadable months there is about one blob call a minute while they fail, never over 25 units.
- **Recovery:** once the month can be read, its failure mark clears, and the project and its steps are back within 4 minutes.

**Not blocking**
1. **Six or more unreadable texts at once can still starve others.** They fill the call's first six places every time. With eight, 17 of the 30 other texts, and a card's history that had failed once, were not read in 60 minutes. The project says "Can't read" meanwhile and recovers fully. 529b0818 was worse: it read none of the 30. This is very unlikely, so recording it is enough. Rotating failed texts, as failed histories already are, would fix it.
2. **A leftover mark.** A text that arrives in a call cut short by another failure is kept and used, but stays in `st.blobFailed` (src/lib/scheduler.js:1483). I found no visible effect, because the mark is only looked at for a text not yet held.

**To record as known, as you said:** a decision card's notes file changed after it was added still leaves "Checking".

My worktree is removed, and I moved no shared ref.

