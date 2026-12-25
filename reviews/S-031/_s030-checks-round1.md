Verdict: FAIL
Outcome: One point blocks, in the fourth reading (the two names that share room). The check now lets the lower lane's title be cut for the top lane's title, not only for its number. The old check caught that, and I found nothing else that does. The other three readings stand. "At least 6 words on a tint" is still counted, but the count no longer proves what it was for. The mend is small and touches only s030-names.test.mjs.

Base path: scratch/join37/tests/acceptance/S-030/. "Names" is s030-names.test.mjs, "Lib" is s030-lib.mjs. I read only and ran nothing.

## Must fix

**1. Nothing holds who gives way (Names:11-12, :21, :27).**
- **The rule:** L-0197 says "The lower title gives up only what the top lane's number needs." S-031 AC4 says the same from the other side: the top lane's title is shortened first, clear of the names below.
- **What the check asks:** #711 may be shortened whenever 24 px or less is free at its right (`tight`). The new check at :27 also looks only at free space. Neither asks what fills that space.
- **What passes:** the top lane keeps its whole title and #711 reads "Bet… #711". Both numbers are there and no space is free, so every line is green. The old check asked for #711's whole title, so it failed this map.
- **Nowhere else:** s031-map.test.mjs:31-37 holds that the letters stay apart and that the numbers show, not whose title is cut.
- **A second way through:** `room` also counts a lane's end, and any level line within 22 px of the name's foot will do. So a map that cuts #711 at a lane's end, with no neighbour near, passes too. The old check failed that as well.
- **Mend:** where a second-row title is shortened, and nothing of its own row or the view's edge is in its way, the name at its right must be the top lane's, showing its number and no letter of its title. Prove it with a fault where the top lane keeps its title and the lower one is cut.
- **A right build should pass:** bu41's `placeLabels` frees only the number's width (src/public/lib/tl-map.js:893-909).

## The other three readings

- **The top lane's name, up to 22 px under its line (Lib:117): sound.** It applies only to the topmost row, and only where that row runs behind the buttons. Rows are 40 px apart, so a name can't be taken for the next lane's.
- **A lane behind the buttons left out (Names:39-43): sound.**
  - Only its level stretch is left out, and only while the buttons show. Its curve is read once it comes out from under them, with at least 10 looks.
  - Its colour, width and solidity are still held for every line (:36).
- **A name read against its casing (Names:57-63, Lib:68): sound, with one gap.** A missing or thin casing is seen, as the ground is read 2 px round each letter. The gap is can-wait 1.

## Is the purpose of "at least 6 words on a tint" kept?

Only partly.
- **Before:** a word counted when its ground differed from the bare card.
- **Now:** it counts when the ground outside its casing differs from the casing by more than 6 (:62). The casing is solid and the card is glass, so bare glass can differ that much too. By my sum, light glass over the page's plain ground is about 7 from white in its middle. Dark glass near its brighter corner is further off than that.
- **So** six words on bare glass could meet the count with none on a tint. The three grounds don't help, as the glass varies by itself.
- **Not blocking:** every word is still read wherever it stands. It is the proof of the setting that is lost.
- **Mend:** count a word as on a tint when its surroundings are clearly bluer than the casing, for example blue minus red at least 15 higher. By my sum the window's tint gives 25 or more, bare glass under 10.

## Can wait (best done in the same pass)

1. **Names:59-61: a name too faint to see is skipped.** A point counts as a letter only when it changes by more than 40, and a word with fewer than 4 readings is passed over. A title drawn in very pale grey, or at about 15%, is never judged. The old check failed it. s031-glass-names (:16) and s031-ink (:23) still catch both, so no wrong desk gets through the whole set. Mend: a word well inside the view and clear of the buttons, with no letters found, is an error.
2. **Names:27: a title dropped whole is not looked at,** as only names ending in "…" are. In the upper two rows, one that shows its number alone with plenty of room beside it passes, unless it is the lane being visited.
3. **The tint count,** as above.

Not checked: anything run, including the three green files you name; the exact colours of the glass on the screen, which are my own sums; whether these files' old faults still turn red; s030-room and s030-switches, which use the same Lib.

D-050: this is partly my own earlier work. I passed S-030's and S-031's plans. S-031's plan said only one line of these files would change, and I did not catch that.

