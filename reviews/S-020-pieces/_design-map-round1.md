Verdict: FAIL
Outcome: The map card draws, and its window and arrow follow the list, but its lane names pile on top of each other and under the filter button, the filter panel runs off the screen and shows the list through it, and the new summary line can say "nothing waits on you" before the desk has read the project.

**In plain English:** the piece works in its basics. The card, the summary line, the map with its selected milestone, the filter, the switches and the fold all render. Nothing scrolls sideways at 360 or 414 px, light or dark. Every word on the card measures 4.5:1 or better, and motion only runs when reduced motion is off. But four things fail.
- The branch names on the map overlap each other, the stations and the filter button, and are cut off at the card's edge.
- The filter panel is taller than the phone screen and sits in the floating band, so its lower switches can never be reached. Below the card the panel is also see-through, so the list's words show through it.
- The new summary line can say "nothing waits on you" while the desk's own read of the project has never succeeded. Before this change the page said nothing quiet in that state.

## What I ran
All work is in /tmp/claude-0/s/370755368728/scratchpad/dr-map/. The repository and checkout are untouched (`git status` clean). TMPDIR was emptied, and the base worktree was added and then removed.
- **Real records.** Service-Desk's real records through the locked fake GitHub, using S-025's `runReads` at aeaf4d59 with `S018_CLONES=…/clones`, 65 minutes (tools/real.mjs and tools/realall.mjs; out/real-last.json, out/real-all.json).
- **Crafted pages.** Drawn by tools/gen2.mjs into out/gen/:
  - a planned project in Build with three sprints, a failed check, a stop waiting on the owner and a decision, in these states: default, panel open, each cut, a branch off, a cut with branches off, folded, selected, cleared, reading, unread plan, can't read, nothing waiting;
  - Model-Lab;
  - a no-plan project (the operating model's repository) with branches and pull-request heads;
  - a long phase: 12 sprints, 300 events, long names.
- **Screenshots.** Playwright with Chromium, 360×740 and 414×896, light and dark, reduced motion, inside the page's own frame. tl-map.js's `installMap` and timeline.js's `markCentre` were loaded read-only from the head, so the window, pan and arrow actually run. Shots and dumps (computed styles, rendered text, contrast) are in shots/pl/, shots/all/ and the report-*.json files there.
- **Probes:** overlap.cjs, reach.cjs, panel.cjs, back.cjs, quiet.mjs (also run at base 3fe8bd6c).
- **Mockup.** v56 rendered at 360×740 and opened on "The timeline" project (shots/mock/mock-page-360-light.png).
- **Tests and copies.** `node --test tests/desk/s020-map.test.mjs tests/desk/s020-page-3.test.mjs`: 28 pass, 0 fail. `cmp` of tl-map.js and tl-page.js against their src/public/lib copies: identical.

## Blocking findings

**B1. Lane names sit on each other, on stations and under the filter button, and are cut at the card's edge.**
- Breaks: MapCard v56 B8 "nothing sits on anything"; BranchMap v33 R4 "a lane's name stays inside the frame" and v39; MapFilter "Lane names beside the button step left to keep clear of it"; part B item 26.
- Evidence from overlap.cjs at scroll 0:
  - planned project, 360: 2 name-on-name overlaps, a name under the filter button, 2 names cut at the edge, names on 2 stations (same at 414);
  - no-plan project, 360: a name under the button and cut at the right edge ("model/reviewers-and-the… #"; the "#78" is lost);
  - long phase: name cut at the left at both widths.
- Screenshots: shots/pl/pl-page-360-light.png (the line "rojects into one…3.1.2 PR #50…Draw the project page…bell tha" runs together) and shots/pl/pl-page-414-dark-s400.png.
- The mockup lays out the same kind of map with every name clear (shots/mock/mock-page-360-light.png).
- Cause in the code:
  - src/lib/tl-map.js:347-354: `laneText` allows about 150 px beyond the lane's own length;
  - src/lib/tl-map.js:217-223: lanes reuse a row without checking how wide the name is;
  - `.tl-bm .lb` in src/public/timeline.css has no halo under the letters, which library 72's `.dk-map .lb` has (paint-order stroke; BranchMap v38 "its halos take the card's colour").

**B2. The filter panel runs past the screen inside the floating band, so some switches can never be reached.**
- Breaks: BranchToggle ("Main and each lane … each with a switch"); item 6 (survives the extremes); item 12's 360 px.
- Evidence from reach.cjs:
  - planned project, 360×740: the last switch sits at 714–766 at every scroll (0, 100, 400, end). The screen is 740 tall and the tab bar starts at 658;
  - 12-sprint phase: the panel is 1978 px tall and the last switch sits at 1928–2052 at every scroll, at both widths.
- Cause: `.tl-fpanel` (src/public/timeline.css, piece 11 block) has no maximum height and no scroll of its own, inside the sticky `.tl-band`.

**B3. Below the card, the open panel shows the list through it.**
- Breaks: B8; item 10, words readable on their own background.
- The panel's blur (`backdrop-filter`) only covers what sits inside its parent `.tl-mc`, which has its own blur. Where the panel hangs below the card, nothing is blurred, and its 90% background lets the list's words through.
- panel.cjs: the panel is on top (it receives the taps), but the waiting card's "Decide what's next", "Show on timeline" and "the agent team does, on" read through it. See shots/all/pl-panel-414-dark.png and pl-panel-360-light.png.

**B4. The summary line says "nothing waits on you" while the desk's own read of the project has never succeeded.**
- Breaks: item 4 (S-001 AC4, AC5; "Quiet is honest").
- The case: the desk's read has never returned (`read.ok` null) but the page's list is read. The page's state is `checking` and `line` is false, and the line reads "… · nothing waits on you" (tools/quiet.mjs).
- At base 3fe8bd6c the same input shows nothing quiet anywhere on the page.
- Cause: src/lib/tl-map.js:314 says "Checking" only when `m.line` is set. The case where only the desk's own read is missing is not guarded. Whether the page can be drawn in that order in practice is for the Reviewer to confirm; the function has no guard either way.

## Checked and holding
- **Item 12, width:** no sideways scroll in any state, 360 and 414, light and dark.
- **Item 10, contrast:** all text in the band and the new list lines (`.tl-hid`, `.tl-mempty`) measure 4.5:1 or better in both themes, 0 below.
- **Tokens:** every colour in the new CSS is a `var()`, and every token is defined.
- **Item 24, motion:** only under `prefers-reduced-motion: no-preference` (the last block of timeline.css).
- **Item 11, tap targets:**
  - filter button 30 px with a 7 px hit margin, so 44;
  - cuts 44 high; switches 52×44; Show all 61×44;
  - the chip's cross 29×44; the fold handle 64×44.
- **Sizes against library 72:** summary line 600 14/18, as `.dk-psl .t`; lane names 600 11 px, as the mockup measures.
- **Can't-read and reading states (L-0093, S-025 AC6):**
  - can't read: the summary line and the can't-read block give the same held time ("Can't read since 8:02 am", shots/all/pl-cant-*);
  - reading: the line says "Checking" with a grey dot over a greyed map, with one "Checking Service-Desk…" line under the band (pl-unread).
- **Window and arrow follow the list** (pl-page scrolled 400):
  - at 414 the window covers 3.2.1.1–.3 and the arrow points at the sprint's first station, x 326;
  - at 360 the window covers 3.2.1.1.
- **Folded card:** the phase and one square per milestone, Now in blue (pl-fold).
- **Selection:** the outline and chip show, and the cross clears it.
- **A cut that leaves nothing open:** one line says so (pl-you, pl-offcut).
- **Stations:** none sits under the filter button.

## Non-blocking findings and follow-ups
1. **ProjectSummary's line drops the phase.** On Service-Desk's real records it reads "2 things wait on you" while the phase pill on the same page says "Build". The line takes its phase from the status files (`phaseOfFiles`, src/lib/tl-map.js:317), not from the page's own phase. ProjectSummary opens with the phase. To settle at the join with piece 14's words.
2. **The chip carries the milestone's full name**, two or three lines on real and long names. v56 draws "2.2 M6 ×", number and code only (part B 26, MilestoneSelect). It adds height to a band that is already 308 px of 740.
3. **Gate lines and captions, the words under main and the words in the window are not drawn** (part B 26 against v56). Merge titles and pull-request numbers are on record, so "no record" covers only where the gates sit. Should that be recorded as deferred, or built?
4. **The filter button is removed whenever the current phase has no events** (src/lib/tl-map.js:411; `.tl-mf.none { display: none }`). v54 hides it only while the plan ahead shows, keeping its place. Here the list's filter is lost for earlier phases' rows.
5. **Main's switch doesn't fully hide main's line.** Events drawn on main that are not merges (a decision with no sprint, src/lib/tl-map.js:144) stay at full strength with Main off (pl-offcut), against BranchToggle.
6. **Main's word goes missing or overlaps.** It sits at x 4, so it pans out of view on a wide map (pl-page). In Model-Lab it lies across the selection outline's edge (ml-page). Both are against MapCard ("main's label … sit inside").
7. **On Service-Desk's own records the map never meets the list.** All 175 stations are Build-phase rows (3.1.1 to 3.3.59), while the opened list shows unplaced rows 5580–5599. At scrolls 0, 3000 and the end, no station is in view and the arrow stays hidden (shots/all/real-*). This comes from how the rows are numbered, not this piece, but on the main project the map's window and arrow never appear.
8. **Already there before this change:**
   - Back sits in its own row that doesn't float, so it scrolls away while the band floats; TopPills' top row includes Back (back.cjs);
   - on long names the project pill and phase pill overlap (no-plan and long-phase pages; the same at piece 14's base, dr-ahead/shots/om-page-360-dark-vp.png).
9. **While the map is greyed for reading**, the selected milestone's chip still shows (pl-unread).
10. **The "Research" cut is not drawn**, pending the owner's answer on the locked AC56 test. The other five cuts were judged as drawn.

## Open questions
- B4's input order (the list read before the desk's first good read): can the live scheduler produce it? Either way the line needs a guard.
- Finding 3: are gate lines and main's words deferred by a record, or due in this piece?
- No web font loads in the capture: the timeline's type is the system stack (`-apple-system`), which falls back to another font on Linux. Type is therefore judged by computed size and weight, not by the letter shapes.

Nothing in this report comes from memory.
