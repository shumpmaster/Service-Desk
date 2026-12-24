Verdict: PASS
Outcome: The plan ahead now stays on the page, greyed, while a new commit is read. The wish sheet stays open with the typed words and the keyboard still in it. The core screens hold through the changed redraw, and where a line goes out above, they now do better than #617.

I judged 4164d901 over 92e7787f in Chromium, using my own copies. I have not opened the draft text. Nothing blocks.

**F1, F2 and F4 (sample world, no ready-made list, new commit held then let go)**

| Step | #617 (92e7787f) | This branch (4164d901) |
|---|---|---|
| F1, reading at the Launch gate, 390 light and 360 dark | Ahead goes; the page moved from 5372 to 4665 (my #617 run) | The gate stays at 480 px before, during and after. Ahead's text length is the same throughout. |
| F2, typing in "Ask for something to become a milestone" | The sheet closes, then comes back holding only "A half", focus on the page body | The sheet stays open and the page still. "A half written wish" was typed straight through; the caret is right and the focus stays in the box. |
| "Change the order", one row moved | not run | The sheet, the new order and the focus on "down" all stay |
| F4, focus on a list row | Lost when the new list lands | Kept while grey and after landing |
| F4, focus on a "Waits on you here" card and on a milestone in Ahead | Lost | Kept after landing. My wait never caught the grey in these two, so only the landing is shown. |

**The greyed plan**
- **Contrast (item 10):** 50 texts in Ahead. The lowest is 4.67 in light and 4.86 in dark; none is under 4.5.
- **What greys:** headings, milestone names, rings, the gate's wash and edge, and "Your next gate". The words do not change.
- **Buttons:** "Change the order" and "Ask for…" keep their full look. That is right, since both still work.
- **Reads that keep failing:** Ahead stays. Each state tag and the gate add "as last read", under "Can't read since 12:02 pm". On #617 the plan is gone at that point. When reads work again, the words go.

**A gate just ruled**
- While the read was held, the grey gate said "Yours · open: May it launch?" with no gold wash. After failed tries it added "as last read", and the counts became "11+" and "10+".
- I could not get home's count to drop first in the browser: it stayed at 11 while the read was held. That order is shown only by the branch's own test, which I ran (`tests/desk/s027-ahead.test.mjs`, 10 of 10 pass). I take the mismatch as accepted, as you state; I have not seen a ruling for it.

**Core screens (busiest made-up Waiting board, both sides)**

Waiting holds its board still during a drag or under an open sheet (AC95), so real cards do not leave then. I therefore planted four extra lines above the target, at different depths, and let the desk's own redraw take them out.

| Case | #617 | This branch |
|---|---|---|
| Card carried, by finger and by mouse | Stays lifted, but slips 94 px up from the finger | Stays lifted at exactly the same spot; dropped on Done, it lands there |
| Typing in a sheet's box, 360 dark and 414 light | Focus lost, sheet thrown to its top, further typing lost | Words, caret and focus kept; typing goes on mid-word |
| Scroll inside the sheet | Goes to 0 | Kept: 637 and 563, as before the lines were planted |
| Open fold in the sheet | Kept | Kept |
| Board with no hold, four real cards leaving | not run | Two open folds, the strip's sideways scroll and the focused card's link all kept |

There were no page errors in the runs where I counted them. The sheets do not scroll sideways at 360 or 414.

**Non-blocking**
- **N1 (item 14, one meaning per colour):** while the plan is grey, the first milestone's tag "In progress · waits on you" keeps its amber, although the ring beside it and the gate below lose theirs. It is readable, and the "Checking Service-Desk…" line stands on the page, so this is a follow-up: grey the tag too, or say why it stays.
- **N2 (item 4, quiet is honest):** once the tries have failed, the plan goes back to full colour, with a blue "Your next gate" and a gold gate. Only the words "as last read" mark it as old. The words are enough to pass, but the plan looks more current after a failure than during the check. Worth settling with N1.
- **F3:** still there, and comes with the taller map as you say. The same shorter map box shows after failed reads on #617 too, so it is not from this change.

**Not checked**
- Ahead at 414 px, or measured for sideways scroll. The 360 px screenshots show none.
- Reduced motion. By reading, the change adds no movement.
- A real iPhone or VoiceOver.
- The full suites. I ran only the one test file.

**Open questions:** none for the owner from this change.

I changed nothing in the repository. My browser runs have ended. My scratch copy, scripts and screenshots remain in /tmp/claude-0/s/833008158648/scratchpad/dr30 and can be deleted.

