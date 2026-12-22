# Brief: Reviewer and Design reviewer, piece 10 round 10 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

Round 9 (7abe5e29) passed the Design reviewer. The Reviewer failed it on B2: at a later open whose page reads fail from the start, the time was this opening's desk read (2:00 pm), not the kept read's (12:03 pm). I ruled B2 blocking under L-0093's "the kept read's time where this opening has not read it whole". The round 10 brief is pending/docs/briefs/P-005-S-020-builder-page-10.md, and the Reviewer's verdict is pending/reviews/S-020-pieces/_reviewer-page-round9.md. Both are under /tmp/claude-0/s/370755368728/scratchpad/.

**What to review.** The range 7abe5e29..ba7d5160 on build/builder/S-020-page: one commit, in scheduler.js and its public copy, plus a new desk test file. The checkout is /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page, detached at ba7d5160, with `npm --prefix src ci` done. Locked runs: base c6462c87 (a detached worktree of your own, removed when done), head ba7d5160, with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`. TMPDIRs as before, emptied only after a run has finished. Compare the set of results per test name, and run S-025 in a job of its own. Stop only processes you started. Do not read the Builder's returns. Edit nothing.

**The fix, to test:**
- `savePage` no longer moves a restored read's `keptAt` to this opening's desk read while `pageAsOf` is null.
- `pageAsOfVersion` is seeded from the restored version.
- **A third condition, beyond the brief.** On a restored read, `pageAsOf` moves only once this opening's first branches round has answered to its last page (`branchesChecked`). The Builder found that without it, a compare finishing at minute 0 moved the time while the branches still failed. I accept it if it holds: it is what "until this opening has read the list whole" needs.

**My calls, unchanged:**
- N4: "Can't read since" names the newest read the drawn list holds.
- N5: "Checking Checking" in the pill is a follow-up for the sweep.

**Reviewer:**
- Rerun your round 9 reproductions (`later`, `laterq2`, `laterpush0`) and your first-open and Q2 runs.
- Try to break the third condition:
  - Can a later open whose branches answer but whose list pages fail still show this opening's time?
  - Can the time ever stay at the kept read after this opening's list is whole?
- Run the locked runners S-025, S-024, S-023 and S-020.
- Run `npm --prefix src test`, the build and `cmp`.
- Run `surface_guard.py diff --range c6462c87..ba7d5160 --branch build/builder/S-020-page`.
- Check the author and trailers of ba7d5160.

**Design reviewer:** render at 360 and 414 px, light and dark:
- a later open with page reads failing, with and without a push on main: the block, its second line and the Now row all give the kept time;
- the same open after it recovers.

Words must be true, contrast 4.5:1 or better.

**Return.** First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran, and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file.
