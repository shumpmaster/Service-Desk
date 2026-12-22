Verdict: FAIL
Outcome: The map follows the phase and the join lost nothing, but once a milestone is selected the map can flicker without stopping at a phase edge.

**Blocking: endless redraw at a phase edge while a milestone is selected** (`/home/user/Service-Desk/src/lib/tl-map.js`, `phaseMaps`, `followPhase` and the chip in `mapNode`).
- **Cause:** the maps share one height, but the chip's row does not. The card is 242 px with the chip and 216 without, and the chip shows only in its own phase. Crossing the edge resizes the card, which moves the pointer back over the edge, and the phase flips again.
- **Seen on Model-Lab:** open milestone 2.1, then stop near the edge between Discovery and Design. The map redrew about 30 times in 20 frames with no scrolling, and the pill flips with it.
- **Where it happens:** in a band of roughly 8 to 12 px. Choosing 1.1 does it too. It is wider with scroll anchoring off, which I used to stand in for Safari.
- **The list also moves:** its content shifts 26 px at each such edge, on Service-Desk as well. At the join's other parent, `6a016274`, the shift is 0.
- **Fix:** keep the chip's row in the card's height in every phase, or lay the chip over the map. Add a test that selects a milestone, stops at the edge and counts redraws.

**What you asked**
1. **Following the phase:** otherwise holds.
   - Pill, map and pointer agreed at every settled step on all three projects. The map redrew only when the phase changed.
   - Landing, folds, "load earlier", the minute's redraw, the phase menu and home-and-back agree.
   - A reload returns to the kept row. I had to supply the "reload" signal by hand, because the test clock hides it.
2. **Cuts and hidden branches: the right meaning.** MapFilter says the list shows "only what a cut matches", and BranchToggle that a hidden branch's "rows leave the list".
   - Before, switching Main off in Model-Lab hid only the current phase's rows. Now it hides them in every phase, with "24 hidden" on Discovery and "1 branch hidden" on the button.
   - The panel lists only the lanes of the phase in view. A branch hidden elsewhere comes back with "Show all" or by returning to its phase.
3. **Room at 360 by 740: enough.** The list keeps 376 px, or 350 with a chip. Service-Desk is unchanged. Model-Lab loses 44 px, as its card goes from 172 to 216.
4. **Touch areas: no tap went to a wrong control**, with rolled rows and "Read the handover" buttons in the list (up to 164 controls on a page). One title on Service-Desk at 360, "Chief of Staff · 12 Nov", measured 33 px once. A second look did not find that row, so please have the builder check it.
5. **The join: nothing lost.** The import line was the only conflict, and both sides' imports are there. `timeline.js` merged without one, and the public copies match.

**Also checked:** both slide flaws are fixed: About opens in place at once, and a fold tapped mid-slide no longer jumps. No ring name is cut mid-word on the two projects with a plan. The surface guard passes, and 135 of 135 map, page, row and ahead-map desk tests pass on the join; none covers the flicker.

**Not run:** locked files, S-025 and the full desk suite.

`m2` moved to `36f5944e` at 07:18 while I was testing. That commit changes nothing under `src`, so these results stand for `75e8f7f7`. My worktree is removed and none of my runs is left.
