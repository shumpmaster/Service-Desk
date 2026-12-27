Verdict: PASS
Outcome: S-035's list in cards can go ahead at d1733ebf. The time, the pull request's number and "Show all of it" now stay clear of the "Needs you" bar, as the owner chose (L-0236), and the right side still looks orderly. A few small things are left for later; none blocks.

**Reviewed:** d1733ebf on build/builder/S-035, against base 9b5bab13, under specs/S-035.md (frozen), the owner's choice C (L-0219, L-0230) and his "A" on the bar (L-0236). My first look was at 51f72785.
**How:** I read the changes since my first look. I took my own pictures in Chromium of the real Service-Desk and Model-Lab lists, and of the live page on sample data with the bar on it.
**Pictures:** scratch/dr44/ (this commit's begin with n-, e-, live- and gap-)

**Must fix:** none.

## What changed since my first look

### The room for the bar

Everything L-0236 names stays left of the bar's touch area, which starts 44 px from the screen's edge. I measured the newest 100 rows.

| Width | Time, number, "Show all of it", heading's number end at | The bar's touch area starts at | Under it |
|---|---|---|---|
| 440 light | 394 or less | 396 | none |
| 390 dark | 344 or less | 346 | none |
| 390 light (Model-Lab) | 344 or less | 346 | none |
| 320 light | 274 or less | 276 | none |
| 320 dark, 150% text | 274 or less | 276 | none |

On the live page, with the bar beside the row at the pointer, none of them lay under it at 390 light or 440 dark.

**Does the right edge still read as one line?** Not as one, but as two tidy ones. Titles, details, thin lines and the grey "Show" line end together near the card's edge. The time, the heading's number and "Show all of it" end together 24 px in. Every row does the same, so it looks meant.

**With no bar,** the strip is plain white space at the right of those lines. It looks a little loose beside a card's heading, but not wrong. It also means no row moves when the bar comes or goes.

### A waiting pull request from an earlier day

Your picture t.png was taken before the 24 px, so I took it again. "#634" and "26 Dec, 11:33 am" stand together under the kind, at the right, the time last, at 440, 390 and 320. At 320 the "Waiting" tag takes the second line and they take the third.

### The pointer between Now and Ahead

**Fine by the design pack.** No ruling or checklist item asks for an empty pointer there, and S-035 says the pointer takes the nearest row on a gap.
- Over "At work now" and the first line of the key, the Now line has the wash. After that, Ahead's nearest row has it.
- The washed row was on the screen at every step I took, and never more than 116 px from the pointer.
- One wrinkle: with the pointer on the key, the wash on Now sits well above the arrow. It reads as "you are near Now", which is true.

## What stands from my first look

I did not measure these again, except where the pictures above show them.
- **The amber band across a card is as approved and looks right** in light and dark. The band runs from edge to edge, with the amber line round the card on top (AC4; S-028 AC7). In a card of several rows only the waiting or failed row has its colour.
- **Sizes are the plan's:** phase 28 bold, milestone and sprint 20 semibold, merge into main 17 semibold with its dark round icon, card heading 15 semibold.
- **Every row reads in one order:** kind and state, time; title; details; who and number; Show.
- **Contrast of words:** lowest 5.39 in light and 4.86 in dark (4.5 is needed).
- **320 with 150% text:** nothing scrolls sideways (measured again) and nothing on a row's lines overlapped.
- **Screen reader:** a card's heading is read as "Pull request 634, <whole title>", then its rows in order.
- **The close cross** is clear of the bar on the two sheets I opened, at 390, 440 and 320.

## Not blocking

- **N1. "Show" on a rolled-up line still reaches under the bar, as today.** I would leave it. The whole grey line is the button, so a tap on its words opens it even when the bar covers "Show". The handover note says "scroll a little to tap it"; "or tap the words beside it" would be more helpful.
- **N2. The ends of long titles and details can also run under the bar,** as before the cards. L-0236 leaves them there.
- **N3. In dark the band is one step out of 255 off today's colour.** Nobody can see it, but AC4 says "at any point", so a check with no tolerance would go red (src/public/timeline.css, `.tl-ev.c-wait::before`).
- **N4. With today's time at 440, a lone waiting row shows its number at the left on the second line and the time at the right on the first.** Those are the plan's words. A screen reader says the number first.
- **N5. Card headings are headings to a screen reader, but phases and milestones are not,** as today. Moving by headings goes from card to card with no section between.
- **N6. The amber line is faint in light:** 1.63 against the band. The words and the icon carry the meaning, and "more contrast" uses a darker line.
- **N7. The library's pages are not in this commit.** They should land with the build. StepCard and EventWeight, as I read them on the other branch in my first look, put the number, the time and "Show all of it" at the right end, so they need the 24 px.

## Not checked

- On an iPhone: nothing. That includes VoiceOver itself, the iPhone's own larger text, and whether the strip feels right under a thumb.
- 360 and 414 wide.
- The operating model's list by eye.
- The 20% limit on length. L-0236 gives 11.2% at 440, 2.3% at 390 and 12.2% at 320; I did not measure it.
- The time limits, and rows staying still as others arrive.
- Which rows belong in which card, against the records.
- A sprint's heading by eye, the grey state, and the keyboard's order.
- The Words sheet's new line on the dots and stray `**`; I only read the code.
- The checks and the test suite; I did not run them.

**Open questions:** none. My earlier one, on the bar covering the time, is answered by L-0236.

I changed nothing in any repository, and my browsers are closed. `/tmp/claude-0/s/833008158648/scratchpad/dr44` is mine and can be deleted once this is filed.
