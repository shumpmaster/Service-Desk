A shown page now keeps reading its branches every 5 minutes after its list is whole, so a branch pushed or merged while the page is open appears within the next round. The list does not grey again. No test that passed at 6dc8227f fails at my head, in any of the four locked runners or the desk suite. Two process points: I made my first merge under the wrong author and redid it before pushing, and my first comparison script wrongly reported 16 regressions. Both are explained under "Verified".

The work is pushed to build/builder/S-020-page at cecafeb6, in /tmp/claude-0/s/370755368728/scratchpad/wt-builder10.

**1. Changed (by file)**
- Merge d05a3d15 (as builder, trailers Outcome / Agent-Session session_01QBwHGKFNPTY6QySCjruJAp/builder-10g / Spec S-025): `git merge --no-ff origin/item/P-005` at 6dc8227f, bringing piece 12, its records and L-0092.
- Commit cecafeb6, "Keep reading a shown page's branches on their own 5-minute round once its list is whole" (same trailers):
  - /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/lib/scheduler.js
    - The page reader gains a getter, `branchesDue`. It is true when a branches round is under way, when no branches have been read, or when the last round began 5 minutes (`BRANCH_ROUND_MS`) or more ago.
    - `pageReading` (about line 701) now reads: `... && (!(st.page.done() && st.page.branchesChecked) || (st.pageWanted && st.page.branchesDue))`.
    - `plan()` already starts a new round only once `now - readAt >= BRANCH_ROUND_MS`, so nothing else changed. The later rounds go through the same `pagePart` and `room()`, so they sit within AC7's reserve and floor exactly as the first round does.
  - /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/src/public/lib/scheduler.js: a byte-identical copy.
  - /tmp/claude-0/s/370755368728/scratchpad/wt-builder10/tests/desk/s025-branch-rounds.test.mjs (new). It opens a page whose list is whole for 22 minutes, and a branch is pushed at minute 6. The test checks that:
    - the list never greys again (`done` stays true and nothing is marked unread);
    - there are at least 4 branches rounds, each 5 to 6 minutes after the one before;
    - a round comes within 5 minutes of the push;
    - the pushed branch is drawn only after that round has read it, at most 6 minutes after the push, and stays drawn.

**2. Why**
- Faults against S-025 AC4, AC7 and AC2 (brief P-005-S-020-builder-page-7). Once the list was whole and the first round had answered, `pageReading` turned false and `pagePart` returned nothing. No later round was ever made while the page stayed shown.
- `branchesChecked` is never reset, so a later round neither greys the list nor withholds AC6's words.
- A later round that moves a branch's head is placed by the existing AC2 path: `ok()` swaps the list only when the names or heads change, then bumps the version.
- Rounds stop when the page is not shown, because they need `st.pageWanted`. A read made only because a card needs main makes no later round.
- Nothing else changed: first-open and later-open behaviour, the as-of time and "Can't read since" are as they were.

**3. Verified (commands and results)**
- **The new test.** `node --test tests/desk/s025-branch-rounds.test.mjs` passes. With the scheduler from before the fix (`git show HEAD:src/lib/scheduler.js`) it fails with "the branches are read again while the page is shown: 0".
- **Earlier runs thrown away.** You told me the clones under /home/user had been shallow. I stopped my two runs that had started before that (by their task ids) and ran everything again. That first, shallow run had one desk failure, s020-first-open "the ledger's versions ... are read". With full history it passes at both base and head.
- **Final runs.** All with `S018_CLONES=/home/user` and `TMPDIR=/tmp/claude-0/s/370755368728/scratchpad/b10/tmp`, emptied after each run. Base was a detached worktree at 6dc8227f, since removed. Results are in /tmp/claude-0/s/370755368728/scratchpad/b10/out2/*.tap.

| Run | 6dc8227f (pass / fail / tests) | head (pass / fail / tests) |
|---|---|---|
| desk suite (`tests/desk/*.test.mjs`, what `npm --prefix src test` runs) | 1842 / 0 / 1842 | 1843 / 0 / 1843 (the new test) |
| S-025 | 385 / 111 / 576 | 390 / 106 / 576 |
| S-024 | 348 / 105 / 533 | 348 / 105 / 533 |
| S-023 | 339 / 106 / 525 | 339 / 106 / 525 |
| S-020 | 325 / 114 / 518 | 325 / 114 / 518 |

- **Comparison by test name.** For each name I compared the full list of its results, since 55 names run twice in each runner.
  - No test that passed at 6dc8227f fails at head, in any runner.
  - S-024, S-023 and S-020 have identical results for every name.
  - S-025 has 5 tests that fail at base and pass at head, all item 2 reads cases: a push from a kept store from 818df643 to 131984fa; a rewritten main, diverged; behind; 404; and a store that refuses writes. I have not shown that my change is the cause.
  - My first comparison script did report 16 "regressions" in every runner. They came from those names that run twice, and were the error in that script, not real failures.
- **The failures at both commits.** Samples: "result.opens is not a string or null (kind action-page)" and "result is not { waits... } (kind wait-count)". These are S-018 adapter kinds that are not built, outside this brief.
- **Build.** `npm --prefix src run build` gives "build: PASS (3 connected projects; 55 page modules in step)".
- **Copies.** `cmp` of every src/lib file against its src/public/lib copy: all 55 are identical.
- **Surface guard.** `python3 governance/checks/surface_guard.py diff --range d05a3d15..HEAD --branch build/builder/S-020-page` gives "OK: 1 commit(s) in d05a3d15..HEAD checked (0 merge(s) skipped, 0 exempt, 0 human)".
- **Push.** `git push origin build/builder/S-020-page`: 4c8d5b6b..cecafeb6, a normal push.

**Disclosed process points**
- **Merge identity.** My first `git merge --no-ff` (f8216d6a) took the environment's default author, because I left out the `-c user.*` flags. It had not been pushed. I ran `git reset --hard 4c8d5b6b` and redid the merge as builder with its trailers (d05a3d15). I did not amend or rebase anything, and the remote never held the wrong commit.
- **Run time.** My two-hour chain of runs was stopped at its time limit during the head S-020 run, because other sessions' runner jobs were sharing the machine. I ran head S-020 again on its own (exit 1, same counts as base) and replaced its output.

**4. Undone**
- The rows a later round changes rely on the existing AC5 keyed list. I added no test that only the changed rows redraw.
- No test covers "no round once the page is not shown". The desk has no way to un-show a page within an opening; the code needs `st.pageWanted`.

**5. Needed outside my surface**
- None.

**6. Open questions**
- Of S-025's red tests, the README names only AC61's census and the E3 test as expected. More than 100 fail at both 6dc8227f and head, mostly S-018 adapter kinds that are not built. This is not new with this change, but the Build gate reads this run, so you may want to know.
- The 5 newly passing S-025 tests may reflect this fix or run-to-run differences. A second run would tell.

**Memory:** none used, and nothing new to save.
