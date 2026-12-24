Verdict: FAIL
Outcome: The three wishes come through and the split is right. But the owner's own section leaves out four visible changes, one of which undoes something they asked for. Three smaller points also need mending.

**Must fix**

1. **The owner's section (:218-235) doesn't tell them what differs from the mockup or from their earlier rulings.** Only the spec body says these, and :113 calls the unblurred branch "the one visible difference from the mockup", which isn't so. Say each in one plain line:
   - **The map stops being a glass card with room round it.** It becomes solid, white or near-black, from edge to edge. The owner asked for the opposite: "I want it to have the glass look as well not just flat white", "needs more space to breath" and "can we please increase the glass look as well?" (docs/design/library/components/MapCard/README.md:3, :11). The mockup draws it solid, but nobody tells them it replaces those answers. List those answers in "What this changes" too.
   - **The filter button moves** from the map's top corner to the line at its foot. The mockup has no filter button at all, so they can't see this.
   - **The top buttons don't frost what is behind them.** In the mockup they do.
   - **The map stops just under the clock in Safari.** The mockup runs behind the clock (`viewport-fit=cover`). The owner's words were "the top of the screen", and question 2 A says "the whole top of the screen". The limit is only in Facts (:203).

2. **The finger held on the map (AC2, :77) clashes with S-021, which the draft says "stands as written".**
   - S-021 AC1 sends the list to an event when the map is tapped within 26 points of its mark, with no time limit on a tap. Marks stand 30 px apart, so near a lane almost any hold is in range.
   - Once S-021 is built, holding to look and then lifting could throw the list to another row.
   - The owner didn't ask for this, scrolling already clears the row, and the draft's own risk (:210) lets it be dropped. I'd take it out and leave it for S-021's build. If it stays, say what lifting does and list the change to S-021 AC1.
   - Taking it out also touches :94, :179, :196, :210 and question 2 A's last sentence.

3. **The folded map has no rule for what lies behind the top buttons.**
   - AC4 (:103) keeps "today's slim one under the top row". AC3 gives a solid strip only to a project with no map, and the new S-028 AC8 words (:160) name the map's veil, or a strip "where there is no map". Folded is neither.
   - One builder would let list rows run behind unblurred pills. Another would leave a blank band when the buttons fade. Say which, and whether the strip fades.
   - Say also that the folded card is solid. Today's slim card is blurred glass, and AC5 counts the map's card as 0.

4. **Two statements are untrue.**
   - **:39 says the mockup leaves out the dark dimming.** It has it now, for all three glasses (fading-buttons.html:21-22, :61). As written, the owner would think its dark view is wrong. Drop the sentence about the mockup, and the next one.
   - **:232 says "The Needs you bar never goes completely."** S-028 AC3 takes it away when nothing waits, on the Needs you tab, and over the Decide and Answer sheets or the keyboard. Say "While something waits, a sliver of the bar stays as you scroll."

**Your questions**
- **The fade:** as asked, by the bar's own rule, for the bottom-left buttons and the top pills and bell. Reading "filter toggles" as the two pills is fair.
- **The map to the top:** yes, but for the clock strip in point 1.
- **Less shadow, lighter glass:** yes. Part A's "Lighter" values match the mockup's, with the dimming kept.
- **Frozen words:** shown old and new, apart from points 1 to 3.
- **Checkable:** yes, apart from point 3.
- **The split:** right. Part A is values only and agrees with L-0171's order. Part B after S-030 avoids doing the map twice.
- **Not asked for:** the held finger (point 2) and AC8, a map that can't be drawn. AC8 is small, useful and told to the owner, so it may stay. L-0171 covers AC6. AC7 comes from a design review.
- **The two questions:** fair, short and plain once point 1 is in. Question 1 is ready now. It could go ahead of the rest, so that S-028 isn't held.

**Can wait**
1. AC4 says the map "still grows 40 px for each row". With the 28 px lower start for three rows or fewer, going from three rows to four adds only 12 px. Say so, and that "three rows or fewer" means the project's tallest phase, since S-030 gives all phases one height.
2. The row at the card's foot is 40 px high and holds two controls beside the fold handle. Say their touch areas stay 44 by 44 (S-020 AC17) and how they share the space with the handle.
3. A name set 13 px under its line meets S-030's locked limit of 16 px with nothing to spare (s030-lib.mjs:105). Set it a pixel or two closer, or that check may turn red.
4. AC1 shows the buttons when something newly waits. AC2 says they hold their state behind a sheet or panel. Say which wins.
5. Some mockup line numbers are off by one: Lightest is :32-36, and the lanes are :47.
6. "S-020 AC9 stands as written" (:168): S-030 listed AC9 as changed through the library. Do the same here.

**Not checked:** I ran nothing and drew nothing. I took the contrast figures, the card's 340 and 368 px and the veil's 4.57 to 1 from the draft; the arithmetic of the heights adds up. I didn't open S-028's locked glass check this time, so the claim about its line 111 is unconfirmed. S-030's room check I read in a scratch copy. Nothing was seen on an iPhone.

**D-050:** I passed the plans of S-028 and S-030, whose frozen words this draft changes, and S-028's locked checks. S-030's one shared height and S-028's card "part of the page" are wording I accepted then.

No facts here came from memory, and I changed no files.
