Verdict: PASS
Outcome: All three faults are mended at 13a48271, and nothing I measured moved at ordinary text size. The filter panel now shows how to close it, the small arrow is ink, and the milestone's tag no longer covers the words. The design library's change agrees with the frozen plan, except one number that is already corrected; three small gaps don't block.

Pictures are in scratch/dr34/out31/.

## The three points

**B1, the filter panel: mended** (checklist 15 and 11; L-0196).
- **The close button** is 44 by 44 px, in the panel's top right corner. It stays at the same spot while the panel scrolls, and nothing covers it.
- **It works:** a tap closes the panel and the focus goes back to the filter button. I tried this at 440, 390 and 360, light and dark, with the panel scrolled to its end.
- **The heading looks right on two lines.** "Show on the map and in the / list" ends 25 px before the button at every width, and stays clear of it at 135% text too. The second line holds one word, "list". That is a matter of taste, not a fault.
- **While it scrolls,** the first line has a solid ground, so the rows pass under it and don't show through. The last line of the panel can be reached at all three widths.
- **Pictures:** K-panel.png (all six), K-head.png (close up), K-mid.png (scrolled, at the end, and at 135%)

**B2, the small arrow: mended** (AC4).
- It is now the same ink as the filter's icon: `rgb(28,29,33)` in light, `rgb(242,242,247)` in dark.
- The locked icon check passes. The arrow's lowest reading is 7.15 to 1 in light and 5.98 in dark; before, it was 1.68 and 2.05.
- **Picture:** K-row.png (bottom row)

**B3, the milestone's tag: mended** (AC6, AC4).
- The tag, "main" and the lanes now stay where they are, and the row grows downwards.
- How far the tag reached over the checking line with no connection, before and now:

| Text size | 440, before | 440, now | 360, before | 360, now | Card's height now, 440 / 360 |
|---|---|---|---|---|---|
| 100% | 0 px | 0 px | 0 px | 0 px | 344 / 344 |
| 115% | 4 px | 0 px | 4 px | 0 px | 348 / 348 |
| 125% | 10 px | 1 px | 27 px | 1 px | 353 / 370 |
| 135% | 14 px | 1 px | 33 px | 1 px | 357 / 376 |

- The 1 px left is the empty space above the letters; no letter is touched.
- **At ordinary size nothing moved.** The card, tag, its cross, "main", lanes, row, filter button and handle stand at the same places as at 5d22d34b, at 440 and 360, at rest and while checking.
- **Pictures:** K-row.png (135% on top and in the middle, ordinary size below)

## The design library (7701bc95, and MapFilter's line in 51b10f3b)
It covers every element the frozen plan names. MapFilter's line says what I saw: the panel covers its button, and its first line stays and carries the close button.

**One wrong number, already corrected.** In 7701bc95, BranchMap says a top lane's name stands 12 under its line. L-0179 made that 16. The current head of orch/P-005-next, 187fd25f, corrects it to 16.

**Non-blocking, for the library's owner:**
- **N1.** The words for a map that can't be drawn (AC8: "Can't show the map. The list below still works.", and "The filter is off.") are in none of its pages. ProjectStates or MapCard would be the place.
- **N2.** MapCard doesn't say that a project with three rows of lanes or fewer has its map 28 px lower (AC4).
- **N3.** TopPills doesn't mention the solid strip behind the top row on a page with no map (AC3). MapFold says it only for the folded map.

## Not checked
- A real iPhone. Chromium stood in for it, and larger text was simulated by scaling text only.
- The real list this time; I used the sample project.
- Other locked checks and the desk tests at 13a48271. I ran only the icon check there.
- The library's previews. Its README says they still show the look before S-031.

## Open questions
None.

I changed nothing in any repository, and my browser runs are ended. My scratch is scratch/dr34 and can be deleted once the pictures are filed.
