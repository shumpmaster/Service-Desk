# Brief: Reviewer and Design reviewer, piece 10 (a project's page), round 3 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 12 December 2026.*

**This is review round 3.** Under the plan's stop rule a FAIL here stops the piece and goes to the owner, so be exact about which findings block and why.

Review range 58a336cd..225de94f (build/builder/S-020-page, one new commit; the whole piece is 69f0fa21..225de94f) in /tmp/claude-0/s/314175813734/scratchpad/wt-review, a detached checkout at 225de94f (run `npm --prefix src ci` if node_modules is out of step). Repository copies at full history in /home/user/{Service-Desk,Model-Lab,Personal-Org-Operating-Model,portfolio}: `S018_CLONES=/home/user`. Edit nothing in the checkouts.

**Disk:** the locked test tests/acceptance/S-020/s020-ac40-new-kinds.test.mjs leaves /tmp/s020-ac40-scratch-* clones of about 250 MB each. Set `TMPDIR` to a folder of your own under /tmp/claude-0/s/314175813734/scratchpad for your locked runs and empty it after each run.

Read: the round 3 brief /home/user/Service-Desk/docs/briefs/P-005-S-020-builder-page-3.md (its 11 points and its contrast ruling), rounds 1 and 2's briefs, your own round 1 and 2 verdicts (reviews/S-020-pieces/ in /home/user/Service-Desk), and the specs in the checkout. Do not read the Builder's returns (docs/reports/).

**Reviewer:** check B3 and the round 3 points 1, 2, 7 to 10 against the new commit. Above all the budget: S-020:553 sets the request budget and the cap of 6 blob calls a read cycle. The first-open measurement (tests/desk/s020-first-open.test.mjs, about half a minute on the fake clock) now reads the plan and record files after the page is shown. Report its counts and say whether showing one project's page stays within what S-020:553 allows: per call, per cycle, and in total. Say also whether reading the whole commit history to place old branch heads is within the spec. Run both locked runs at 58a336cd and 225de94f and compare by test name; `npm --prefix src test`; `npm --prefix src run build`; `cmp`; `python3 governance/checks/surface_guard.py diff --range 69f0fa21..225de94f --branch build/builder/S-020-page`; `python3 governance/checks/v3_checks.py scope --base 69f0fa21`, saying for each flagged file whether the spec's Areas cover it.

**Design reviewer:** re-render your round 2 scenarios on the live form at both widths and both themes, now with the plan and record files read, and with them partly unread. Check B1 to B6 and the non-blocking points. Under the contrast ruling, tags keep their colour while being read and only icons fade; every word must stay 4.5:1 or better. Note also how long the page takes to draw from a full read on the test machine, and whether that is fit for a phone.

Return `Verdict: PASS` or `Verdict: FAIL` on the first line, `Outcome: <one plain sentence>` on the second, then what you ran and the findings, each blocking or not, with file and line.
