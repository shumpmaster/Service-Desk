Verdict: FAIL
Outcome: My three points on s031-glass-casings are mended, and so are the six small ones. The slower clocks and the other mends let nothing through that the old checks caught. The one new check, for "Can't read since…", is what fails: at 360 px it asks for words the page rightly shortens, so a right build turns red. It also leaves two frozen promises about that line unheld. All three points are small and concern that one line.

Base path: scratch/ca31/, commit 10af8b75. I read only and ran nothing. I had no Git, so I compared with the 25fcb7e9 text I read last time. For the page I read src/public in join37, and in bu41, which holds what looks like S-031's build. "Checking" is tests/acceptance/S-031/s031-checking.test.mjs.

## Must fix

**1. At 360 px the line is held to its long form (Checking:80-82).**
- The case opens at 360 by 640 and asks for exactly "Can't read since <time> · tap for what to do".
- specs/S-020.md:442 (AC16) gives "Can't read since <time>" as the short form, and :443 (AC17) allows each component its short form below 380 points. L-0195 points to that AC16 and changes no criterion.
- The page already does this: it writes both forms (src/public/lib/tl-ahead.js:219-220, :243-247) and shows the short one up to 379 px (timeline.css:839 in join37, :918 in bu41). So a right build is red here.
- The proof hides it, because the stand-in writes the long form at every width (s031-standin.mjs:155).
- Mend: hold the long form at 390 px and the short one at 360 px. Make the stand-in shorten too.

**2. Nothing taps the line while it says "tap for what to do".**
- specs/S-031.md:113 says the line, tapped, still opens About this project. The only check that taps it does so at rest (s031-map.test.mjs:53).
- A desk whose line is plain text in this state passes. The stand-in's "right" desk is one: its line is a bare `<p>` (s031-standin.mjs:156). The page's is a link (tl-ahead.js:245).
- Mend: tap the line in this case and expect the sheet. Make the stand-in's line open it.

**3. The new sentence and its red dot are not measured on the glass.**
- specs/S-031.md:236 has s031-glass-foot read "every sentence the row at the foot can hold, and its dot". :140 gives the failed dot a ring.
- s031-glass-foot.test.mjs:13-21 never brings up "Can't read since…". Checking:83 looks only at the dot's fill, in light only.
- So a desk with that line in red or grey, or the dot without its ring, passes.
- Mend: add this state to s031-glass-foot, light and dark, with the words in `text-1` and the dot's edge in `status-bad`.

## 1. My earlier points

- **Casings, all three mended:**
  - The plan's dashed lines may have 2.5 to 3 px (:34).
  - A code in ink inside its ring is passed over, and no more than six of them (:39, :45). A lane's name can't slip through, as it isn't in that ink.
  - A card-coloured outline is left out of the mark's size (:36-37).
  - By reading, the casing sizes I looked at in bu41 fit.
- **The six small ones, all mended:**
  - Rows are now counted at Now on both pages (s031-broken:23).
  - Two pictures' length is allowed on a fade (s031-fade:23-31).
  - An emptied name counts as gone (s031-map:32).
  - Faint marks with no filter on fail (s031-ink:23, :86).
  - A gate that isn't the owner's is held to `icon` (s031-ink:40, s031-glass-names:9).
  - The comment about the handle is right (Checking:24).

## 2. The other mends

- **First open's words after 30 s:** right by S-027 AC5, and nothing is lost. The old check waited for the same words, only not long enough. When the slow reading starts is S-027's to hold.
- **The bar back before the tab bar is tapped:** nothing is lost. If the buttons don't come back, it is an error. The 0.6 s itself is held in s031-fade.
- **Waiting until the page can scroll:** nothing is lost, and it is a little stricter. If the page never gets the room, it fails.
- **Slower clocks, cases one at a time:** nothing is lost. The same pictures are watched and the same limits hold.

## 3. What the stand-in still does its own way

- The long form at 360 px and a line that can't be tapped: must-fix 1 and 2.
- On a first open it drops "The connection is slow…" once the long words come (:155). The page says both (tl-page.js:1407-1408 in bu41). See can-wait 1.

## Can wait

1. **s031-lib.mjs:75** finds the line only among words that start within 72 px of the card's foot. specs/S-031.md:171 lets a first open's line grow as tall as it needs. The page's long words with the slow-connection words are about 130 characters. By my count that is three rows, but four would put them out of reach and turn a right build red. For that case, look at the whole card.
2. **Checking:52** counts only the long words. A desk that also says "Checking Service-Desk…" above the list, or says it there for the first 30 s, passes. The old check let it through too. Look once before the 30 s, and count every place.
3. **s031-fade:31** has no ceiling on the two pictures' allowance, which was my own suggestion. With pictures 100 ms apart, a fade of over half a second passes. Cap it at about 150 ms. `slowfade` still fails unless pictures come 260 ms apart.
4. **Checking:84** checks that the block and the line hold the same time, not that it is the time L-0093 names. Compare it with the last whole read.

Not checked: anything run, the faults still being tried, whether today's build passes, the real number of rows in can-wait 1, and whether bu41 is the build's latest state.

D-050: this is partly my own earlier work. I passed S-031's plan and have now reviewed these checks three times. The failed dot's ring at the foot (part of must-fix 3) was already unmeasured at 25fcb7e9, and I missed it then. Can-wait 2 was there too.

