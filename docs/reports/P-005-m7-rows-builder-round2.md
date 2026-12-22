**S-020-rows fix round: finished, ready for both re-reviews.** Branch `build/builder/S-020-rows`, head **d775ce45**, tree clean, not pushed. Worktree: `/tmp/claude-0/s/833008158648/scratchpad/b6` (S below = `/tmp/claude-0/s/833008158648/scratchpad`).

In plain English:
- An answered question now shows its whole heading.
- The address of a very old event opens a small page around that event instead of drawing every row back to it.
- Every jump (from home, an event's address, the round Now button) lands on its row.
- The desk no longer says "No longer on the list" from an unfinished read.

The desk suite passes with no failures. The locked files I can reach fail the same 7 tests as before, no new ones.

## 1. Changed
Commits:
- afa7ec3a: merge of f775b1db
- 13af202d: all the items
- c96aa5be: clears a conflict with S-020-actions
- e5f80098: reload and Now landing
- d775ce45: gives the "Show all of it" button its own mark

Files:
- **src/lib/tl-page.js**
  - Reads the whole question in every recorded form.
  - Opens a page of rows around an old event. It has a "Later: N more events" row, which is v56's and the library's earlier row mirrored.
  - Long words are cut at three lines and faded, with "Show all of it" / "Show less". This covers question headings and recorded outcomes.
  - An answer whose text is unread now says so in its sheet.
  - Phase lines use v56's words.
  - The last session comes from a commit or merge GitHub did not write.
  - The sprint's "What it is" reads the pull request's Purpose from its event.
  - B1: "No longer on the list" needs a complete list.
  - B1b: "GitHub's own word" is gone. Only "It is merged." remains, because merged is final.
  - N5: a wrong kind for a step still waiting opens that step's own sheet.
- **src/lib/events.js**: pull request events carry `purpose`.
- **src/lib/tl-map.js**: one step that brings a row to the pointer.
- **src/public/timeline.js**: landing, re-landing when rows come in (unless the owner has scrolled), loading later rows, `listHeld`, and `hasEvent` (N2).
- **src/public/timeline.css**: the fade, the phase line, and room at the page's end so Now can reach the pointer on tall screens.
- **src/public/lib**: synced copies.
- **tests/desk**: new `s020-rows-2.test.mjs`. I also edited `s020-rows`, `s020-page-2` and `s020-sheets` where the wording or behaviour changed on purpose; please look at those three.

## 2. Why
**Item 1, count over 445 answer records in four repositories**

| | Before | After |
|---|---|---|
| Question found | 153 | 326 |
| Cut short | 42 | 0 |

None were lost and none start in the wrong place. 129 run over 200 characters (longest 1,186), so they are clamped. In the other 119 my reader finds no quoted question. The Design reviewer counted 44 of 397 cut; my record set differs from its set.

**Item 3, why P-005-needs-you and P-005-store-scope lacked their text.** The audit's fake GitHub (`S/dr-audit-tools/fakegh.mjs:84`) answers every compare "identical", so a kept device never moved to the newer head. A full first read had no missing texts for Service-Desk or Model-Lab. On the real desk the text should lag only until the read finishes.

**Fresh open (AC19, v56).** It lands on what waits on the owner first, else Now; a project with no plan opens at its top. In Service-Desk the first waiting row sits near the page's top, so at 414 and 1280 it stops 85 and 57 px above the pointer. The page cannot scroll higher.

**"Show on timeline".** M7 code does draw the button on home (`tl-home.js:374`). I left its address naming the project only, because home cannot know a waiting card's event, and AC19's in-context part is M8's by its done-when. A tap does now land on the row it was tapped for.

**Round Now button.** Follows RoundButton v53: it jumps to Now and puts the middle of the Now line at the pointer.

**Two faults of my own, found and fixed**
- At 1280, reloading and then leaving within a few seconds could lose the kept place.
- My long-words button shared `data-more` with the core timeline's button, and the desk suite caught it.

## 3. Verified
- **Desk suite at d775ce45** (`npm --prefix src test`): 2057 tests, 2056 pass, 0 fail, 1 skipped. An earlier full run had the one `data-more` failure.
- **Locked files at d775ce45**: 234 tests, 7 failing, the same names and messages as before. The 7 are one J17 test on session tags, AC12, two AC53, two more J17/AC55, and "J13 awkward".
- **Scope**: `surface_guard diff --range d7bb36b2..HEAD` OK, 8 commits. `v3_checks scope` OK.
- **Revert proofs**: each of 23 undone changes made at least one test fail. For code the page imports I undid the page's copy.
- **Browser, at 360, 414 and 1280**
  - An old event lands 0 px off with 11 rows drawn (it drew 5,736).
  - Now lands within 0.5 px.
  - Back and reload return to the kept place at 360 and 1280. I did not repeat the leave-mid-reload check at 414.
- **Shots**: `S/b6-shots/r3`, light and dark, three sizes. No sideways scroll, no low contrast. I viewed a selection, not every one. They were taken at e5f80098, before the button's mark was renamed. The two "errors" listed are my script looking for a cut outcome at 1280, where none was cut. The checker also flags event row titles as 20 px high tap targets; I left those.
- **Trial merges**: clean, build passes and the s020 desk tests have 0 failures when joined one at a time with:
  - orch/P-005-merge-main 3025ee21
  - S-020-actions 067da9cf
  - S-020-holds-up b88bb223
  - S-020-pull-words 4680532f
  - S-020-events e8aa900c

  S-020-portfolio-waits 61558c45 merges without conflict, but I ran no tests on it.

## 4. Undone
- **Purpose on the live desk**: the sprint's "What it is" stays "not recorded" until S-020-pull-words joins. I confirmed it fills in with that branch at 7c11f3a9; it has moved since.
- **N3** stays "not recorded", as you said.
- **All branches joined together**: not tested. Earlier today S-020-actions (42a26581) conflicted with merge-main plus S-020-holds-up, in `src/public/timeline.js` and `tests/desk/S-018/adapter.mjs`. That is not from my branch, and I have not re-checked it at the newer heads.

## 5. Needed outside my surface
- **Check author**: the locked contract (`d2-lib.mjs:64`, `ITEMS`) has no "later" item. The page draws that row, but the adapter's `drawnRows` cannot report it.
- **Owner of the audit tool**: `fakegh.mjs:84` should answer compares truthfully. Until then, audits of a kept device will show stale text.

## 6. Open questions
None block this. Whether "Show on timeline" should carry an event's address is left for M8.

Nothing here came from memory, and I have nothing to suggest saving.

