Verdict: PASS
Outcome: The corrected line still asks what AC10 and the test's title ask, it is no weaker, and L-0203 covers what I found changed. This is for commit 9723e8c2, tests/acceptance/S-027/s027-jumps.test.mjs:152 and the README note at :139.

I read only and ran nothing. For the old line I used the copy in bu41, as I had no diff.

**1. It asks the same.** AC10 (specs/S-027.md:79) says a step newer than the list has its own card open at once, and its row takes the pointer when the list has it.
- Line 151 still holds the first half. A card that can be seen must be up within 4 seconds and name "Sample Build gate". `o.dialog` reads only a visible sheet (s027-phone.mjs:93).
- The end of line 152 still holds the second half, with the same judge.
- The changed part is only how the test closes the card in between. It now taps the first Close a person can see, not the first in the page's markup.

**2. It is no weaker.**
- **The card is missing, closed or hidden:** line 151 fails before the tap is reached, as before.
- **The card is there, but its Close is missing or hidden:** no visible button is found, so the tap runs out of time and fails, as before.
- **The first Close in the page is visible:** both lines tap the same button.
- So the result differs only where a hidden Close comes first in the page. There the old line failed a page that did nothing wrong. That fits your runs (red 5 of 5 on S-032's build, green on main) and the two hidden sheets you saw.

**3. The licence fits.**
- L-0203 names this file and line, and allows it to look for "the Close button the reader can see, as its neighbour at :70 does". The new line uses the same words as :70.
- Its condition was that browser runs first confirm hidden panels as the cause. By your report they did.
- The README is in its scope too.
- L-0203 reads the owner's "I do accept" as a yes to both halves, and says the pull request must name both. Make sure it does.

**Can wait**
- Lines 99 and 105 still tap the first Close in the markup, hidden or not. L-0203 doesn't cover them, so leaving them was right. If S-032's page ever puts hidden sheets first there too, they will go red for the same reason and need their own licence.
- For the same reason the README's "as elsewhere in that file" is true of :70 only, not of every Close there.

Not checked: the runs, which are as you reported them; and that nothing else in the commit changed, which needs its diff.

D-050: I passed S-027's plan and earlier S-027 checks, and S-032's checks, so this is partly my own earlier work. I had not noticed that this line would meet S-032's hidden sheets.

