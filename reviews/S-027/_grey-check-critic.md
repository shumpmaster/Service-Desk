Verdict: PASS
Outcome: It holds AC1, AC2 and AC4 fairly, and would catch the minute-long grey. No blocking points; one reading should be written down.

- **"Under 50 s" is fair.** It only asks whether the grey waited for the next minute's calls. One that waits can't end before about 59 s, since AC8 gives calls back only after a minute. A right one took about 6. AC1's 20 s stays with s027-measure.mjs, so nothing is loosened, but a grey of 20 to 50 s passes here.
- **A slow machine** would have to be about eight times slower to turn a right desk red. It can't turn a wrong one green.
- **The 45 and 120 questions rest on a reading, not on the spec's plain words.**
  - AC1 speaks of each project "at its size at the freeze", and AC4 and AC6 put what waits on the owner first. No line says how many may wait, or where the stop record's read comes.
  - The support is AC4's opening: "nothing holds the rest up for long". One small read need not break the order or AC8's limits. I think the reading is right.
- **Without its clones it fails, and doesn't skip.** A missing clone or commit stops it too.

**Can wait**
1. Write that reading in the README, or as a ledger reading like L-0164: the stop record is read within the first minute, however many steps wait.
2. Say plainly what it can't see:
   - a grey of 20 to 50 s
   - pull requests, which the clones don't hold
   - a weak signal or GitHub's own delays
   - the projects as they grow after the freeze
   - that `S027_DESK=right` has not run the three real projects. The README does say the desk at 1d9bd2bd was green on them.
3. Say to run it alone before believing a red on a busy machine, as for the 3.5 s check.
