Verdict: PASS
Outcome: All four points and the first "can wait" are mended. The stillness rule is only stricter, and I found no way it hides a right or a wrong desk.

Paths are under scratch/ca30/tests/acceptance/S-030/.

**1. The mends**
1. **Row and pointer together: done.** After the map grew, subtest 5 asks for the same row at the pointer, within 1 px of where it stood (s030-room.test.mjs:40).
2. **README:37: done.** It now says the pointer keeps its line with the same row at it, and goes back to the middle at the owner's next scroll.
3. **The right stand-in: done.** It holds both, by telling the desk the card's old foot until the owner's next touch (s030-standin.mjs:62). The checks read the page's true boxes, so this can't fool them (s030-lib.mjs:61).
4. **The faults: done.** In `pointerslides` the row stays and the pointer leaves it. `rowjumps` stays as it was.
5. **First "can wait": done.** After a scroll of 30 px, the pointer must stand as far from the middle as before the map grew, within 2 px (:42). `pointerstuck` is its fault.

**2. The stillness rule (s030-lib.mjs:84)**
- **Only stricter: yes.** The five equal readings are still needed. Added to them, nothing with an end may be running in the card. A map that never settled used to be handed on as it was; now it is red.
- **Can it hide a wrong desk: no.** The checks read the map at rest, and it only waits longer for that. A map that keeps sliding is now red. What is wrong only during a slide isn't seen, but the old rule caught that by chance, and no S-030 criterion speaks of it.
- **Can it fail a right desk: not today's.** The card's slides last at most 450 ms, and its endless pulse is left out. Only an animation paused for good, or one restarted over and over, would turn it red, and the desk has neither.
- **What it doesn't see:** a slide drawn step by step in code, not by the browser's own animation. There the five equal readings guard, as before.

**Can wait**
1. The pointer's own line is read but not compared, so a small slide inside a tall row would pass. `pointer()` already gives `y`: ask that it is within 1 px of `g0.y` before the scroll.
2. The draw that ends the grey can also make the map taller, and AC4 holds the row at the pointer there too. s030-merges.test.mjs:37 checks only the row's place, not that the pointer is still on it. Ask for both there as well.

**Not checked:** I ran nothing. The five green files and the three faults, each red in subtest 5 alone, are the Check author's report. I have no Git, so I judged the files as they stand, not the commit's diff.

**D-050 flag:** the four points were my own findings, so I am judging mends I asked for. I didn't raise the second "can wait" last time, though the gap was already there.
