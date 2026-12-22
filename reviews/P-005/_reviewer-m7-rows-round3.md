Verdict: FAIL
Outcome: What you asked to be fixed is fixed, but the new "a sheet closes back to its event" can land on an event the owner can't see, because its fold stays shut.

Reviewed: build/builder/S-020-rows, d775ce45..3cb38ad5. I did not read the Builder's summary or repeat the desk suite. There is no PR body in this range.

## Blocking

**B4. An event's fold can stay shut when the page means it to be open (AC48 at specs/S-020.md:445, J13 at :717: "an event at the pointer").**

Path, in Chromium on the real records, with commit `9014417d` in milestone 3.1:
1. Open the event from home. It is visible at the pointer.
2. Tap the waiting card P-004-dor-fail-1. Its sheet opens.
3. Reload, then Close.
4. The address is the event's again, but its milestone is shut and the event is hidden. Other rows sit at the pointer, and the map still shows 3.1 as selected. A minute later it is the same.

Without the reload, Close works. Reloading the event page itself also brings the event back.

**Cause:** the page's redraw never changes `open` on a fold already on screen (`morphNode`, src/public/sandbox.js:186 and :191). So `data-drawn` says "open" while the fold is shut. The handler at src/public/timeline.js:941 then trusts `data-drawn`.

Three effects:
- **New this round:** the path above. At d775ce45 the sheet closed to the project page instead.
- **New this round:** going from an event's page to its project page leaves the fold open with nothing inside. It takes two taps to see its rows. At d775ce45 it kept its rows, though only because of the over-long list that is now fixed.
- **Already there at d775ce45, and missed in my round 2:** going straight from the project page to the address of an event in a shut fold also hides the event. No link on the project page does this today, but M8's "Show on timeline" probably will.

**Suggested fix:** when the redraw changes how the page draws a fold (`data-drawn`), set its `open` to match; otherwise leave the owner's state alone. The test needs the real `morphNode`. The current tests did not catch this.

## What you asked me to check

| Check | Result |
|---|---|
| My r2a.mjs probe | Fixed. The list is not called known after failed records, a list cut short, or later failed polls. Read whole, the new question waits |
| Portfolio, same path | Right. A list cut short is not called known. I handed in the file dates, because the desk reads none for the portfolio |
| Silent where it should speak | No. With pull requests and checks changing at every poll, a question taken away was called not found at once. That held while later polls or record reads failed |
| Owner's tap or the page's own opening | Right when the fold is freshly drawn. The event page drew 22 rows and stayed there. Close held for a minute, and reopen worked. Moving between pages of one project fails (B4) |
| "Earlier here: N more events" | Right on the real Service-Desk and Model-Lab lists, over about 270 openings: no row lost or doubled, counts always add up, at most 43 rows with one fold opened. The row is 44 px high and nothing jumps on a tap |
| Reload against a new opening | Right. A reload kept 115 rows and both open folds, 13 px off. The new-opening case rests on the Builder's test |
| Close address of a sheet | The address is right, after a reload too, but see B4 |
| Address not found | Right for a question and an event. The page opens at the top with the line in view, and the next visit returns to the kept place |
| Undo of the map's rule | **No test notices.** See N10 |

N6, N7 and N9 are closed. N8's address is right, but its landing is B4. Both of the Design reviewer's findings are fixed on the paths I ran. I tested an event of 18 Nov in fold 3.1, not their exact 12 Nov one.

## Not blocking

- **N10. The map's rule is untested (src/lib/tl-map.js:857).** I put back the old rule, then removed the rule altogether. All 55 tests in `s020-rows-2` and the four map files passed both times. The rule itself reads right.
- **N11. "Earlier here" can do nothing when tapped (src/lib/tl-page.js:107).** Pages are counted from the fold's newest row, even where the list already shows more of it. With 8 pages of the list loaded and fold 3.3 opened, 61 of its 146 rows show and the first two taps add none. With 20 pages loaded, four taps add none. Counting from the rows already drawn would fix it.

## What I ran
- **Tests:** `s020-rows` and `s020-rows-2`, 38 of 38 passed.
- **Checks:** surface guard OK, scope OK, build PASS.
- **Not rerun:** the locked tests.
- **Probes:** r2a.mjs, plus new ones for the scheduler, the real event lists and the browser. They are in `/tmp/claude-0/s/833008158648/scratchpad/rv6-tmp`. `r3live5.mjs` shows B4, and `r3-hidden.png` there is the screen after Close.
- **Harness note:** its fake clock hides from the page that it was reloaded. I supplied that fact in the reload checks, so anyone reusing the harness needs to do the same.
- **Clean-up:** my worktree is removed and no repository file changed. Nothing here came from memory.

## Open question
- **Portfolio dates:** `desk.portfolio()` gives no file dates (src/lib/scheduler.js:2088). In my probe a portfolio question therefore left the project "still being read" and never showed as waiting. This is outside this diff. Should it join the portfolio item set for after M7?

