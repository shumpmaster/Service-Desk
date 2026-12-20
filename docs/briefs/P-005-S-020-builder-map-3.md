# Brief: Builder, piece 11 round 3 (the map card) (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026, under L-0070.*

Round 2 (368155fa) passed the Reviewer. The Design reviewer failed it on one new point. Fix that point and the small ones below. Change nothing else.

**1. The band's fade lies over the open filter panel (Design N-B1, blocking).** `.tl-band::after` (timeline.css ~:525), a 16 px strip of `--ground` fading to transparent, paints over the part of `.tl-fpanel` that hangs below the card. `.tl-mc` has a backdrop-filter and `z-index: auto`. The words in the panel's row at that edge are washed out ("Big moments 12" in light, "Reviews and checks 2" in dark).
- Fix: the open panel draws above the fade, clean across the card's edge, as v56 draws MapFilter. For example, give the panel (or the card while the panel is open) a stacking order above the band's `::after`.
- Add a test, and check it in Chromium at 360 and 414 px, light and dark.

**2. Lane names hidden beside a wide filter button (Design 2).** With a cut on, the wider button ("Big moments · 2 branches hidden") leaves a lane that is fully in view with no name. MapFilter says names beside the button step left. Step the name left far enough to fit, cutting it with "…" if needed and keeping the full name in its title. Hide it only when even a cut name has no room. Test it.

**3. Two same-signature replaces in one task leave an empty map (Reviewer 1).** In `domOf` (timeline.js ~:46-49), never take an unfilled stand-in as the source. Follow `_from` back to the real frame. Add a test.

**4. The filter panel rebuilt each minute (Reviewer 2).** Key the panel like the frame, so a no-change minute leaves its switch rows as they are. Measure 500 stations with 50 lanes again.

**Leave as is (recorded for the handoff):**
- **The arrow over a lane name's first letters.** v56 draws it the same way.
- **Gate lines, captions and the words under main and in the window.** These are deferred, not drawn: no record places the gates. I record that merge numbers and sprint titles are on record, for a later piece.
- **The map card's height grows 40 px per lane running at once, with no cap** (Reviewer 3). No design gives a cap. I put this to the owner as a follow-up.
- **"No plan yet" against the pill's "No phases".** Piece 14 owns those words at the join.

**Where, identity and runs.**
- Work in /tmp/claude-0/s/370755368728/scratchpad/wt-map on build/builder/S-020-map. First merge item/P-005 (c6462c87) with `--no-ff`.
- Commit with `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-11c` and `Spec: S-020`. End each message with ONE trailer paragraph: `Outcome:`, `Agent-Session:` and `Spec:` on consecutive lines. Never amend or force.
- timeline.js stays at four hunks against cee6618f.
- Run the locked runners at c6462c87 and your head, with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and a TMPDIR emptied after each run. Compare the set of results per test name.
- Run the desk tests, the build, `cmp` and `surface_guard.py diff --range c6462c87..HEAD --branch build/builder/S-020-map`.

Do not read reviews/ or anything named *review*. Return the six-part contract.
