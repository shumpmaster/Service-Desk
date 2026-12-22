# Brief: Reviewer and Design reviewer, piece 12 (the sheets, the reader and Words), round 2 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026.*

Review range 29dcbd5f..35a742c0 (build/builder/S-020-sheets, one new commit; the piece is 225de94f..35a742c0) in /tmp/claude-0/s/314175813734/scratchpad/wt-review, a detached checkout at 35a742c0 (`npm --prefix src ci` done). Same setup as round 1 (docs/briefs/P-005-S-020-sheets-review-1.md): `S018_CLONES=/home/user`, your own TMPDIR emptied after each run, S-024's checks copied in from wt-item and deleted afterwards. Edit nothing in the checkouts.

Read: the round 2 brief /home/user/Service-Desk/docs/briefs/P-005-S-020-builder-sheets-2.md (its 15 items and rulings), your own round 1 verdict (reviews/S-020-pieces/_reviewer-sheets-round1.md or _design-sheets-round1.md), and the specs in the checkout. Do not read the Builder's returns (docs/reports/).

**Rulings since the brief, under L-0070:**
- A waiting step on a project still "Checking" opens no sheet until S-025's reads land; that locked failure (d2-j17 test 7) is S-025's, not this piece's.
- Item 15: the Builder found no answer buttons built anywhere to reuse, and added none. Check whether that is true (search for AC21's AskSheets in src/), and say so.

**Reviewer:** check every round 1 blocking finding (1 to 6) and items 11 to 14 against the new commit. Run the three locked runs at 29dcbd5f and 35a742c0 and compare by name; `npm --prefix src test`; build; `cmp`; surface_guard on 225de94f..35a742c0; v3_checks scope, saying for each flag whether S-020's Areas cover it. J16 now reads batch 1 session keys: check it against the batch 1 rules in governance/checks/v3_checks.py and the spec, and that a session is placed only as AC51 says.

**Design reviewer:** re-render your round 1 scenarios at both widths and both themes and check B1 to B4 and N1 to N3. The Builder wrote its own one-line "what it is" words for eleven kinds (`KIND_WHAT` in src/lib/tl-sheets.js) where v56 draws none, and left out consequence words for three stop choices: say for each whether the frozen design or library 72 supplies the words; any word that neither supplies is new and blocks, unless you can name its source.

Return `Verdict: PASS` or `Verdict: FAIL` on the first line, `Outcome: <one plain sentence>` on the second, then what you ran and the findings, each blocking or not, with file and line.
