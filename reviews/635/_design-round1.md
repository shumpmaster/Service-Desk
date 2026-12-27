Verdict: PASS
Outcome: S-035's list in cards is as approved at 51f72785, and the build can go on. The amber band crossing a waiting card is what the plan asks for, and it looks right in light and dark. One side effect needs the owner's eye before release: when the page is at rest, the "Needs you" bar now covers the time on the row being read (N1).

**Reviewed:** 51f72785 against base 9b5bab13, by specs/S-035.md (frozen), the owner's choice C (L-0219, L-0230), the library's StepCard page and the mockup list-sections.html on orch/P-005-after-632.
**How:** I read the change and your two pictures. I took my own in Chromium: the real Service-Desk list at 440 light, 390 dark, and 320 with 150% text in both themes. I also opened the live page on sample data at 390, 440 and 320.
**Pictures:** scratch/dr44/

**Must fix:** none.

## The band that crosses a card (AC4)

**Is it as approved?** Yes. AC4 asks for today's band from one edge of the screen to the other, over the ground, with an amber line round the card on top of it. S-028 AC7 stands word for word. The mockup drew only the line; the plan says the line is added to the band.

**Does it look right?** Yes. Nothing should change.
- **One waiting row (#634):** the card's top and bottom lines lie on the band's own lines, so it reads as one amber row with a rounded frame. The words and buttons stay clear.
- **A card of several rows:** your pictures don't show this, so I made one with made-up rows, one waiting and one with a failed check. The amber line goes round the whole card. Only the waiting row has the amber band, only the failed row the red one, and the other rows stay white (dark grey in dark). This held in light, dark, forced colours, and at 320 with large text.
- **Its colour:** the same as today's in light, at all five points I measured. In dark it is one step out of 255 off (46,34,13 or 46,34,14 against 46,35,14). Nobody can see that, but AC4 says "at any point", so a check with no tolerance would go red. It comes from drawing the band as a gradient (src/public/timeline.css:546).

## The rest

| What | Result |
|---|---|
| Card heading | 15 semibold on one line, cut with "…", the number at the right, a thin line under it. As AC1 |
| Lines inside a card | Kind and state, time last at the right; title; details behind a thin line; who and number; Show. As AC3 |
| Cards and loose rows | Clearly apart. Loose rows stand on the ground |
| Merge into main | 17 semibold, on a dark round icon (light in dark theme). It stands out and stays under the section names |
| Sections | Phase 28 bold; milestone and sprint 20 semibold. As the plan's table |
| Contrast of words | Lowest 5.39 in light, 4.86 in dark (needs 4.5) |
| Tap sizes | Show and "Show all of it" are at least 44 high, and "Show all of it" overlaps no other button. Title links are only as tall as their words |
| 320 with 150% text, both themes | Nothing scrolls sideways and nothing on a row's lines overlaps. The kind, state and time wrap before any is cut |
| Screen reader | "Pull request 634, <whole title>" is read as a heading, then each row in the order seen |
| Row at the pointer | The blue wash covers the row, not the card |
| Close cross (AC6) | Clear of the bar on the two sheets I opened, at 390, 440 and 320: no point covered |
| Review with no title | "Review of #701 by the reviewer", on the row and its sheet |

## Not blocking

- **N1. The "Needs you" bar now covers the time on the row being read.** The time moved to the right edge, where the bar floats at the pointer's height.
  - In the sample, the time reaches under the bar's touch area on 36 of 37 rows, against none on the base. So does the right end of "Show all of it" (22 of its 87 px), and a tap there opens Needs you.
  - The bar draws back while you scroll down and returns 0.6 seconds after you stop, just when you read.
  - Both plans allow it: S-035 puts the time last at the right, and S-028 keeps the bar where it is and lets a control under it be reached by scrolling. So it isn't a fail.
  - The owner approved pictures of the list; I don't know whether they showed the bar. See the question below.
- **N2. On a lone waiting row the number stands in two places.** At 440, "#634" is at the left under the kind, with the time above it. At 390 both stand at the right on the second line. Both are the plan's words. At 440 a screen reader says the number before the time, though it is seen after (src/public/timeline.css:457-460).
- **N3. Card headings are level 4, but phases and milestones are not headings at all,** as today (src/lib/tl-page.js:1303, :1187, :1202). Moving by headings with VoiceOver therefore goes from card to card with no section between.
- **N4. The amber line is faint in light:** 1.63 against the band, 3.67 in dark. The words "Waiting for your decision" and the icon carry the meaning, and the "more contrast" setting uses a darker line.
- **N5. The library's pages and the mockup's copy are not in this commit.** They stand on orch/P-005-after-632 and should land with the build.

## Not checked

- On an iPhone: nothing. That includes VoiceOver itself and the iPhone's own larger text.
- 360 and 414 wide.
- Model-Lab's and the operating model's lists by eye. I only counted that they draw headings and have no coloured rows.
- The 20% limit on length, the time limits, and rows staying still as others arrive.
- Which rows belong in which card, against the records.
- A sprint's heading by eye, the grey state, and the keyboard's order.
- The checks and the test suite; I did not run them.
- The other two sheets' worth of AC6: the Words sheet's new line on the dots, and stray `**`, I only read in the code.

## Open question

For the owner, before release: **when something waits, the "Needs you" bar covers the time on the row you are reading. Is that all right, or should the row's right side keep clear of the bar?** A picture of the live page with the bar on it would show him; scratch/dr44/l-390-list.png does. Keeping clear would narrow the rows and make the list longer, so it counts against the 20% limit.

I changed nothing in any repository, and my browsers are closed. While I worked, docs/handover/P-005/list-cards.md was staged in bu51; that was not me. `/tmp/claude-0/s/833008158648/scratchpad/dr44` is mine and can be deleted once this is filed and the owner has seen the picture.
