Verdict: FAIL
Outcome: All four round 1 faults are fixed and the runs match the base, but one blocking fault is left in B3: if the owner closes Change the order without recording and opens it again, the sheet still shows the discarded moves, and the next minute's redraw silently puts the rows back while the sheet is open.

**What I ran**
- Checkout /tmp/claude-0/s/370755368728/scratchpad/wt-rev-ahead at 98c2cacb.
- Base worktree at cee6618f in /tmp/claude-0/s/370755368728/scratchpad/rv-ahead/base. It has been removed and pruned.
- `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`. TMPDIR was under /tmp/claude-0/s/370755368728/scratchpad/rv-ahead/tmp, one subfolder per side, emptied after each run. It is empty now.
- I stopped only my own processes. My first loop hit its own 25-minute `timeout` on base S-025 (exit 124) while the machine was loaded (load average 10 to 16 on 4 cores). I stopped that loop by its process ids and reran base and head side by side with a longer limit.
- Raw outputs and the sorted name lists are in /tmp/claude-0/s/370755368728/scratchpad/rv-ahead/out.

**Locked runners, base cee6618f against head 98c2cacb, compared by test name and result: identical in all four**

| Runner | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| S-025 | 576 | 389 | 107 | 80 |
| S-024 | 533 | 347 | 106 | 80 |
| S-023 | 525 | 338 | 107 | 80 |
| S-020 | 518 | 324 | 115 | 79 |

- Each runner fails one more test than in round 1. That test is the known "ledger: each S-020 copy…" one, failing at base and head alike (not ok in all 6 S-025, S-024 and S-023 runs).

**Other checks**
- `npm --prefix src test` at head: 1859 tests, 1858 pass, 0 fail, 1 skipped.
- `npm --prefix src run build`: "build: PASS (3 connected projects; 56 page modules in step)".
- `cmp` of src/lib and src/public/lib for tl-ahead.js, tl-page.js, tl-sheets.js and tl-shell.js: all identical.
- `surface_guard.py diff --range cee6618f..98c2cacb --branch build/builder/S-020-ahead-2`: "OK: 9 commit(s) … checked (2 merge(s) skipped …)", exit 0.
- Authors and trailers of the two new commits:
  - 6c52eb85 is a merge with parents 59151802 and cee6618f. 98c2cacb is a plain commit.
  - Both are authored and committed by `builder <builder@agents.invalid>`.
  - Both have Outcome, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-14b` and `Spec: S-020`.
  - Neither has a model name or a co-author line.
- timeline.js has three change blocks against 3fe8bd6c (lines 17, 524 and 564). The call holds.
- New CSS lines contain no raw colours.
- I also probed the code with `node --input-type=module -e` scripts, writing no files. They ran the real sandbox.js morph over the test's fake DOM.

**Round 1 findings**
- B1 (About said "Checking" twice): fixed.
  - Its phases are left out while the list is unread (src/lib/tl-ahead.js:255, :276). What waits on you says it once.
  - The new test counts it with the sheet open, both for an unread list and for the desk's own read unfinished.
- N1 (moves across phases): kept as v56 draws them, as the Chief of Staff called.
- N2 ("as last read"): fixed for milestone rows (tl-ahead.js:313). See N-c below for the gate row.
- N3 (codes and paths in body words): fixed.
  - T31 and "section 3" are gone from body words.
  - Plan paths now show as codes after the footer.
- N4 (order sheet numbering; extra heading): fixed.
  - The order sheet names the milestone in progress ("<name> is in progress and stays first").
  - It numbers from 2 (`.tl-ah-ord.after { counter-reset: ah 1 }`), which matches v56:11280-11282.
  - The "Other milestones in the plan" heading is gone.
- N5 (locked checks for this area): unchanged. "J6 S018-D3-J6-record-order: Record the order" and "AC21: no action reaches the network…" still fail at base and head alike.
- N6: the three-hunk call now holds.

**The Chief of Staff's calls**
- The summary line, About and Ahead follow the pill's phase: holds.
  - `pagePhaseOf` (tl-ahead.js:39) reads `m.phase.current`, which is the pill's phase from tl-page.js:362.
  - The `statusPhase` input and timeline.js's `hp.phase` are gone.
- `summaryLine` is exported, and `{name:'X', state:'checking'}` gives "Checking X…": holds.
- The pill's phase drives "the rest", "Your next gate" and About's phases: holds (the Builder's B2 test, and I read the code).

**Refutation attempts that held**
- AC52: as above.
- AC55 and AC57: About's decoded card still reads "not recorded" with no outlook mark.
- AC21 and AC38: Record and File still say the action can't be recorded and send nothing. The order is still kept only through store.js.
- S-025 AC6:
  - The summary line is drawn only in the waiting and quiet states (tl-page.js:853).
  - While only the runs or sessions are unread, it shows the phase, and nothing says "Checking" a second time.
- S-025 AC5:
  - With stable inputs, a redraw a minute later returns the same Ahead object.
  - A change in the sheets' view state (for example typed words) rebuilds it, and the new words are drawn.
  - Nothing redraws on a keystroke.
- B3, the paths that work:
  - An open sheet, rows moved but not recorded, typed words and what the sheet said all survive the morph.
  - Escape, the close mark and the scrim close the sheet, and it stays closed after a redraw.

**Blocking finding**

B1. If the owner closes Change the order without recording, then opens it again, the sheet shows the moves that were thrown away, and the next redraw silently undoes them while the sheet is open (Design B3).
- Where:
  - src/public/timeline.js:559: `ahClose` sets `{ open: null, ids: null, said: {} }` but only adds `hidden` to the sheet. The `li` rows stay in the order they were moved to.
  - src/public/timeline.js:575: opening sets `ids: null` again and only removes `hidden`.
- Reproduced through sandbox.js's own morph (the test's fake DOM and world, plan M1, M2, M3):
  1. Open the order sheet. Rows read [M2, M3].
  2. Move M2 down. Rows read [M3, M2].
  3. Close with the close mark, then reopen. The sheet is open and shows [M3, M2].
  4. A minute's redraw (morph) runs. The sheet stays open but now shows [M2, M3]. The rows jump back under the owner, with no action from them.
- Why it counts:
  - B3 asks that an open sheet and its moves not yet recorded survive a redraw.
  - In this path the screen and the view state disagree. Whichever wins, a redraw changes an open sheet the owner is using.
  - If the owner taps Record before a redraw comes, the order they see is recorded. That is consistent, but it depends on when the minute falls.
- The same mismatch affects what the sheet said. After File the question, closing and reopening Ask still shows "This can't be recorded yet…" until the next redraw blanks it (reproduced).
- Possible fixes, for the Builder to choose: on close or open, reset the sheet's DOM (rows and said line) to the view state, or redraw at once on close. Add a desk test that does close, reopen and redraw.
- The Builder's B3 test misses this because it always redraws between closing and reopening (tests/desk/s020-ahead.test.mjs, the "Design B3 (DOM, through sandbox.js's morph)" test).

**Not blocking**
- N-a. Typed words in Ask survive closing the sheet, because closing does not clear `text` (timeline.js:559 and :613). v56 builds a fresh, empty textarea each time Ask opens (timeline-v56-craft.html:11294). Whether a closed Ask should keep its draft is a design call. It is not a defect under B3.
- N-b. `redrawHere` swaps the whole page with `old.replaceWith(…)` (timeline.js:473) rather than morphing it.
  - That path runs when an Earlier page finishes loading and after Record then close. Earlier finishing can land while a sheet is open.
  - The sheet's state survives, because the model draws it, but keyboard focus inside the open dialog is lost.
  - This predates piece 14, but now touches its open sheets.
- N-c. While the project can't be read, the next gate's row still says "· Not reached" without "as last read" (tl-ahead.js:377). Reviewer N2 asked for this on "Ahead's states", and only milestone rows got it.

**Open questions**
1. AC52 (specs/S-020.md:449) says the line "gives only the project's phase from its status file". The Chief of Staff's call takes the pill's phase instead, because home's status-file reading is faulty (Discovery against Build). Should that call be recorded as a ruling under L-0070, or put to the owner, so AC52's wording and the code agree?
2. Should a closed Ask keep its typed words (N-a)?
3. Process, as in round 1:
   - My launch prompt points to docs/archive/OPERATING_MODEL_v2.5.1.md §12 (L-0112). That file and L-0112 belong to Personal-Org-Operating-Model, not to Service-Desk, which is on model 3.10.1.
   - So I followed the brief and Service-Desk's own reviewer rules.
   - I did not apply the check that a PR body opens with "What this means for you", because I reviewed a branch with no pull request. It applies once one opens.

Nothing in this report came from memory, and I found nothing new worth saving.
