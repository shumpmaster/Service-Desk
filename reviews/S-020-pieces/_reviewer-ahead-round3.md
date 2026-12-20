Verdict: PASS
Outcome: Round 2's blocking fault is fixed: a sheet that is closed and opened again now shows the order recorded or kept, says nothing, and Ask opens empty. A redraw changes nothing, and all four locked runners give the same result per test name at base and head.

**What I ran**
- I used the checkout /tmp/claude-0/s/370755368728/scratchpad/wt-rev-ahead at b853e92d. It is still clean at that commit.
- Base: a detached worktree at c6462c87 in /tmp/claude-0/s/370755368728/scratchpad/rv-ahead/base, with `npm --prefix src ci`. It has been removed and pruned.
- Every run had `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and a TMPDIR of its own under rv-ahead/tmp. Each TMPDIR was emptied after its run, and all are empty now.
- S-025 ran in jobs of its own, one for base and one for head. S-024, S-023 and S-020 ran one after another in one job per side.
- I stopped no processes, mine or anyone else's. Load average ran from 10 to 33 on 4 cores, so S-025 took about 85 minutes.
- Raw TAP output and sorted name and result lists are in /tmp/claude-0/s/370755368728/scratchpad/rv-ahead/out3.
- My probe scripts are in /tmp/claude-0/s/370755368728/scratchpad/rv-ahead/probe. They read the checkout and write nothing to it.
- I did not read the Builder's returns.

**Locked runners, base c6462c87 against head b853e92d, compared by test name and result: identical in all four**

| Runner | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| S-025 | 576 | 390 | 106 | 80 |
| S-024 | 533 | 348 | 105 | 80 |
| S-023 | 525 | 339 | 106 | 80 |
| S-020 | 518 | 325 | 114 | 79 |

- Each runner has one more pass than in round 2. The "ledger: each S-020 copy…" test now passes at base and head alike, because of c6462c87's ledger allowance.
- S-025's item 3 tests for AC5, AC6 and AC12 pass at head.

**Other checks**
- `npm --prefix src test` at head: 1863 tests, 1862 pass, 0 fail, 1 skipped.
- `npm --prefix src run build`: "build: PASS (3 connected projects; 56 page modules in step)".
- `cmp` of src/lib against src/public/lib for tl-ahead.js, tl-page.js, tl-sheets.js and tl-shell.js: all four identical.
- `surface_guard.py diff --range c6462c87..b853e92d --branch build/builder/S-020-ahead-2`: "OK: 11 commit(s) in c6462c87..b853e92d checked (3 merge(s) skipped, 0 exempt, 0 human)", exit 0.
- No file under tests/acceptance, reviews, specs or governance differs between c6462c87 and b853e92d.
- b853e92d changes only src/lib/tl-ahead.js, its public copy, timeline.css, timeline.js and tests/desk/s020-ahead.test.mjs.
- timeline.js has 3 change blocks against 3fe8bd6c. The two new CSS lines use tokens only, with no raw colours.
- Authors and trailers of the new commits:
  - 42834535 is a merge with parents 98c2cacb and c6462c87. b853e92d is a plain commit.
  - Both are authored and committed by `builder <builder@agents.invalid>`.
  - Each ends with one trailer paragraph: `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-14c`, `Spec: S-020`.
  - Neither has a model name or a co-author line.

**B1, checked with my own probe** (/tmp/claude-0/s/370755368728/scratchpad/rv-ahead/probe/b1.mjs; the real sandbox.js morph over tests/desk/fake-dom.mjs; plan M1, M2, M3, M7)

I used paths the Builder's test does not, and all 23 checks pass:
- **Order sheet, closed by Escape.** Move, close with Escape, then reopen with no redraw between. It shows the plan's order. A redraw after that changes nothing.
- **Order sheet, B3 still holds.** Rows moved while the sheet is open survive a redraw.
- **Order sheet, closed by the scrim.** Record, move again without recording, close with the scrim. Ahead is drawn in the recorded order with "Changed · not recorded", and focus is on Change the order. Reopened, the sheet shows the recorded order and says nothing. A redraw changes nothing.
- **Order sheet, closed by the close mark.** A redraw while the sheet is closed keeps it closed.
- **Ask's said line.** Type and File, then redraw while open: the words and the said line stay. Close with the close mark: focus goes back to the Ask button. Reopen with no redraw between: the box is empty and nothing is said. A redraw then changes nothing.
- **N-a, a closed Ask starts empty.** Typed text survives neither Escape, nor Escape then redraw, nor the scrim.
- **Focus.** Opening puts focus on the sheet's close mark. Closing by each of the three ways puts it back on the opening button.
- **The page.** After every step, no stray sheet is open and the view holds exactly one section.tl.

**The Chief of Staff's calls, tested**
- **Open and close redraw at once:** holds. `ahShow` calls `redrawHere('ahead')`, then focuses the button or close mark (timeline.js:552-556). `ahClose` and the open handler both call it (timeline.js:568, :584).
- **A closed Ask starts empty:** holds. `text: {}` is cleared on close and on open (timeline.js:566, :581).
- **"as last read" while the project can't be read:**
  - Gate rows: holds, both "· Not reached · as last read" and an open gate's "Yours · open: … · as last read" (tl-ahead.js:399).
  - About's four phases: holds, for example "Discovery · Passed its gate · as last read" (tl-ahead.js:264).
  - Every milestone state carries it.
  - The words are absent when the project is read.
- **Earlier-phase milestones:** hold. A Discovery milestone not begun draws under "Discovery / Passed its gate". The order of sections is Discovery, rest, Build, Launch, other.
- **A milestone with no phase on record:** holds. It draws under "Not in a phase on record", after the later phases.
- **A reached milestone:** holds.
  - It reads "Reached · 2 Dec" with the `tl-state ok` tag and the `tl-ah-ring reached` ring, both in Ahead and on its sheet.
  - It is left out of the order sheet: only M1 and M5 were offered when M3, M4, M6 and M9 were reached.
  - While the project can't be read it reads "Reached · … · as last read".
- **The Builder's noted risk (`redrawHere`'s `finally` resets `loadingEarlier`, timeline.js:479-481):**
  - It is real in the code. If a read of earlier events were still pending, opening or closing a sheet clears the flag, and a second Earlier tap would start a second read and add one more page to `v.pages`.
  - It does not matter today. `desk.wantEarlier` is `async () => false` (src/lib/scheduler.js:959, the only definition), so the read settles at once. Earlier with hidden rows redraws at once too, and an open sheet's scrim covers the Earlier row.
  - Unchanged code had the same exposure: a fold toggle already calls `redrawHere` (timeline.js:687, since f90fd679).
  - Even when earlier reads become real, the worst case is one extra page read and shown. Nothing wrong is recorded.
- **AC52's "from its status file" is the pill's phase:** consistent with the code. `pagePhaseOf` reads the pill's `m.phase.current`, and the summary line reads "Design · nothing waits on you". S-025 AC12 (specs/S-025.md:106) also says the pill names the status file's phase "so pill and home agree", which supports recording this reading at the join.

**Refutation attempts that held**
- AC52: the rest, the next gate, the later phases and Not milestones yet are all still drawn. The summary line follows the pill. No outlook words appear in Ahead or About.
- AC55 and AC57: About and the milestone sheet still read "not recorded" with no outlook mark.
- AC21 and AC38:
  - The round adds no network call or write. Record still only calls `keepOrder(store, …)`, and File only sets the said line.
  - "J6 S018-D3-J6-record-order" and "AC21: no action reaches the network…" fail at base and head alike in all four runners. That is unchanged from round 2.
- S-025 AC5:
  - Open and close use the same redraw path a fold toggle already uses.
  - S-025's AC5 tests pass at head.
  - My own build-count check was empty, because the test world gives pages directly and no desk, so the build counter stays 0. I rely on the locked runner here.
- S-025 AC6: the AC6 tests pass, and nothing in the round touches the being-read state.

**Findings** (none blocking)
- **N1, not blocking: "Passed its gate" lacks "as last read".** While the project can't be read, the heading of Ahead's new earlier-phase section still says "Passed its gate" (tl-ahead.js:352, drawn at :496). The milestone rows under it, and About's same words, say "· as last read". Reproduced with probe/cantph.mjs.
- **N2, not blocking: an impossible date is shown raw.** A reached date that matches the pattern but is not a real date (for example "2026-13-40") shows as "Reached · 2026-13-40". The pattern accepts any digits (tl-ahead.js:136), and `dayWords` falls back to the raw string (:364). This only happens with a malformed plan line.
- **N3, not blocking, for the Design reviewer:**
  - A reached milestone still sits in "<phase>, the rest" and in later phases, which AC52 calls "each milestone to come". It is drawn as reached, and the brief accepts this.
  - "Not in a phase on record" is new wording. The brief asked for it, but S-025 AC13 says "No screen, word, component or colour is added". I read AC13 as S-025's own scope, so I do not hold it as a defect.
- **N4, not blocking (Reviewer N-b, already a follow-up):** `redrawHere` still swaps the whole page (timeline.js:473). Open and close now go through it, and focus is set again explicitly each time, so they lose nothing. An Earlier load that lands while a sheet is open still loses focus inside the sheet, as recorded.

**Open questions**
1. Should N1 be fixed now (one line), or recorded as a follow-up?
2. Process, as in rounds 1 and 2:
   - My launch prompt points to docs/archive/OPERATING_MODEL_v2.5.1.md §12 (L-0112) and to a check that a PR body opens with "What this means for you".
   - Service-Desk has no docs/archive/, and L-0112 is not its ledger entry. reviews/341 and reviews/356 note the same gap.
   - So I followed the brief and Service-Desk's own rules.
   - I reviewed a branch with no pull request, so the PR-body check had nothing to apply to. It applies once a PR opens.
   - Should the reviewer launch prompt for Service-Desk be corrected?

Nothing in this report came from memory (no memory notes exist for this repository). Nothing new seems worth saving.
