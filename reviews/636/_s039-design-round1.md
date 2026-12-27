Verdict: FAIL
Outcome: The blue wash is right everywhere I looked, and the grey a push brings is calm. But each push greys the page twice: once at once, and again up to 5 minutes later, when nothing new has landed.

Reviewed: b5b1cedb, against its base acabb163 and the plan at c6c39f93.

**Must fix**

**M1. One push greys the page a second time.** This breaks AC1, "Once for each push: the grey comes once and goes once".
- **At the true pace (440 light, slow GitHub, one push, nothing else moved):** the page opened from a ready-made list greyed 1.15 s after it was told of the push. It greyed again at 300.22 s, for about 60 ms, with "Checking Service-Desk…" in the card. The list had the same 20 rows before and after.
- **Repeats:** the second grey also came after both pushes in a sped-up run, at 300.7 s and 120.4 s.
- **Cause:** the page reads its list of branches again every 5 minutes, and that list includes main. The only tip that had changed was main's, and it had moved to the pushed commit the page had already read and drawn. `src/lib/scheduler.js:3956-3957` counts that as a change, the list is rebuilt, and `src/public/timeline.js:785` greys for it.
- **New for this page:** on the base, the page with a ready-made list never does this. The page without one greys twice on both the base and the build, so "just as the other page does" holds, but the "once" sentence doesn't.
- **Why the locked idle check can miss it:** its ten quiet minutes come before any push. After a push, the next read of the branches always finds main's tip moved.
- **How bad:** small. In the true-pace run no picture caught the second grey, only the drawing. With a slower rebuild the owner could see a flash with no cause.

**What I looked at**
- **The grey after a push:** it came once at the push and went in one draw. The scroll position stayed put after the push landed, and no picture lost the mark.
- **A long grey (answers held; 440 light, 390 dark):** the rows and map grey, the card says "Checking Service-Desk…", then adds that the connection is slow. The row being read keeps its wash, and everything comes back in place.
- **Idle checks:** five sped-up minutes with quick answers and five with slow ones, before any push, brought no grey.
- **One wash, on the right row:** I compared the marked row with the row nearest the pointer in every new picture. There were never two marks, and never one on the wrong row. This covered:
  - redraws that change only words, and a push;
  - a fold shut and opened, and a filter on and off;
  - a step landing beside Now.
- **An address that names a step:** it shows its mark on landing, and keeps it through redraws and a push. After scrolling away, only the new row is marked. A second address marks its own step.
- **The base, for comparison:** it lost the wash in some pictures after redraws and pushes. The build doesn't.
- **Locked check run:** `s039-wash.test.mjs`, 11 of 11 passed at its default 390 by 844. It covers waiting, failed and Ahead rows, which my own runs did not.

**Not blocking**
- **N1.** At 390 dark, one picture 76 ms after shutting a fold had no mark. Four more tries on the build didn't repeat it, so I don't count it.
- **N2.** In one of four sped-up pushes, with both pages open and the machine busy, this page greyed 0.83 s after the other; the plan allows 0.5 s. The other three were within 0.31 s, and three later pushes at the true pace within 0.27 s. I don't count it, but the Reviewer's timed run should settle it.

**Not checked**
- A real iPhone or Safari.
- 440 dark and 390 light, and the pack's 360 and 414 widths. You asked for 440 and 390; I ran 440 light and 390 dark.
- "Can't read since", a failing or lost connection, a session file landing alone, and a branch or pull request moving without main.
- The other locked checks and the full test suite.
- The Builder's report: my role file bars me from the Builder's own summary, so I tested against the plan instead.

**Open question**
- If the second grey is to be accepted because the other page does it too, that changes the frozen "once" sentence. That is for the plan's owner to decide, not for me or the Builder.

I changed nothing in any repository. My browsers are closed. /tmp/claude-0/s/833008158648/scratchpad/dr39 can be deleted once M1 is settled; `g8.mjs` there repeats it in about 6 minutes (`node g8.mjs new 440 956 light`).
