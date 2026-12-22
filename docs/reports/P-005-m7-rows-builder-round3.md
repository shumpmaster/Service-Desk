**S-020-rows round 3: every item you sent is done, including N7 and N8. Ready for both re-reviews.** Branch `build/builder/S-020-rows`, head **3cb38ad5**, on top of d775ce45 (not rewritten), tree clean, not pushed. Worktree: `/tmp/claude-0/s/833008158648/scratchpad/b6` (S below = `/tmp/claude-0/s/833008158648/scratchpad`).

In plain English:
- An old event, or an old fold you open, now draws one page of rows, not thousands.
- An address that can't be found opens at the top with its message in view.
- A question that still waits is no longer called "No longer on the list" after a read that failed halfway.
- The desk suite passes. The locked files I can reach fail the same 7 tests as before.

## 1. Changed
Commits: 076e014e (all the items), and 3cb38ad5 (same behaviour, moved to clash less with other branches).

- **src/lib/tl-page.js**
  - Each fold says how the page drew it.
  - The folds holding an address's event count as opened by the page.
  - A fold the owner opens shows its own newest 20 rows.
  - `view.reach` is gone.
- **src/lib/tl-map.js**: the map uses the same rule for the page's opening and the owner's tap.
- **src/public/timeline.js**: the tap rule, the not-found page, the round button, the list check, the reload and the sheet's close address.
- **src/public/timeline.css**: a list row's words can stay whole.
- **src/public/lib**: synced copies.
- **tests/desk/s020-rows-2.test.mjs**: 9 new tests.

## 2. Why, by item
1. **Old event in a fold (blocking).** Your reading of the cause was right. The page now ignores the browser's word that a fold opened when the page itself drew it open. The owner can also close the event's own fold now; before, it reopened itself.
2. **Can't be found (blocking).** It opens at the top. Its scroll is kept under a separate name while the message shows, so the ordinary place is untouched.
3. **Round button.** It lands on what waits, else Now, on an event's page too. I read the rulings you cited and they say so.
4. **Long outcomes in rows.** They fade only where that is shorter than drawing them whole. Four- and five-line ones now stay whole; the sheet's heading is unchanged.
5. **B1 (blocking).** The kept list now counts as known only for the head, pull requests and checks it was made from, for projects and the portfolio alike. No time is used.
6. **N6 and N9.** Fixed for ordinary pages and event pages. **New on screen:** a fold with more rows shows "Earlier here: N more events, …" at its top. It reuses the existing "Earlier" control. v56 does not draw it, so tell the owner alongside the "Later" row.
7. **N7.** A reload keeps the pages loaded, the open folds and the long words opened. A new opening still starts at the newest page.
8. **N8.** A sheet opened from an event's page closes back to that event, after a reload too.

## 3. Verified
- **Desk suite at 3cb38ad5:** 2,066 tests, 2,065 pass, 0 fail, 1 skipped.
- **Locked files at 3cb38ad5:** 234 tests, 7 failing, same names and messages as before.
- **`surface_guard` and `v3_checks scope`:** both OK.
- **Undoing each fix:** 15 of 16 changes made a test fail. The 16th, the map's rule, had no test. I then added an assertion for it but did not re-run that undo.
- **The Reviewer's probe (`r2a.mjs`):** in the output I read (the failed-record and cut-short cases, and the start of the third), the new question is never said to be gone. My own test runs the real scheduler with the records failing, the list cut short, and a whole read.
- **Real browser, on the Design reviewer's corrected harness**

| Check | Result |
|---|---|
| 13 event addresses, 12 Oct to 6 Dec, 4 of them inside folds | 20 to 23 rows each, event 0 px off, "Later" row kept |
| Opening old folds 1.4 and 2.3 on the ordinary page | 28, then 48 rows (1,798 and 1,224 before) |
| Address not found, 360, 414 and 1280 | Opens at the top; the next ordinary visit returned to the kept place (20 px drift at 1280, below) |
| Reload with folds and later pages open, 360 | Same 80 and 111 rows, same place |

- **How the reload was tested:** the harness's clock hides the browser's own word that a page was reloaded, so I supplied that word in the test.
- **Timing of runs:** all of this ran after 02:34 UTC, so nothing rests on the made-up records.

**Trial merges**
- orch/P-005-merge-main 9666a9b3: clean; 438 of the s020 tests pass, 0 fail.
- The same plus S-020-actions d7609b17: one clash, below; resolved in a trial, 464 pass, 0 fail.
- S-020-live-gaps 5f1b356a and S-020-portfolio-waits ec80a437: clash. I did not trial those joins.
- S-020-events, holds-up, pull-words, core-names and take-3.10.2 merged without conflict at 076e014e.

## 4. Undone
- **Design's finding 5:** left, as you said.
- **Drift:** at 1280 the kept place moved 20 px on some visits after a reload, when a line appears above it. The Reviewer saw up to 16 px before this round. I did not chase it.
- **Round button at 414 and 1280:** the first waiting row stops 60 and 31 px from the pointer, because it is at the top of the page.

## 5. Needed outside my surface
- **Whoever joins the branches:**
  - **S-020-actions:** in `overlayOf`, keep my `closeHref` line and their `ctx` lines.
  - **S-020-portfolio-waits:** the same clash in `overlayOf`. Where it stores the kept list (`kept.set`), also keep my `made`; without it the desk stays silent, it does not say anything wrong.
  - **S-020-live-gaps:** four clashes. One in `timeline.js` also appears against d775ce45; most of the rest are import lines and neighbouring lines.
- **Check author:** the locked contract has no item for the "Later" row (from last round), nor for the new "Earlier here" row.

## 6. Open questions
None block this.

The machine killed one 6.5 GB process for lack of memory while I had a browser and tests running together. I could not tell whose it was, so another helper's run from about 02:57 UTC may need repeating. I ran one browser at a time after that.

Nothing here came from memory, and I have nothing to suggest saving.

