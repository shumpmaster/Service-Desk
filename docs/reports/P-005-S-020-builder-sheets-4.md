## What this means for you
I made both fixes from round 4 and nothing else, and pushed them to build/builder/S-020-sheets as commit c1fd9324 (normal push from d7e93535). The timeline's answer buttons now come from the same code Needs you uses, so they give the same text, link and copy wording. A gate's Hold now carries its "Reason:" line, and Recycle carries "Into:" and "Reason:". A gate always offers the four standard rulings, Recycle included. A question's answer carries its "Milestone:" line plus "Question, as put" and "Options, as put". A branch's sheet now shows the Glossary's Branch line. A merge shows no line.

## What changed
- **src/lib/tl-sheets.js** (and its byte-identical copy in src/public/lib/tl-sheets.js, made by `npm --prefix src run sync`):
  - New `needsYouItem(entry, files)` builds the waiting item the way src/lib/model.js does. For a card or gate that is its path parts plus `parseCard` of the record already read. For a question it is the name, the title and `parseQuestion`. It adds no read.
  - `answersOf` now uses board.js `answerButtons`, so each button's text, link, copy text, cause wording and label are Needs you's. A card choice that Needs you's own parser misses (for example "- Re-scope (`re-scope`) — …") gets the same `answerText` + `boxPlan` pair, which is still Needs you's code.
  - A numbered question, or one that can't be split, gets Needs you's single "Answer ↗" button.
  - A v2.5 question still gives text to copy, as before.
  - New `gateRulings` puts the four standard rulings (GATE_STANDARD_WORDS) first in a gate's choices. Where the card doesn't list a ruling, it uses the design's GATE_WORDS words with its parts marked "not recorded", and Kill is marked "Can't be undone".
  - The cause wording under the choices is now Needs you's, from boxPlan, instead of links.js COPY_WORDS.
  - The `merge` key in KIND_WHAT is now `branch`, with "A separate line of work; once merged, it joins the main line." The `answerPlan` import stays, for the v2.5 copy route.
- **tests/desk/s020-sheets-4.test.mjs** (new, 5 tests). It compares the timeline against Needs you's `answerButtons` (text, label, the whole plan, and the href on the sheet) for:
  - the repository's own Build gate card queue/P-003-criteria-13.md (all four rulings, with the exact Hold and Recycle text)
  - a gate card that lists only three rulings (Recycle is still offered)
  - a lettered question with a Milestone line
  - the repository's stop card queue/P-001-stop-6.md, at the normal link cap and at 100, where it falls back to Copy with the cause wording
  - a numbered question

  It also checks the Branch line, and that a merge has none.
- **tests/desk/s020-sheets-2.test.mjs** and **tests/desk/s020-sheets-3.test.mjs** (my earlier rounds' tests) now expect the new behaviour:
  - Answer text is composeAnswer's ("Decision: x\n\n").
  - The cause wording is boxPlan's.
  - A merge has no line and a branch has one.
  - The gate fixture is now a real gate id, P-005-dor-2. The old "design-2" is not a gate in j11, so Needs you would not treat it as one.

## What I verified
All locked runs used S018_CLONES=/home/user and a private TMPDIR. I ran d7e93535 and c1fd9324 side by side in throwaway checkouts, each with S-024's checks copied in from wt-item.
- `node --test tests/acceptance/S-024/`: 533 tests, 348 pass, 105 fail at both commits.
- `tests/acceptance/S-023/`: 525 tests, 339 pass, 106 fail at both.
- `tests/acceptance/S-020/`: 518 tests, 325 pass, 114 fail at both.
- Compared by test name, the results are identical: no test that passed at d7e93535 fails now. The failures that are there already fail at d7e93535; the ones I looked at are about the page's reads, for example "J4 lists no deploy entry" and the AC12 commit-placement case.
- `npm --prefix src test`: 1829 of 1829 pass (1824 of 1824 at d7e93535; the 5 new tests are the difference).
- `npm --prefix src run build`: PASS (3 connected projects; 55 page modules in step).
- `cmp` of every src/lib file against its src/public/lib copy: all identical.
- `python3 governance/checks/surface_guard.py diff --range 225de94f..HEAD --branch build/builder/S-020-sheets`: OK, 5 commits checked.
- My first full run was cut off by the background time limit before `npm --prefix src test` finished. I reran the npm tests for both commits, and those are the counts above.
- The throwaway checkouts are removed and the b12d TMPDIR is empty.

## What is undone
Nothing from the brief.

## What I need outside my lane
Nothing.

## Open questions
1. **Old "also accepted" words on a gate.** Needs you's gate buttons also include the older words a card lists under "Also accepted, as before" (for example approve, revise, stop on P-003-criteria-13), because its `parseCard` reads them as options. The timeline's sheet leaves them out, as AC57 says. So the timeline offers the four standard rulings plus any other current option, while Needs you offers the old words too. Every button the timeline does show matches Needs you's exactly. Should the timeline also show those old words?
2. **Stop-card choices Needs you misses.** On a stop card written as "- Label (`key`) — …", Needs you's parser finds no option, so Needs you offers no button for that choice. The timeline still offers one, built from the same `answerText` and `boxPlan`, so the text and link are what Needs you would produce for that word. If you want the timeline to offer only the buttons Needs you itself shows, that is a one-line change.
