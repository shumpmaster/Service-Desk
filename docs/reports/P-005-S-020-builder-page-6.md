Outcome: Fixed and pushed. On a later open, the kept list now stays greyed, without "Not begun" or "No events yet", until the page's own first branches round has answered to its last page. s025-page.test.mjs:39 now passes against the corrected s025-lib.mjs at 0f79ffde, and no test that passed at 0f79ffde fails at my head.

Branch: build/builder/S-020-page, pushed 3c77bfff..4c8d5b6b normally (no force). Worktree: /tmp/claude-0/s/314175813734/scratchpad/wt-builder10. Three commits, all as `builder <builder@agents.invalid>`, each ending with Outcome / `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-10f` / `Spec: S-025`:
- 3419312d: the merge of item/P-005 at 12ea1b75, as the brief asked. git made it under its default identity first; I amended it to the builder identity before pushing. It was never pushed under the wrong name.
- 45cdbf03: the fix and the desk test.
- 4c8d5b6b: the merge of item/P-005 at 0f79ffde, as your note asked.

**1. What changed** (src/lib/scheduler.js, with a byte-identical copy in src/public/lib/scheduler.js)
- The page reader gains `branchesChecked`, plus a getter for it. It starts false, is never kept, and is set when a round of the page's own branches pages answers its last page. Only page items reach this path, so a branches answer the desk makes as its own read cannot set it.
- `desk.pageReads(...).done` is now `whole && reader.checked && reader.branchesChecked`. That one value drives the greyed state and the `unread` flags in timeline.js, and through them the two words.
- `pageReading` now keeps the page reading while the read is whole but `branchesChecked` is false. This was needed: before, a whole kept read stopped reading as soon as the head was confirmed. On a later open with nothing changed, the page's branches were then never asked, so they could never be counted as read.
- The as-of time is untouched. `pageAsOf` (scheduler.js:1856) and `savePage` still use `page.done()`, so it moves with the desk's own read (AC10, AC11). Nothing else is touched.

**2. Why:** S-025 AC6. The branches are a part of the list (Words; J1's `unread.branches`), and a confirmed head does not confirm them.

**3. What I ran, with figures**
- **New desk test** /tmp/claude-0/s/314175813734/scratchpad/wt-builder10/tests/desk/s025-later-branches.test.mjs:
  - It makes a first open that is read whole and kept. Then it makes a later open whose page branches answer only at minute 3, while the poll confirms the kept head at once.
  - In minutes 0 to 2 it checks: `done` is false, `unread` is all true, the kept list is drawn, and neither word appears.
  - At minute 3 it checks the list is read and the words are drawn, so the check can fail.
  - It passes with the fix. Against the unfixed scheduler it fails: "minute 0: the list counts as read before the page's branches answer".
- **`npm --prefix src test`** (S018_CLONES=/home/user): 1,783 tests, 1,783 pass, 0 fail.
- **`npm --prefix src run build`**: "build: PASS (3 connected projects; 54 page modules in step)".
- **`cmp`**: all 54 src/lib and src/public/lib pairs identical.
- **Surface guard:**
  - `--range 3419312d..45cdbf03` (my fix commit): OK, 1 commit.
  - `--range 3419312d..HEAD`: FAIL, 2 violations. They are not mine: the second merge brings in 14e084be (check-author) and 2c9c6c90 (orchestrator) from item/P-005.
  - `--range origin/item/P-005..HEAD`: OK, 3 commits, 2 merges skipped.
- **Locked runners at 0f79ffde (per your note) and at my head:** S018_CLONES=/home/user, TMPDIR=/tmp/claude-0/s/314175813734/scratchpad/b10/tmp, emptied after each run. Compared by test name, there are 0 regressions in all four runners.

| Runner | 0f79ffde (pass / fail / skipped) | Head (pass / fail / skipped) |
|---|---|---|
| S-025 | 355 / 141 / 80 | 356 / 140 / 80 |
| S-024 | 314 / 139 / 80 | 314 / 139 / 80 |
| S-023 | 306 / 139 / 80 | 306 / 139 / 80 |
| S-020 | 292 / 147 / 79 | 292 / 147 / 79 |

  - The one test that changed is s025-page.test.mjs:39, which now passes.
  - At 0f79ffde it fails with `minute 1: "Not begun" drawn while a part is unread` and `minute 1: "No events yet" drawn while a part is unread`. Its diagnostic there: `head and branches answered by minute 2; the rows change at minute 3; minutes held unread: 0, 1, 2`.
  - At my head its diagnostic is `head and branches answered by minute 0; the rows change at minute 3; minutes held unread: 2`. Minute 2 is the head move's minute, held until the rows change. No phrase error remains, and there is no Now-row failure.
  - The other S-025 failure at both commits is the "waits for E3" test, which the README expects.
- **The local `listKey` copy:** not made. Your note withdrew it, and the real corrected s025-lib.mjs at 0f79ffde was run instead.

**4. What is undone:** nothing in the brief.

**5. Needed outside my lane:**
- About 140 tests fail in each runner at 0f79ffde and at my head alike, for example J6 "result.opens is not a string or null" in S-018's d3 tests. They predate this work.
- Other agents' acceptance runs (scratchpad/b12) were running on the machine at the same time. I left them alone; the comparison was unaffected.

**6. Open question:** while the read is whole, the page's 5-minute branches rounds still stop once the first round has answered, as before; I did not change that. Whether later rounds should continue while the page is shown is for the Definer.

I removed the baseline worktree /tmp/claude-0/s/314175813734/scratchpad/wt-base10f. Run outputs are in /tmp/claude-0/s/314175813734/scratchpad/b10/out/ (base-S-0xx.txt, head-S-0xx.txt, head-desk.txt).
