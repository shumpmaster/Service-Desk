# Brief: Reviewer and Design reviewer, piece 13 (the bell), round 3 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

Round 2 (45c59398) failed both of your reviews. Your round 2 verdicts, and the brief that answers them, are in /tmp/claude-0/s/370755368728/scratchpad/pending/:
- reviews/S-020-pieces/_reviewer-bell-round2.md and _design-bell-round2.md;
- docs/briefs/P-005-S-020-builder-bell-3.md, including its "Added" section.

**What to review.** The range 45c59398..752118af on build/builder/S-020-bell:
- 598683f8: Design points 1–3;
- 7f90fa7f: merges item/P-005 at cee6618f;
- 752118af: B2–B4 and N1–N3.

The checkout is /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell, detached at 752118af, with `npm --prefix src ci` done. Use `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` for every locked run. Build a baseline with `git worktree add --detach <your folder> cee6618f`, and remove it when done. Your TMPDIRs are the same as before; empty them after each run. Stop only processes you started. Do not read the Builder's returns. Edit nothing; touch nothing outside your own folders.

**Known and not a finding.** At cee6618f itself, one locked test fails in all four suites: the "ledger: each S-020 copy…" test. My join of the AC56 correction caused it, and the Check author is fixing it now. Merge 45c59398 lacks its trailers; that is recorded as a process fault.

**Calls the Chief of Staff made (L-0070), to test:**
- On home, ProjectLine speaks for its one project. A counted, compared project with nothing new reads "nothing new" there, even while another project is not counted. L-0094's "never Nothing new while any is uncounted" binds the bell's label and sheet, which speak for all projects. A project not counted reads "not counted yet" on its line, never "nothing new".
- The portfolio is recognised by its page having no `listAt`.
- The Builder's own words "Nothing since you looked in …" and "The count starts from a project's page, once you open it." are accepted, subject to your check that they are plain and true.

**Reviewer:** check every round 2 finding (B1–B4, N1–N3), both rulings L-0094 and L-0095, and the calls above. Then:
- run the locked runners S-025, S-024, S-023 and S-020 at cee6618f and at 752118af, and compare them by test name;
- run `npm --prefix src test`, the build, and `cmp`;
- run `surface_guard.py diff --range cee6618f..752118af --branch build/builder/S-020-bell`;
- check S-025 AC5's cost per redraw.

**Design reviewer:** check your round 2 points 1–3. Then render at 360 and 414 px, light and dark:
- the portfolio's words, in the label, the sheet heading and its line on home;
- the sheet with no project counted (no Mark as seen);
- the quiet label and sheet, with a kept list's age and each project's own look;
- the fold's mark beside its label;
- the group heading's count at weight 600.

Words must be plain, contrast 4.5:1 or better, tokens only, and nothing drawn from no record.

**Return.** First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran, and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file.
