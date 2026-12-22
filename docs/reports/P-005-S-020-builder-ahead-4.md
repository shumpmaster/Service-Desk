## Summary
Round 3 of piece 14 is pushed to `build/builder/S-020-ahead-2`. The head is **b853e92d** (it was 98c2cacb). Every item in the brief is fixed: the Reviewer's blocking B1, Ask opening empty, "as last read", leftover milestones, reached milestones, and focus after Record the order.
- **Desk suite:** 1863 of 1863 pass.
- **Locked suites:** base c6462c87 and head give identical results for every test name in all four suites.
- **Hunks:** timeline.js is still at three hunks against 3fe8bd6c.
- **surface_guard:** `c6462c87..HEAD` reports OK.

I made two calls of my own (see section 6): a reached milestone is left out of the order sheet, and the heading words for an earlier phase.

## 1. What changed
**42834535** merges item/P-005 (c6462c87) with `--no-ff`, as builder, with one trailer paragraph (Outcome, Agent-Session `session_01QBwHGKFNPTY6QySCjruJAp/builder-14c`, Spec S-020).

**b853e92d**, "Fix piece 14's round 3: sheets drawn from their state, Ask empty, as last read, phases and reached", with the same identity and trailers:

1. **Reviewer B1: a closed sheet's DOM now matches its view state.** In `src/public/timeline.js`, a new `ahShow(sel)` redraws at once (`redrawHere('ahead')`) and then focuses `sel`.
   - Opening a sheet sets `{ open, ids: null, text: {}, said: {} }` and redraws. Focus goes to the new close mark.
   - `ahClose` clears the same state and redraws. Focus goes back to `[data-ahopen="<key>"]`.
   - So a reopened sheet shows the plan's order, or the recorded order, and says nothing. A redraw after that changes nothing.
   - The old `ahFrom` and `ahRedraw` variables are removed.
2. **Reviewer N-a:** closing clears `text`, so Ask opens empty.
3. **Design 7:** after Record the order and close, focus is back on Change the order. This comes from item 1.
4. **"as last read" (Reviewer N-c, Design 4)** in `src/lib/tl-ahead.js`, while the project can't be read:
   - every gate row ends "· as last read", the next gate's "Not reached" included;
   - each of About's phases does too, for example "Design · Now · as last read".
5. **Design 1: leftover milestones.**
   - `aheadModel` gains `earlier`: an unbegun milestone whose plan line names a phase before the current one is drawn in that phase's own section, ahead of "<Phase>, the rest". The section is `data-ahph="<Phase>"`, with the phase name and "Passed its gate".
   - A milestone with no phase on record goes in `data-ahph="other"`, headed "Not in a phase on record".
   - Both stay in the order sheet.
6. **Design 2: reached milestones.**
   - `planOf` reads "· reached: YYYY-MM-DD" into `reached`, and Done when now stops before it.
   - A reached milestone gets the state "Reached · 12 Dec" (plus "· as last read" while the project can't be read), the `tl-state ok` tag, and a new ring.
   - The ring is `.tl-ah-ring.reached`, a solid `--status-ok-arc` ring on `--status-ok-wash`, added to `src/public/timeline.css`.
   - The milestone's sheet says "Reached · <date>" too.
7. **Tests** in `tests/desk/s020-ahead.test.mjs`:
   - The first DOM test now re-finds the sheet after each open and close, because those now redraw the page.
   - Four tests are new:
     - Reviewer B1 through sandbox.js's morph: move, close, reopen, redraw; then move, record, close, reopen, redraw; then Ask typed, filed, closed by Escape and by the scrim, and reopened empty. It also checks focus for Design 7.
     - N-c and Design 4.
     - Design 1.
     - Design 2.

## 2. Why
These are the brief's items 1 to 6. Nothing else was changed. The three follow-ups the brief lists are left as they were.

## 3. What I verified (commands and results)
- **The new B1 test fails on the old code.** With round 2's timeline.js put back, it fails at "the moves never recorded are gone from the sheet itself". With round 3's, it passes.
- **Desk suite:** `cd src && S018_CLONES=…/clones npm test` gives **1863 of 1863 pass**. Log: /tmp/claude-0/s/370755368728/scratchpad/b-ahead/runs/desk-r3.txt
- **Build:** `node src/tools/build.mjs` gives PASS (3 connected projects; 56 page modules in step).
- **cmp:** all 56 src/lib files that have a src/public/lib copy are identical to it. Four src/lib files differ because they have no public copy: access.js, api.js, configcheck.js and github.js.
- **timeline.js against 3fe8bd6c:** 3 hunks.
- **surface_guard:** `python3 governance/checks/surface_guard.py diff --range c6462c87..HEAD --branch build/builder/S-020-ahead-2` gives **OK: 11 commits checked**, 3 merges skipped.
- **Locked runners:**
  - Setup: base is `git archive c6462c87`; head is the worktree. Both used `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and their own TMPDIR, emptied after each run.
  - Result: every test name's results are identical between base and head, compared as sets and as lists.

    | Suite | Pass | Fail | Skip | Names |
    |---|---|---|---|---|
    | S-025 | 390 | 106 | 80 | 520 |
    | S-024 | 348 | 105 | 80 | 477 |
    | S-023 | 339 | 106 | 80 | 469 |
    | S-020 | 325 | 114 | 79 | 463 |

  - Against round 2, one test changed, and only from fail to pass, in all four suites: "ledger: each S-020 copy is its S-018 file …". It passes now that item/P-005 has the ledger allowance.
  - TAP files: /tmp/claude-0/s/370755368728/scratchpad/b-ahead/runs/{base,head}-S-0*.tap. Round 2's are in runs/r2/.
- **Push:** a normal push moved the branch from 98c2cacb to b853e92d.

## 4. What is undone
- I did not check the new reached ring and phase groups in a real browser. Their colours are existing tokens and existing tag colours.
- The three follow-ups in the brief are untouched.
- Opening or closing a sheet now redraws the whole page through `redrawHere`, and its `finally` resets `loadingEarlier`. If a sheet is opened while Earlier is still loading, a second Earlier tap could start another read. Record the order already went through the same path in round 2. Fixing this would add a fourth hunk to timeline.js, so I left it.

## 5. Needed outside my lane
- Record your reading of AC52 in the ledger at the join, as the brief says.

## 6. Open questions
- **A reached milestone is left out of the order sheet,** since it is no longer to come. Is that right?
- **An earlier phase's group says "Passed its gate",** the words About uses. Should it say something else?

Nothing new for memory.
