# Brief: Reviewer and Design reviewer, piece 10 (a project's page), round 4 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 19 December 2026.*

**This is review round 4**, after the owner's ruling at round 3 ("Short spec, then finish (Recommended)") produced S-025 and S-026. A FAIL here goes to the owner, so be exact about which findings block and why.

Review range 7aa3caa2..0f16030a (build/builder/S-020-page). 7aa3caa2 merges item/P-005 at 5cbf2786 (S-025, S-026 and S-025's locked checks) into the page's branch at 225de94f; 0f16030a is the Builder's one new commit. Checkout: /tmp/claude-0/s/314175813734/scratchpad/wt-review, detached at 0f16030a (run `npm --prefix src ci` if node_modules is out of step). Repository copies at full history in /home/user/{Service-Desk,Model-Lab,Personal-Org-Operating-Model,portfolio}: `S018_CLONES=/home/user`. Edit nothing in the checkouts. For baseline runs, use `git worktree add --detach <your folder> 7aa3caa2` from the checkout and remove it when done.

**Disk:** locked runs leave clones of about 250 MB each in TMPDIR. Reviewer: TMPDIR=/tmp/claude-0/s/314175813734/scratchpad/rv10/tmp. Design reviewer: TMPDIR=/tmp/claude-0/s/314175813734/scratchpad/dr10/tmp. Empty it after each run.

Read: specs/S-025.md and specs/S-026.md in the checkout (S-026 extends S-025 and narrows S-025:96, :97, :127, AC4 and AC7); the brief docs/briefs/P-005-S-020-builder-page-4.md (in /tmp/claude-0/s/314175813734/scratchpad/pending/); your own round 1 to 3 verdicts (reviews/S-020-pieces/ in /home/user/Service-Desk). Do not read the Builder's returns (docs/reports/, or any file named *builder*report*).

**Reviewer:**
- Check S-025 AC1 to AC12 and S-026 AC1 against 0f16030a. Run the locked runners tests/acceptance/S-025, S-024, S-023 and S-020 at 7aa3caa2 and 0f16030a and compare by test name: no test that passed at 7aa3caa2 may fail at 0f16030a. Also `npm --prefix src test`, `npm --prefix src run build`, `cmp` of each changed src/lib file with its src/public/lib copy, `python3 governance/checks/surface_guard.py diff --range 7aa3caa2..0f16030a --branch build/builder/S-020-page`, and `python3 governance/checks/v3_checks.py scope --base 7aa3caa2`.
- Two S-025 tests stay red besides E3 (s025-page.test.mjs:35, AC6 later open; s025-reads.test.mjs:67, AC1). For each, say whether the work or the test is wrong against the frozen specs. For :67, compare S-025 AC1 with S-018 J1 (specs/S-018.md:267 and :414) and the three locked S-018 tests named S018-J1-session, S018-J1-two-card-lines and S018-J2-model-step. A test that contradicts a frozen spec is not a blocking finding against the work, but say which spec line it contradicts.
- The page reads a tree by tree sha and, after a 404, by the head commit's sha. Say whether this matches S-001 J1 (specs/S-001.md, the tree read) and what it costs against S-026's figures.
- My own notes, which the locked checks cannot see:
  - A desk whose reserve is the margin alone passes every locked case, because the bound cannot see the priced part. Read the reserve's code and say whether it prices every read the desk still has to make, at worst, as S-026 AC1 says.
  - Confirm the S-020 to S-024 totals do not move: older fakes send no rate-limit headers.
  - Say where each call is sized, with file and line.
  - S25-2 is a hand check: AC10's live label on the home screen. Check it by reading the code and by one run.
  - S25-9: the page makes no request before the hour's first remaining is reported (except where no rate headers come). Confirm.

**Design reviewer:** re-render your round 3 scenarios on the live form at both widths and both themes, now on a first open with parts unread (no rows, "Checking for anything newer…"), on a later open from the device's kept read, and after a read failure ("Can't read since"). Branch rows now take the head commit's title (S-025 AC2). Check that "Checking <project>…" shows once, that "Not begun" and "No events yet" do not show while the list is read, that Now names the time of the read, and that every word stays 4.5:1 or better under the solid-sheets and tag rulings. Note how long the page takes to draw from a full kept read on the test machine, and whether that is fit for a phone.

Return `Verdict: PASS` or `Verdict: FAIL` on the first line, `Outcome: <one plain sentence>` on the second, then what you ran and the findings, each blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return: quote it in other words if you must.
