Items 1, 3 and 4 are fixed and committed as ed4e1bdb on `build/builder/S-027-jumps`, on top of c6d05bf1 (not pushed). **Item 2, the design library, is not committed: it is a ready patch for the orchestrator to land.** All 19 locked jumps and Now tests pass, twice each.

## Not done, or needs someone else
- **The design library isn't in my lane.** `governance/SURFACES.md` gives `docs/design/library/**` to the orchestrator. S-027 does list it under "Areas touched", but the same section leaves "the library" to its owner in SURFACES.md. I tried it on a throwaway commit under my name, and `surface_guard.py` refuses it: "outside the surface of 'builder' (owned by orchestrator)".
  - **The patch:** /tmp/claude-0/s/833008158648/scratchpad/S-027-library.patch. Run `git apply` on it and commit as `orchestrator`. It applies cleanly on ed4e1bdb.
  - **What it changes:** the RoundButton and FixedCentre READMEs now describe landing on Now. The button reads "Go to now" in every preview that draws it: RoundButton, DeskHome and TabBar. `source/comps.py` changes with them.
  - **How I checked it:** I ran the library's own generator, and its output matches the patched files exactly. I found no test that checks these cards.
  - **Left to you:** the library's version number and the change entry at the top of its README.
- **The other Builder's branch has moved on** to at least 26e0f9b0. I built on c6d05bf1, as merged, and have not tested with the later commits.
- **Still unproven on a real iPhone**, the status-bar tap included.

## What changed
1. **Scrolls:** while a landing waits, any scroll of the page now counts as the owner's. The exceptions are the desk's own scrolls and one the browser makes because the page's height changed.
   - **In Chromium, with the list held back:** a scripted 180-point move, a jump to the top and a smooth scroll each kept the owner's place. With no scroll, or with the page only growing or shrinking, the row still took the pointer.
   - **Known limit:** a single instant jump in the very frame where the page's height changes is taken for the browser's. The next scroll counts.
2. **Design library:** as above.
3. **Filter:** when a jump takes the map's filter off, the row says "The map's filter is off now: it hid this row." The line goes once the owner filters again.
4. **Shared commits:** the tapped step is named first on a shared row, and it is the one named when the whole list lacks the commit. An address opened without a tap, such as after a reload, can't know which step was meant, so it still names the first.

## Results, run one file at a time
| File | Result |
|---|---|
| s027-now (locked) | 4 of 4, twice |
| s027-jumps (locked) | 15 of 15, twice |
| `tests/desk/s027-jumps.test.mjs` | 19 of 19; the three new tests fail on the old code |
| desk: s027-loading, s027-count, s020-rows-2, -page-2, -shell, -needs, -map, -ahead-map, -home | 154 passed, 0 failed |
| `build.mjs`; `surface_guard.py diff` on ed4e1bdb | pass |

I did not rerun the full desk suite or the S-025 runner on this commit. Both should run on the joined tree.

**Files touched:** `src/public/timeline.js`, `src/lib/tl-page.js` with its built copy, and `tests/desk/s027-jumps.test.mjs`. My scratch folder is deleted; the worktree and the patch stay.

**Question for you:** will the orchestrator land the library patch with this release? S-027 line 104 calls for it.
