Verdict: PASS
Outcome: M1 is mended. At the true pace one push now greys the page once, and the later read of the branches greys nothing. The wash and the push's own grey are as I passed them.

Reviewed: a1f43700 on top of b5b1cedb, against the plan at c6c39f93 and your ruling.

**Must fix:** none.

**What I looked at**
- **The change:** a rebuilt list now greys the page only if main, its branches or its pull requests bring something new. Main's own tip, at a commit already read, no longer counts as new.
- **My g8 look again, true pace, 440 light, one push:** the page opened from a ready-made list greyed at 1.25 s and was done at 1.36 s. The branches were read again at 299.8 s, with main's tip as the only change, and no grey came.
- **Your extra case, main found first by the branches:** I ran the locked check `s039-after-moves`, 3 of 3. The page greyed once, at the check of main about a minute later, then showed the new step. A moved branch still greys the page once.
- **The next two reads of the branches after a push:** locked check `s039-after`, 3 of 3, no grey.
- **440 dark and 390 light:**
  - Each picture had exactly one mark, on the row nearest the pointer. That held through redraws, pushes, folds, a filter, a step landing beside Now, and addresses that name a step.
  - With answers held, the rows and map greyed, the card said why, and everything came back in place.
  - The screenshots look right in both.
- **The push's own grey:** locked check `s039-grey` passed. At the middle of five pushes it greyed after 0.27 s, against 0.26 s on the page without a ready-made list. It was gone after 1.60 s, against 1.36 s.
- **The wash:** locked check `s039-wash`, 11 of 11. **Slow or failing GitHub:** `s039-lost`, 3 of 3.

**Not blocking**
- **N1. One stuck grey, not repeated.** In my first run at 440 dark, with the clock sped up until the page heard of the push, the page stayed grey for over 40 s. It cleared once I sped the clock up again. I repeated that push alone 17 times, two of them wholly at the true pace, and it cleared normally every time. My guess is that the fast clock made the page give up on an answer, but I didn't log that run, so I can't show it. I don't count it.
- **N2. The page without a ready-made list still greys twice for one push:** at 1.18 s, and again at 180.27 s for about 90 ms. The base does the same, and AC1 covers only pages opened from a ready-made list. If the owner's sentence should hold there too, it needs its own piece of work.
- N2 of my last report (0.83 s against the 0.5 s allowed) is settled by the `s039-grey` timing above.

**Not checked**
- A real iPhone or Safari.
- The pack's 360 and 414 widths.
- The remaining S-039 checks (idle, moves, pushes, session, offline), the Builder's own changed tests and the full suite.
- The Builder's report, which I did not read; my role file bars me from it.

**Open questions:** none.

I changed nothing in any repository, and my browsers are closed. /tmp/claude-0/s/833008158648/scratchpad/dr39 can be deleted.
