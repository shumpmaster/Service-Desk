## What this means for you
All eight round 3 points are done. The commit is d7e93535 on build/builder/S-020-sheets. I pushed it with a normal push, which moved the branch from 35a742c0 to d7e93535.
- **Sheets:** every sheet now sits on a solid ground. Every word on a sheet is 4.5:1 or better in light and dark, and "Process fault" passes too.
- **"What it is" lines:** they use only the design's words.
- **CheckList:** its state words now come from J2.
- **Answer buttons:** wait sheets carry the same answer buttons Needs you draws, with a Copy per choice where the link can't carry the answer.
- **Tests:** no test that passed before now fails, in any of the three locked runs or the desk suite.

Two calls for you are under open questions: I added buttons to readiness and failure cards as well, and I replaced the research line.

## What changed, file by file
- **src/lib/tl-sheets.js** (and its byte-identical copy src/public/lib/tl-sheets.js):
  - **Item 3, the "what it is" lines (KIND_WHAT):**
    - Failure card: "What a failure card is: the work could not go on."
    - commit, decision, answer and other: no line. `kindWhat` returns null and no sheet draws the line.
    - ruling: kept.
    - merge: the Glossary's "Branch" entry.
    - hold, missing card and the merge-by-hand fallback: S-019's words only, through KIND_LINES (waiting.js:9-11).
  - **Item 4, CheckList (`runRow`):** it now uses `runState`/`stateWord` from states.js. Timed out reads "Failed", queued and pending read "Queued", and anything else reads GitHub's own word.
  - **Item 5, answer buttons:** new `answerTarget` and `answersOf` build each choice's link through links.js `answerPlan` (and so `newFileUrl`). Labels are Needs you's: "Answer: <word> ↗" on a card, Proceed/Hold/Recycle/Kill on a gate, "Answer A ↗" on a question. When a link can't carry the answer:
    - Each choice gets its own Copy, with the answer's text kept hidden for a failed copy.
    - The links.js words saying why appear under the choices.
    - The web-commit warning shows where it applies.
    - A v2.5 project's question gets Copy plus the V25 note.
    - The project and linkCap come from tl-waiting's `projectConfigOf` and config.js, or from ctx. No read was added. The ":715 not built yet" comment is corrected.
  - **Item 6, the reader:** the preamble rule now also takes "Written <date> by …" (P-002-brief-notes.md:3 now gives writer "the Chief of Staff" and the grey summary line).
  - **Item 7, stop card choices:** re-scope and stop take the card map glossary's words; confirm keeps the record's words.
- **src/public/timeline.css:**
  - **Item 1:** `.tl-sheet` now uses `background: var(--surface)`, with no backdrop filter. The false "holds on the glass" comments are replaced with true ones.
  - **Item 2:** `.tl-omk.bad` puts its wash over `var(--surface)`, so the handover card's fill no longer shows through it.
  - **Item 8:** `.tl-sheet .kd .code` has `text-transform: none`; the kind word stays in capitals.
  - Styles for the answer row, Copy and the hidden text.
- **src/public/timeline.js:** one addition to the existing click handler. Any `[data-copy]` copies its text. On failure, the button reads the core's own words, "Copy failed: select the text above", and the hidden text is shown.
- **tests/desk:**
  - New s020-sheets-3.test.mjs (10 tests): contrast computed from the stylesheet's own tokens, every item above, and a DOM test of Copy, failed copy and Escape.
  - s020-sheets-2: two tests updated, the kind-line loop and AC21 (15), which now expects buttons.
  - fake-dom.mjs: a `textContent` setter.

## Contrast I measured (light / dark)
**Item 1, sheets on surface:**
| Text | Ground | Light | Dark |
|---|---|---|---|
| text-1 | surface | 16.84 | 15.25 |
| text-2-on-field | surface | 6.70 | 5.94 |
| text-1 | fill | 13.94 | 12.49 |
| text-2-on-field | fill | 5.55 | 4.86 |
| text-1-soft | fill | 9.73 | 9.16 |
| text-1 | accent-tint | 14.94 | 12.96 |
| text-1 | fill-selected | 13.85 | 10.17 |
| wait tag | its wash | 4.67 | 7.36 |
| ok tag | its wash | 5.39 | 7.05 |
| bad tag | its wash | 4.70 | 4.63 |
| on-grey | button-grey | 6.56 | 10.17 |
| ink button | | 16.84 | 18.82 |
| accent-text | surface | 6.62 | 7.79 |
| accent-text | fill | 5.48 | 6.38 |
| text-2 (session rows) | surface | 5.18 | 5.94 |

**The reader, on the ground:**
| Text | Ground | Light | Dark |
|---|---|---|---|
| text-1 | ground | 15.72 | 18.82 |
| text-2-on-field | ground | 6.25 | 7.33 |
| accent-text | ground | 6.18 | 9.61 |
| text-2-on-field | fill | 5.55 | 4.86 |

**Item 2, Process fault:** 4.70 / 4.63 on the sheet, and the same inside the handover card. Without the surface under its wash, dark would have been 3.82 there.

## What I verified
- **Locked runs, compared by test name with 35a742c0:**
  - S-020: 325 pass, 114 fail, same set.
  - S-023: 339 pass, 106 fail, same set.
  - S-024: 533 tests, 348 pass, 105 fail, 80 skipped, same set. The tests/acceptance/S-024/ folder isn't on this branch, so I copied it from build/check-author/S-024 (6dcdbb41) into throwaway checkouts of 35a742c0 and d7e93535 and ran it there. It is not committed.
- **`npm --prefix src test`:** 1824 of 1824 pass.
- **Build:** `npm --prefix src run build` PASS (55 page modules in step).
- **Page copies:** `cmp src/lib/tl-sheets.js src/public/lib/tl-sheets.js` is identical.
- **Surface guard:** `surface_guard.py diff --range 225de94f..build/builder/S-020-sheets` OK, 4 commits.
- All runs used S018_CLONES=/home/user and a private TMPDIR. That TMPDIR and the throwaway checkouts are now deleted.

## What is undone
Nothing from the brief. The "Left as is" items are untouched.

## What I need from outside my lane
None.

## Open questions
1. **Which cards get answer buttons:** the brief names question, stop card and gate. AC21 (S-020:468) also names readiness and failure cards, and Needs you answers every card, so I gave buttons to every card kind. Hold, merge, missing-card and handover sheets get none.
2. **Research line:** its "what it is" line wasn't in v56 or the Glossary, though the brief didn't list it. I replaced it with the Glossary's Researcher words, "Answers a research question, in a memo with its sources."
3. **Line numbers:** the brief cites README.md:58 for re-scope and :59 for stop. In the file, :59 is Stop and :60 is Re-scope (:58 is Kill). I used the Re-scope and Stop entries.

Files: /tmp/claude-0/s/314175813734/scratchpad/wt-builder12/src/lib/tl-sheets.js, /tmp/claude-0/s/314175813734/scratchpad/wt-builder12/src/public/lib/tl-sheets.js, /tmp/claude-0/s/314175813734/scratchpad/wt-builder12/src/public/timeline.css, /tmp/claude-0/s/314175813734/scratchpad/wt-builder12/src/public/timeline.js, /tmp/claude-0/s/314175813734/scratchpad/wt-builder12/tests/desk/s020-sheets-3.test.mjs, /tmp/claude-0/s/314175813734/scratchpad/wt-builder12/tests/desk/s020-sheets-2.test.mjs, /tmp/claude-0/s/314175813734/scratchpad/wt-builder12/tests/desk/fake-dom.mjs
