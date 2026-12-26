Verdict: PASS
Outcome: The seven changed tests hold both halves, and nothing they held before is weakened or lost. They are fit to join once the owner says yes. But that question must name AC4's own words, because L-0217 changes more than "the row may move".

I judged this by reading da2c875b's files in scratch/ca34o/ against the old text in ca34. I ran nothing, so the green and the two reds are the author's. I had no Git, so I did not confirm that only these seven changed.

**Before it joins: what the owner is asked**

L-0217 says "No criterion changes". I don't think that holds. The order is written in two frozen places:
- **S-034 AC4** (specs/S-034.md): a pull request whose time isn't read is listed "after those of its rank that have a time".
- **S-028 AC4** (specs/S-028.md:47): the panel shows its cards "in S-020 AC18's order".

With a list left open, #840 has no time and now stands ahead of #841, which has one, for as long as the list stays open. Test s034-since 14 now asks for exactly that. I think it is the right behaviour, but it narrows approved words.

So ask the owner for that in plain words: "While the list is open, cards keep their places, even if a new waiting time would put one higher. The right order comes the next time you open it." Correct L-0217's last sentence too. If the answer is no, both the tests and the mend go.

**Your questions**

1. *Does each test hold both halves?* Yes, all seven.

| Test | List open: no move | Opened again: right order |
| --- | --- | --- |
| s034-since 14, 15, 16 | :68, the whole list | :69, the whole list |
| s034-since 18 | :77, several reads after the time landed | :77 |
| s034-phone 1 | :53 and :55, Needs you and the panel | :53 and :56 |
| s034-phone 2 | :61 | :61 |
| s028-cards 6 | :39 | :48, all ten steps |

   Each also proves its own setting: the list was seen before the times were in, and the times did land. So none can pass by missing the moment.

2. *Is anything weakened or lost?* No.
   - The refusal tests keep the count of 9, the clean words, no "waiting" line on #840, a line on every other row, and all four screens. The order is now checked for the whole list, not only the last place.
   - Test 18 keeps the 15 minutes.
   - The phone tests keep the card's height, the empty place, the edges, the "12 things" line and the release's own row.
   - `S034_ORDER` is off unless it is set. Even when set, it can only turn a test red.

3. *Can a wrong desk pass?* Not one that moves a card when a time lands, or one that never re-orders. Three narrower ones could; see can-waits 1 to 3.

4. *Is more asked than the plan and L-0217 say?* No. "Opened again" is tried only by leaving and coming back, and by closing and opening the panel. Both are plain readings of "next opened".

5. *Does s028-cards 6 still hold all that S-028 meant it to?* Yes. Every measure is unchanged: surface, 14 px gaps, top line, title, body, code, thin line and numbers. S-020 AC18's order is still checked in full. They are now taken after the tab is opened a second time. The other Needs you tests in that file still open it directly.

**Can wait**

1. **The numbers on the cards while the order is held.** No locked test reads them then, so a desk could keep the places and number the cards by the new order. The Builder's own browser test does check it (bu46, tests/desk/browser/s034-order.mjs:92).
2. **"What stands first in sight stays still" (L-0217).** It is not in these seven. It is held by that same browser test, which `npm test` does not run (:7). The Reviewer should run it and report the result.
3. **A time that changes, as against one that first lands.** If a pull request goes back to draft and is made ready again between two reads, its card gets a new time while the list is open. L-0217 covers that too, but no test tries it with two cards. One case in the Builder's `heldOrder` test would do.
4. **The panel's twin of s028-cards 6** (:47-48, "panel") still expects the right order at its first opening. That holds only if #701's time is in before the panel opens. If it goes red on a slow machine, look there first.
5. **tests/acceptance/S-034/README.md is out of date.** It says the files are never edited once locked and that no other suite is changed. Add L-0217, the owner's words, the seven tests and `S034_ORDER`.

**Not checked:** I ran nothing and saw no pictures. I read only the ordering part of the mend, in bu46, and did not confirm that bu46 is e9756f4a.

**D-050 flag:** I passed S-034's plan and these checks in their first form. They then asked for the re-order under the owner's finger, and I did not see that it clashed with S-028 AC4. That miss was partly mine.
