# Brief: Reviewer and Design reviewer, piece 14 round 3 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

Round 2 (98c2cacb) passed the Design reviewer. The Reviewer failed it on B1: a closed sheet's DOM disagreed with its view state. Your round 2 verdicts are pending/reviews/S-020-pieces/_reviewer-ahead-round2.md and _design-ahead-round2.md. The brief answering them is pending/docs/briefs/P-005-S-020-builder-ahead-4.md. All three are under /tmp/claude-0/s/370755368728/scratchpad/.

**What to review.** The range 98c2cacb..b853e92d on build/builder/S-020-ahead-2:
- 42834535: merges item/P-005 at c6462c87;
- b853e92d: the round.

The checkout is /tmp/claude-0/s/370755368728/scratchpad/wt-rev-ahead, detached at b853e92d, with `npm --prefix src ci` done. Locked runs: base c6462c87 (a detached worktree of your own, removed when done), head b853e92d, with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`. TMPDIRs as before, emptied after each run. Compare the set of results per test name, and run S-025 in a job of its own. Stop only processes you started. Do not read the Builder's returns. Edit nothing.

**Calls, to test:**
- **Opening or closing an Ahead sheet now redraws the page at once** (`ahShow`, `ahClose` → `redrawHere`), so the DOM always follows the view state. Focus goes to the close mark on open, and back to the opening button on close.
- **A closed Ask starts empty.**
- **"as last read"** appears on every gate row and on About's phases while the project can't be read.
- **Earlier-phase milestones** draw under their own phase's section ("Passed its gate"). A milestone with no phase on record draws under "Not in a phase on record".
- **A reached milestone** reads "Reached · <date>", with an ok ring, and is left out of the order sheet. I accept both of the Builder's calls.
- **The Builder's noted risk:** `redrawHere`'s `finally` resets `loadingEarlier`, so opening a sheet while Earlier loads could let a second Earlier tap start another read. Judge whether this is real and whether it matters.
- **My reading, to be recorded at the join:** AC52's phase "from its status file" is the phase the page's pill shows.

**Reviewer:**
- Check B1 with your own close, reopen and redraw probe, for the order sheet and for Ask's said line, and N-a and N-c.
- Try to refute against AC52, AC55, AC57, AC21, AC38 and S-025 AC5 and AC6.
- Run the locked runners S-025, S-024, S-023 and S-020.
- Run `npm --prefix src test`, the build and `cmp`.
- Run `surface_guard.py diff --range c6462c87..b853e92d --branch build/builder/S-020-ahead-2`.
- Check the authors and trailers of the new commits.

**Design reviewer:** check your round 2 points 1, 2, 4 and 7. Then render at 360, 380 and 414 px, light and dark:
- Ahead with an earlier-phase milestone, a milestone with no phase on record, and a reached milestone;
- the can't-read state, with About;
- the sheets opened, closed and reopened in a real browser.

Words must be plain and true, contrast 4.5:1 or better, tokens only.

**Return.** First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran, and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file.
