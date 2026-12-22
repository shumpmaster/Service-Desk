Verdict: PASS
Outcome: The pill and map keep the right phase on every row, session and handover rows included, and the owner cannot see either of the two unexplained readings.

**How I walked it:** real browser time at 360 px, with folds and rolled groups open, down and up twice on all three projects. I logged pill, map, chip and pointer after every painted frame, about 98,000 in all, moving 14 px a frame.
- Pill, map and chip agreed in every frame, and the phase was always that of the section at the pointer.
- The map changed alone, once at each phase edge.
- **Coverage gap:** Service-Desk's second pass each way hit my frame limit, about 196,000 of 260,000 px. Its first pass, with a shorter list, was complete.

**The two readings**
- **Pill at Build over Discovery's map:** not visible to the owner.
  - A page drawn afresh starts with the project's own phase on the pill, and it is corrected before the next frame is painted. The builder's sample fits that gap.
  - I caught no such painted frame. That covers 41 whole-page redraws in Discovery on Service-Desk and Model-Lab, and 135 s at rest in Service-Desk's Design. I did not count the minute's redraws separately.
- **The operating model's 35 map redraws:** the builder's guess is right.
  - I got 35 too, each a whole-page redraw as "load earlier" added events.
  - With nothing left to load, a full pass up and one down gave none, and neither did 135 s at rest. They do not repeat on their own.

**Not blocking:** above the first phase on Service-Desk, where no row is at the pointer, the pill keeps the last phase. It says Discovery if you scrolled up to it, and Build on opening. Pill and map still agree, and the code comment says this is intended.

**Held runs: right, from the code and tests.** They read "Waiting on you" in amber only where the project is marked `deploysNeedOwner`, which is Service-Desk alone. Elsewhere they stay "Queued". I had no real held run to look at.

The surface guard passes, the public copies match, there were no page errors, and 201 of 201 map, page, sheet, row and ahead-map desk tests pass. I did not run the locked files or S-025. My worktree is removed and none of my runs is left.
