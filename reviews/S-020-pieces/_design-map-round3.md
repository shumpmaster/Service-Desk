Verdict: PASS
Outcome: Round 3 clears the last blocker (the band's fade no longer lies over the open filter panel), cuts names beside a wide button as ruled, and returns focus to a tapped switch; what is left is non-blocking.

**In plain English:** the filter panel now reads clean from top to bottom, in both themes, in every state and at every scroll I rendered. The same pixel probe finds the washed-out strip in all 56 round 2 panel shots and in none of the 144 at this head. A lane name beside a wide filter button is now shortened with "…", and the code goes first ("3.2.1 Build the b…", "model/review…"). The whole name stays in its title, and nothing overlaps or runs off the card. After you tap or press a branch switch, the focus is back on that switch and the panel stays open. Nothing else on the page moved: with the panel closed, the only pixels that changed since round 2 are the name row, where names are now cut rather than hidden.

## What I ran
Everything is in /tmp/claude-0/s/370755368728/scratchpad/dr-map/r3/. The checkout is untouched (`git status` clean, HEAD da09b609). TMPDIR (dr-map/tmp) was emptied after the runs. I made no base worktree: the brief's Design reviewer part needs none, and I compared against my round 2 shots instead.
- **Pages:** tools/gen4.mjs is round 2's gen3 plus 7 new states:
  - pl-offcut-panel, pl-cut1, pl-cut1-panel, ex-cut, ex-cut-panel, om-cut, ml-panel;
  - all 30 states drawn from the head.
- **Shots:** tools/cap.cjs ran at 360×740 and 414×896, light and dark, scrolled to 0, 400, 2000 and the end. That gave 480 shots plus r3/shots/report-ex-cut-panel.json with rendered text, computed styles and contrast:
  - sideways scroll 0 in all 480;
  - 0 page errors;
  - 0 texts in the band below 4.5:1.
- **N-B1:**
  - tools/strip.cjs on 9 panel-open states × 2 widths × 2 themes × 2 scrolls. The panel is the top element along its whole height, and `.tl-mc` z-index is 1 with the panel open.
  - tools/foot3.py samples the panel's column across the 16 px below the card's edge. 144 of 144 open-panel shots at the head are clean (max difference 3 or less). The same probe on round 2's shots flags 56 of 56.
  - Spot pixels: pl-research-panel-360-dark at x=150 holds (44,44,46) straight through 404–431; round 2 went (0,0,0) at 412.
  - Crops: r3/crop-pl-research-panel-360-dark.png ("Reviews and checks 2" clean) and r3/crop-ex-panel-360-light-s2000.png ("Big moments 12" clean).
- **Closed panel unchanged:** I diffed 232 shots that round 2 and round 3 share. 136 are identical. The rest differ only at the panel's foot (panel open) or in the lane-name row, where names are now cut instead of hidden.
- **Point 2:** tools/overlap3.cjs (overlap2 plus each name's shown text, `data-cut`, title and lane position). It covered 12 pages × 2 widths × 3 scrolls, 72 runs: 0 names on names, 0 names on the button, 0 cut at the frame's edge, 0 names on stations, 0 stations under the button.
  - Cut names seen:
    - pl-cut1 360: "3.2.1 Build the bell that c…" (the code dropped);
    - pl-review 360: "3.2.1 Build the b…";
    - pl-you 360: "3.2.1 Build the bell that…";
    - pl-offcut 414: "3.2.1 Build…";
    - om-cut 414: "model/review…".
  - Each keeps its whole name in `<title>`. Montages: r3/montage-cut.png and r3/montage-2.png.
- **Focus:** tools/focus.cjs with r3/focus/__boot.js. It uses the page's real redraw: section.tl is replaced as in timeline.js `redrawHere`, through `domOf`, with `installMap`. Run at 360 and 414, light and dark.
- **Tests:**
  - `node --test tests/desk/s020-map.test.mjs s020-map-2.test.mjs s020-map-3.test.mjs s020-page-3.test.mjs`: 42 pass, 0 fail.
  - `cmp` of tl-map.js and tl-page.js against their src/public/lib copies: identical.

## Findings

**Brief point 1, N-B1 (fixed).** `.tl-mc:has(.tl-mfd[open]) { z-index: 1; }` (src/public/timeline.css:532) lifts the card above `.tl-band::after` (:525) only while the panel is open. Evidence is above. Item 10 and MapFilter's panel drawn clean across the edge (v56) now hold.

**Brief point 2, cut names (holds to the ruled rule).** The code is `placeLabels` and `cutName` (src/lib/tl-map.js:597-649) and `CUT_MIN = 40` (:621). Cut-on cases at 360 and 414, light and dark, are listed above.
- The lane in full view that is unnamed appears where the brief says: pl-offcut at 360, all scrolls.
- **Non-blocking:** it also appears in om-cut at 360 ("model/reviewers-and-the-harness-…", button 71–298 px, room about 31 units, under 40). That is the same rule with one branch hidden, not two, so it is within the call. The lane is still named in its switch and its title.
- **Non-blocking observation:** a name stepped left of the button can sit wholly before its lane's first station. In pl-offcut-414, "3.2.1 Build…" spans 32–96 px while its lane starts near 120. It stays on its lane's line, and the step-left code (`Math.max(view.left + 4, right - t.w)`) is unchanged from round 2. A question for the owner, not a fail.

**The panel open over the card's edge, every round 2 state (clean).** States checked:
- pl-panel, pl-research-panel, pl-off, ex-panel, om-panel;
- new: ml-panel, pl-offcut-panel, pl-cut1-panel, ex-cut-panel.

The panel still ends above the tab bar (650 against 658 at 360; 806 against 814 at 414). The bottom of the panel is pixel-identical to round 2 (r3/crop-off-bottom.png against crop-off-bottom-r2.png).

**Focus after tapping a switch (fixed for switches).** The handler is `act()` (src/lib/tl-map.js:802-816). In all four width and theme runs:
- **Mouse tap on the 3.1.1 switch:** the place is redrawn, the panel has a new `data-sig`, and focus is on the new `[data-map-lane="3.1.1"]` with aria-checked false. The panel stays open.
- **Keyboard:**
  - Tab reaches 3.1.2;
  - Space hides it ("2 branches hidden");
  - Enter shows it again;
  - each time focus stays on that switch with a visible 2 px `rgb(10,108,255)` focus ring, and the panel stays open.
- **A no-change redraw:** the same `li` elements are kept (`rowsKept=true`).
- **Two redraws in one task:** the map keeps 14 stations, 4 switch rows and 6 cuts.

**Non-blocking follow-up: choosing a cut moves focus to the page body.**
- A cut closes the panel (tl-map.js:827, `s.panel = false`, unchanged this round). `act()` then refocuses the cut chip inside the closed `<details>`, which cannot take focus, so focus falls to `body`.
- This happened in all four runs ("tapCut: active body").
- It was already so before this round, and the pack has no focus item, so it is not a fail. Suggest returning focus to the filter button, as Escape does (tl-map.js:860-869).

**Left as is by the Chief of Staff, seen again, not re-judged:**
- the arrow over a name's first letters: overlap3 finds it at pl-research 360 s400, om-page 360 and 414, pl-cut1, pl-research, pl-page and pl-sel at 414 s400;
- gate lines, captions and the words under main;
- no cap on the card's height;
- "No plan yet" against "No phases" (om-cut, om-sel).

**Tokens and words.** The CSS change adds no colour. The cut adds only "…". 0 band texts are below 4.5:1 in the 480 shots, cut names included. They keep the `--map-card` halo from round 2.

## Open questions
- Should a name stepped left of the button be allowed to sit wholly before its lane's first station (pl-offcut-414)? This is for the owner; the current code follows MapFilter's "step left".
- Should choosing a cut give focus back to the filter button?

Files:
- shots and reports: /tmp/claude-0/s/370755368728/scratchpad/dr-map/r3/shots/
- strip results: /tmp/claude-0/s/370755368728/scratchpad/dr-map/r3/strip.txt
- name probe output: /tmp/claude-0/s/370755368728/scratchpad/dr-map/r3/overlap3.txt
- focus results: /tmp/claude-0/s/370755368728/scratchpad/dr-map/r3/focus/focus.json
- probes: /tmp/claude-0/s/370755368728/scratchpad/dr-map/tools/ (gen4.mjs, gen5.mjs, overlap3.cjs, foot3.py, px3.py, focus.cjs)

Nothing in this report comes from memory.
