Verdict: PASS
Outcome: Both blocking faults from round 1 are fixed, and I could not bring either back. There are four small follow-ups, none blocking. How a flick feels in Safari still needs a real iPhone.

## To try on a real iPhone
1. **Keep your place.** Open Service-Desk on a phone that has never opened it, or in a private tab. While the list is grey, scroll up and stop on a row. When the grey goes, that row should still be beside the blue pointer.
2. **Flick while it loads.** Flick up several times while the list is still grey. The page should glide normally and never leap to another part of the list. If a flick stops short, tell us roughly how often.
3. **Hold a finger still.** Rest your finger on the list until the grey goes, then drag. The row should stay under your finger.
4. **Read the count.** While it says "Checking", look for a plus sign beside the number, such as "6+", at the top and on the tab at the bottom.
5. **Look at the empty card at the top.** Does the soft grey bar look like something loading, or like something broken?
6. **Turn on larger text, then do 1 and 4 again.**
7. **Turn on airplane mode while the list is grey.** The page should say there is no connection, and Now should say "Can't check for anything newer".

---

I tested d01e8f03 in Chromium on sample data, not on an iPhone. The branch has since moved to a8cc3f6f. That adds only notes and records: `src/`, the design library and the S-027 spec are the same.

## Round 1's two measurements, repeated

**B1, the plus sign: fixed.** It stays on one line in every case.
- **Real page:** Service-Desk "6+" at 360, 375, 390, 393, 402 and 414 px.
- **Words swapped in, as in round 1:** the longest name with "1+" and "12+", and Service-Desk with "12+", at 360, 390, 402 and 414.

**B2, the row being read: fixed.** The same row stays at the pointer in all eight cases: wheel or scripted scroll, anchoring on or off, 0 or 3 newer pushes. Its top read 468 px on every frame. In round 1 it moved up to 2,419 px.

## Trying to break them

| Attempt | Result |
|---|---|
| Slow finger drag while records arrive, anchoring on and off | Ends within 1 px of the same drag with nothing arriving; no step over 4 px |
| One flick, and four in a row, while records arrive | No backward step or leap in any frame. Some glides ended early; see F1 |
| Finger held still while everything arrives, then dragged and lifted | Rows stay under the finger; nothing moves on lifting |
| A rolled-up row opened first | Row in place and still open |
| Earlier events loaded first, 17 newer joining | 0 px |
| A sheet open over the page while the list joins | 0 px once it is closed |
| Scrolled past Now, into Ahead | Ahead stays put |
| Text 1.3 times larger at 390, 3 newer | 0 px |
| Text 1.5 times larger at 360, dark, 3 newer | 1 px |
| Plus sign at 360, dark, text 1.3 and 1.5 times larger | "6+" and "13+" whole; the name is cut to "S…" or "P…" |

- I enlarged text by scaling the page's own font sizes. An iPhone's setting may behave differently.
- My first drag and flick tests never scrolled the page, so I threw them out and redid them with raw touch events.
- I did not test an open milestone fold myself. The project's new test covers one, but I did not run it.

## The soft grey bar
**It reads as loading, not as a fault.** It sits where the summary line will come, at about the length of a line of text, above a matching grey block. The page says "Checking" beside it, and it works in light and dark. With larger text it wraps to two lines, as the real line does.

The card stayed 172 px tall from the first greyed rows until after the grey went. That held for all three projects at 360, 390 and 414. At 1.5 times text it was 199 px before and after.

## Round 1's smaller points
- **N1, fixed:** with no connection or no stop record, Now says "Can't check for anything newer" and nothing spins.
- **N2, fixed:** "A deploy waiting for your approval has no row on the timeline, so this is Now." The 40-character code is gone.
- **N3, fixed in the code:** the spoken name now adds "so far, may be more". I did not catch such a row on screen.
- **N4, fixed:** rows say what each step asks, such as "Sample question one: may the sample go on?"
- **N5, fixed:** a typed address with a filter on now lands on its row and says the filter was taken off.
- **N6, done:** the library describes the plus sign, the "As of" line, the filed and filter lines and the steady card. It says they are not yet drawn as cards.

The new sentence "Can't read Service-Desk's pull requests since 12:00 pm, so it stays grey" appears when the read of merged pull requests is refused. My checks found no low contrast, no sideways scroll, no unnamed control and nothing too small to tap on the project-page screens I measured.

## What changed for the worse
Nothing blocking.

- **F1. A flick can stop short when records land during it** (AC2 is still met). With one flick, the page travelled 305 px while records arrived, against 569 and 674 px with nothing arriving. The place is not lost, but it may feel like a catch under the thumb. Four flicks in a row showed no clear loss.
- **F2. The loading shapes stay when checking cannot finish** (checklist item 3). With no connection or no stop record, the bar, the grey block and the "Checking" pill remain, though the page says it can't check. The block and pill did this before; the bar is new.
- **F3. The tab's count spills out of its disc with larger text** (item 16). At 1.3 and 1.5 times, "10" is cut at the top edge. The pill's badge now grows with its text; the tab's keeps its fixed 18 px height (src/public/timeline.css:232, 234). The fixed height was there before this change.
- **F4. One reason may name the wrong cause** (item 4). When every read of pull requests is refused, the page says it can't check whether the list was withdrawn and does not mention pull requests. I could not tell whether the stop record was really unread then, so please check it.

The greyed card is also about 46 px taller than in round 1, so slightly less of the list shows at first. That is the cost of the card holding still, and I think it is worth it.

## What I could not check
- Safari itself, including the code's note that Safari 27 has scroll anchoring. The fix measured the same with it on or off.
- VoiceOver, and the bar in daylight.
- I ran none of the project's tests and did not repeat the Builder's 192 cases.
- I did not re-measure home, Needs you or the portfolio page beyond the cases above.

## Open questions
None for the owner.

I changed nothing in the repository, and my scratch copy and scripts are deleted. Four pictures (1.3 MB) remain:
- /tmp/claude-0/s/833008158648/scratchpad/dr613b/1-greyed-list-with-soft-bar-390.png
- /tmp/claude-0/s/833008158648/scratchpad/dr613b/2-reading-a-greyed-row-before.png
- /tmp/claude-0/s/833008158648/scratchpad/dr613b/3-same-place-after-the-grey-went.png
- /tmp/claude-0/s/833008158648/scratchpad/dr613b/4-plus-sign-at-360-dark.png
