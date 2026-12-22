# Brief: Builder, piece 10 (a project's page), round 5: the eight faults (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 19 December 2026.*

The owner answered "One more round, all eight (Recommended)" (decisions/questions/P-005-piece10-stop-2.md, #559). This round fixes the eight blocking findings of round 4 and nothing else. A FAIL after it goes to the owner.

Work in /tmp/claude-0/s/314175813734/scratchpad/wt-builder10 on build/builder/S-020-page (at 0f16030a). Read the two round 4 verdicts: /tmp/claude-0/s/314175813734/scratchpad/pending/reviews/S-020-pieces/_design-page-round4.md and _reviewer-page-round4.md. Stay inside S-025's and S-026's Areas touched.

The eight:
1. **F1, the time beside Now:** it is the as-of time of the read the page shows (S-025 AC11, AC4, AC5): the kept read's time on a later open and under "Can't read since", and it moves on as later reads land. A restored kept read is not a new read.
2. **F2, ledger rulings undated on Personal-Org-Operating-Model:** tie each entry to the first version on main's first-parent line holding it, from the versions the page read (S-025 AC1, :35). Check it on all three projects, not only Service-Desk.
3. **F3, speed:** opening from the kept read stays within S-025 AC5 (at most 1.5 s of main-thread work at 4× CPU throttle, no task over 500 ms; a minute with no change within 50 ms). Build the list in slices or off the main thread. Measure it with the Design reviewer's method (/tmp/claude-0/s/314175813734/scratchpad/dr10/r4/tools/hp.js and perf.cjs; copy them, do not edit them) and report the figures at 1× and 4×.
4. **F4:** "Checking <project>…" shows once on a later open (S-025 AC6).
5. **F5:** while the list is read, At work now uses the pulsing grey dot, not the green "at work" one (S-025 AC6).
6. **B1:** a commit-list page, branches page, compare or tree read that keeps failing shows AC16's can't-read state from its third failure until it is read (S-025 AC3).
7. **B2:** the reserve prices every read the desk still has to make, each at the most it can make (S-026 AC1 and Words): the pulls read per page to come (up to 3 × 5), deployments with their statuses reads and no cut at 8, the verdict, waited and staged-judgment reads per pull request, and the next poll's owner checks and new heads' lists. Say where each is priced, with file and line.
8. **B3:** tests/desk/s020-first-open.test.mjs passes again, under `S018_CLONES=/home/user`, read through the new form.

You may also fix the Reviewer's N1 (a page-only call's failure must not fail the project's read, S-025 AC10) and the Design reviewer's 0×0 spin mark, if small. Leave the tree-read fallback in place for now: the Check author is correcting S-025's fake GitHub, and I will send those corrected checks to you to merge before you finish, at which point you drop the fallback.

Verify as in round 4: the four locked runners (S-025, S-024, S-023, S-020) with `S018_CLONES=/home/user` and TMPDIR=/tmp/claude-0/s/314175813734/scratchpad/b10d/tmp (empty it after each run), compared by test name with 0f16030a: no pass may turn into a fail. Also `npm --prefix src test` with S018_CLONES set (no failures), `npm --prefix src run build`, `cmp` of each changed src/lib file with its src/public/lib copy, and `python3 governance/checks/surface_guard.py diff --range 0f16030a..build/builder/S-020-page --branch build/builder/S-020-page`.

Commit as `git -c user.name=builder -c user.email=builder@agents.invalid commit`, subject in plain words, trailers `Outcome: <one sentence>`, `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-10e` and `Spec: S-025`. No co-author lines, no model names anywhere. Push normally (no force).

Return `Outcome: <one plain sentence>` first, then what changed by file, why, what you ran with figures, and anything left open.
