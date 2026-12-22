# Brief: Reviewer and Design reviewer, piece 13 (the bell), round 7: the merge with the map card (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

Round 6 (745fbe0e) passed both of you. Your verdicts are pending/reviews/S-020-pieces/_reviewer-bell-round6.md and _design-bell-round6.md. Since then, piece 11, the map card, has joined item/P-005 at a99846bf. This round is one commit: c177f75b on build/builder/S-020-bell, a `--no-ff` merge of a99846bf into 745fbe0e. Its brief is pending/docs/briefs/P-005-S-020-builder-bell-7.md. All are under /tmp/claude-0/s/370755368728/scratchpad/.

**The conflicts and how they were resolved, to test.** The conflicts were in tl-page.js (both copies), timeline.css, timeline.js and build.mjs.
- `drawnRows` skips the headings the map's cut hides, and still gives a heading the bell's `new` mark. Event rows keep both the cut and the `new` mark.
- `levelNode` draws both the bell's fold dot and the map's "N hidden".
- `pageNode` draws the J14 count line, then the map's "Nothing open matches" line.
- The bell ends the pill row, which is now inside the map's `.tl-band`.
- The CSS keeps both blocks in full. timeline.js and build.mjs carry both modules.

Piece 12's merge passed every test and still lost the record files. Check that the map card with its cut and filter, the bell with its marks and sheet, piece 14's line, and piece 10's reads each behave as on their own. Check the merge with the real desk behind the page, using the page's real CSS (style.css, sandbox.css and timeline.css on `html.sb.tl-page`), as well as with the fixtures.

**Setup.**
- The checkout is /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell, detached at c177f75b, with `npm --prefix src ci` done.
- Base: a99846bf, in a detached worktree of your own; remove it when done.
- Use `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and a TMPDIR per run, emptied only after that run has finished.
- Stop only processes you started. Do not read the Builder's returns. Edit nothing.

**Reviewer:**
- Audit each conflict choice. Use `git show --remerge-diff c177f75b`, then the head minus each parent.
- Probe the map's cut with the bell's `new` marks on the same rows and headings, including a hidden heading that holds new events, and the fold counts.
- Run the locked runners S-025, S-024, S-023 and S-020 at both sides. Compare the set of results per test name; give S-025 a job of its own. Expect only the bell's five J14 tests to change, from failing to passing.
- Run `npm --prefix src test`, the build and `cmp`.
- Run `surface_guard.py diff --range a99846bf..c177f75b --branch build/builder/S-020-bell`.
- Check the commit's author and trailers.

**Design reviewer:**
- On a project's page at 360 and 414 px, light and dark, at the top and scrolled, check that these sit together cleanly:
  - the bell in the band;
  - the map card with its line and filter, panel open and closed;
  - the `new` marks with a cut on;
  - the fold dot beside "N hidden";
  - "Nothing open matches" after the count line.

Words plain, contrast 4.5:1 or better, tokens only.

**Return.** First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran, and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file.
