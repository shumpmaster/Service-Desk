# Brief: Builder, main-line dating round 2: a merge that places a record stays its own row (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 21 December 2026, under the owner's answer "Keep merge its own row (Recommended)" (questions/P-005-merge-rolls.md, #582; ledger L-0107 on orch/P-005-route).*

**Where.** /tmp/claude-0/s/249873984055/scratchpad/wt-mainline, on build/builder/S-020-mainline at 293af095 (your round 1, then item/P-005 merged in). Touch only src/** and tests/desk/**.

**The finding.** The Design reviewer's round 1 (read /tmp/claude-0/s/249873984055/scratchpad/returns/design-mainline-1.md in full): S-020 rule (x)'s "the commit's own event rolls into it" (src/lib/eventreader.js:50-63) now folds 9 merges under the new drafted/frozen/registered rows on Service-Desk's page, so "Big moments" and "Only what was merged" lose them (src/public/lib/tl-map.js:80-88, :164, :349) and the branch map loses their merge marks. Their N1 (long fold lines as a rounded pill) goes away with the fix; N2 (a merge with several records folds under the first by path) also goes away.

**The ruling (L-0107).** Where the main-line commit that dates a rule (x) event is a merge, the merge stays its own row in every filter and on the branch map; the record's event takes the merge's time, names the merge in its Records, and nothing rolls into it. Where that commit is a plain commit, rule (x) applies as written and the commit rolls into the event. Make exactly that change, in src/lib and its src/public/lib copy, with tests: a merge placing a record keeps its own row, counts in "Big moments" and "Only what was merged", keeps its main station on the map; a plain commit still rolls; revert the change on a copy and see the new tests fail.

**Identity.** `git -c user.name=builder -c user.email=builder@agents.invalid commit`; a plain subject; ONE trailer paragraph: `Outcome: <one plain sentence>`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-2`, `Spec: S-020`. No model names, no co-author lines. Never amend or force; push with `git push origin build/builder/S-020-mainline`.

**Run.** `npm --prefix src test` with `S018_CLONES=/tmp/claude-0/s/249873984055/scratchpad/clones`, the build, `cmp` of each touched lib file with its copy, and the S-024, S-023 and S-020 locked runners at 293af095 and your head, compared per test name and by failure messages (S-025 is being run elsewhere; do not run it). Give the filter counts on Service-Desk's page before and after (first open: "Big moments" and "Only what was merged"). A TMPDIR of your own under /tmp/claude-0/s/249873984055/scratchpad/bm2-tmp, emptied after each run ends; stop only processes you start, by id. Do not end your turn waiting for runs.

Return the six-part contract.
