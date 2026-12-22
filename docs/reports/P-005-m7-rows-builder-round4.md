**S-020-rows round 4: all four points are done, and I found the memory kills. Ready for re-review.** Branch `build/builder/S-020-rows`, head **69192041**, one commit on top of 3cb38ad5, tree clean, not pushed. Worktree: `/tmp/claude-0/s/833008158648/scratchpad/b6` (S below = `/tmp/claude-0/s/833008158648/scratchpad`).

## The memory kills
**They were my test runs. The cause was an assertion, not a loop, so no state of the page can reach it.**
- **Which undo:** both undos of the map's rule (`tl-map.js:857`), removed and put back as before.
- **Why:** the new "MilestoneSelect" test compared a page element with `null`. When it failed, Node tried to print the element, and with it the whole page.
- **Proof:** with the rule removed, a marker showed the test had reached its last assertion, so the code had finished. Comparing the element peaked at 12.6 GB. Comparing its words peaked at 114 MB and failed cleanly in 2 s.
- **Fixed:** the assertions of that kind in `s020-rows-2.test.mjs` now compare small values.
- **The 2 GB limit did not hold this back.** My proof run went past it, so don't rely on that setting.
- **Still there:** 11 assertions of the same shape in older files: `s020-ahead` (2), `s020-map` (4), `s020-map-2`, `s020-map-3`, `s020-page-2` and `s020-sheets` (2). They pass today, but a failure could use a lot of memory. I left them because other branches may be editing those files.
- The kill log shows several of these today. Other helpers' runs that died without a reason may need repeating.

## 1. Changed
- **src/lib/tl-page.js** and its public copy.
- **tests/desk/s020-rows-2.test.mjs**: three new tests and one made stricter.
- **`sandbox.js` is untouched**, so the core screens' redraw is the same code as before.

## 2. Why
1. **B4 (blocking).** The Reviewer's cause was right. Each fold's key now says whether the page draws it open or shut. The redraw makes a new fold when that changes, and otherwise leaves the owner's state alone. This covers all three paths. I gave the "N more steps" folds inside rows the same key; that part has no test of its own.
2. **N11.** "Earlier here" now counts from rows not already drawn.
3. **N10.** The map's rule now has tests that fail when it is removed or put back.
4. **Double count.** A row left out of an opened fold is counted on that fold's line only.

## 3. Verified
- **Desk suite at 69192041:** 2,069 tests, 2,068 pass, 0 fail, 1 skipped.
- **Locked files:** 234 tests, the same 7 failing as before.
- **`surface_guard` and `v3_checks scope`:** both OK.
- **Undos:** each of the 6 fails a test. The fold test uses the real `morphNode`, taken from `sandbox.js`.
- **Real browser, the Reviewer's own probe at 414 plus my steps:**

| Path | Result |
|---|---|
| Event, sheet, reload, Close | Event visible, and still a minute later |
| Event's page to its project page | Fold shut; one tap shows 20 rows |
| Project page straight to the event's address | Event visible, 0 px off, and still a minute later |
| "Earlier here" on fold 3.3, seven more pages loaded | 160, 180, 200, then 220 rows, 20 more on each tap |

## 4. Undone
Nothing from your list.

## 5. Needed outside my surface
- **Joining into orch/P-005-merge-main (d13632a1)** now has one clash, in `overlayOf` in `tl-page.js` and its public copy. Keep my `closeHref` line and their `ctx` lines. I resolved it that way in a trial: build passes, 467 of the s020 tests pass, 0 fail.
- **S-020-live-gaps (5f1b356a) and S-020-portfolio-waits (529b0818)** clash in the same number of places as before this round. I did not trial those joins.
- **The 11 older assertions** above, for whoever owns those files.

## 6. Open questions
The Reviewer asks whether the portfolio's missing file dates should join the item after M7. That is yours to place; I changed nothing there.

Nothing here came from memory, and I have nothing to suggest saving.

