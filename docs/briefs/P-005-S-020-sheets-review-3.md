# Brief: Reviewer and Design reviewer, piece 12 (the sheets, the reader and Words), round 3, the last (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026.*

Review range 35a742c0..d7e93535 (build/builder/S-020-sheets, one new commit; the piece is 225de94f..d7e93535) in /tmp/claude-0/s/314175813734/scratchpad/wt-review, a detached checkout at d7e93535 (`npm --prefix src ci` done). Same setup as rounds 1 and 2 (docs/briefs/P-005-S-020-sheets-review-1.md): `S018_CLONES=/home/user`, your own TMPDIR emptied after each run, S-024's checks copied in from /tmp/claude-0/s/314175813734/scratchpad/wt-item/tests/acceptance/S-024 and deleted afterwards. Edit nothing in the checkouts. This is the last round: a FAIL goes to the owner.

Read: the round 3 brief /tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-020-builder-sheets-3.md (its 8 items and rulings), the owner's answer /home/user/Service-Desk/decisions/questions/P-005-sheet-contrast.md (if absent, `git -C /home/user/Service-Desk show origin/claude/chief-of-staff-p005-m3mm0f:decisions/questions/P-005-sheet-contrast.md`), your own round 2 verdict (/tmp/claude-0/s/314175813734/scratchpad/pending/reviews/S-020-pieces/_reviewer-sheets-round2.md or _design-sheets-round2.md), and the specs in the checkout. Do not read the Builder's returns (docs/reports/).

**Rulings since the brief, under L-0070:**
- AC21 (S-020:468) names readiness and failure cards as well, so the answer buttons on those wait sheets are in scope; hold, merge, missing-card and handover sheets carry none.
- The research kind's line is the Glossary's "Researcher" entry ("Answers a research question, in a memo with its sources.").
- The card map's re-scope and stop entries are README.md:60 and :59 (the brief's line numbers were off by one).

**Reviewer:** check items 3 to 7 against the commit, and that the answer buttons reuse links.js (`answerPlan`, `newFileUrl`) with no new read or link form, and the Copy behaviour matches the core desk's (src/public/sandbox.js). Run the three locked runs at 35a742c0 and d7e93535 and compare by name; `npm --prefix src test`; build; `cmp`; surface_guard on 225de94f..d7e93535; v3_checks scope, saying for each flag whether S-020's Areas cover it.

**Design reviewer:** re-render your round 2 scenarios at both widths and both themes, adding a wait sheet for each answered kind with its buttons and a failed Copy. Measure every word on every sheet over the waiting card's dark buttons and over plain ground (item 1 and 2), and check the "what it is" lines and CheckList words against v56, library 72 and J2 (items 3 and 4), and the codes as written (item 8). Any word neither the frozen design, library 72 nor a record supplies blocks, unless you can name its source.

Return `Verdict: PASS` or `Verdict: FAIL` on the first line, `Outcome: <one plain sentence>` on the second, then what you ran and the findings, each blocking or not, with file and line.
