*Recorded verbatim by the Orchestrator from the helper's return (check-author-merge-writer-3), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Check author, S-025 merge-writer fix (P-005, under the owner's "The agent that signed it (Recommended)", L-0111, #586). Six-part contract:

1. What was done
- I added a new commit, 12948be9, on build/check-author/S-025-merge-writer on top of 3eb52488. I did not amend anything, and the commit is pushed (the branch matches origin).
- It brings back fb830ab1's three-step writer rule in `mainLineWriters`. For a main-line row dated by a merge, the writer is:
  1. the agent the `Merged-By:` line names (`the Orchestrator` for `orchestrator`);
  2. if there is no `Merged-By:` line but the merge commit carries an `Agent-Session:` trailer, the agent its author names;
  3. otherwise `GitHub`.
  A plain commit still uses `commitWriters`.
- The comment now cites S-020:409's general writer rule and L-0111 for the middle step, and S-020:690 and L-0110 for the rest.
- README.md:113 (Round 4, item 2, AC1) is reworded the same way.
- Identity: `check-author <check-author@agents.invalid>`. Trailers: `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/check-author-4` and `Spec: S-025`. No model names.

2. Files changed
- /tmp/claude-0/s/249873984055/scratchpad/wt-ca3/tests/acceptance/S-025/s025-lib.mjs (comment, and the three-step rule in `mainLineWriters`)
- /tmp/claude-0/s/249873984055/scratchpad/wt-ca3/tests/acceptance/S-025/README.md (line 113)

3. Checks run
I ran s025-reads.test.mjs on its own, with `S018_CLONES=/tmp/claude-0/s/249873984055/scratchpad/clones` and a separate TMPDIR for each run. Every TMPDIR was emptied afterwards.
- **At my head (12948be9):** 16 passed, 2 failed. AC1 (test 3, the one at :63) passes.
- **Against build/builder/S-020-mainline at 397501c9:** I put it in a temporary detached worktree and copied my head's tests/acceptance/S-025 over its copy, which does not have the merge-writer changes. I did not read its src/ or tests/desk/. The worktree has been removed. Result: 16 passed, 2 failed. AC1 (:63) passes.
- My first run at head stopped on my own 590-second time limit after 7 tests. AC1 had already passed in it. The full rerun took about 20 minutes per run.

4. Failures and how they were judged
Both runs fail the same two tests, and both failures come from the clone in the scratchpad, not from this change:
- **Test 4 (AC2, branches):** fails with "claude/new-session-yxwr2g (7bb9c7dd) is not on main by git (case fault)".
- **Test 13 (rewritten main, diverged):** the fake throws "1ba2efd9… is not a commit of …/clones/Service-Desk". `git cat-file` confirms that commit is not in the clone.

5. Open items
- Tests 4 and 13 need a clone of Service-Desk where 1ba2efd9 is present and claude/new-session-yxwr2g is on main. Someone holding a full, current clone should re-run them.
- I did not check whether any AC1 row today is dated by an agent-signed merge with no `Merged-By:` line. The card said no row the locked test holds is affected.

6. Handoff
- The locked check is committed at 12948be9 on build/check-author/S-025-merge-writer and pushed. Nothing was merged.
- Nothing new from memory; the memory folder was empty.
