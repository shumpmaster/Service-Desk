Verdict: FAIL
Outcome: Round 2 fixes all four round 1 blockers, but one new blocker remains: the open filter panel hangs below the card, and the band's 16 px fade strip is painted over it, washing out whichever cut or switch sits at the card's bottom edge.

**In plain English:** the map card is now close to what was asked for.
- Lane names no longer pile up, slip under the filter button or get cut off at the edge, and they carry the halo.
- The filter panel stops above the tab bar, scrolls on its own, and the list no longer shows through it.
- The summary line says "Checking" until the desk has read the project.
- All six cuts are drawn, Research among them. The chip reads "3.2 M8 ×", and main's word sits inside the card.

One thing still fails. Where the panel hangs below the card, the band's fade strip is drawn on top of it. In light mode the strip is the page colour; in dark mode it is black. Words in the panel's row at that edge are half washed out ("Big moments 12" in light, "Reviews and checks 2" in dark). The approved mockup draws the panel clean across that edge.

## What I ran
Everything is in /tmp/claude-0/s/370755368728/scratchpad/dr-map/. The repository checkout is untouched (`git status` clean). The base worktree was added at cee6618f, used and removed. TMPDIR was emptied.
- **Crafted pages at 368155fa** (tools/gen3.mjs, which is round 1's generator plus new states; output in r2/gen/). The pages:
  - Service-Desk planned in Build: default, panel open, each cut, Research cut alone and with the panel open, branches off, cut with branches off, folded, selected, no selection, Checking (desk read never ok), unread list (greyed map), selection while greyed, selection while Checking, can't read, nothing waiting;
  - Model-Lab;
  - the operating model's repository with no plan, long branch names and main switched off;
  - a 12-sprint, 300-event phase with long names.
- **Screenshots and dumps:** Playwright and Chromium at 360×740 and 414×896, light and dark, scrolled to 0, 400, 2000 and the end. installMap and markCentre were loaded read-only from the head. 237 shots, plus report-*.json in r2/shots/ (rendered text, computed styles, contrast).
- **Probes** in tools/:
  - overlap2.cjs: names on names, on stations, under the button, cut at the edge, the arrow on a name, main's word;
  - reach2.cjs: every switch reachable through the panel's own scroll, also at 360×560;
  - strip.cjs and stack.cjs: what covers the panel;
  - quiet.mjs;
  - pixel samples and crops.
- **Contrast by hand:** lane names with the translucent `--map-card` halo over the card, the window, the selection and the lane and main lines, in both themes.
- **Tests:**
  - `node --test tests/desk/s020-map.test.mjs s020-map-2.test.mjs s020-page-3.test.mjs`: 37 pass, 0 fail.
  - `cmp` of tl-map.js and tl-page.js against their src/public/lib copies: identical.
  - The locked s020-d2-ac12-13-53-56-words test at base and head: the same 4 failures by test number (AC12 #1, AC53 #5, #6 and #8). AC56 (#7) passes at both.
- **Mockup:** round 1's v56 captures (shots/mock/), the filter panel's included.

## Blocking finding

**N-B1. The band's fade lies over the open filter panel.**
- **Where:** `.tl-band::after` (src/public/timeline.css:525) is added by this piece. It is a 16 px strip of `--ground` fading to transparent, under the band.
  - The panel `.tl-fpanel` (:585) sits inside `.tl-mc` (:527). `.tl-mc` has a backdrop-filter and `z-index: auto`.
  - So the fade, coming later in the band, is painted on top of the part of the panel that hangs below the card.
- **Breaks:** item 10 (text readable at 4.5:1 on its own background; at the strip's top the panel's words are under opaque ground, about 1:1). Also part B MapFilter as v56 draws it (shots/mock/mock-filter-360-light.png: the panel is clean across the card's edge) and MapCard B8.
- **Evidence:**
  - r2/shots/pl-research-panel-360-dark.png. At 2× x=300, the panel is (44,44,46) above the edge. At y=824 it is (0,0,0), at 832 (11,11,12), then the panel again. The "Reviews and checks 2" cut is washed and its chip's fill is missing in the strip (crop-foot-dark.png).
  - r2/shots/ex-panel-360-light-s2000.png and crop-foot-light.png: the lower half of "Big moments 12" is faded by the ground colour.
  - strip.cjs reports the fade at the band's foot (412–428 at 360×740 dark), crossing the panel (210–650).
  - The same happens at every scroll and in every state where the panel is open, and to any row scrolled through that strip inside the panel.

## Round 1 points, checked again
- **B1, names (fixed).** overlap2.cjs, 7 pages × 2 widths × 4 scrolls:
  - 0 names on names, 0 under the button, 0 cut at the edge, 0 on stations, 0 stations under the button;
  - halo `paint-order: stroke; stroke: var(--map-card)` (timeline.css:562);
  - names stepped and hidden by `placeLabels` (src/lib/tl-map.js:570-582).
- **B2, reach (fixed).** reach2.cjs on pl-panel, ex-panel (13 switches), om-panel and pl-research-panel at 360×740, 414×896 and 360×560:
  - every switch fully inside the panel, above the tab bar and hit-testable;
  - the panel ends 8 px above the tab bar (650 against 658; 806 against 814; 470 against 478);
  - `overflow-y: auto`, with the maximum height set by installMap.
- **B3, see-through (fixed), but see N-B1.** The panel's pixels are uniform: (42,42,44) in dark, (252,252,253) in light. Nothing from the list shows through.
- **B4, quiet line (fixed).** tools/quiet.mjs:
  - desk read never ok with the list read: "Checking" (tl-map.js:368-369);
  - with runs or sessions unread and the desk read ok, the line keeps "Build · nothing waits on you" while the page says "Checking" twice. That meets the brief's rule (desk read or list).
- **N1, phase (fixed).** The line takes the page's phase (tl-map.js:372): Model-Lab "Discovery" matches its pill; Service-Desk "Build" matches.
- **N2, chip (fixed).** "3.2 M8 ×" and "3.1 M7 ×" (tl-map.js:535). The whole name is in its title.
- **N4, filter button (fixed).** `.tl-mf.none` is gone, and Model-Lab shows the button.
- **N5, Main's switch (fixed).** With Main off, main's line and its events are faint (pl-offcut-*).
- **N6, main's word (fixed).** `.tl-bm-main` is inside the frame at its left. It is never on the selection outline in any page, width or scroll.
- **N9, chip while greyed (fixed).** No chip in pl-unread or pl-sel-unread.
- **N10, Research (fixed).** All six cuts are drawn (tl-map.js:53). The Research cut shows "Research 1" and the button "Research".

## The briefed renders
- **Width:** sideways scroll 0 in all 237 shots. No page errors.
- **Contrast:** 0 texts in the band below 4.5:1 in any shot. Lane names with the translucent halo, worst case:
  - light: 5.90 over the main line, 6.72 over the window and selection;
  - dark: 6.24 over the main line;
  - halo ring against the text: 6.71 or more.
  - Only a name over a station dot would fail, and none sits on one.
- **Tokens:** every new colour is a `var()`.
- **Checking:** "Checking" with a grey dot. With the list unread, the map is greyed with one "Checking Service-Desk…" line (pl-unread-360-light.png).
- **Panel:** above the tab bar, opaque, except for N-B1.

## Calls by the Chief of Staff, tested
- **Stand-in frame (`data-sig`, `_html`, `fill()`), judged by reading timeline.js:38-56, tl-map.js:716-731 and sandbox.js:179-210, plus the desk tests: sound.**
  - Same drawing: sandbox's morphNode sees equal `_html` and leaves the elements on screen.
  - Changed drawing: no element has the new sig, so the full children are built, and morph puts in the new markup.
  - Place replaced: the MutationObserver's `fill()` moves the old elements in before paint, or falls back to `_html`.
  - The only path to an empty map is theoretical: without a MutationObserver (the `catch` at tl-map.js:796-798), a stand-in the morph inserts would stay empty. Non-blocking.
- **Four hunks in timeline.js:** the one added this round only builds the stand-in. No visible effect of its own.
- **A name with no room is hidden:** see non-blocking 2, where a lane fully in view is unnamed.
- **Gates and words under main:** see non-blocking 3.

## Non-blocking findings and follow-ups
1. **The arrow sits on a lane's name.**
   - The arrow is drawn after the names (tl-map.js:468-469). Its tip is at station y−11, inside a name drawn at y−13 that starts at the lane's first station.
   - So whenever a sprint or milestone row is at the centre, it covers the name's first characters. It also does so when any station under the name is at the centre.
   - overlap2 finds it in om-page (360, 414) and om-sel, and in pl-page and pl-sel at 414 scrolled 400.
   - Shots: r2/shots/pl-nosel-360-light-s400.png, pl-sel-414-light-s400.png, pl-research-414-dark-s400.png, om-page-360-light.png.
   - v56 places names and the arrow the same way, so this is a question, not a fail: should the arrow keep clear of names?
2. **With a cut on, the wide filter button hides names of lanes fully in view.**
   - pl-offcut-414-light.png: lane 3.2.1 is in view with no name. "Big moments · 2 branches hidden" leaves about 80 px of room, and the name needs about 230.
   - Code: tl-map.js:574-577.
   - Against MapFilter ("names beside the button step left") and the wording of the call "hidden until its lane is in view". Each lane is still named in its switch and title.
3. **Gate lines and captions, and the words under main, are not drawn** (part B against v56).
   - "No record places them" holds for where the gates sit.
   - Merges' pull-request numbers and sprint titles are on record.
   - Suggest recording this as a deferral rather than as unrecorded. Question for the owner or Chief of Staff.
4. **No-plan project:** the line says "No plan yet" while the pill says "No phases". Leave to piece 14's words at the join.
5. **Model-Lab's chip** reads "1.1 not recorded" where the milestone has neither code nor title. This is the not-recorded rule; noted only.
6. **Already there before this change (round 1 item 8):** on long names the project and phase pills overlap (om-page, ex-page).
7. **Not re-run:** Service-Desk's real records through runReads (65 minutes in round 1). Round 1's item 7, that the map never meets the list there, comes from row numbering, not this round.

## Open questions
- Should the arrow step clear of lane names (non-blocking 1)? v56 has the same geometry, so this is for the owner, not for me to pick.
- Is a lane in view with no name acceptable while a cut widens the button (non-blocking 2)?
- Should gate lines and the words under main be recorded as deferred (non-blocking 3)?
- Type is judged by computed size and weight: no web font loads in the capture, and the system stack falls back on Linux.

Files: shots /tmp/claude-0/s/370755368728/scratchpad/dr-map/r2/shots/ (crops: crop-foot-dark.png, crop-foot-light.png); probes /tmp/claude-0/s/370755368728/scratchpad/dr-map/tools/ (gen3.mjs, overlap2.cjs, reach2.cjs, strip.cjs, stack.cjs).

Nothing in this report comes from memory.
