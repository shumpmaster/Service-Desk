# Brief: Reviewer and Design reviewer, piece 10 (a project's page), round 5 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 19 December 2026.*

**This is review round 5**, the one the owner granted at the second stop ("One more round, all eight (Recommended)": a fifth round on the eight round-4 faults, reviewed by both reviewers; then piece 10 joins the timeline's branch). A FAIL here goes to the owner, so be exact about which findings block and why.

Review range 0f16030a..3c77bfff (build/builder/S-020-page). Three commits:
- ea45e3f8, the Builder's round-5 fixes;
- b7c1925b, a `--no-ff` merge of item/P-005 at 964a83d9, which brings S-025's corrected locked checks (only tests/acceptance/S-025/ changed, Critic-passed);
- 3c77bfff, the Builder's commit dropping the tree read by commit sha.

Checkout: /tmp/claude-0/s/314175813734/scratchpad/wt-review, detached at 3c77bfff (run `npm --prefix src ci` if node_modules is out of step). Repository copies at full history in /home/user/{Service-Desk,Model-Lab,Personal-Org-Operating-Model,portfolio}: `S018_CLONES=/home/user`. Edit nothing in the checkouts. For baseline runs, use `git worktree add --detach <your folder> 0f16030a` from the checkout and remove it when done.

**Disk:** locked runs leave clones of about 250 MB each in TMPDIR. Reviewer: TMPDIR=/tmp/claude-0/s/314175813734/scratchpad/rv10/tmp. Design reviewer: TMPDIR=/tmp/claude-0/s/314175813734/scratchpad/dr10/tmp. Empty it after each run.

Read: specs/S-025.md and specs/S-026.md in the checkout; the brief /tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-020-builder-page-5.md (the eight faults F1 to F5 and B1 to B3); your own round 4 verdicts, /tmp/claude-0/s/314175813734/scratchpad/pending/reviews/S-020-pieces/_design-page-round4.md and _reviewer-page-round4.md. Do not read the Builder's returns (docs/reports/, or any file named *builder*report* or P-005-S-020-builder-page-*.md under docs/reports).

**Reviewer:**
- For each of B1, B2, B3 (yours) and F1, F2 (which touch the reads), say fixed or not, with file and line. B2: read the reserve's code and say whether it now prices, at worst, every read the desk still has to make (S-026 AC1), naming any kind it misses.
- Run the locked runners tests/acceptance/S-025, S-024, S-023 and S-020 at 0f16030a and 3c77bfff and compare by test name: no test that passed at 0f16030a may fail at 3c77bfff (S-025's corrected tests are renamed; match them by meaning). Also `npm --prefix src test`, `npm --prefix src run build`, `cmp` of each changed src/lib file with its src/public/lib copy, and `python3 governance/checks/surface_guard.py diff --range <r> --branch build/builder/S-020-page` for 0f16030a..ea45e3f8 and b7c1925b..3c77bfff (the merge brings check-author and orchestrator commits that the guard flags on the full range; say if anything else is flagged).
- s025-reads.test.mjs (AC1) should now pass. s025-page.test.mjs AC6 (later open) still fails: the rows it compares include the Now row's "Now · <time>". Say whether that test contradicts S-025 AC5 ("A minute's passing changes only the words that name times") and the F1 ruling, or whether the work is wrong. A test that contradicts a frozen spec is not a blocking finding against the work, but name the spec line.
- On a later open, the page's as-of time moves at minute 1 when the desk's head read answers 304 (confirming the kept head), before the page makes a branches read of its own. Say whether that matches S-025's meaning of "the as-of time of the read the page shows".
- Confirm S25-9 still holds (no request before the hour's first remaining is reported, except where no rate headers come).

**Design reviewer:** for each of F1 to F5 (yours), say fixed or not, with file and line. Re-render your round 4 scenarios on the live form at both widths and both themes: first open with parts unread, later open from the device's kept read, and after a read failure ("Can't read since"). F3: measure again with your own dr10/r4/tools/hp.js and perf.cjs at 1× and 4×, and say whether S-025 AC5's speed now holds; the list is now built in a Worker (src/public/tl-build.js), so report the main thread's longest task as well as time to the drawn list. Check that every word stays 4.5:1 or better under the solid-sheets and tag rulings. Note, not blocking unless you judge it so: under "Can't read", a green dot still shows beside "pipeline unknown".

Return `Verdict: PASS` or `Verdict: FAIL` on the first line, `Outcome: <one plain sentence>` on the second, then what you ran and the findings, each blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return: quote it in other words if you must.

Never put model names in any file. Edit nothing.
