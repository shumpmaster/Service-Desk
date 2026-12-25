*Recorded verbatim by the Orchestrator from the helper's return (check-author-merge-writer-2), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

## 1. What I did
I made the correction you asked for as a new commit, **3eb52488**, on build/check-author/S-025-merge-writer, on top of fb830ab1. It is pushed and nothing was amended. The identity and trailers are as before: `check-author`, an `Outcome:` line, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/check-author-4`, `Spec: S-025`.

A merge's writer for the four main-line rows is now the agent its `Merged-By:` line names (`the Orchestrator` for `orchestrator`), else `GitHub`. An `Agent-Session:` trailer on a merge no longer sets its writer.

## 2. Files changed
- `/tmp/claude-0/s/249873984055/scratchpad/wt-ca3/tests/acceptance/S-025/s025-lib.mjs`
  - In `mainLineWriters`, I removed the branch `else if (session && session.trim()) w = named(an);`. The rule is now: plain commit uses `commitWriters`; merge with `Merged-By:` gives `named(...)`; otherwise `GitHub`.
  - I dropped the author and trailer fields from that function's destructuring, since nothing uses them now.
  - The comment at :444-447 now gives the rule in your words and cites S-020:690. It says a trailer sets only a reconstructed `who`, never `writer`. Nothing still says the middle step is J1's.
  - `commitWriters` has an identical-looking trailer line; I left it untouched.
- `/tmp/claude-0/s/249873984055/scratchpad/wt-ca3/tests/acceptance/S-025/README.md`, the AC1 item at :113: it now reads "the agent its `Merged-By:` line names (`the Orchestrator` for `orchestrator`), else `GitHub`".

## 3. Evidence
- **s025-reads.test.mjs at the new head (3eb52488):** 18 tests, 16 passed, 2 failed. **AC1 (:63) passes.**
- **s025-reads.test.mjs on the build/builder/S-020-mainline copy at 7c3ecee5**, with my corrected S-025 folder in place: 18 tests, 16 passed, 2 failed. **AC1 (:63) passes.** I did not read its src/ or tests/desk/.
- **The 2 failures are the same in both runs and in my earlier runs.** Both come from the shared clones, not from this change:
  - AC2 branches: "claude/new-session-yxwr2g (7bb9c7dd) is not on main by git (case fault)".
  - Rewritten main: "fake GitHub: 1ba2efd9… is not a commit of …/clones/Service-Desk".
- **Does the check still catch a wrong writer?** Earlier I ran it on an event dated by merge bf1f6c63, which is unsigned and dates specs/S-001.md. `GitHub` passes; `not recorded`, `the Orchestrator` and `agent builder` each fail with the merge-line message. That case uses neither the removed branch nor a trailer, so the change leaves it as it was.

## 4. Your question: merges with an `Agent-Session:` trailer and no `Merged-By:`
**The answer is 14, not 0.** I counted on the Service-Desk clone, at both origin/main and 131984fa.
- The four rows' main-line commits are 24 merges:
  - 10 have neither a trailer nor `Merged-By:`. They are the owner's GitHub merges, such as bf1f6c63 and #36.
  - 14 have an `Agent-Session: gha-…` trailer and no `Merged-By:`. They are the Orchestrator's own `Merge item/Q-0xx into main` commits, authored `orchestrator`, such as 81dee470 and 270532d0.
  - None has a `Merged-By:` line.
- **My earlier report was wrong.** It said these 14 were `Merged-By: orchestrator`. In fact the removed trailer branch gave them `the Orchestrator` through their author.

## 5. What the correction changes in practice: nothing that AC1 holds today
- Those 14 Orchestrator merges date only library/facts files: 157 "A fact is filed" rows. `datedByAdding` leaves library/facts outside the check, so `addingCommitErrors` never holds those rows to any writer. I confirmed this directly: an event for library/facts/F-agent-false-success-01.md dated by 81dee470 passes with any writer.
- The rows the check does hold all come from the 10 unsigned owner merges, and they give `GitHub` both before and after the correction:
  - 9 "An experiment is registered";
  - 3 "A spec is drafted";
  - 2 "A spec is frozen".
- That is why AC1 passes both before and after.
- **One point needs a ruling.** S-020's record-writer paragraph (:409) gives `the Orchestrator` for "a file or commit the Orchestrator writes". The merge line (:690) gives `GitHub` for any merge without `Merged-By:`. For those 14 Orchestrator merges the two disagree. I followed :690, as you instructed. It matters here only if library facts are ever brought into this check.

## 6. Cleanup and next
- My TMPDIRs ca3-tmp/head2 and ca3-tmp/builder2 are emptied, and all my processes have ended.
- Logs: `/tmp/claude-0/s/249873984055/scratchpad/ca3-logs/head2.txt` and `/tmp/claude-0/s/249873984055/scratchpad/ca3-logs/builder2.txt`.
- Probe scripts: `/tmp/claude-0/s/249873984055/scratchpad/ca3-count.mjs`, `ca3-list.mjs`, `ca3-held.mjs`, `ca3-mut2.mjs` and `ca3-why.mjs`, all in that scratchpad folder.
- The builder's original S-025 folder is still set aside at `/tmp/claude-0/s/249873984055/scratchpad/ca3-tmp/builder-orig-S025`.
- Next: the Critic reviews 3eb52488. Nothing here came from memory.
