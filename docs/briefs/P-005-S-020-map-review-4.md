# Brief: Reviewer and Design reviewer, piece 11 (the map card), round 4: the merge round (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

Round 3 (da09b609) passed both of you. Your round 3 verdicts are pending/reviews/S-020-pieces/_reviewer-map-round3.md and _design-map-round3.md. The brief for this round is pending/docs/briefs/P-005-S-020-builder-map-4.md. All are under /tmp/claude-0/s/370755368728/scratchpad/.

**What to review.** The range da09b609..1da5f394 on build/builder/S-020-map:
- b480fdf2: merges item/P-005 at b1f0304f (piece 14: the summary line, About and Ahead);
- 5947868e: merges piece 10's round 11 (7573724e), which has since joined item/P-005 as c99b0482;
- 1da5f394: keeps the focus after a "Show all" that changes nothing (Reviewer round 3, finding 1).

Piece 12's merge passed every test and still lost the record files. Look at the merge itself, with the real desk behind the page as well as the fixtures. Check that the map card, piece 14's summary line, About and Ahead, and piece 10's reads all still behave as each piece did alone.

**Setup.**
- The checkout is /tmp/claude-0/s/370755368728/scratchpad/wt-rev-map, detached at 1da5f394, with `npm --prefix src ci` done.
- Base: 7573724e, in a detached worktree of your own; remove it when done.
- Use `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and a TMPDIR per run, emptied only after that run has finished.
- Stop only processes you started. Do not read the Builder's returns. Edit nothing.

**How the merge resolved, to test:**
1. **The card's summary line is piece 14's.**
   - `mapNode` draws `summaryNode(m)` only when `summaryShown(m)` (waiting or quiet).
   - While a project is being read or can't be read, the card has no line (class `noline`), and the block above the list says it once.
   - I accept the line said once. It is piece 14's rule, and the block above the list carries the state.
2. **Before the desk's first read comes back.** In a fixture with `read.ok` and `read.failed` null and no `unfinished`, the line reads "Build · nothing waits on you" where round 2 said "Checking". The Builder says the real page sets `unfinished` while home's read runs, so the line says "Checking…" there.
   - Check this on the real page, at a first open with the desk's read held back.
   - If the line ever claims "nothing waits on you" before any read has come back, that is a fault (S-020 AC52 gives the states of AC14 there).
3. **The page draws `summaryNode` in its own slot only when there is no map card.** Check that the line never shows twice, and never shows zero times where it should show.
4. **`cantSinceOf` carries piece 10's page-only rule.** The card, the block and the line give the same time, or none where no list is drawn (L-0093).
5. **The focus fix and fake-dom's `activeElement` getter.**

**Reviewer:**
- Probe items 2 to 5 with your own probes.
- Run the locked runners S-025, S-024, S-023 and S-020 at both sides. Compare the set of results per test name, and give S-025 a job of its own.
- Run `npm --prefix src test`, the build and `cmp`.
- Run `surface_guard.py diff --range 7573724e..1da5f394 --branch build/builder/S-020-map`.
- Check the authors and trailers of the three new commits.

**Design reviewer:**
- Check the card's top row with piece 14's line at 360 and 414 px, light and dark: height, hairline, and the filter button's place with and without the line.
- Check the card in its checking and can't-read states.
- Look again at the open panel over the card's edge and at focus after a tap.

Words plain, contrast 4.5:1 or better, tokens only.

**Return.** First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran, and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file.
