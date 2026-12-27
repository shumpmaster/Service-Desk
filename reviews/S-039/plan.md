Verdict: PASS
Outcome: S-039 draft 2 (52ec4bb7) passes. Its two must-fix points are mended, and five small wordings were taken in after it (6a26cb3a).

S-039 draft 2 (52ec4bb7), second round, against S-035's code (d1733ebf). Both must-fix points are mended, and I found no new one. I read only and ran nothing.

## Your points

**1. The order of the calls (your ruling, b): mended.** The second cause is named (:46) and matches the code: the comparison goes first in its own call (src/lib/scheduler.js:2790), and a lost answer there doesn't end the cycle (:1296).

**2. Which rule wins: mended.** AC1 says what greys a confirmed list, what doesn't, and that this comes before the measure (:16-18). J1 keeps `sure` and `sureOf` as they are and lists the session-file case (:29-30). The greying still works with `sure` left true: src/lib/tl-page.js:512-519 greys from the unread parts alone, with the words "Checking …".

**3. The two allowances can be judged and break no approved line.**
- **1 second for the end of the grey.** The signal, GitHub's delays and "middle of five" are all stated. By my count, one more call costs about 0.4 to 0.8 s: 170 ms on the line plus 200 to 600 ms at GitHub. So it's reachable, but not generous. The plan says it isn't measured. If it fails, the figure goes back to you and isn't stretched quietly.
- **35 seconds for "Can't read since".** With both answers held, the first call is given up at 30 s and the desk's own at 60 s. That is 30 s later than the other page, as the trace suggests.
  - The "slow" words stay up between the two, because a call that is given up doesn't reset that clock (scheduler.js:1092-1101). So :20's last sentence is true.
  - S-020:442 gives no time for these words. S-025:47 says from the third failure, and that still holds.

**4. The mends can be made without scheduler.js and tl-map.js.**
- **The grey:** `whole`, the list's key and the rebuild are all in timeline.js (:526-560, :754-761). So the builder can tell there which parts a rebuild is for.
- **The start of the grey:** what redraws the page before the calls end isn't tied to the ready-made list, as far as I read. So the half second should hold.
- **The wash:** the whole page's drawing is turned into elements in timeline.js (:84, :2131), before the redraw compares it with the screen. The mark can be put on there.

**5. The question's words: true, with nothing left out that would mislead.** Two short additions would make them fuller (points 1 and 2 below).

## Lesser points

1. **"It greys briefly"** (:73) is true on a working connection. Suggested addition: "On a slow or lost connection it stays grey longer, and says why."
2. **Say which pages it is about** (:73). Suggested: "Today a page opened from a ready-made list can look current…" As written, it reads as if every open page did this.
3. **AC2: name one trap for the builder.** The page's own drawing already marks the row an address opened (src/lib/tl-page.js:1476, :1505). After a scroll away from it, a redraw that changes only words puts the wash back on that old row. So the mark carried must replace that one, not join it. "Never stands on two rows" (:26) would catch it, if the check opens the page at a step's address, scrolls away and then waits for such a redraw. Name that case.
4. **:49 says "AC1's last point".** It's now the third (:17).
5. **35 seconds:** say it is counted from when the other page says it, on the same push with the same answers held. That's the sense of :18, but this line will be read alone.

## Not checked
The 1 second and 35 seconds in a real run; the Git claims (1,376 commits, ten sprints, 68e3865d); whether every locked test stays green.

## D-050 flag
This round judges mends to my own round 1 points. Round 1 also missed the addressed row's own mark (lesser 3). I passed S-027's and S-031's plans, where the first fault went unseen.
