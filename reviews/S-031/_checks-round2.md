Verdict: FAIL
Outcome: One file asks for more than the frozen words. s031-glass-casings would turn a right build red in three places, and the stand-in hides all three. It is a small mend. I found no other blocking point in the rest, L-0179 and AC8 included.

Base path: scratch/ca31/. Commit 25fcb7e9, read only; I ran nothing. "Casings" is tests/acceptance/S-031/s031-glass-casings.test.mjs.

## Must fix

**1. The plan's dashed lines are held to a 3 px casing (casings:34).**
- The line asks every dashed rect, path or line for exactly 3 px a side (6 in all, give or take 0.3). It also runs at "the plan below Now" (:27).
- There the line ahead and a gate's line are dashed too (src/public/timeline.css:889, :894; drawn at src/lib/tl-planmap.js:131, :148, :152).
- specs/S-031.md:101 gives 3 px only to names, "main", the chosen milestone's dashed edge and the blue arrow. Lines get 2.5, and the table (:135, :137) says only "casing" for these.
- The approved mockup cases a dashed lane at 2.5 px (docs/design/mockups/fading-buttons.html:169).
- So a build that gives these lines 2.5 px fails. The README doesn't warn of it, and the stand-in passes only because it gives every dashed shape 3 (s031-standin.mjs:86).
- Mend: hold only the chosen milestone's edge to 3, and accept 2.5 to 3 for the plan's dashed lines.

**2. The code inside a ring is held to a name's edge (casings:14, :39).**
- Every `text` in the drawing must have a 6 px stroke in the card's colour. That takes in the milestone's code inside its ring ("M2"), which is ink on the ring's own fill, with no stroke (timeline.css:902; tl-planmap.js:135).
- specs/S-031.md:102 says a word "either has a casing or is set in ink", and :138 names "names and captions", not codes.
- A build that leaves the code as it is fails. The stand-in strokes every text (s031-standin.mjs:51), so the proof can't show it.
- Mend: pass over a word in `text-1` that stands inside a ring. s031-glass-names already holds it to 4.5:1.

**3. A disc's card-coloured edge is counted as part of the mark (casings:36-37).**
- An icon's disc has a radius of 10.5 px and a 2.5 px outline in the card's own colour (timeline.css:710), so the check takes it as 11.75 and wants a casing of at least 13.95.
- A casing 2.5 px wider than the disc is 13. A person sees just what :101 asks for, and the check is red. The same goes for the dot at Now on the plan's map if it keeps its card-coloured outline (:893).
- Mend: leave an outline in the card's colour out of the mark's size.

## What you asked me to press on

- **Contrast, and what it leaves out:** nothing a person would see is hidden.
  - The four device pixels are for each word or mark, about 1 px in all.
  - The dots of "…" and "·" are left out only round themselves.
  - Rows painted right across are harsher than the plan's solid button, but its own sums allow for that (5.8 and 5.0).
  - The buttons' shadow over the top lane's name is read, from 1 px under the row.
- **The two top lanes' names at 360 and 390:** held (s031-map.test.mjs:33-38, :42). Letters may not overlap, both numbers must show where there is room, and the 22 px of L-0179 is allowed. S-030's 16 px limit (s030-lib.mjs:123) doesn't clash: by the checks' own note (s031-lib.mjs:23), its sample has three rows at most.
- **The pointer to the pixel:** right. AC1 says "to the pixel" and J2 says the places "as they are when shown". README:40 tells the Builder how to meet it.
- **AC8:** by reading, each promise has a check that can fail, except "a fault in the list itself", which the README owns. The three functions exist today and tl-page.js imports them already, so the seam adds nothing to the plan. One number needs a look: can-wait 1.
- **AC6's greyed map:** held for lanes, marks, filter, pill, height and the one line, with every picture watched. Folding while greyed is held in s031-glass-grey.test.mjs:19. Choosing a cut while greyed is held in S-030's s030-merges.test.mjs:40-43, once the panel is offered then.
- **The README's fixed names:** inside the plan.
- **The changed lines in S-028 and S-030:** as the plan names them.

## Can wait

1. **s031-broken.test.mjs:23-24:** the whole page's rows are counted at #717, the broken page's at Now, and the broken page must have 80% of them. The desk draws 20 rows at a time, a different 20 at each place. With no right desk to try it on, count both at the same address, or read the two counts on the joined desk before the build starts.
2. **s031-fade.test.mjs:31:** 380 ms is measured from the picture before the fade to the picture after it. On a busy machine with pictures 100 ms apart, a right quarter of a second can read over 400. Add the length of two pictures to the limit; `slowfade` (0.9 s) still fails.
3. **s031-map.test.mjs:32:** a name whose drawn words are empty, or have lost their number, while its `title` still holds "#732" stops the check with a TypeError instead of a finding. Treat an empty one as gone.
4. **s031-ink.mjs:14:** a mark or name drawn at under 90% is passed over without a word. Count those that no filter explains, and fail on them.
5. **s031-glass-names.test.mjs:9:** `points` holds every filled circle on the plan's map to `accent-text`, but a gate that isn't the owner's has its mark in `icon` (specs/S-031.md:135). The sample seems to show none. If one comes into sight, a right build fails.
6. **s031-checking.test.mjs:24:** the comment says the handle is tried there; only the filter is. Point to s031-glass-grey.

Not checked: anything run, the figures in the README's proof, and that each fault turns its check red. Points 1 to 3 come from reading today's drawing code and the stand-in. I also didn't confirm which lanes stand highest in the sample; the check's own setting guards that.

D-050: this is partly my own earlier work. I passed S-031's plan, with the 12 px that L-0179 corrected and without noticing that it gives no width for the casings of the plan map's lines, which is where point 1 comes from. I also failed an earlier version of these checks (8170312a). I can't say from here whether these three points already stood in it. If they did, I missed them.

