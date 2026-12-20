## Summary
Round 4 of the map card (piece 11) is built and pushed. build/builder/S-020-map is now at 1da5f394 (pushed da09b609..1da5f394). It has three new commits:
- b480fdf2 merges item/P-005 at b1f0304f, with --no-ff.
- 5947868e merges build/builder/S-020-page at 7573724e, with --no-ff. Piece 10's branch had not moved past 7573724e.
- 1da5f394 fixes the focus problem.

No locked test changed result between 7573724e and head. The desk suite passes: 1905 tests, 1904 pass, 0 fail, 1 skipped.

**Things the reviewers should know:**
- **The card's summary line now follows piece 14's rule.** It is drawn only once the project is read (waiting or quiet). While the project is being read, or can't be read, the card has no line, and ProjectStates' block says the words once. In round 3 the card itself said "Checking" or "Can't read since …" in those states.
- **One case now reads differently.** If the desk's own read never came back and no `unfinished` flag is set, piece 14's `isChecking` is false. The line then says "Build · nothing waits on you", where my round 2 fix (Design B4) said "Checking". I removed that one assertion from my test, because piece 14 owns the line. In the real page, timeline.js sets `unfinished` while home's read is still going, so the two should coincide there. This is for piece 14's owner to confirm (see section 6).

## 1. What changed
**Merge 1 (b480fdf2): item/P-005 at b1f0304f.** Conflicts were in tl-page.js (both copies), timeline.css, timeline.js, build.mjs and tests/desk/fake-dom.mjs.
- **src/lib/tl-map.js (and its public copy):**
  - My `summaryOf` is removed, along with `MAP_WORDS.noPlan` ("No plan yet"), `MAP_WORDS.nothing` and the HOME_WORDS import.
  - `mapNode` now draws piece 14's `summaryNode(m)`, which is built from `summaryLine`, opens About, and has long and short forms. It draws it only when the new exported `summaryShown(m)` is true (waiting or quiet). With no line, the card gets the class `noline`.
  - `mapNode` lost its `since` argument. It is now `mapNode(m, mm, counts, atNumber)`.
  - The header comment now says the line is piece 14's.
- **src/lib/tl-page.js (and its public copy):**
  - The header now lists both pieces.
  - The "project summary" place is piece 14's: `summaryShown(m) ? summaryLine(m).long : null`.
  - The page draws `summaryNode` in its own slot only when there is no map card (`m.mm` is null), so the line is never drawn twice.
  - My `cantSince` is replaced by piece 14's `cantSinceOf`.
  - The page's local `summaryShown` is now imported from tl-map.js, so the rule is defined once.
- **src/public/timeline.css:**
  - Both sides are kept.
  - The `.tl-psl` rules are replaced by `html.tl-page .tl .tl-mc > a.tl-sum`, which fits piece 14's row to the card's top: 600 14/18, the card's hairline, the same 36 px height.
  - Added `.tl-mc.noline .tl-mf { top: calc(var(--map-card-pad) + var(--space-4)); }`, so the filter button stays at the frame's top when there is no line.
- **Kept from both sides:**
  - src/public/timeline.js: both sides' imports.
  - src/tools/build.mjs: tl-ahead.js and tl-map.js are both in PAGE_LIB.
  - tests/desk/fake-dom.mjs: both sides' additions.
- **Tests:** in tests/desk/s020-map.test.mjs and s020-map-2.test.mjs, the four summary-line tests now check piece 14's line inside the card:
  - the words;
  - that it is drawn once and opens About;
  - "Nothing waits on you" for a project with no plan;
  - the `tl-sum quiet` and `tl-sum wait` states;
  - no line, plus `noline`, while the project is being read or can't be read, with "Checking Desk…" and "Can't read since 8:00 am" each said once.

**Merge 2 (5947868e): build/builder/S-020-page at 7573724e.** There were no conflicts. Piece 10's L-0093 `read.page` change reaches the card's line through `cantSinceOf`.

**The fix (1da5f394).**
- **src/lib/tl-map.js:** `act()` now calls `fill()` after `redraw(keep)` and before giving the focus back. When "Show all" changes nothing, the panel comes back as a stand-in, and the observer only fills it after the current task. Until then the control was not on the screen.
- **tests/desk/fake-dom.mjs:** `document.activeElement` is now a getter. An element taken out of the document no longer holds the focus, and the body does, as in a browser.
- **tests/desk/s020-map-4.test.mjs (new, 2 tests):**
  - "Show all" tapped with no branch hidden keeps the focus on "Show all", on the screen, both before and after the observer runs.
  - After a switch is tapped, the focus goes back to that switch; then "Show all" with one branch hidden, then again with none hidden.
  - Both tests fail without the fix.

## 2. Why
These are the brief's two points (P-005-S-020-builder-map-4.md). Point 1 is the merges, with piece 14 owning the summary line and its words. Point 2 is Reviewer round 3, finding 1. I changed nothing else.

## 3. What I verified
**Locked runs** of S-025, S-024, S-023 and S-020:
- Run at 7573724e (in a worktree of its own) and at 1da5f394.
- `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`.
- Each suite had its own TMPDIR, emptied after that run ended. S-025 had a job of its own at base and at head.
- My first launch wrote no results (a relative output path). I fixed the path and ran everything again in full; the results below are from that second run.

Comparing results per test name, nested tests included: 0 regressions, 0 newly passing, and the same test names at base and head.

| Suite | Tests | Pass | Fail | Skip (runner totals) |
|---|---|---|---|---|
| S-025 | 576 | 390 | 106 | 80 |
| S-024 | 533 | 348 | 105 | 80 |
| S-023 | 525 | 339 | 106 | 80 |
| S-020 | 518 | 325 | 114 | 79 |

- These counts are identical at base and head.
- Round 3's script counts only top-level tests. With it, S-025 is 390/105/25, S-024 348/104/25, S-023 339/105/25 and S-020 325/113/25, again identical at base and head.
- AC56 (ok 438) passes.

**Other checks:**
- **Desk suite:** `npm --prefix src test` gave 1905 tests: 1904 pass, 0 fail, 1 skipped.
- **Build:** "build: PASS (3 connected projects; 57 page modules in step)".
- **Copies:** `cmp` of every src/lib file that has a copy in src/public/lib found no differences.
- **Surface guard:** `surface_guard.py diff --range 7573724e..HEAD --branch build/builder/S-020-map` printed "OK: 17 commit(s) in 7573724e..HEAD checked (4 merge(s) skipped, 0 exempt, 0 human)".

**Chromium, the focus** (414×896; tap and keyboard Enter; before the fix at 5947868e and at head):

| Step | Before the fix | At head |
|---|---|---|
| "Show all" with nothing hidden | focus goes to the body | focus stays on `button[data-map-lanes=all]` |
| A switch | focus back on the switch | focus back on the switch |
| "Show all" with one branch hidden | focus on "Show all" | focus on "Show all" |
| "Show all" again, nothing hidden | focus goes to the body | focus on "Show all" |

At head, every step keeps the focus right away and still has it 150 ms later.

**Chromium, the card's line** at 360 and 414, light and dark:
- It reads "Build · nothing waits on you" and links to `#/t/p/acme%2FDesk/s/about/acme%2FDesk`.
- There is exactly one `[data-k="tl-summary"]` on the page.
- The row is 36 px tall, the frame starts under it, and the filter button sits 4 px below the frame's top, as in round 3.
- Screenshots: /tmp/claude-0/s/370755368728/scratchpad/b-map/bench/r4-{360,414}-{light,dark}.png

**Commits:** all three are by builder <builder@agents.invalid>. Each ends with one trailer paragraph: `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-11d`, `Spec: S-020`. There is no co-author line. Nothing was amended, rebased or forced.

## 4. What is undone
- Nothing from the brief.
- Left as they are, as the brief said:
  - the card's height has no cap (put to the owner);
  - the 500-station, 50-lane minute takes about 50–55 ms;
  - a name cut only by dropping its code shows no "…";
  - the focus goes to the body when a cut name is chosen;
  - a name stepped left can sit before its lane's first station.
- I did not change tl-ahead.js. Its header comment still says the page draws the line "in its own slot until then". That is now true only where no map card is drawn. It is piece 14's file, so I left it.

## 5. Needed outside my lane
None. Every file I changed is in src/** or tests/desk/**.

## 6. Open questions
- **The summary line before the desk's own read.** With `read.ok` and `read.failed` both null and no `unfinished` flag, piece 14's line says "Build · nothing waits on you" where round 2 said "Checking". Is that acceptable to piece 14's owner, or should `isChecking` also treat a desk read that never came back as "checking"?
- **The card in the can't-read states.** Being read, or can't be read, the card now has no summary line, by piece 14's rule that it is said once. Does the design want the line in the card there, for example "Can't read since … · tap for what to do", which would open About? If so, the block above the list would say it a second time.
- **item/P-005 has moved.** The local item/P-005 worktree is now at c99b0482. As the brief said, I merged b1f0304f only.

## Housekeeping
- I stopped my http.server (PID 19744). The locked-run jobs (PIDs 16678, 16679, 16681, 16691) have all ended.
- I removed my worktrees b-map/base4 and b-map/prev. The per-run TMPDIRs are emptied and removed.
- Files in /tmp/claude-0/s/370755368728/scratchpad/b-map:
  - Locked-run results: out-base4/ and out-head4/.
  - Scripts: runone4.sh and cmp4.py.
  - Chromium scripts: bench/look4.cjs and bench/look4b.cjs.
  - Desk suite summary: npmtest4-summary.txt.

## Memory
Nothing new worth saving.
