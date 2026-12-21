## What this means for you
Round 7 is done and pushed. The head of `build/builder/S-020-bell` is now c177f75b (it was 745fbe0e). It is a single `--no-ff` merge of item/P-005 at a99846bf, the map card.
- **Code:** nothing besides the merge changed.
- **Locked suites:** in all four, the only tests that changed result are the bell's five J14 tests, each from failing to passing. No test that passes at base fails at head.
- **Chromium:** on Service-Desk's page, read by the real desk from the clone, nothing overlaps, nothing is drawn twice and nothing is missing at 360 or 414 px.

## 1. What changed (worktree /tmp/claude-0/s/370755368728/scratchpad/wt-bell)
- **The commit:** c177f75b, "Merge item/P-005 (a99846bf, piece 11: the map card) into the bell's branch". It is committed as `builder <builder@agents.invalid>` with one trailer paragraph: `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13i`, `Spec: S-020`. Its parents are 745fbe0e and a99846bf.
- **Conflicts:** the five files you named, each resolved by keeping both sides.
  - **src/lib/tl-page.js, copied byte for byte to src/public/lib/tl-page.js:**
    - `drawnRows` skips headings the map's cut hides (`matchOf`) and still gives a heading the bell's `new` mark. Event rows keep both the cut (`keeps`) and the `new` mark.
    - `levelNode` draws both the bell's fold dot and the map's "N hidden".
    - `pageNode` pushes the J14 count line (no phase heading) and then the map's "Nothing open matches" line.
    - The summary line needed no hand-fixing. It sits in the map card when the card is drawn (`summaryNode`/`summaryShown`), and otherwise in the page's own slot, as item/P-005 has it.
    - The bell still ends the pill row, which is now inside `.tl-band`.
  - **src/public/timeline.css:** the bell's block, then the map card's block, both in full.
  - **src/public/timeline.js:** it imports both tl-bell.js and tl-map.js.
  - **src/tools/build.mjs:** PAGE_LIB lists `tl-bell.js` and `tl-map.js`.
- **Taken from item/P-005 without conflict:** tl-map.js (both copies), the four s020-map desk test files, and the review records.

## 2. Why
Brief P-005-S-020-builder-bell-7.md, point 1.

## 3. What I verified
- **Desk tests:** `S018_CLONES=…/clones npm --prefix src test` passed 1933 of 1933, run on exactly the tree I committed. The bell and map test files alone: 58 of 58.
- **Build:** "build: PASS (3 connected projects; 58 page modules in step)".
- **Copies:** `cmp` of every src/lib file that has a src/public/lib copy shows no difference.
- **Surface guard:** `python3 governance/checks/surface_guard.py diff --range a99846bf..HEAD --branch build/builder/S-020-bell` reports "OK: 17 commit(s) in a99846bf..HEAD checked (7 merge(s) skipped, 0 exempt, 0 human)".
- **Locked suites.** Base is a `git archive` export of a99846bf and head an export of c177f75b. Each suite had its own TMPDIR, emptied after its run. S-025 ran in jobs of its own; S-024, S-023 and S-020 ran in another job each for base and head. All runs had finished before this report. I compared by test name with b-bell/cmp7.py.

  | Suite | Tests | Failing at base | Failing at head | Tests that changed result |
  |---|---|---|---|---|
  | S-025 | 520 | 105 | 100 | 5 J14 tests, failing to passing |
  | S-024 | 477 | 104 | 99 | the same 5, failing to passing |
  | S-023 | 469 | 105 | 100 | the same 5, failing to passing |
  | S-020 | 463 | 113 | 108 | the same 5, failing to passing |

  The five tests are: Mark as seen; "not recorded" time; first open; storage that cannot be written; and bell/label/count. The run logs' "done N" counts are one higher than the table, because they count raw `not ok` lines; the table counts by test name.
- **Chromium (point 2).**
  - **The data:** b-bell/eye7/world.mjs runs the desk's real scheduler and function code (`createDesk`, api.js `handle`) over the fake GitHub from s020-first-open, served from the Service-Desk clone at origin/main (531c167f). It runs until every part of the page is read, then takes `deskWorld`. The result is 6172 events, 19 levels and 1613 record files, with every part read; so the record files are present.
  - **The page:** eye7/look.html draws it with timeline.js's own `createTimeline().view` inside `main#view`, on `html.sb.tl-page`, with style.css, sandbox.css and timeline.css.
  - **Runs:** 360×740 and 414×896, light and dark, at the top and scrolled 900 px, with these cases:
    - a last look 6 hours back (34 new);
    - a first look;
    - events emptied;
    - the page being read.
  - **What I saw:**
    - Exactly one bell, last in the pill row, inside the floating band; it stays in place when scrolled.
    - Exactly one map card, with the summary line inside it ("Build · 3 things wait on you", 2 lines), and the filter button clear of the line.
    - No overlap between the bell and the pills, the card or the line, and no sideways scroll.
    - While the page is being read, there is no card and no line, and the bell says "Not counted yet: Service-Desk".
    - With the bell's address set, the bell sheet draws once (34 new) with no sideways scroll.
  - **Compared with base a99846bf at 360 and 414:**
    - At 360 the phase pill shows only "3", without "Build", at base too, so the bell does not cause it. The bell narrows the project pill from 16–276 to 16–224, and "Service-Desk 3" still fits.
    - The map frame's large empty area above main's line is the same at base.
- **Push:** origin moved from 745fbe0e to c177f75b.
- **Processes:** I stopped only my own static server (pid 28556). Nothing in wt-rev-bell was touched.

## 4. What is undone
Nothing from the brief. No fixes were made, as instructed.

## 5. Needed outside my lane
Design and Reviewer review of the merge. Your round 6 Reviewer verdict, if it brings a fault.

## 6. Open questions
- **The Chromium page is a harness, not the deployed desk.** The data and CSS are the real desk's, but in the browser `pullHead`, `runName` and `pullChecks` are stubs returning null, and Mark as seen writes to a store in memory.
- **The page's own slot for the summary line:** I did not see it in Chromium. Once a page is read, `mapModel` always gives a card, and while it is being read neither the card nor the line is drawn. The desk tests cover that slot.

Scratch files are in /tmp/claude-0/s/370755368728/scratchpad/b-bell/:
- r7-base-*.tap and r7-head-*.tap: the locked runs
- r7-desk-pre.tap: the desk run
- run7.sh and cmp7.py: the scripts
- msg7.txt: the commit message
- base7/ and head7/: the exports
- eye7/: world.mjs, world.json, look.html, look.cjs, base.html, base.cjs, and the captures in shots/

Nothing to save to memory.
