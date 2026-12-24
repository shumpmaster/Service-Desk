Verdict: FAIL
Outcome: Casings are a good answer, and the owner's section now says plainly how solid the map is. But the 40% and 50% veil was worked out for the darkest words only; others on the same glass would be too faint. Two smaller points concern the locked checks and the amber dot.

**Must fix**

1. **The veil is too thin for other words in the row at the foot and on the folded map.**
   - The table (:218-221) uses only the ink colour, #1c1d21 or #f2f2f7 (s031/sim.py:21, :28). The script also prints a "word bare" figure, which the draft leaves out.
   - The desk has other words there, with no casing. I worked these out from the draft's own 5.8 and 5.0, at the same worst place. The need is 4.5:

     | Words | Light, 40% | Dark, 50% |
     | --- | --- | --- |
     | Folded line, `map-card-word` (timeline.css:777) | about 3.2 | about 3.0 |
     | "Checking…" in its colour today, `text-2` (:282) | about 2.3 | about 1.9 |

   - So AC4 ("keep 4.5 to 1") and AC6 ("every word on the greyed map") can't be met as drawn. The filter's blue words need the same look, above all in dark, where their ground is see-through (:739).
   - The row's amber or red dot and the folded card's small squares have no casing either, so AC4's "One stays under 3" isn't the whole list.
   - Give these words and marks a casing too, or set them in ink. Then state the figure for each colour that stands there. A thicker veil isn't the answer: even at 60% the folded line stays under 4.5.

2. **S-030's locked checks would turn red in a way the draft doesn't name, and its proposed mend fails too.**
   - **Not named:** s030-lib.mjs:51 takes every path in the map's drawing as a line. s030-names.test.mjs:26 then asks each solid one to be the library's grey and 2 or 3 px wide. Casings drawn there as wider white paths fail both. A second copy of a name would also count as "named 2 times" (s030-lib.mjs:105).
   - **Easy way out:** say that the casings are a layer of their own, outside the drawing those checks read, and hidden from VoiceOver. Then these checks need no change.
   - **The proposed mend (:195):** looking 3 px beside a line always lands on the casing, which is one colour. Line 30 of the same check asks for at least two different grounds, so it would fail. The two grounds must be looked for further out, or that line changed as well. Say which.

3. **The amber dot at 2.3 to 1 is honestly told in AC4, but not yet allowed.**
   - S-020 AC17 (specs/S-020.md:443) asks "each mark and state colour at least 3:1 against its background". S-030 keeps the dot's colour, but doesn't lift that. Today's dot already falls short.
   - This draft would freeze the shortfall without listing it. Either mend it, for example with a thin ring in the darker amber of its tag (`status-wait-tag`, about 5 to 1), or list S-020 AC17 in "What this changes" and tell the owner in one line.
   - I'd mend it: it is the mark that says something waits on the owner.

**Your other questions**
- **S-030 AC3's changed words:** fair and shown whole. The greys and widths stay, and a line is now read against its casing.
- **Is each figure tied to a browser check?** Not by name. The foot row and the casings are (:242). The pills over lanes are not, though they have the least to spare (4.57 in dark). Name a check for them, for the greyed and folded words, and for the icons.
- **How solid the map is:** plain and honest now: "two fifths plain white in light, where today it is about a third; half near-black in dark".
- **My six "can wait" points:** all in.

**Which moves would reopen the plan once measured**
- **Reopen:**
  - A veil above 45% in light or 55% in dark, which the draft already sends to the owner.
  - Any word under 4.5, or any line or mark under 3, that those limits can't mend.
  - A casing wide enough to touch a neighbouring name, or to reach 6 px from its line, where S-030's check looks.
  - The pills' veil having to rise so far that a branch behind them can't be seen at all, since question 2 A promises a faint line.
- **Don't reopen:** figures that move but stay above the need, with the veil inside those limits. The dark foot row at 4.9 instead of 5.0 is fine.

**Can wait**
1. Say how far the pills' 80% veil may rise without asking, as :242 does for the map's.
2. Add BranchMap's casings to the design library list (:189). It names only "a name under its line".

**Part A** is unchanged as far as I was asked to look: question 1 can still go to the owner by itself.

**Not checked:** I ran nothing. My figures in point 1 are worked out by hand from the draft's own numbers and the desk's colours, so take them as close, not exact. I read S-030's checks in a scratch copy. I didn't re-read draft 4 before line 88. Nothing was seen in a browser or on an iPhone.

**D-050:** I judged my own round 2 points here. My round 2 pushed for plainer words about the solid map, which led to this thinner veil. I also passed S-030's plan, whose words and checks this touches.

No facts here came from memory, and I changed no files.
