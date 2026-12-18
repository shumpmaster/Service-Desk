# Brief: Reviewer and Design reviewer, piece 10 (a project's page), round 2 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 12 December 2026.*

Review range 2a2109ac..58a336cd (build/builder/S-020-page, two new commits; the whole piece is 69f0fa21..58a336cd) in /tmp/claude-0/s/314175813734/scratchpad/wt-review, a detached checkout at 58a336cd (`npm --prefix src ci` done). Repository copies at full history in /home/user/{Service-Desk,Model-Lab,Personal-Org-Operating-Model,portfolio}: `S018_CLONES=/home/user`. Edit nothing.

Read: the round 2 brief /home/user/Service-Desk/docs/briefs/P-005-S-020-builder-page-2.md (its 13 rulings), the round 1 brief it continues, your own round 1 verdict (reviews/S-020-pieces/_reviewer-page-round1.md or _design-page-round1.md in /home/user/Service-Desk), and the specs in the checkout. Do not read the Builder's returns (docs/reports/).

**A ruling made since the brief, under L-0070:** ruling 8 yields to the locked case tests/acceptance/S-023/cases/S-020/j4/S020-J4-sd-missing-card.json, which expects a commit older than the whole main line the read holds to be dated at its own time. The build may keep that one case; it must report "needs" when no main line is read, or when a branch commit inside the line held has no merge the read holds. Check that the build does exactly that and no more.

**Reviewer:** check every round 1 blocking finding (B1, B2) and the non-blocking ones the brief ruled on (N3 to N6) against the new commits. Above all: the new live reads (main-line commits, branches by a GraphQL query at J12's address, runs queued, in progress or waiting) stay within S-020:553's budget and the 25-unit call limit; an unread part says "Checking <project>…" everywhere; no `due_at` is a guess. Run both locked runs at 2a2109ac and 58a336cd and compare by test name; `npm --prefix src test`; `npm --prefix src run build`; `cmp` of the changed copies; `python3 governance/checks/surface_guard.py diff --range 69f0fa21..58a336cd --branch build/builder/S-020-page`; `python3 governance/checks/v3_checks.py scope --base 69f0fa21`, saying for each flagged file whether the spec's Areas cover it. The first-open measurement test (tests/desk/s020-first-open.test.mjs) takes about 25 minutes; run it only if you have the time, and otherwise read it.

**Design reviewer:** re-render your round 1 scenarios at both widths and both themes, now with the page filled from the live read form where you can, and check findings 1 to 5 and the non-blocking points the brief ruled on (narrow pill, phase pill agreeing with the list, Ahead's sentence, weights). Pill height stays at 44 by ruling.

Return `Verdict: PASS` or `Verdict: FAIL` on the first line, `Outcome: <one plain sentence>` on the second, then what you ran and the findings, each blocking or not, with file and line.
