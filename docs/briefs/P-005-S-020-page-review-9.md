# Brief: Reviewer and Design reviewer, piece 10 round 9 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

Rounds 7 and 8 passed the Design reviewer. The Reviewer failed round 8 on B1: on a first open with no kept read, the page-only "Can't read since" time moved every minute. The round 9 brief, with my calls, is /tmp/claude-0/s/370755368728/scratchpad/pending/docs/briefs/P-005-S-020-builder-page-9.md. The Reviewer's verdict is pending/reviews/S-020-pieces/_reviewer-page-round7.md.

**What to review.** The range 82bb1e0a..7abe5e29 on build/builder/S-020-page:
- f8260c51: merges item/P-005 at c6462c87;
- 7abe5e29: the fix.

The checkout is /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page, detached at 7abe5e29, with `npm --prefix src ci` done. Locked runs: base c6462c87 (a detached worktree of your own, removed when done), head 7abe5e29, with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`. TMPDIRs as before, emptied after each run. Some test names run more than once: compare the set of results per name. Stop only processes you started. Do not read the Builder's returns. Edit nothing.

**The calls to test:**
- **B1.** A page-only failure never falls back to the desk's read time. With no list read and no kept read, the block says "Can't read" with no time, its second line has no "after <time>", and the Now row gives no time.
- **Q2.** While the page's reads fail, the held time moves only when a finished read changes the list (the reader's version). So "after <time> shows" stays true when a compare brings new events in, and the time holds still otherwise. The Builder notes that a read giving up on a blob or history entry also moves it, because that changes the drawn list.
- **N1.** Rounds stop with the opening (a sticky `pageWanted`, as in J12); the comment now says so.
- **N3.** The doc comment is back above `branchesDue`.

**Reviewer:**
- Check B1, Q2, N1 and N3 with your own minute-by-minute reproductions, against L-0093, S-025 AC3, AC10 and AC11.
- Try to break Q2: can the held time move with nothing new drawn, or stay behind an event that is drawn?
- Run the locked runners S-025, S-024, S-023 and S-020 at c6462c87 and 7abe5e29.
- Run `npm --prefix src test`, the build and `cmp`.
- Run `surface_guard.py diff --range c6462c87..7abe5e29 --branch build/builder/S-020-page`.
- Check the authors and trailers of the new commits.

**Design reviewer:** render at 360 and 414 px, light and dark:
- the first-open "Can't read" block with no time, and its Now row;
- the held "Can't read since <time>" before and after a compare adds events;
- the desk-read failure path, unchanged.

Words must be plain and true, contrast 4.5:1 or better, tokens only.

**Return.** First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran, and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file.
