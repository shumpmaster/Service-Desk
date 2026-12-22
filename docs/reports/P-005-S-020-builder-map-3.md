## Summary
Round 3 of the map card (piece 11) is built and pushed: build/builder/S-020-map is now at da09b609. I first merged item/P-005 at c6462c87 with --no-ff (044d4b1f). All four points are fixed, each with a test.
- **No locked test changed result.** I ran four locked suites at c6462c87 and at head, and every test name has the same result in both.
- **The desk suite passes:** 1870 of 1870.
- **Lane names at 360 px:** with a cut on and two branches hidden, one lane is in full view and still has no name, because a cut name has no room. That is the rule you asked for, but the reviewers should know it happens (details in section 3).

## 1. What changed
**src/lib/tl-map.js** (its copy in src/public/lib is byte-identical)
- **Point 2, names beside the button.** In `placeLabels`, a name beside the filter button is stepped left as before. If it still does not fit, it now comes back as `{x, w}` and is cut to the room left; the new `cutName` drops the code first, then shortens the words, ending in "…". The whole name stays in its title, and a name that fits again is drawn whole. A name is hidden only when even a cut name would be under `CUT_MIN` = 40 units wide. A cut name is still placed by its full measured width. Names below the button's line are never cut at the frame's edge, as before.
- **Point 4, the panel keyed.**
  - The new `panelNode` keys the panel like the frame: it has a `data-sig` and `keep`, and its markup is memoised per base on the cut, the hidden lanes and the counts.
  - `fill()` now fills any `[data-sig]` stand-in, not only the frame.
  - `act()` gives the focus back to the tapped switch or cut when the panel is drawn anew.
  - `hashOf` is split out of `drawKey`; the keys it makes are unchanged.

**src/public/timeline.js**
- **Point 3, two replaces in one task.** `domOf` follows `_from` back to the drawn frame and never takes an unfilled stand-in as the source. timeline.js is still at 4 hunks against cee6618f.

**src/public/timeline.css**
- **Point 1, the panel under the fade.** Added `.tl-mc:has(.tl-mfd[open]) { z-index: 1; }`. The card is inside the band and is a stacking context of its own, so while its panel is open it now draws above `.tl-band::after`. Nothing changes while the panel is closed.

**Tests**
- **tests/desk/fake-dom.mjs:** a text node's textContent can now be set.
- **tests/desk/s020-map-3.test.mjs** (new, 5 tests):
  - the CSS order for the fade;
  - the cut and hide rules in `placeLabels`;
  - `cutName`;
  - two replaces in one task keep the very same svg;
  - a no-change minute keeps the very same switch rows, and a tapped switch redraws the panel.
- I checked that the two-replace test fails without the fix in `domOf`.

Commit da09b609 is by builder <builder@agents.invalid>. It ends with `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-11c` and `Spec: S-020`. I left out the co-author line, as the project's rule says. Nothing was amended or forced.

## 2. Why
These are the four points in the round 3 brief (P-005-S-020-builder-map-3.md): Design N-B1, Design 2, Reviewer 1 and Reviewer 2. I changed nothing else.

## 3. What I verified
- **Locked runs:** S-025, S-024, S-023 and S-020, with `S018_CLONES=.../scratchpad/clones` and a TMPDIR emptied after each run, at c6462c87 and at da09b609. The results per test name are identical, with 0 regressions and 0 newly passing:

  | Suite | Pass | Fail | Skip |
  |---|---|---|---|
  | S-025 | 390 | 105 | 25 |
  | S-024 | 348 | 104 | 25 |
  | S-023 | 339 | 105 | 25 |
  | S-020 | 325 | 113 | 25 |

  AC56 (ok 438) passes.
- **Desk suite:** `npm --prefix src test` gave 1870 tests, 1870 pass.
- **Build:** "build: PASS (3 connected projects; 56 page modules in step)".
- **Copies:** `cmp` of src/lib/tl-*.js against src/public/lib found no differences.
- **Surface guard:** `surface_guard.py diff --range c6462c87..HEAD --branch build/builder/S-020-map` printed "OK: 14 commit(s) ... checked (2 merge(s) skipped)".
- **Chromium, the fade (point 1).** At 360×740 and 414×896, light and dark, with the panel open, I took the 16 px strip under the band, where the panel crosses the card's edge, with the fade and with the fade removed.
  - At round 2 (368155fa) the two differ in all 4 cases: the fade was over the panel.
  - At head they are identical in all 4 cases, and the card's z-index is 1.
- **Chromium, the names (point 2).** A cut on, two branches hidden, and the button reading "Big moments · 2 branches hidden":
  - At 414 px, round 2 left 1 of the 2 lanes in full view with no name. At head both have a name: one is cut to "3.1.4 Dr…", with its whole name in its title. None is under the button or past the frame, light and dark, scrolled to 0 and 300.
  - At 360 px the button reaches from 46 to 290 px. That leaves no room for even a cut name, so the one lane in full view has no name (also at round 2).
- **Minute bench (point 4).** Chromium at 4× CPU throttling, 500 stations and 50 lanes, with a load average of 8 to 15 from other helpers, so the times are noisy:
  - The panel now builds 0 elements a minute; at round 2 it built 325 (622 against 947 in total).
  - The switch rows stay the same elements across the minute.
  - Head median 16.9, 19.0 and 19.6 ms across three runs; the highest single minute was 49.6 ms.
  - At 175 stations with 1 lane, one minute reached 46.0 ms, within the 50 ms budget.
  - Round 2 measured the same within the noise.

## 4. What is undone
- Nothing from this brief.
- The items the brief says to leave as they are stay as they are:
  - the arrow over a name's first letters;
  - gate lines, captions and the words under main and in the window, which are deferred because no record places the gates. Merge numbers and sprint titles are on record for a later piece;
  - the card's height has no cap, which goes to the owner;
  - "No plan yet" against "No phases", which piece 14 owns.

## 5. Needed outside my lane
- **sandbox.js:** the panel now relies on its morph skipping the children of an element whose `_html` is the same, as the frame already did.
- **Focus when the panel is redrawn:** when a tap changes the panel's markup, the morph replaces the panel's inner HTML. `act()` gives the focus back to the tapped control, but nothing else holds focus inside the panel at that moment.

## 6. Open questions
- **The empty lane at 360 px.** Is a hidden name acceptable there? The alternative is a smaller `CUT_MIN` or a shorter button label.
- **The `:has()` selector.** The fix needs `:has()`: Safari 15.4+, Chrome 105+, Firefox 121+. I did not add a class as a fallback.

## Housekeeping
- I stopped my http.server (PID 23453) and removed the worktrees b-map/base3 and b-map/prev. The TMPDIRs (tmpA, tmpB, tmpD) are emptied and removed.
- Pushed 368155fa..da09b609.
- Scratch files are in /tmp/claude-0/s/370755368728/scratchpad/b-map:
  - Chromium scripts: bench/look3.cjs, bench/look3.html, bench/bench3.cjs, bench/bench3.html;
  - screenshots: bench/r3-*.png;
  - locked-run results: out-base3/ and out-head3/;
  - desk suite output: npmtest3.txt.

## Memory
Nothing new worth saving.
