## Piece 12, round 5 (Builder): the one fix is done and pushed

**What this means for you:** Some questions get a single "Answer" button because their options aren't lettered. When copying from that button fails, the sheet now shows the answer's text just above the button, the same way the choice rows do. This works whether the failed copy came from the Answer button or from its Copy button. The Answer and Copy buttons now have an 8 px gap between them, and they wrap at the narrow width. Nothing else changed. Commit d0826af6 is on build/builder/S-020-sheets, pushed normally on top of c1fd9324.

### What changed
- **/tmp/claude-0/s/314175813734/scratchpad/wt-builder12/src/lib/tl-sheets.js** (`waitSheet`): the single Answer button and its hidden text now sit together in a box of their own, `div.tl-one` (`data-k="tl-one"`). The text comes first, so it appears just above the buttons. The byte-identical copy in src/public/lib/tl-sheets.js was regenerated with `npm --prefix src run sync`.
- **/tmp/claude-0/s/314175813734/scratchpad/wt-builder12/src/public/timeline.js** (copy click handler, about :434): when a copy fails, it now looks for the hidden text in `cp.closest('li, .tl-one')` instead of only the `li`.
- **/tmp/claude-0/s/314175813734/scratchpad/wt-builder12/src/public/timeline.css** (:471): the choice rows' button rule now covers `.tl-one .ab` too (flex, wrap, 8 px gap). Before this, the bare `<p class="ab">` put the Answer link and Copy button against each other with no gap. The hidden text's existing `.tl-sheet .tl-cptext` style already applies.
- **New desk test, /tmp/claude-0/s/314175813734/scratchpad/wt-builder12/tests/desk/s020-sheets-5.test.mjs**, with 4 tests:
  - The box exists, with its text placed before the Answer link, followed by Copy.
  - The CSS rule gives the box's buttons flex, wrap and an 8 px gap.
  - Two DOM tests use a v3 question with numbered options, long enough that the link can't carry the answer, so the button copies instead. In one the copy fails from the Copy button, in the other from the Answer link. Each checks that the text was hidden before and shows after, holding the answer's own text, and that Copy reads "Copy failed: select the text above".
  - All 4 fail on c1fd9324 without the fix and pass with it.

Commit trailers: `Outcome:`, `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-12e`, `Spec: S-020`. The author is `builder <builder@agents.invalid>`. There are no Co-Authored-By or Claude-Session lines and no model names.

### What I verified
- **Locked runs, compared by test name between c1fd9324 and d0826af6:** each was run in a throwaway checkout with S-024's checks copied in, `S018_CLONES=/home/user`, and a private TMPDIR. No test that passed before now fails, and no names are missing or new.

| Run | Tests | Pass | Fail | Same at c1fd9324 |
|---|---|---|---|---|
| S-024 | 533 | 348 | 105 | yes |
| S-023 | 525 | 339 | 106 | yes |
| S-020 | 518 | 325 | 114 | yes (79 skipped) |

- **`npm --prefix src test`** (with S018_CLONES): 1833 of 1833 passed.
- **`npm --prefix src run build`:** "build: PASS (3 connected projects; 55 page modules in step)".
- **cmp:** all 55 files in src/lib with copies in src/public/lib are byte-identical.
- **`python3 governance/checks/surface_guard.py diff --range 225de94f..HEAD --branch build/builder/S-020-sheets`:** "OK: 6 commit(s) in 225de94f..HEAD checked (0 merge(s) skipped, 0 exempt, 0 human)".

### Notes
- **Undone:** nothing.
- **Needed outside my lane:** nothing.
- **Open questions:** none.
- **Run note:** my first background batch of locked runs hit its 10-minute limit and was stopped, so I reran the new commit's S-023 and S-020 runs separately. Every figure above comes from complete runs.
- **Cleanup:** the throwaway checkouts are removed, and /tmp/claude-0/s/314175813734/scratchpad/b12e is empty. I did not read the reviews' files.
