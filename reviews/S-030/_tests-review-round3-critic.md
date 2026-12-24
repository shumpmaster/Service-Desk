Verdict: PASS
Outcome: Each new check holds what the frozen words say, nothing blocks, and the skip and the README's gaps are honest. One check is stricter than it has to be, and the README should say so. I judged the checks as written; the owed runs still count.

**Each new check against the frozen words**
- **Lone lane's switch:** AC5. It accepts the switch in the short list or behind "List all", so it asks no more than the words do.
- **Row and pointer to a pixel, at the grey's end and when a row of lanes is added:** AC4 and S-027 AC2. The row must stay both on the screen and at the pointer, so the pointer can't move either.
- **4.5 to 1 for names:** not in S-030 itself. It rests on S-020 AC17, which S-030 leaves standing.
- **No name for a lane out of sight:** fair. Today's desk already hides these (src/lib/tl-map.js:641-671), and AC1 keeps the map of a project with no plan.
- **22 letters for every name:** AC3. Names near the map's end may still be shorter.
- **Waits:** they now watch the thing itself, and 5 seconds is generous.

**Can a right desk fail?** One arguable case, in can-wait 1. I found no other.

**The skip and the README**
- **The deployment and the commit status are one skip, and it is honest.** The page does say "Checks and deploys are not shown yet." The skip needs both that sentence and no such row, so a desk that drops the words, or starts to draw them, runs the check. The code also cites the owner's ruling on this (src/lib/tl-sheets.js:169); the README could too.
- **"early" is told plainly.** The check still looks at a greyed map wherever one is drawn, which S-031 will bring.

**Can wait**
1. **The names' halo is hidden with the names.**
   - Today each name has a 3 px outline in the card's colour (src/public/timeline.css:717). The second picture hides the letters and the outline together, so the check measures against the milestone's tint, not the outline that really touches the letters.
   - A number in `text-2` with that outline would be red, though what touches its letters is the card, where the spec measured that grey at 5.0 to 1.
   - The strict reading is defensible, because the library says "against what they sit on". But README.md:30 lists what is left out and doesn't name the outline. Add it, and tell the Builder.
2. **README.md:30 cites the wrong source.** Line 95 of the audit is a finding ("none … measured below 4.5:1"), not a rule. Cite S-020 AC17 (specs/S-020.md:443).
3. **The ground is sampled across the whole name.** The number can be judged against a tint that lies only under the title. Sample each piece's own box, or say so in the README.
4. **AC1's sentence on deployments and checks of main has no proof until the desk draws them,** though J1 lists it as a case. Ask the Builder for a small test of their own that gives the map's lane rule a made-up deployment and status.

**Not checked:** any run; whether the wrong desks go red; the owed runs. The diff was the file you gave, since I have no Git.

**D-050:** I passed S-030's plan and these checks at 56243a5f. I hadn't noticed then that names were not held to 4.5 to 1, or that the pointer itself wasn't held at the grey's end.
