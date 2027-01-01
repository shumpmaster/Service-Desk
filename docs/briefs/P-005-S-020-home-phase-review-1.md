# Brief: Reviewer and Design reviewer, home's phase, round 1 (P-005, M7, Build gate)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 20 December 2026.*

The owner ruled "Fix home's reading (Recommended)" (questions/P-005-home-phase.md; ledger L-0099 on item/P-005): home loads the rulings of the gates its open project item has passed, so home names the same phase as the project's page from the first read. The Builder's brief is docs/briefs/P-005-S-020-builder-home-phase.md in /home/user/Service-Desk (untracked; read it there). The work is one commit on build/builder/S-020-home-phase, 09c02d91..3d4a762f.

**What the branch says it does, to test, not to trust.**
- src/lib/model.js `neededReads` (v3): after the raised-card answers, finds the open project item with tl-home.js's own `phaseOf` and adds every decisions/<item>/{dor,criteria,launch}-<n>.md in the tree as a required read (not -notes files). Mirrored in src/public/lib/model.js.
- Home says Build for Service-Desk from the desk's first read, where it said Discovery; the page's label still takes over after its first whole read (L-0097).
- New tests: tests/desk/s020-home-phase-reads.test.mjs (said to fail 3 of 4 with the change reverted) and tests/desk/fake-dom.test.mjs (the `>` combinator).
- Said cost: 5 more GitHub requests on Service-Desk's first read (1516 to 1521); in S-025's push case (b9a001ee to 131984fa), the page's last reads finish at minute 4 instead of 3, inside the locked test and the request limit (140 of 191).

**Setup.** The checkout is /tmp/claude-0/s/249873984055/scratchpad/wt-rev-home, detached at 3d4a762f, with `npm --prefix src ci` done; both of you share it, edit nothing in it. Base 09c02d91 in a detached worktree of your own, removed when done. `S018_CLONES=/tmp/claude-0/s/249873984055/scratchpad/clones` and a TMPDIR per run, emptied only after that run ends. Stop only processes you start, by id. Do not read the Builder's return.

**Reviewer:** read the commit against the ruling, S-020 AC52 and S-025 (AC5's first-open limit, AC7's floor, S-026's reserve); revert the model.js change on a copy and see the new test fail; judge required against optional reads and the minute-later finish in S-025's push case (is it within every S-025/S-026 criterion?); a required read that fails makes the project's read fail: is that acceptable under S-020 AC14/AC16 and S-025 AC9-AC11? Run `npm --prefix src test`, the build, `cmp` of the touched lib files, `surface_guard.py diff --range 09c02d91..3d4a762f --branch build/builder/S-020-home-phase`, and the locked runners S-025 (a job of its own), S-024, S-023 and S-020 at both sides, compared per test name and by failure messages. Check the commit's author and trailers.

**Design reviewer:** home at 360 and 414 px, light and dark, before the page is opened and after, on the page's real CSS (style.css, sandbox.css, timeline.css on `html.sb.tl-page`), with the real desk behind it where you can (the clone-backed first-open path, tests/desk/s020-first-open.test.mjs); the phase home names against the page's pill for each project; nothing else on home changed.

**Return.** First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran, and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file.
