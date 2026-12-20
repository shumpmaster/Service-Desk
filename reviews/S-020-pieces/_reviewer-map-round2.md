Verdict: PASS
Outcome: Both round 1 problems are fixed: the map is now reused from one minute to the next, and a minute with no change now costs about as much as it did before the map was added, which is under the 50 ms limit for Service-Desk's own phase.

Checklist: my charter points to docs/archive/OPERATING_MODEL_v2.5.1.md §12 (L-0112). Service-Desk does not have that file; /home/user/Service-Desk/docs/archive does not exist. So, as in earlier rounds, I reviewed against AGENTS.md, the CLAUDE.md landing steps and the brief. This branch range has no pull request yet, so I had no PR body to check for the "What this means for you" opening.

## What I ran

All runs used `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and my own TMPDIR under rv-map/tmp, which is now empty. I added the base worktree at cee6618f and removed it when I was done. The head checkout is still clean at 368155fa. I stopped only my own static server (PID 13879), and nothing I started is still running. My round 2 outputs and scripts are in /tmp/claude-0/s/370755368728/scratchpad/rv-map/r2.

- **Locked runners, base cee6618f against head 368155fa, compared by test name.** No test changed result in any runner.
  - S-020: 463 names; 518 tests, 324 pass, 115 fail at both. The failure that differs from round 1's count is the known "ledger: each S-020 copy…" one.
  - S-023: 469 names; 525 tests, 338 pass, 107 fail at both.
  - S-024: 477 names; 533 tests, 347 pass, 106 fail at both.
  - S-025: 520 names; 576 tests, 389 pass, 107 fail at both. This time the runner finished (about 100 minutes).
  - The S-020 test "AC56: no place drawn from real records shows any of the mockup's example strings, and none has a search control" passes at head, with "Research" drawn as the sixth cut (tl-map.js:48-53).
- **`npm --prefix src test`:** 1865 tests, 1864 pass, 0 fail, 1 skipped.
- **Build:** "build: PASS (3 connected projects; 56 page modules in step)". `cmp` shows src/lib and src/public/lib are identical for tl-map.js and tl-page.js.
- **`surface_guard.py diff --range cee6618f..368155fa --branch build/builder/S-020-map`:** "OK: 12 commit(s) … checked (1 merge(s) skipped)", exit 0.
- **Authors and trailers:** the 6 new commits (080b8b17, fe5bed07, d708ca6d, 2ff3b8be, 66b2434a, 368155fa) are all authored and committed as `builder <builder@agents.invalid>`. 080b8b17 is a real two-parent merge of cee6618f. Every commit, the merge included, carries `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-11b` and `Spec: S-020`. No model names or co-author lines appear in the messages or the diff.
- **The Chief of Staff's calls:**
  - timeline.js has exactly 4 hunks against cee6618f: the import, `domOf`'s keep path, `centreY` in `markCentre`, and `installMap`.
  - sandbox.js is unchanged.
  - Gate lines, captions and the words in the window are not drawn (tl-map.js:18-22, :433-470).

## Round 1 findings

- **B1 (cache keyed on the lookup function): fixed.**
  - `mapBase` now keys its cache on the list tree, plus what the lookup answers for the list's pull requests in no-plan mode. A phase map ignores the lookup entirely (tl-map.js:114-144).
  - I reran my round 1 desk-path script (createDesk → deskWorld → pageOf), which gets a new lookup every minute:
    - With a plan: at minutes 1-5 the map base is the same object (scripts/desk-minutes2.mjs).
    - With no plan: at minutes 1-5 the base is the same object and the frame's `data-sig` is the same (/tmp/claude-0/s/370755368728/scratchpad/rv-map/scripts/desk-minutes3.mjs).
- **B2 (no-change minute over 50 ms): fixed for AC5's case.**
  - **How I measured.** In Chromium I loaded the real modules of each tree with the desk's style.css and timeline.css. Each minute ran the desk's own path: pageModel → pageNode → timeline.js `domOf` → sandbox.js's own `morphChildren`, which I took from the file's text at runtime. On head, `installMap` was also live with its MutationObserver and animation-frame work, and I timed those too. Viewport 412×915. Files: r2/scripts/bench2.html, bench4.cjs and trace.cjs.
  - **What a minute does now.** The morph keeps the map's elements (same element before and after, 175 or 500 stations intact, no stand-ins left). The observer and the frame work cost nothing on a no-change minute.
  - **The machine was very busy** (load average 17-41 from other reviewers' runs). So I also measured main-thread CPU time per minute from a Chromium trace, minus an idle baseline, and multiplied by 4. These are three runs each:

| Case | Base (no map) | Head |
| --- | --- | --- |
| 175 stations, 1 lane (AC5's Service-Desk case) | 24-30 ms | 29-37 ms |
| 175 stations, 50 lanes | 34-38 ms | 44-50 ms |
| 500 stations, 1 lane | 30 ms | 32 ms |
| 500 stations, 50 lanes | 35-39 ms | 50-56 ms |

  - **Unthrottled best in-page minute:** 2.5-3.9 ms at head against 2.0-2.8 ms at base.
  - **Direct 4× wall-clock runs** gave head best values of 8-54 ms, but they cannot settle the question on a machine this busy: base's 25th percentile was over 50 ms too (bench-final.txt, bench-50.txt).
  - **Drawing from nothing** (the opening's map) is about 18 ms unthrottled at 175 stations and about 35 ms at 500. That is far inside AC5's 1.5 s.
- **N1:** done as a comment (tl-map.js:156-158): an event with no recorded time gets no station, and the arrow hides at its row.
- **N2:** done. Main's switch now hides every event drawn on main's line (tl-map.js:313).
- **N3:** done. The summary line takes the page's own phase (tl-map.js:372). It says "Checking" while the desk's own read never succeeded or the list is unread (tl-map.js:368-369, using `readStateOf` in tl-home.js:109).
- **N4:** done. The pan eases only after `data-placed`, which is set one frame after the first placement (tl-map.js:667-671). A kept frame keeps its placement, and a redrawn one jumps to place without a slide.
- **N5:** done. The comment is corrected (tl-map.js:391-392).
- **N6:** done. Six cuts are drawn.

## Is the stand-in frame sound?

Yes, on every path the desk actually takes.

- **The minute (sandbox `show` → morph).** The old frame is matched by position and kept because its `_html` is the same (sandbox.js:202-207).
- **`redrawHere` (replace).** The new frame holds a stand-in of the same size. Its `_from` points at the old frame, and `fill()` moves the old map in during the observer's microtask, before paint (tl-map.js:716-727). So `redrawHere`'s measurement straight after the replace sees the same size.
- **Other paths:**
  - A frame whose drawing changed gets its new markup via innerHTML. I checked in Chromium that it parses as SVG: same station, icon and lane counts, and `getComputedTextLength` is present.
  - Going back to the reading state clears the frame.
  - Record text in the markup is escaped (tl-shell.js:96-106).
- **Every path I tested in Chromium:** morph, replace, and replace followed by morph in the same task. All leave the map whole (r2/scripts/markup.cjs, bench2 modes).

## Findings

None blocking.

1. **Not blocking (robustness): two same-signature replaces in one task leave an empty map.**
   - Cause: in timeline.js:46-49, `domOf` takes as its source whatever element on screen has the same `data-sig`, even an unfilled stand-in. `fill()` (tl-map.js:716-727) then moves the stand-in's empty `svg.tl-bm-stand` into the newest frame.
   - Result: if the place is replaced twice with the same drawing before a microtask runs, the map stays empty until its drawing changes. In Chromium, the replace-twice mode ended with 0 stations and 1 stand-in.
   - I found no desk path that does this, because browser events run microtasks between listeners.
   - Cheap fix: in `domOf`, skip the stand-in when `shown._from` is set, or follow `_from` back to the real frame.
2. **Not blocking (headroom): the minute's cost grows with the number of lanes.**
   - `filterNode` builds every lane's switch row each minute, and the morph walks them (tl-map.js:473-496).
   - At 50 lanes this adds about 3-5 ms unthrottled, roughly 12-20 ms at 4×. That puts 500 stations with 50 lanes at about 50-56 ms by the CPU estimate.
   - AC5's limit is stated for Service-Desk at 131984fa (175 stations, 1 lane), which passes. Keying the panel like the frame would remove this cost.
3. **Not blocking (for the Design reviewer and the Chief of Staff): the map card grows 40 px for every lane running at the same time, with no cap, inside a sticky band.**
   - Code: tl-map.js:252-262; `.tl-band { position: sticky }` in timeline.css.
   - At 360×740 with 175 stations, the band is 308 px tall with 1 lane, 644 px with 10 lanes running at once, and 2,244 px with 50, which hides the list completely (r2/scripts/height.cjs).
   - Service-Desk's Build phase has 1 lane. A no-plan project with many open pull requests at once could reach this.
   - The library gives no cap that I could find (docs/design/library/components/BranchMap and MapCard READMEs).
   - The lane-name placement itself behaves as the brief describes. Names sit inside the frame and to the left of the filter button. A lane whose events are all out of view gets `nr` and is hidden until its lane comes into view.

## Open questions

1. The reviewer checklist cited in my charter (docs/archive/OPERATING_MODEL_v2.5.1.md §12, L-0112) is still missing from Service-Desk. Should the reviewer instructions point to AGENTS.md instead?
2. The "What this means for you" check on the PR body should be applied when this piece's pull request is opened; it had nothing to apply to here.
3. Should the Design reviewer confirm B2 on its stand-in for a mid-range phone, as AC5 names, on a quieter machine? My 4× wall-clock numbers were drowned out by a load average of 17-41.
4. Is the map's unbounded height with many lanes running at once (finding 3) acceptable as designed, or should the design cap it?

Nothing new for memory. I used no stored memory; the missing-checklist point comes from earlier reviews in /home/user/Service-Desk/reviews.
