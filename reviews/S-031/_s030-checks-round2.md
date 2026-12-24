Verdict: PASS
Outcome: S-030's two mended files, s030-lib.mjs and s030-names.test.mjs, can stand under L-0197. My blocking point is closed, and so are the three can-waits. In this change I found nothing that lets a wrong map through that matters, or that would fail a right build. This verdict covers both files, with my last review for the parts not changed since.

Base path: scratch/join37/tests/acceptance/S-030/. Lines are s030-names.test.mjs. I read only and ran nothing.

## Blocking
None.

## The blocking point: closed (:14-21, :35-36)
- **Who gives way is now held.** A second-row title may be cut for the top lane only when that lane shows its number and no letter of its title (:20). "Bet… #711" beside a whole top title now fails.
- **How much is held too.** More than 24 px free beside a cut title fails (:19), so the lower title can't give up much more than the number needs.
- **A cut at a lane's end** no longer excuses a second-row title. It excuses only the top lane's own (:16-17).
- **The top lane** can't sit at its number alone with room beside it, as its name is now judged as well (:17).
- #712's title must still be whole (:30).

## The three can-waits: closed
1. **A name too faint to see** is now an error by itself when it stands well inside the view and clear of the buttons (:70, :74).
2. **A title dropped whole** is now looked at like a cut one (:36).
3. **"At least 6 words on a tint"** now counts only words whose surroundings are clearly blue: blue at least 17 above red (:71). By my sums bare glass stays under 10 and the tints reach 25 or more. So the purpose of that count is kept again.

## Can wait
1. **:36** passes over a title that lost only its last letter: "Beta sample branc…" is as long as the whole title, 18 characters. The old check failed that. It gains a map no room, so it is an unlikely fault. Skipping only titles that are whole, or cut at 19 letters or more, would close it.
2. **:18** also lets a second-row title give way to the blue arrow. L-0197 names only the top lane's number. It is harmless in this sample as far as I can read.

Not checked: anything run. The green runs and the red faults are the author's report as you gave it. I also took from the file's own comment (:30) that #711 and #722 stand in the upper two rows. If the sample ever moves them down, their cuts are no longer judged at :36.

D-050: this is partly my own earlier work. I passed S-030's and S-031's plans, and I proposed these mends.

