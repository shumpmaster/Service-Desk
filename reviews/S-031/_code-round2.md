Verdict: PASS
Outcome: Both points are mended, and I found nothing new wrong in the change. The four locked-check parts I left open still need their green run.

**What this covers.** Only c4e54043 on build/builder/S-031, over 5d22d34b. With it, the FAIL I gave on 5d22d34b is answered.

**What held**
- **B1, the failure said twice.** While a ready-made list stays grey because its pull requests can't be read, only the card's row says so. On a list the desk read itself, the line above the list still says some may be missing. A project that can't be read at all keeps its own block. The new desk test counts the sentence in the first two cases, and expects it once in each.
- **"The filter is off."** When the map first fails as the pointer reaches another phase, the whole list is drawn again in the same step.
  - I tried it in a browser with "Only what was merged" on. The list went from 3 rows to 23 in the same picture in which the words appeared. No picture showed the words over a filtered list.
  - The card kept its height, and the same row stayed at the pointer.
  - The map was tried twice, and not again in the next second and a half, so it doesn't loop.
  - With no filter on, only the card is replaced and those words aren't said.
- **The join sum and the copies.** The join check passes with the new sum (app.js 8edd451f2bf1). The two copies of the library code are the same.
- **Edges.** The ownership check is OK. Only the two mends, the sum and the new test changed.

**Is a browser run enough for the filter mend?** Yes, to accept it: the Builder's run and mine were made separately, and the fault is rare. But no test holds it, so a later change could undo it unseen. The locked checks cover a filter dropped at an ordinary redraw, not this path.

**Small point, not blocking.** I suggest one more part in s031-broken while its author has it open. The sample desk's events are all in one phase, so this is how I reached the fault:
1. Put a filter on, then break `mapNode`.
2. Set the phase pill's `data-phase` to another phase, and scroll a few px.
3. Expect the words and every row in the same picture.

**What I ran** (in a scratch copy, since deleted)
- Six desk test files, one at a time, all pass: s031-map, s027-pulls, s020-live-gaps, s020-map, s030-lanes and s020-rows-2.
- The join check, the comparison of the two copies, and the ownership check.
- One short run in one browser, for the filter.

**What I did not check**
- The four locked parts still open: the first open in s031-checking, and the three "from the first draw" parts of s031-broken.
- The glass and contrast files, s031-map's and s031-screens' locked checks, the full desk run, Safari, an iPhone, and VoiceOver.

**Open questions:** none.

