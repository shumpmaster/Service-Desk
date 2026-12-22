# kind marks

Each event now shows a clear icon of its own, and it is the same drawing in the list, on the map, on the sheets and in the key. One icon needs a fix before M7 is accepted: a finished research row hides the magnifier's handle, so it looks like a plain circle.

Verdict: PASS
Outcome: The icons are filled, v56's own, readable in both themes and add no height to any row; the hidden magnifier handle is the one defect, and it does not block.

**What I ran**
- **Rows:** da912cc8 against e2585dc9. One row of each kind the real records gave me, in three projects, at 360, 414 and 1280, light and dark.
- **Everything joined:** 3c341b86 for the key at all three widths, and for the map, sheets and close-ups at 360, light and dark (sheets light only).
- **Tests:** the four test files the change touches, 54 of 54 pass.
- **Made up:** pull request #9001. The session start and handover rows are ones I built in the page, because the real list still draws none.
- I did not open builder-11.md. My role file bars me from the builder's own account, so I judged only the points you quoted.

**Evidence**
- **Drawings:** all eleven kind icons match v56's final set path for path. Decision, research and stop are the speech bubble, magnifier and hand KindRows names.
- **Contrast:** icons measure 5.94:1 in light and 6.56:1 in dark, and a merge 14.9 and 16.9. The bar is 3:1. The tick measures 3.3:1 on its disc in light.
- **Row heights:** 75 rows compared, in light. None changed height, and the words start in the same column. No sideways scroll.
- **Map stations:** clear at 8 to 10 px, dark on light discs and white on a merge.
- **Sheet tops:** all eleven I opened are clear, at 16 px.
- **Key:** it matches the rows, keeps seven on one row at 360, and stays between At work now and Ahead. Deploy is now a rocket.

**Thin icons with no disc: that reading is right.** You chose the disc on 15 November (StatusMark). You then chose rails with thin line icons and no disc on 24 November (round 7, answer 10; LevelRails), and v56 draws it that way. The later ruling and the frozen drawing win over AC4's "StatusMark's disc". That phrase should be corrected when the spec next changes. My audit's items 3 and 5 asked for a disc: please drop that part.

**The corner mark** is in this change, though you said it was not. It follows v56's size and place, and commits rightly wear none. It covers the mark half of audit item 5.

**Not blocking, but fix before acceptance**
- **Research (AC4, "that kind's own icon"):** the tick covers the magnifier's handle (zz-zoom.png). Service-Desk has 73 research events, all finished, so any that wears a mark is affected. The build copies v56's measures exactly, so v56 has the same flaw. The word "Research" stands beside it, so nothing reads falsely.

**A correction to my audit: AC8 is not met on list rows.** I had marked it "not seen". Pull request #9001 waits on you on home, but its list row says only "open", in grey, with no waiting mark. Your ruling 37 says a waiting pull request keeps that mark. This was there before this change. Please add it to the second merge.

Shots: /tmp/claude-0/s/833008158648/scratchpad/dr-km-shots/ (zz-360-light.png, zz-360-dark.png, zz-zoom.png, zz-j2.png, zz-sheets.png, z3-page.png)

I changed nothing in any repository or in j2. Nothing came from memory.

**first merge:** nothing I know of in the design must stop it, counting the six items as named and coming, with the research icon and the waiting pull request row added to that list.

