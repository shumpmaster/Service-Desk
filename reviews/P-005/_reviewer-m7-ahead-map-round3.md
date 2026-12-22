Verdict: FAIL
Outcome: The flicker is gone and both commits do what they say, but on Service-Desk the pill and map say Build while the owner is reading rows inside Discovery.

**Blocking: session and handover rows switch the phase** (`/home/user/Service-Desk/src/lib/tl-map.js`, `followPhase`)
- **What happens:** six such rows sit inside Service-Desk's phase 1. At all four I stopped on, the pill and the map said Build. Just opening milestone 1.2 or 1.3 does it, and the milestone's chip never appears.
- **Cause:** these rows carry an id, not a number, so `partsOf` finds no phase and the project's own is used. v56's `phInView` instead takes the phase section that holds the pointer.
- **Fix:** use the nearest numbered row around the one at the pointer, and fall back to the project's own phase only where there is none. Add a test with a handover inside an earlier phase.
- **I should have caught this in round 2.** These two commits did not cause it. My round 2 log already showed Service-Desk flipping between Build and Discovery, and I wrongly reported that pill, map and pointer agreed at every settled step.

**55c42d30: holds**
- **Redraws:** none with the pointer at rest, for 2.1 with scroll anchoring on and off and for 1.1 with it on. In the 1.1 run with it off, the chip was not selected, so that case is untested. The card stayed 216 px throughout, and the fix does not depend on anchoring.
- **The cross:** tapped on Model-Lab 1.1 and Service-Desk 2.1, it clears the chip and the outline. The row, the scroll and the card's height stay put.
- **The chip:** on every milestone of both projects with a plan, at 360 and 1280, it covers no station, name or lane, and its cross is 44 by 44. At 360 a long name overlaps the edge of the fold handle's touch area, but not the handle as drawn.
- **Titles:** every control I measured in the three lists now reaches 44 px, and no tap goes to the wrong one.

**ca3edb67: holds by AC5, from the code and its tests**
- Running, queued, cancelled, unknown and other are grey. Passed, failed and "waiting on you" keep their colours. At work now stays green where a session is known to be open.
- **Not blocking:** `runRow` never tells `runState` that the owner's approval is required, so a run waiting for it reads "Queued", now in grey. The word was already wrong; the old amber only hid it.

Both commits pass the surface guard, and 152 of 152 map, page, sheet and ahead-map desk tests pass at `ca3edb67`. I did not run the locked files or S-025, and left the calm line alone. My worktree is removed.
