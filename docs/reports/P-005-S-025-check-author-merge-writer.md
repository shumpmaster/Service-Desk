*Recorded verbatim by the Orchestrator from the helper's return (check-author-merge-writer), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

## 1. What I did
I changed AC1's check so that the four main-line rows of S-020 rule (x) ("A spec is drafted" :116, "A spec is frozen" :120, "A fact is filed in the library" :148 and "An experiment is registered" :151) take their writer from J1's merge line whenever the main-line commit is a merge. This follows the owner's "GitHub, like the merge (Recommended)" (L-0110).

The commit is fb830ab1 on build/check-author/S-025-merge-writer, based on item/P-005 at 7c56bcb9, and it is pushed. It is committed as `check-author`, with one trailer paragraph (Outcome, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/check-author-4`, `Spec: S-025`), no model names and no co-author line.

## 2. Files changed (only under tests/acceptance/**)
- `/tmp/claude-0/s/249873984055/scratchpad/wt-ca3/tests/acceptance/S-025/s025-lib.mjs`
  - New `mainLineWriters(clone, shas)` returns, for each sha, `{ w, merge }`.
    - For a merge, the writer is the agent its `Merged-By:` line names (`the Orchestrator` for `orchestrator`). If there is no such line, it is the agent its author names when the commit carries an `Agent-Session:` trailer. Otherwise it is `GitHub`.
    - For a plain commit, the writer comes from `commitWriters`, unchanged.
  - A comment above it names the owner's answer (#584, L-0110). The comment above `MAIN_LINE_ROWS` now mentions it too.
  - In `addingCommitErrors`, only the main-line row branch uses `mlWriters`. Adding-commit events still use `commitWriters`, now called on the adding commits alone. `commitWriters` itself is untouched.
  - The error message says "main-line merge … by S-020 J1's merge line (the owner's answer, L-0110)" for a merge.
- `/tmp/claude-0/s/249873984055/scratchpad/wt-ca3/tests/acceptance/S-025/README.md`, Round 4 item 2 (AC1, :113): this takes the Critic's note 4. The item now describes the four main-line rows (which commit dates each, and that either of its two dates counts) and this writer rule. It also says that no other event's writer rule changes.

## 3. Evidence
- **Real clone:** on Service-Desk origin/main, the main-line commits for specs, facts and experiments are 24 merges.
  - 10 have no `Merged-By:` and no trailer. These gave `not recorded` before and give `GitHub` now.
  - 14 are `Merged-By: orchestrator`, which gives `the Orchestrator` both before and after.
  - None is a plain commit.
- **Does the check catch wrong writers (D-046):** I gave it synthetic "A spec is drafted" events for specs/S-001.md, dated by merge bf1f6c63.
  - Writer `GitHub` passes.
  - `not recorded`, `the Orchestrator` and `agent builder` each fail with the merge-line message.
- **S-025 runner at 7c56bcb9 against my head:** both runs gave 576 tests: 395 passed, 101 failed and 80 were skipped.
  - Per test name, the name and status sets are identical.
  - The failure messages are identical once paths and timings are taken out. The only difference is the total duration line.
  - No test that passes at 7c56bcb9 fails at my head. AC1 (:63) passes in both.
- **Against build/builder/S-020-mainline at 7c3ecee5:** I copied its tree with git archive and put my tests/acceptance/S-025/ in place of its own. I did not read its src/ or tests/desk/. Running s025-reads.test.mjs alone gave 18 tests, 16 passed and 2 failed.
  - **The AC1 test at :63 ("item 2, first open (AC1, J1) …") passes.**
  - Both failures come from the shared clones, not from this change:
    - The branches test (:252 area): "claude/new-session-yxwr2g (7bb9c7dd) is not on main by git (case fault)".
    - The rewritten-main case: "fake GitHub: 1ba2efd9… is not a commit of …/clones/Service-Desk".

## 4. Not done / limits
- I followed the brief's three-step order for a merge with no `Merged-By:`, which allows an agent author with an `Agent-Session:` trailer. Read alone, J1's merge line ends "`writer` `GitHub`" for every merge without `Merged-By:`. No main-line merge on the clone falls in that middle case today, so the two readings agree on current data.
- Only `writer` is held, not `who`, as the brief asked.
- My TMPDIRs (ca3-tmp/base, head, builder) are emptied. I stopped no process: all of mine ended on their own. Two S-025 runs under scratchpad/rv-ml2 belong to another session and I left them alone.

## 5. Scratch left behind
- Copied trees: `/tmp/claude-0/s/249873984055/scratchpad/ca3-base` and `/tmp/claude-0/s/249873984055/scratchpad/ca3-builder`.
- The builder's own S-025 folder, moved aside: `/tmp/claude-0/s/249873984055/scratchpad/ca3-tmp/builder-orig-S025`.
- Logs: `/tmp/claude-0/s/249873984055/scratchpad/ca3-logs/{base,head,builder}.txt`.
- Probe scripts: `/tmp/claude-0/s/249873984055/scratchpad/ca3-probe.mjs` and `/tmp/claude-0/s/249873984055/scratchpad/ca3-mut.mjs`.

## 6. Next
The Critic reviews fb830ab1, then the branch can be joined into item/P-005. Nothing here came from memory, and I have nothing new for it.
