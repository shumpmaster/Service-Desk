## What this means for you
Round 8 is done and pushed. The head of `build/builder/S-020-bell` is now 91fef40a (it was c177f75b).

The fault was what you described. On a plan project, a cut that empties the current phase hides that phase's heading, and the "N new since you looked" count was drawn nowhere. Now, whenever the current phase's heading is not drawn, the count heads the list on a line of its own, before "Nothing open matches…". In Chromium on the real desk's read of Service-Desk, round 7 drew no count and this round draws it once.

In all four locked suites, the only tests that changed result are the bell's five J14 tests, each from failing to passing.

## 1. What changed (worktree /tmp/claude-0/s/370755368728/scratchpad/wt-bell)
- **The commit:** 91fef40a, as `builder <builder@agents.invalid>`. It ends with one trailer paragraph: `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13j`, `Spec: S-020`.
- **src/lib/tl-page.js (~:869), copied byte for byte to src/public/lib/tl-page.js:** this is the fix, one condition in `pageNode`. The fallback line now checks whether the current phase's heading is drawn, not whether the tree holds that phase:
  `!m.tree.some((r) => r.item === 'phase' && m.phase && String(m.phase.number) === r.number && matchOf(r, m).any)`
  - `matchOf(r, m).any` is the same test `levelNode` uses to decide whether a heading is drawn.
  - The count still goes in before "Nothing open matches…". Nothing else changed.
- **New tests in tests/desk/s020-bell-cut.test.mjs (3 tests).** They use the map card's made-up fixture, with a last look that leaves 2 events new.
  - **A cut that empties the current phase (Research):** no phase heading is drawn, and the count is drawn exactly once, outside any heading, in the list, before "Nothing open matches".
  - **The same cut with a branch switched off:** the same, with "Nothing open matches “Research · 1 branch hidden”".
  - **A cut that keeps the current phase (Reviews and checks), and no cut:** the count is drawn exactly once, in the current phase's heading row, and "Nothing open matches" is not said.
  - Before the fix, the first two failed (0 counts) and the third passed.

## 2. Why
Brief P-005-S-020-builder-bell-8.md: the Design reviewer's round 7 fault, fixed by the rule you chose.

## 3. What I verified
- **Desk tests:** `S018_CLONES=…/clones npm --prefix src test` passed 1936 of 1936.
- **Build:** "build: PASS (3 connected projects; 58 page modules in step)".
- **Copies:** `cmp` of every src/lib file that has a src/public/lib copy shows no difference.
- **Surface guard:** `python3 governance/checks/surface_guard.py diff --range a99846bf..HEAD --branch build/builder/S-020-bell` reports "OK: 18 commit(s) in a99846bf..HEAD checked (7 merge(s) skipped, 0 exempt, 0 human)".
- **Locked suites.** Base is a `git archive` export of a99846bf and head an export of 91fef40a. S-025 ran in jobs of its own. Each run had its own TMPDIR, emptied after it ended (all are empty now). All runs had finished before this report. I compared by test name (b-bell/cmp8.py).

  | Suite | Tests | Failing at base | Failing at head | Tests that changed result |
  |---|---|---|---|---|
  | S-025 | 520 | 105 | 100 | 5 J14 tests, failing to passing |
  | S-024 | 477 | 104 | 99 | the same 5, failing to passing |
  | S-023 | 469 | 105 | 100 | the same 5, failing to passing |
  | S-020 | 463 | 113 | 108 | the same 5, failing to passing |

  The five are J14's Mark as seen; "not recorded" time; first open; storage that cannot be written; and bell/label/count. These are the same as round 7. No test that passes at base fails at head.
- **Chromium (b-bell/eye7/cut.cjs).**
  - **Setup:** Service-Desk's page as the real desk read it from the clone (round 7's world.json), drawn by timeline.js on style.css, sandbox.css and timeline.css with `html.sb.tl-page`. The last look was 6 hours back, giving 34 new. I opened the filter and picked Research, which on this data already leaves no phase heading drawn. Runs were at 360×740 and 414×896, light and dark.
  - **At 91fef40a:** the count "34 new since you looked" is drawn once, under no heading, before "Nothing open matches “Research”…". It does not overlap that line, it is not under the band, and there is no sideways scroll. The bell keeps its dot.
  - **At c177f75b (round 7), the same steps:** no count is drawn anywhere, while the bell has its dot. This reproduces the fault.
  - The captures are b-bell/eye7/shots/r8-look-{360,414}-{light,dark}.png, with r8-look7-* for round 7.
- **Push:** origin moved from c177f75b to 91fef40a.
- **Processes:** I stopped only my own static server (pid 15394) and touched nothing in wt-rev-bell.

## 4. What is undone
Nothing from the brief.

## 5. Needed outside my lane
Design and Reviewer review of round 8.

## 6. Open questions
- **The Chromium check is not the deployed desk:** its data and CSS are the real desk's, but `pullHead`, `runName` and `pullChecks` are stubbed to null, and the store is in memory.
- **The branch-off case:** on the real data Research alone already hides every phase, so the branch-off case is checked only in the desk test, not in Chromium.

Scratch files are in /tmp/claude-0/s/370755368728/scratchpad/b-bell/:
- r8-base-*.tap and r8-head-*.tap: the locked runs
- r8-desk.tap: the desk run
- run8.sh and cmp8.py: the scripts
- msg8.txt: the commit message
- head8/: the head export (base7/ is reused as the base export)
- eye7/cut.cjs and eye7/look7.html: the Chromium check

Nothing to save to memory.
