# Brief: Reviewer and Design reviewer, piece 11 (the map card), round 3 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

Round 2 (368155fa) passed the Reviewer. The Design reviewer failed it on N-B1: the band's fade lay over the open filter panel. Your round 2 verdicts are pending/reviews/S-020-pieces/_reviewer-map-round2.md and _design-map-round2.md. The brief answering them is pending/docs/briefs/P-005-S-020-builder-map-3.md. All three are under /tmp/claude-0/s/370755368728/scratchpad/.

**What to review.** The range 368155fa..da09b609 on build/builder/S-020-map:
- 044d4b1f: merges item/P-005 at c6462c87;
- da09b609: the round.

The checkout is /tmp/claude-0/s/370755368728/scratchpad/wt-rev-map, detached at da09b609, with `npm --prefix src ci` done. Locked runs: base c6462c87 (a detached worktree of your own, removed when done), head da09b609, with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`. TMPDIRs as before, emptied only after a run has finished. Compare the set of results per test name, and run S-025 in a job of its own. Stop only processes you started. Do not read the Builder's returns. Edit nothing.

**The round, to test:**
1. **The fade.** `.tl-mc:has(.tl-mfd[open]) { z-index: 1 }` draws the card, and its open panel, above `.tl-band::after`. Nothing changes while the panel is closed. I accept `:has()` (Safari 15.4+, Chrome 105+, Firefox 121+) without a fallback.
2. **Names beside a wide button.** A name is stepped left, then cut with "…" (the code dropped first), with the whole name kept in its title. It is hidden only when even a cut name would be under 40 units. At 360 px, with a cut on and two branches hidden, the button leaves no room, so one lane in full view has no name. I accept this under the rule I gave, as each lane is still named in its switch and title.
3. **`domOf` follows `_from`.** It never takes an unfilled stand-in, so two replaces in one task keep the map.
4. **The panel keyed like the frame** (`panelNode`, `data-sig`). A no-change minute keeps its switch rows. A tap redraws it and `act()` returns focus to the tapped control.

**Left as is, by my call:**
- the arrow over a name's first letters (as v56);
- gate lines, captions and the words under main and in the window, deferred;
- the card's height has no cap, which goes to the owner;
- "No plan yet" against "No phases", which piece 14 owns.

**Reviewer:**
- Check points 3 and 4 with your own probes, including the two-replace case that emptied the map in round 2, and a tap's redraw of the panel.
- Measure a no-change minute at 500 stations with 50 lanes, and at 175 stations with 1 lane.
- Run the locked runners S-025, S-024, S-023 and S-020.
- Run `npm --prefix src test`, the build and `cmp`.
- Run `surface_guard.py diff --range c6462c87..da09b609 --branch build/builder/S-020-map`.
- Check the authors and trailers of the new commits.

**Design reviewer:**
- Check N-B1 with your strip probe, and point 2 at 360 and 414 px, light and dark, with a cut on.
- Look again at the panel open over the card's edge in every state you rendered in round 2.
- Check focus after tapping a switch.

Words plain, contrast 4.5:1 or better, tokens only.

**Return.** First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran, and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file.
