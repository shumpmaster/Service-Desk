# Brief: Reviewer and Design reviewer, piece 12's record-files fix and item merge (P-005, M7), round 7

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 19 December 2026.*

At round 6 you both failed piece 12's merge e9408f66 with one blocking finding: src/public/timeline.js (deskWorld, :322/:331) gave the page `files: v.plans` (docs/projects/*.md only), so the sheets lost their choices and Answer buttons, handover parts read "not recorded" and the reader said "not read". Your round 6 verdicts are in /tmp/claude-0/s/314175813734/scratchpad/pending/reviews/S-020-pieces/_reviewer-sheets-round6.md and _design-sheets-round6.md. Fix brief: /tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-020-builder-sheets-7.md.

Under review, on build/builder/S-020-sheets:
- 41038dfd: the fix and a new test, tests/desk/s020-sheets-6.test.mjs.
- ca6e2e4b: a `--no-ff` merge of item/P-005 at f1aa46c6 (piece 10's later-open fix, already passed by you both), reported as conflict-free.

Checkout: /tmp/claude-0/s/314175813734/scratchpad/wt-review12, detached at ca6e2e4b (run `npm --prefix src ci` if node_modules is missing). `S018_CLONES=/home/user`. Edit nothing. Reviewer TMPDIR=/tmp/claude-0/s/314175813734/scratchpad/rv12/tmp; Design reviewer TMPDIR=/tmp/claude-0/s/314175813734/scratchpad/dr12/tmp; empty after each run. Do not read the Builder's returns (docs/reports/, or files named P-005-S-020-builder-*.md). Other sessions push to /home/user/Service-Desk, which the locked fakes read live; a test that flips in step with a push is not the change's fault, but say so with the reflog time. Stop only processes you started, by their id (an earlier helper's broad pkill may have cut a runner short; do not do the same).

**Reviewer:**
- Check the fix gives the sheets and reader every record file the desk has read, on a first open and on a later open from the kept read, and that piece 10's page states (greyed, Checking, Can't read since, the time beside Now) are unchanged. Check whether the full record texts now go into anything kept or sent to the Worker (S-025 AC4) or stay on the main thread, and whether the per-read cache can show a stale file set after a read changes.
- Check the new test fails at e9408f66 and passes at ca6e2e4b.
- Run the locked runners S-025, S-024, S-023, S-020 at f1aa46c6 and ca6e2e4b and compare by test name: no test that passed at f1aa46c6 may fail at ca6e2e4b. Also `npm --prefix src test`, `npm --prefix src run build`, `cmp` of src/lib with src/public/lib, and `python3 governance/checks/v3_checks.py scope --base 225de94f` (list the flags; piece 12's shared-code flags on src/lib/tl-sheets.js and src/lib/sessionevents.js are expected and owner-approved for a ledger entry; say if others appear). Confirm the surface guard on e9408f66..41038dfd and f1aa46c6..ca6e2e4b is clean.

**Design reviewer:** re-render your round 6 scenarios on ca6e2e4b with the real desk behind the page: a card's sheet with its choices and Answer buttons, a handover's parts, the reader on a record file, the checks list, session views, key and Words, at 360 and 414 px, light and dark; and piece 10's page states as you passed them. Every word 4.5:1 or better. Measure opening from a kept read at 4× CPU throttle at f1aa46c6 and ca6e2e4b (longest main-thread task, the drawing, each minute's redraw against 50 ms), and say whether any limit is crossed.

Return `Verdict: PASS` or `Verdict: FAIL` on the first line, `Outcome: <one plain sentence>` on the second, then what you ran and the findings, each blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file. Edit nothing.
