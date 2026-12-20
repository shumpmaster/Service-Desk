## What this means for you
Round 2 of piece 14 is pushed to `build/builder/S-020-ahead-2`, head **98c2cacb**. I fixed all four blocking findings and most of the small ones.
- **The summary line:** below 380 px it now always shows words.
- **The phase:** the summary line, About and Ahead now use the phase the page's own pill shows, never home's older reading.
- **Ahead's sheets after a redraw:** an open sheet stays open, with its unrecorded moves, typed words and what it said. One test runs sandbox.js's own redraw code to prove it.
- **"Checking" in About:** About says "Checking <project>…" once.

The desk suite passes, and the four locked suites give the same result for every test, base and head. Two open points are below:
- The file-rule check is clean only from cee6618f. From the merge base 3fe8bd6c it fails on commits that came in from item/P-005. My own commits pass.
- One locked ledger test now fails at the item/P-005 base itself, after the AC56 correction. It is not caused by my code.

## 1. What changed
**6c52eb85** merges origin/item/P-005 (cee6618f) with `--no-ff`, as builder, with trailers (`Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-14b`, `Spec: S-020`). It had no conflicts.

**98c2cacb**, "Fix piece 14's review round: the pill's phase, the short line, sheets kept", same identity and trailers:

1. **B1, the line below 380 px.** The row is marked `two` only when a short form is drawn, and only then does CSS hide the long form below 380 px. In the read state the one form stays, so the line is never empty. Files: `src/lib/tl-ahead.js` summaryNode, and the media rule in `src/public/timeline.css`.
2. **B2, the phase.**
   - New `pagePhaseOf(m)` gives the pill's `m.phase.current`, only once the list is read. `currentPhaseOf` is now `pagePhaseOf`, so About's phases, "<Phase>, the rest", "Your next gate" and the milestones to come all follow the pill.
   - `statusPhase` is removed from `src/lib/tl-page.js`, and the `phase: hp.phase` line is removed from timeline.js `pageOf`. Home's own Discovery reading is untouched.
3. **B3, sheets across a redraw.** Ahead's sheets are now `pageView(repo).ahead = { open, ids, text, said }`. `pageModel` passes it as `m.aheadUi`, and `askSheets` draws from it:
   - which sheet is open, and the scrim;
   - the rows in their moved, unrecorded order;
   - the textarea's words;
   - what the sheet said.

   timeline.js's handlers write that state, including a new document `input` listener for the Ask text. Closing a sheet clears its open state, unrecorded moves and said text. The sheets and scrim also got `data-k` keys, so the morph matches them. Ahead's memo key includes the UI state.
4. **Reviewer B1, About.**
   - New exported `isChecking(m)`: the desk's own read is unfinished, or the list is unread. While the list is unread, About draws no phases section, so "Checking <project>…" appears once, under What waits on you.
   - Can't-read and can't-show say "Unknown…" there instead.
5. **The map card call.** `summaryLine` is exported, with the state set you asked for:
   - "Checking" while the desk's own read or the list is unread; a model with only `state: 'checking'` (the map card) also gives Checking;
   - otherwise L-0093's held "Can't read since <time>" (via `cantSinceOf`) or "Can't show this project";
   - otherwise the phase and what waits.

   A page whose list and desk read are done, with only the runs at work unread, now shows the phase line. `summaryNode` and `pagePhaseOf` are exported too.
6. **The non-blocking design items done:**
   - Sizes: rings 18, Gauge 34, the "What it delivers" and "Done when" lines 14/19, "No estimate yet" 12/18, card heads 12/16, Not milestones yet rows 15/20, codes 13/18.
   - The next gate has a 1.5 px `--accent` edge and a `text-2` line.
   - Milestones to come sit in a rounded hairline box.
   - Change the order and Ask are stacked.
   - The sheets' close mark uses the shared close icon, via a new `closeIcon` export in `src/lib/tl-sheets.js`.
   - There is no "Other milestones in the plan" heading.
   - The order sheet is numbered from 2 after the milestone in progress and names it ("<name> is in progress and stays first.").
   - Paths are out of body words. Ahead's foot names its files as small grey codes after the words. The no-plan text and the "can't be recorded yet" words no longer name a path or "T31".
7. **Reviewer N2.** While the project can't be read, every milestone state in Ahead ends "· as last read".
8. **Tests.**
   - `tests/desk/s020-ahead.test.mjs`: test 1 is rewritten for the pill's phase and the state set, and five tests are new (B1 CSS and node, the B3 morph, B2 via the DOM and the model, Reviewer B1 counting with the sheet open, N2).
   - `tests/desk/fake-dom.mjs` gained getAttributeNames, insertBefore, removeChild, a textarea-like `value`, and a text-node setter, so the real morph runs on it.

## 2. Why
These are the round 2 brief's four blocking items, its two calls (cross-phase moves left as v56 draws them; the line exported for the map card), and its non-blocking list.

## 3. What I verified (commands and results)
- **Morph test sanity check:** with the published copy's sheets forced back to always-hidden, the B3 test fails (pass 0, fail 1). After restoring, it passes and the copies are identical again.
- **Desk suite:** `npm --prefix src test` (S018_CLONES set to the snapshot): **1859 of 1859 pass**. Log: /tmp/claude-0/s/370755368728/scratchpad/b-ahead/runs/desk-r2.txt
- **Build:** `node tools/build.mjs --write` gives PASS (3 connected projects; 56 page modules in step). `cmp` of every src/lib/*.js against its src/public/lib copy: all identical.
- **timeline.js against 3fe8bd6c:** 3 hunks (the import line, Ahead's listeners, Escape), so it is back within the brief's three.
- **surface_guard:**
  - `--range cee6618f..HEAD`: **OK, 9 commits**, 2 merges skipped.
  - From the merge base 3fe8bd6c: **FAIL, 4 violations**, all commits that arrived through the item/P-005 merges. The output names eea65144 (orchestrator), 6e61e6bf (check-author) and 56f2dc52 (orchestrator); the fourth line was cut off in my capture. Last round's run over the same range also named 3543b4d1 (orchestrator, L-0094), so that is very likely the fourth. None is a builder commit.
- **Locked runners:**
  - Setup: base is `git archive cee6618f`, head is the worktree, both with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and their own TMPDIRs, emptied after. tests/acceptance, checks and specs are identical between base and head.
  - Comparison: every result per name, as a list (/tmp/claude-0/s/370755368728/scratchpad/b-ahead/cmp2.py). Every name's list is identical in all four suites.

    | Suite | Pass | Fail | Skip | Names, all identical |
    |---|---|---|---|---|
    | S-025 | 389 | 107 | 80 | 520 |
    | S-024 | 347 | 106 | 80 | 477 |
    | S-023 | 338 | 107 | 80 | 469 |
    | S-020 | 324 | 115 | 79 | 463 |

  - Against last round's results, one test changed from pass to fail in every suite, at base and head alike: "ledger: each S-020 copy is its S-018 file with only the superseded tests kept…". It is tripped by the AC56 correction (6e61e6bf), not by my code.
  - Tests that read the clones (all from the snapshot): s025-git and s025-lib; s024-audit and s024-ledger; s020-ac40-new-kinds, s020-ledger and s020-supersede.
- **Contrast:**
  - Gate line `text-2` on `accent-tint`: 4.6:1 light, 6.54:1 dark.
  - The 1.5 px `--accent` edge is not text: 4.26:1 against the light ground, 4.6:1 against the dark.
  - All other words keep last round's figures, all at least 4.5:1.
- **S-025 AC5 limits (bench on S018-D2-levels, base cee6618f against head, same machine):** a redraw takes 0.65-0.70 ms at base and 0.67-0.70 ms at head, so no change. Markup is 19,851 bytes at base and 38,148 at head (+18.3 KB, against +17.4 KB last round). The Worker hand-off is unchanged.
- **Push:** a normal push moved origin/build/builder/S-020-ahead-2 from 59151802 to 98c2cacb.

## 4. What is undone
- I did not check the claim "on Service-Desk's real records: Build, M7 in progress" against the real records. B2 is proven by tests in which home says Discovery and the pill says Design, and all three parts follow the pill.
- I did not measure or set gaps and margins against the library.
- T12, T17, T21, T31 and T4 still show "not recorded", per AC55.

## 5. Needed outside my lane
- **surface_guard from 3fe8bd6c** will keep failing on other roles' commits merged in from item/P-005. Accept the cee6618f..HEAD run, or exempt commits reachable from the item branch.
- **The locked ledger test** ("each S-020 copy is its S-018 file …") fails at item/P-005 cee6618f since the Check author's AC56 correction. It is for the Check author or the Critic.

## 6. Open questions
None.

Nothing new for memory.
