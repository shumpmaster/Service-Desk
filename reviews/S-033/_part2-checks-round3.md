Verdict: PASS
Outcome: The change from 9d380be3 to d121836e in S-033 part 2's checks asks no less of the build, and I found no wrong build it lets through. AC2 to AC6 and J1 are held as before.

Base path: scratch/ca33/tests/acceptance/S-033/.

**"The packed records have not landed" (s033d-page.test.mjs:54-58)**
- **It is a little stricter than before.** The records now really arrive in pieces, so a page that ends its grey on the first piece, or on the answer's headers, fails too. Before, nothing came at all.
- **Still held:**
  - The list is greyed 20 seconds in, with the records proven not yet whole.
  - No frame shows it without its grey more than a second before they were whole. That second is a fifth of a real one, and only allows for the two clocks.
  - One request is made, packed asked and packed sent.
- **The cause of the false red is gone.** A piece every 4 seconds stays far from the 30-second rule. It ends at 60, so it doesn't test the 90 seconds either; part 1's checks do that.

**The slower clocks**
- 5 times, and 3 for the older server, change no figure of the plan. "At once" for the older server is still under 6 of the page's seconds.
- Most waits keep their real length, so in the page's own seconds they are half as long as before. By reading, that is still enough for a right page.
- Waiting 25 real seconds, not 15, after a held read is let go is only the test's patience. The plan gives no limit there.

**The README** gives the new clocks (:29).

**Can wait, but worth mending as this change is about false reds**
- s033d-page.test.mjs:57 looks for the first frame without grey as soon as the screen reads so. Frames are noted just after a change, so now and then that frame may not be there yet. `off` is then empty, and a right build fails with a code error, not a finding. Waiting until that frame is there would mend it. It can't let a wrong build pass.

**Not checked:** I only read; nothing was run. I have no Git tool, so I read the three files as they stand and compared them with what I read at 9d380be3. I haven't seen the faults run again on the new version.

**D-050 flag:** I passed these checks at 9d380be3 and didn't notice that the 30-second rule came after only about 3 real seconds there. That was my miss.
