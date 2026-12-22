Verdict: PASS
Outcome: Every event on a project's list draws its own kind's icon, filled and readable, and a new row no longer shuts a steps fold or takes the focus.

Reviewed: build/builder/S-020-kind-marks, e2585dc9..da912cc8. My charter bars me from the Builder's summary, so I did not read builder-11.md. I judged from the diff and my own runs, and left the desk suite and locked files alone.

**Icons**
- **One source:** the list, map and sheets all draw from `kindIcon` (src/lib/tl-sheets.js:82). The old copies are gone, and the eleven match v56 path for path.
- **The key:** it is only on S-020-live-gaps. It calls `kindIcon` too, but that branch still holds the old `K16` set in tl-sheets.js. The merge must keep `KIND_PATHS`.
- **Unknown kind:** draws the plain document with its record's own name. Service-Desk has 13 such events and Model-Lab has 7.
- **Drawn:** every row on both real lists has an icon (6,087 and 1,833 rows, all folds open).
- **Readable:** the icons are filled, with contrast of at least 6.3 to 1 in light and 7.3 in dark. Before, they were empty.
- **Layout:** row heights and the words' column are the same as at e2585dc9, at 360 px (light and dark) and 1280 px (light).
- **Core screens:** no core stylesheet or script changed. Every changed style rule is limited to timeline classes.

**Taking out rows that have left the list** (`dropGone`, src/public/timeline.js), over 257 redraws in Chromium of a changing real list:

| Question | Result |
|---|---|
| Can it remove a row still listed? | No: 82 rows removed, none of them still listed |
| Can it remove a sheet? | No. It only selects rows inside the list, and an open sheet stayed the same element |
| Can it remove a row with focus? | Only one that has left the list, which the redraw would remove anyway |
| Is the list right afterwards? | Yes, the same rows and words as a fresh drawing every time |
| Two rows with one key? | Both are drawn and neither is dropped. The second can be made anew on a redraw, losing its fold or focus. When it goes, one row is left |

No event id repeats in either project's real records, so two rows sharing a key does not happen today.

**Row keys, N12 and N13:** both closed.
- **List moves along by one:** the row, its open steps fold and the focus all stay, and it stays at the same height on the screen.
- **As I left them:** sheet closing, reload, landings and focus across two polls.
- **"Later" and "Earlier here" pages:** no key repeats on an old event's page or with folds open.

**Checks:** four desk test files, 54 of 54. Surface guard OK, build PASS.

**Not blocking**
- **N14. A finished research row looks like a plain circle.** The tick on its corner covers the magnifying glass's handle. The size and place are v56's own (:1090-1095, :1679-1680), so this is for the corner-marks builder or the Design reviewer.
- **N15. Focus can still drop if a row disappears from the middle of the list.** It happened in 2 of about 250 focus checks, only when I deleted events from history. An ordinary poll never did it.

**Open questions:** none.

My worktree is removed and no repository file changed. The probes are `k1.mjs` to `k4.mjs` in `/tmp/claude-0/s/833008158648/scratchpad/rv6-tmp`, with pictures `k-new-360-light.png` and `k-new-360-dark.png`. Nothing here came from memory.

