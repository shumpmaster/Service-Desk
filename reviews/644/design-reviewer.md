Verdict: PASS

This is for S-038's page as a whole, with S-053 and S-055, at ab71bd78. While the older steps are still being checked, each unchecked step now carries a small dashed circle, and the top line says what it means. A checked commit and an unchecked one can be told apart at a glance, which was the last thing holding this back. The circle covers nothing and takes no room, and nothing moved as it went, except that with large text the top line still pushes Now a little. Under the icon it reads as the same mark, also beside a merge's corner mark and on a session's row.

I used Service-Desk's real records and this branch's own maker, in Chromium. No timings are judged. The other two projects are never half checked today, so they never show the circle.

## The circle (S-055 AC1, checklist 13)

**Which rows have it.** I brought up 883 step rows with 40 to 130 "Show" lines opened. All 526 unchecked rows had one circle each, and no checked row had one. There were none while all was grey, none during the brief grey after a push, and none after the last draw.

**Where it stands:**

| Width | Under the icon, sessions apart | Sessions |
|---|---|---|
| 390, light and dark | 0 of 519 | 7 of 7 |
| 360 | 2 of 519 | 7 of 7 |
| 320 | 235 of 519 (45%) | 7 of 7 |
| 390, text at 150% | 169 of 519 (33%) | 7 of 7 |
| 320, text at 150%, light and dark | 14 of 519 (3%) | 7 of 7 |

At 320 with large text the time drops to its own line, which leaves room beside it. That is why the share is small there.

**Is it clear under the icon? Yes.**
- It has the same shape, size and strength as beside the time, centred below the icon with a 1 px gap to the corner mark.
- Beside a merge's green tick or a review's red cross it reads as a second mark, not as part of the first.
- On a session's row the icon has a solid ring. The dashed one below it is smaller and plainly different.
- At 320 both places occur in one list. The top line explains the shape, not the place, so this does not confuse.

**It covers nothing and takes no room.** At all seven settings, no circle touched a word, tag, number, icon or corner mark, or left its row. No row's height changed with the circles there or hidden, and there was no sideways scroll. Making the text larger, narrowing the page to 320 and turning the phone while it was open all left the circles clear (7 circles on screen in that test).

**Contrast, measured from the pictures** (S-055 asks 3:1):

| Ground | Light | Dark |
|---|---|---|
| Page | 6.25 | 7.33 |
| Card | 6.70 | 5.94 |
| Blue row at the pointer | 5.94 | 6.54 |
| Blue row in a card | 5.94 | 5.04 |
| Row waiting on the owner | 5.76 | 5.38 |
| Red row | 5.94 | 5.35 |

No unchecked red row came up, so I gave a real row the red class in my test browser. Under the icon I measured the page, the card and the blue row; the figures are the same there. The circle does not fade with the icon.

**Nothing moves as it goes.** Watched frame by frame from an older step at 390 light and dark, 360, 320 light and dark, and 320 with large text, no row on screen moved by more than 2 px in the last draw. The push at 390 moved nothing either.

**The new sentence** reads "Newest steps checked, back to 23 December. Those with a dashed circle are still being checked." It takes three lines at 390, as the old one did.

## The page as a whole, with my earlier parts

- **Seen on 2fb64f5e:** the row being read holds at both ends of the grey; focus, an opened "Show" and an open card survive; S-049's ring and folding work; the portfolio's page looks as on main.
- **Seen on 65e8f15c:** the put-right line is in sight at Now; unchecked rows say "Still being checked" to a screen reader; card headings follow their pull request's row.
- **The day in the top line** is right, as I said last time.
- Since 65e8f15c the page's own code changed only for the circle and its sentence. The scheduler changed too, and I did not repeat those earlier parts in full.

## Not blocking

- At 320 with large text, at Now, the longer sentence moves the Now line 31 px as it comes and 36 px as it goes (21 and 26 before). The pointer moves with it. S-055 names this as a known limit.
- With the slow-connection words added, the top line takes nine lines at 320 with large text. The map card then fills about 70% of the screen, leaving little of the list in view. A shorter slow-connection sentence would help most.
- From my last part: after a push, the put-right words go and come back, so a screen reader may say them twice.

## Not checked

- A real phone or a real screen reader.
- A real unchecked red row, and a card heading whose first row differs from its pull request's row.
- The half-checked state in the other two projects.
- The locked checks; I did not run them.

## Open questions

None from me. S-055 already says the owner sees the place under the icon with the merge.


---

---

# Addition: a card with some steps checked and some not (dd418c54)

The verdict stays PASS.

An addition to my verdict on S-038's page, for one change (L-0304) at dd418c54: the rows of one pull request no longer wait for each other. A card that holds both checked and unchecked steps reads right. Each unchecked row carries its own dashed circle by the time, each checked row has none, and the difference is plain between neighbours. The heading shows no circle and no word about checking, so it claims nothing for the rows below it.

**What I looked at.** Service-Desk's real records, 390 wide in light and dark, and 320 with large text in light, each on a 1,000 px tall screen. None of the 33 cards I brought up was mixed by itself. I made four mixed ones (#631, #639, #641, #642) by leaving five of their steps out of the set's list of steps to confirm. The page then drew them itself. I pictured the first three.

**Can someone take the whole card for checked?** Not from its rows.
- In #641 the first row is checked and the two below it aren't. Both of those have the circle, a fainter icon and a grey title. This is the hardest case, as the heading above them is dark.
- In #639 it is the other way round: the first row has the circle, the next two don't, and the heading is grey.
- In #631 one unchecked row stands between checked ones and is easy to pick out.

**Folded and open.** With "Show" shut, the line that says what is folded in stays grey, so it doesn't claim to be checked. With "Show" opened in #631, the two rows it brought back were checked and had no circle, while the unchecked row beside them kept its own. I did not make a card where a row under "Show" was itself unchecked.

**Can someone take the heading for the state of all its rows?** Hardly. The top line explains the circle, not the colour, and the heading never has a circle. The heading's grey or dark is a faint hint at most.

**Not blocking**
- At 320 with large text, and with the slow-connection words in the top line, only the first row fits under #641's heading. The heading and that row are both dark, and the circles come into view on scrolling.
- None of the 28 cards with checked steps showed its pull request's own row. The heading then goes by the card's first row, as the page's code provides. The pull requests here were rebuilt from Git, so the real page may show that row more often.
- If the heading's colour ever confuses anyone, it could stay grey until every row in its card is checked. That would change S-038 AC3, so it is the owner's to decide. I don't ask for it now.

**Not checked:** a mixed card that arose by itself, one that shows its pull request's own row, 320 in dark, a real phone, and a real screen reader. I did not run the locked checks.


---

# Addition: the opened sheet while steps are checked (48622462, mended in 17439a0f)

The first look failed on one tag; the second passes.

First look, not passed:

One small thing fails, in dark only. While the list is half checked, the little tag with the session's name in a step's sheet is grey on grey and too faint to meet our contrast rule. Everything else about the new grey reads right: the step's own title stays dark, nothing looks broken or disabled, and it claims nothing that isn't settled. This adds to my verdict on S-038's page, for L-0305 (5) at 48622462. My earlier findings stand, but I did not repeat them on this commit.

I opened the sheets of two checked steps and the sessions sheet on Service-Desk's real records, half checked and again when all was checked. I looked at 390 wide in light and dark, and at 320 with large text in light.

**Blocking: contrast of the session's tag (checklist 10, 4.5:1 for text)**
- The tag, for example "Chief of Staff · 21 Dec", is 12 px text. In dark, half checked, it measures 3.96:1, taken from the pixels: rgb(152,152,159) on rgb(58,58,60).
- In light it is 5.51:1, which is enough. Once all is checked, the tag is bright again in dark.
- Cause: the new rule in `src/public/timeline.css:386` greys the tag's words, while `.tl-stag.claude` (line 668) keeps its lighter ground.
- Smallest mend: while half checked, give the tag the same ground as the card it stands on. The same grey measures 4.86:1 there. Leaving the tag's words ungreyed would also do, as the same name is grey right below it. Neither changes any size.

**What reads right**

| Greyed words | Light | Dark |
|---|---|---|
| Session's name and "Set out to", in a step's sheet | 5.55 | 4.86 |
| Sessions sheet | 6.70 | 5.94 |

- "Rolled up" keeps its dark heading, and the step listed under it goes grey. No text in that part fell under 4.5:1.
- "Open in Claude" keeps its full strength, so the session's part doesn't look switched off. The small dot in the tag fades too, but the name beside it carries the meaning.
- The wording is the same half checked and checked, and I saw no part shift between the two.

**Does the grey say "not settled yet"?**
- In the sessions sheet, yes: "Checking Service-Desk…" stands at the top.
- In a step's sheet, not by itself. Nothing there explains the grey, and the sheet covers the page's top line. A reader would just see quieter words. That is not misleading, because nothing says those parts are checked, so I ask for no change.

**Not checked**
- 320 in dark. The colours are the same there, so I expect the same fault in the tag.
- A sheet with many rolled-up steps, a real phone, and a real screen reader.
- The locked checks; I did not run them.



Second look, passed:

While the steps were still being checked, the session's tag in an opened sheet drew its grey words on its own lighter ground, which in dark gave a contrast of 3.96:1, under the 4.5:1 that checklist item 10 asks for. The tag now stands on its card's ground until everything is read, and measured from pictures of the page at 390 px wide it is 4.86:1 in dark and 5.55:1 in light. Its size and place are the same half checked and done (148.73 by 20 px), and once everything is read its own ground and full-strength words are back (10.17:1 in dark, 13.85:1 in light).

## Grey numbers and headings (S-056), at 7464f696: passed

While anything in the list is still being checked, every pull request's number and every card heading is now drawn in the same grey as "Show", over and on checked steps too. All of them can be read easily, and they turn plain together when the check ends. A checked step still reads as checked under its grey heading.

This covers how S-056 looks on the page (AC1), at 7464f696, which holds build 7a45257e. It was looked at half checked and then done, at 320 and 390 px in light and dark, and with text one and a half times as large at 320 light and 390 dark. Which steps count as checked (AC2) and the counts in S-038's bounds are not judged here.

**The grey.** Of 1,280 rows, 375 were checked, 43 of them with their own number. 28 of the 81 headings stood over checked rows. In all six views every number and heading had exactly the colour of "Show", and checked titles were at full strength.

**Contrast (AC1, checklist item 10: at least 4.5:1), measured from pictures:**

| Where the grey stands | Light | Dark |
|---|---|---|
| A checked row's number on a card | 6.70 | 5.94 |
| The same on the blue row at the pointer | 5.94 | 5.04 |
| The same on a row that waits on the owner | 5.76 | 5.38 |
| The same on a row with a problem | 5.94 | 5.35 |
| A heading, and its number, over checked rows | 6.70 | 5.94 |

- No checked row with a number was coloured in this data, so the two coloured grounds were put on a real checked row in the browser.
- With large text the heading was not measured from a picture, because the top card covered it. Its colour was read from the page and is the same.

**The dashed circle.** No circle covered a number, time, title or state in any view. When a number was taken off an unchecked row and put back, the circle found a free place each time and returned to where it had been. No number moved by itself in this data. This was therefore tried by hiding a number and making the page measure again, not in a real move.

**The draw that ends the grey.** Numbers and heading titles turned plain, headings' own numbers stayed grey as AC1 says, and no circle was left. No number moved, and no heading changed its words or height. A sample of the rows that did change height was looked at: all were unchecked session handovers whose text filled in.

**Does the card look unchecked as a whole?** No. The titles are at full strength, the states keep their colours, and no row has a dashed circle, which is the sign the line at the top names for a step still being checked. An unchecked row looks clearly different: its title is grey and it has the circle. The grey heading reads as a quiet label over the rows. Nothing on the page says why it is grey; S-056 lists this as a known limit, so it is no finding.

**Not tried:** a real phone, the other two projects, and a new push that turns the list grey again.

## "Not read yet" (c5f573ee failed, 13486e56 mended it): passed

This is for the whole of c5f573ee and 13486e56. Lines the desk has not read yet now say "not read yet" in the grey, and they keep saying it when reading is slow or has failed. The failure I found is mended.

**What was wrong, and what it does now (S-020 AC55)**
- Before, after failed tries, all 30 handovers in the list changed to "not recorded" in full strength while the desk was still trying.
- I ran the same course again: the old records were held back until the desk's tries ran out. All 30 handovers kept "not read yet" in the grey throughout, 120 lines in all, and none said "not recorded".
- An opened handover's sheet, a decision's sentence and a pull request's "Its branch" kept their words too. The reader said "The desk can't read this file right now", which is true.
- Once everything was read, no handover said "not read yet". The opened handover had its real words, the pull request its branch, and the decision's sentence was gone. This decision had no quoted words to show in its place.

**The sentence on a decision.** "If this record quotes what you said, those words are not read yet." is plain and speaks to the reader as the rest of the sheet does. At 320 px with text one and a half times as large it takes three lines, light and dark, with nothing cut off or covered.

**Contrast (checklist item 10: at least 4.5:1), measured from pictures:**

| Line | Light | Dark | Seen on |
|---|---|---|---|
| The sentence on a decision, large text at 320 px | 6.70 | 5.94 | the real page |
| "It took" in the session's box | 5.55 | 4.86 | made-up records |
| The reader's Idea, Heading, Outlook and What it took | 5.55 | 4.86 | made-up records |
| The reader's "Who wrote it" | 6.25 | 7.33 | made-up records |

**Seen only on made-up records.** The lines marked so in the table were not seen on the real page. They were drawn from the page's own code and styles, at 390 px, light and dark. The Builder reports that no Service-Desk step reaches "It took: not read yet"; I did not check that myself. In these pictures the lines are plain and grey. In the reader, the four waiting lines stand clearly apart from the four already read.

**From my first look, not repeated:** the new words change no row's height, and a handover still grows when its real words come in, as it did before this change.

**Not tried:** a real phone, the other projects, and a decision that does quote the owner's words.
