# Brief: Reviewer and Design reviewer, the Builder's S-023 and S-022 round, round 1 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 12 December 2026.*

Review range a6b0fbf4..256d1c5f (build/builder/S-020-due, two commits) in /tmp/claude-0/s/314175813734/scratchpad/wt-review, a detached checkout at 256d1c5f (`npm --prefix src ci` done). Repository copies at full history in /home/user/{Service-Desk,Model-Lab,Personal-Org-Operating-Model,portfolio}: run locked checks with `S018_CLONES=/home/user`. Edit nothing.

Read: the Builder's brief /home/user/Service-Desk/docs/briefs/P-005-S-020-builder-due.md and the rulings /home/user/Service-Desk/docs/briefs/P-005-S-020-builder-due-rulings-1.md; the specs specs/S-020.md, S-022.md, S-023.md in the checkout; tests/acceptance/S-023/README.md. Do not read the Builder's return (docs/reports/).

**Reviewer:** try to refute the round against S-023 AC1 to AC3 and AC14a, S-022 AC4 to AC8, AC11 and AC14, and the Design reviewer's piece 9 follow-up 1 (keptAt in the can't-read block). Run both locked runs (`node --test tests/acceptance/S-023/` is the Build gate's; `node --test tests/acceptance/S-020/`) at a6b0fbf4 and 256d1c5f and compare by test name; `npm --prefix src test`; `npm --prefix src run build`; `cmp` of each src/lib file with its src/public/lib copy; `python3 governance/checks/surface_guard.py diff --range a6b0fbf4..256d1c5f --branch build/builder/S-020-due`. Check above all that no `due_at` is ever a guess, a neighbouring time or "not recorded", and that an undated entry is never shown, ranked, sent or counted.

**Design reviewer:** render home at both widths, light and dark: AC14a's first-open banner (its exact words, AC14's component, colour and place), "Checking <project>…" for a project with an undated entry, the dark selected tab (`accent-text` #6cb4ff on `fill-selected` #3a3a3c, light unchanged; library 72), and the can't-show-then-can't-read case using the kept read's time.

Return `Verdict: PASS` or `Verdict: FAIL` on the first line, `Outcome: <one plain sentence>` on the second, then what you ran and the findings, each blocking or not, with file and line.
