**The mockup is done and passes its browser checks, with two limits.**
- **Glass blur not seen:** this Chromium does not draw the blur, even on a bare test page. The screenshots show faint sharp words under the glass that a real iPhone should blur. Judge the glass on the phone.
- **Card length:** the text is smaller and the cards are clearly split, but a card is not shorter than today's (figures below).

## Files
- **Mockup:** /tmp/claude-0/s/833008158648/scratchpad/mock/needs-you.html. One file, 35 KB, no outside requests. Nothing committed.
- **Check script:** /tmp/claude-0/s/833008158648/scratchpad/mock-check.cjs
- **Screenshots worth showing**, in /tmp/claude-0/s/833008158648/scratchpad/mock/shots/ (each also at 430 and 360 wide, and in light or dark):
  - /tmp/claude-0/s/833008158648/scratchpad/mock/shots/4-A-open-390-light.png (panel A and the cards; the one to lead with)
  - /tmp/claude-0/s/833008158648/scratchpad/mock/shots/5-B-open-390-light.png (panel B)
  - /tmp/claude-0/s/833008158648/scratchpad/mock/shots/5-B-cards-430-dark.png (cards 4 to 6, dark)
  - /tmp/claude-0/s/833008158648/scratchpad/mock/shots/2-bar-390-light.png (bar forward)
  - /tmp/claude-0/s/833008158648/scratchpad/mock/shots/3-back-390-light.png (bar drawn back)
  - /tmp/claude-0/s/833008158648/scratchpad/mock/shots/1-home-390-light.png (home with the one-line count)

**How to walk it**
- The grey strip at the top is the mockup's own. It switches A and B.
- I added a third button there, which you did not ask for. It cycles "6 wait", "1 new" and "None wait", because the last two bar states cannot be seen otherwise.
- Tap a project to open its timeline.
- Show on timeline opens the step it names, outlined in blue. The round button goes to Now on a timeline and does nothing on home, as the plan says.
- Answer and Decide what's next only show a short note.

## Cards, today against the mockup (px, size/line height)
| | Today | Mockup |
|---|---|---|
| Title | 16/21, weight 600 | 14/18, weight 650, the only strong text in the body |
| Facts | 13/18, labels and "holds up" bold | 13/17, regular, grey, in two columns |
| Id | 12/16, beside the kind | 12/17, grey, on its own line, last |
| Number | 26 disc | 20 disc |
| Chip and kind | chip 12, kind 13 bold on a second line | both 12, one line with the number |
| Buttons | 44 drawn, 14 px text | 34 drawn, 44 to touch, 13 px text |
| Title to facts | 3 gap | 9, a hairline, 8 |
| Between cards | one shared surface, a line, 12 each side | separate cards, corner 18, hairline edge and soft shadow, 14 clear |
| Card 1 height | about 228, line to line | 234 in A, 216 in B at 390 wide, plus the 14 gap |

- 13 px is the floor for body text. Labels (number, chip, kind, id) are 12.
- The lowest contrast measured was 4.67 to 1, on solid surfaces. Words on the glass itself were not measured.

## The bar as built
- **Size:** 22 by 96 drawn, 4 from the edge, with the tray icon and the count. The touch area is 44 by 120.
- **Clear of other things:** its touch area ends above the round button's. It opens by tap only, so it never needs a swipe from the screen's edge.
- **Draws back** to a 5 by 64 sliver after 14 px of downward scroll. The sliver can still be tapped.
- **Comes forward** after 6 px of upward scroll, 0.6 s after scrolling stops, at the top of the page, on keyboard focus, or after the page moves itself.
- **Something new:** comes forward once with a "1 new" tag for 3 s, and is announced to a screen reader.
- **Nothing waits:** the bar is gone, and home says "Nothing needs you."

**Closing:** tap outside, the close mark, Escape, or a swipe (right for A, down for B). In A a second tap on the bar also closes it.

## Checked
In Chromium at 390x844, 430x932 and an extra 360x740, light and dark, touch on. 0 failures:
- no console errors, outside requests or sideways scroll
- scroll position identical after every way of closing
- panel buttons all at least 44 px to touch
- the bar draws back and returns under real finger drags
- keyboard focus stays in the open panel and returns to the bar
- with reduced motion, the panel opens without sliding

Not checked: a real iPhone or Safari, VoiceOver, and the notch itself. The page uses the phone's safe-area values.

## Recommendation: A, from the side
The bar stays beside the open panel, so one spot under the thumb opens and closes it. That is the owner's own description ("hit that little bar").

The cost is narrower cards: 314 px against 354 in B at 390 wide. On a 360 px phone the two buttons stack on "Decide what's next" cards.

## What the plan's words prevent
The new frozen plan has to change or settle these:
1. **S-020 AC9 and AC18** say the waiting list leads home, with "Start at the top." and the heading "Your actions, most important first". Home now has only "6 things need you, in 2 projects"; the heading moved into the panel.
2. **AC10** says Desk "returns home with its priority list as it was". There is no list on home any more.
3. **AC58, the Needs-you tab,** has its own page with Sent, Kicked back, With the AI team and Answered. In the mockup the tab opens the floating panel, which shows only what waits. The owner needs to choose: keep the tab as the full page, or put those sections in the panel.
4. **AC18's short card** also asks for the outlook mark, any other marks and the card's second line. Today's build does not draw them (`waitRowNode`, src/lib/tl-home.js), so I did not. They would add about one or two lines to each card.
5. **"Can't be undone":** I put it on card 2 because AC18 asks for it where a choice stops work. Today's code shows it only on gates and stop cards, so the owner's screenshot lacks it there.
6. **Library:** neither the bar nor a side panel is in the design library, so both need entries.

**Sample content:** card 4's title was partly hidden in the screenshot, so its opening words are my reading. Cards 5 and 6, the "1 new" card and all timeline events are made up.
