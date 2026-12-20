## What this means for you
Piece 14 is pushed again on a clean branch, `build/builder/S-020-ahead-2`, head **59151802**. Every commit on it is signed by builder.

A changed milestone order now survives a reload. It is kept only in the phone's own storage and is still marked "Changed · not recorded". It is never sent anywhere or committed.

It sits on item/P-005 as of 46fa7c9a, which had only ledger changes, so the merge had no conflicts. The four locked suites give exactly the same result for every test, base and head.

Two things need a decision from you:
- **The file-rule check over 3fe8bd6c..HEAD is not clean.** It fails only on two orchestrator ledger commits that came in with the merge. My own commits pass.
- **timeline.js now has four changes**, one over the brief's limit of three. The fourth is one import line.

Details of both are under "What is needed outside my lane" below.

## 1. What changed
1. **Replay (option a).** I created `build/builder/S-020-ahead-2` from 3fe8bd6c and replayed 3fe8bd6c..004ba419 onto it: ef683198, 581abe4b, 4c8d64ac, af7208f1, 928ff15d.
   - Each commit's author and committer are `builder <builder@agents.invalid>`, with trailers intact.
   - Only 581abe4b, the replay of e5522dd5, was re-signed with `--amend --reset-author`, before anything was pushed.
   - Its tree is identical to 004ba419. `build/builder/S-020-ahead` is left as it was, and abandoned.
2. **3b3d7dba "Keep the changed order in the device's own storage"** (your answer to my open question 2):
   - `src/lib/tl-ahead.js` (and its copy in `src/public/lib/`):
     - New: `ORDER_KEY = 'desk-tl-order-v1'`, `keptOrders(store)` and `keepOrder(store, project, ids)`.
     - They use the guarded store. Only milestone ids are kept (`[A-Za-z0-9-]{1,40}`, at most 200). Malformed or unreadable storage gives `{}`, and a failed write returns false and never throws.
     - The sheet's words now read "Your order is kept on this phone only, in its own storage, and shows as "Changed · not recorded"."
     - The Change-the-order sheet now lists milestones in the kept order. Before, it fell back to the phase grouping after a reload.
   - `src/public/timeline.js`: on opening, the kept orders are read into each page's view. Record the order now also keeps it.
   - `tests/desk/s020-ahead.test.mjs`: one new DOM test.
     - First opening: change the order and record it. The storage then holds only `{ "<project>": ["M3","M2"] }` under `desk-tl-order-v1`.
     - Reload (a new timeline over the same storage): "Changed · not recorded" is shown and the sheet opens on M3, M2.
     - Malformed, unwritable, locked or no storage all keep the plan's order and never throw.
3. **59151802:** merge of origin/item/P-005 (46fa7c9a) with `--no-ff`, as builder, with trailers. It brought in only digest/p-005.md, docs/DIGEST.md and docs/LEDGER.md (L-0094, L-0095), with no conflicts.
4. **Project line (T12):** left to piece 11, as you said.

## 2. Why
- Your ruling under L-0070: option (a) for the identity fix, and "kept on the phone only" means the device's own storage across reloads.
- The sheet-order fix was needed so a reload actually shows the kept order, not just the "Changed" tag.

## 3. What I verified (commands and results)
- **Desk suite:** `npm --prefix src test` at 3b3d7dba (with S018_CLONES set to the snapshot) gave **1854 of 1854 pass**. That is the earlier 1853 plus the new test. Log: /tmp/claude-0/s/370755368728/scratchpad/b-ahead/runs/desk-keep.txt
  - I did not re-run the desk suite after the merge. The merge added only the three ledger/digest files and changed no code or test file.
- **Build:** `npm --prefix src run build` after the merge: **build: PASS** (3 connected projects; 56 page modules in step).
- **Copies:** `cmp` of every src/lib/*.js against src/public/lib/ shows all identical (no DIFF lines).
- **surface_guard:**
  - `diff --range 3fe8bd6c..HEAD --branch build/builder/S-020-ahead-2`: **FAIL, 2 violations**. They are 3543b4d1 and eea65144, the orchestrator's ledger commits L-0094 and L-0095 brought in by the merge ("only 'builder' or a human may commit there"). None is mine.
  - `diff --range 46fa7c9a..HEAD --branch build/builder/S-020-ahead-2`: **OK, 7 commits checked**, 1 merge skipped, 0 exempt, 0 human.
- **Locked runners:**
  - Setup: base is `git archive 46fa7c9a` into /tmp/claude-0/s/370755368728/scratchpad/b-ahead/base46; head is the worktree. Both used `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`, each with its own TMPDIR, emptied after each run. tests/acceptance, checks and specs are byte-identical between 46fa7c9a and HEAD.
  - Comparison: every result per test name, kept as a list (/tmp/claude-0/s/370755368728/scratchpad/b-ahead/cmp2.py). Every name's list is identical in all four suites.

    | Suite | Pass | Fail | Skip | Names, all identical |
    |---|---|---|---|---|
    | S-025 | 390 | 106 | 80 | 520 |
    | S-024 | 348 | 105 | 80 | 477 |
    | S-023 | 339 | 106 | 80 | 469 |
    | S-020 | 325 | 114 | 79 | 463 |

  - No regressions and no newly passing tests.
  - TAP files: /tmp/claude-0/s/370755368728/scratchpad/b-ahead/runs/{base,head}-S-0xx.tap
  - Tests that read the clones (all from the snapshot this time): s025-git.mjs and s025-lib.mjs (S-025 item 2); s024-audit.mjs and s024-ledger.test.mjs; s020-ac40-new-kinds, s020-ledger and s020-supersede.
  - Run time: a first attempt was stopped by the background time limit during S-025, with other builders' suites competing for the machine (load average about 12). The full rerun took about 80 minutes. Some S-025 tests run `git log` once per file over the snapshot, which is slow but kept progressing.
- **Push:** `git push -u origin build/builder/S-020-ahead-2` created the new branch, a normal push.

## 4. What is undone
- I did not re-run the redraw bench for 3b3d7dba because the machine was contended. Storage is read once per opening and written only on Record the order, so the minute's redraw and the Worker hand-off should be unchanged. The sheet's sort runs only when Ahead is rebuilt, which is memoised. Earlier measured figures: redraw about 0.81-0.86 ms against 0.84-0.91 ms at base; markup +17.4 KB; Worker hand-off unchanged.
- T12 (project line) is left to piece 11. T17, T21, T31 and T4 records still show "not recorded", per AC55.

## 5. Needed outside my lane
- **surface_guard over 3fe8bd6c..HEAD.** It cannot come out clean while it counts the orchestrator's ledger commits merged in from item/P-005 on a build/ branch. Either accept the 46fa7c9a..HEAD run, which is clean, or have the check exempt commits reachable from the item branch.
- **timeline.js has four changes against 3fe8bd6c**, over the brief's limit of three. Hunk -U0 starts: line 20 (one import line), 421 (phase in pageOf), 530 (Ahead's listeners) and 631 (Escape).
  - The new one is `import { keptOrders, keepOrder } from './lib/tl-ahead.js';`.
  - I tried taking the phase from the page's own files to free a slot. I dropped it because the desk's phase comes from its own read (tree plus records, v3 only), which the page's files do not hold.
  - Please accept the fourth change or say how you want it folded.

## 6. Open questions
1. **Moves across phases.** In Ahead, a milestone stays under its phase. So moving a Build milestone above a Design one shows in the order sheet and marks the order "Changed", but Ahead's phase groups still draw it under Build. Should the order sheet allow moves only within a phase?

Nothing new for memory.
