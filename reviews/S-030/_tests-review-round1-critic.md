Verdict: FAIL
Outcome: Change 1, the Needs you bar, is right. Change 2 loosens a frozen criterion: the check should ask for both, as it did before.

Paths are under scratch/ca30/ unless said.

**Must fix: subtest 5 has to ask for the row's place and the pointer on it**
- **What the frozen words say.** S-030 AC4 says "the row at the pointer stays where it is on the screen (S-027 AC2). It stays there too when a later read adds a row" (specs/S-030.md:29). It rests on S-027 AC2, "The row at the pointer stays there" (specs/S-027.md:34).
- **S-027's locked checks already settle what "there" means.** s027-set.test.mjs:57 fails with "the pointer moved off the gate", and s027-gaps.test.mjs:61 says "it stays at the pointer". So S-030's words add the place on the screen; they don't take the pointer away.
- **What now passes wrongly.** On a desk where the row keeps its place but the pointer slides to another row, the blue mark and the map's arrow leave the row the owner was reading. The next read may then hold the wrong row.
- **"The two can't both hold" is true only if the pointer must always be in the exact middle.** FixedCentre does put it in the middle of the list's window (docs/design/library/components/FixedCentre/README.md:5), but S-030 AC4 is the frozen rule for this one moment.
- **The Builder's mend does both, by reading.** In bu30, `hold` keeps the pointer's line where it was (bu30/src/public/timeline.js:1174; `keepCentre` in tl-map.js:715). The owner's scroll puts it back in the middle (:1640).
- **Fix:**
  1. Read `s.pointed()` again after the map grew. Ask for the same row (`c2.n === c1.n`) within 1 px of where it stood.
  2. Take out README:37, which says another row may then be at the pointer.
  3. Make the stand-in's right desk hold the pointer too. It scrolls the row back and leaves the pointer alone (s030-standin.mjs:61).
  4. Add a fault where the row stays and the pointer slides. `rowjumps` doesn't show that.

**Change 1, the bar: right, and stricter**
- It is found by its accessible name, as S-028's checks find it, and must be reachable over about 44 by 120 px, S-028's own figure (s030-room.test.mjs:27-29).
- The old check only looked for the words "Needs you" on something floating or bar-like.
- The README says plainly that this part has a right desk only where S-028 is built.

**Can wait**
1. After the map grew, add one short scroll by the owner, then check that the pointer is back in the middle of the list's window. Otherwise a desk that never lets it go would pass.
2. S-031's locked check for the fourth row of lanes already follows the row at the pointer (ca31/tests/acceptance/S-031/s031-map.test.mjs:89), so it agrees with asking for both. Its middle-of-the-window check (:80) doesn't look after a later read, so the mend doesn't break it there. S-031's README ("in every state") should name this exception.

**Not checked:** I ran nothing, so neither the mend nor the Check author's runs are confirmed. I have no Git: I compared with an older copy of the test in ca31, not with 0bc02314 itself.

**D-050 flag:** I passed S-030's plan (draft 4), whose AC4 words are the ones read two ways here. I didn't notice that they leave the pointer's own place unsaid when the map grows.

