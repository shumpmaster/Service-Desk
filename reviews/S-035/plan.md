Verdict: PASS
Outcome: S-035 draft 6 (5a749130) passes. All six mends keep their tests' meaning, and AC3 and AC4 hold. Three short word fixes go in before the owner sees it.

By reading only; I ran nothing. Base path: scratch/df35/. "Plan" is specs/S-035.md. The mended lines are in scratch/segrun/mend.py and segtrial's S-030/zz-names.test.mjs. segtrial's own s030-names.test.mjs is unmended.

## Words before the owner

1. **The question, plan :213-215: "about half of all steps have none" is too low.**
   - The plan's own counts give 62% without a card in Service-Desk (:33, :187), and 59% over the three lists (3,432 of 5,861).
   - "About half" fits only the newest 100 rows.
   - Say: "more than half of all steps have none".

2. **The question, plan :207: it leaves out that milestones and sprints now share one size.**
   - The owner chose three sizes in November (22, 17, 15). The new ones are 28, 20 and 20, so one of his distinctions goes.
   - The library paragraph says so (:133), but the question doesn't.
   - Add: "Milestones and sprints now share one size; their labels and the sprint's green bar tell them apart."

3. **AC3, plan :64: "What tells the two apart stays as today: ... the milestone's ring" is not true of today's list.**
   - The list draws no ring for a milestone: `levelNode`, src/lib/tl-page.js:1171-1206, and the styles at src/public/timeline.css:400-423. None shows in the picture.
   - The ring is only in the library's words (docs/design/library/components/LevelRails/README.md:7).
   - Take "the milestone's ring" out. Otherwise a builder must either add one or fail a frozen line. The label, bar and indent are enough.

None of these changes the design, so no new round is needed. A look at the three lines will do.

## The six mends

| File | Meaning kept? | Why |
| --- | --- | --- |
| S-030/s030-names :14, :17, :35 | Yes, see below | It adds one more allowed end for a cut title |
| S-028/s028-rows :108 | Yes | Height is still compared on the first line, and everything on the others. AC4's new check, the same row with and without its band, covers what is dropped, and more directly |
| S-028/s028-rows :54 | Yes | The white is allowed only for an uncoloured row, and only in its middle. Its edges must be ground. Amber and red are as strict as before |
| S-031/s031-fade :95 | Yes | The page must still be too short to scroll; only the screen grows |
| S-031/s031-map :85, :89 and s031-screens :26 | Yes | Only the starting step changes; every measure and limit stays |
| S-034/s034-list :30 | Yes | It reads the row, not the card's heading. Both are still compared word for word, and "Waiting for you" is still required |

**S-030/s030-names in detail**
- **What the mend adds:** the lane's own room, meaning its last mark, or a whole name's width from its first mark if that is further.
- **Is that the page's real rule?** Yes, and it is older than this plan: src/lib/tl-map.js:895-896 and :911.
- **What still fails the test:**
  - a lane crossing 60 px of the view with no number;
  - a title cut with free room inside its lane;
  - a lower name cut for the top lane's title;
  - a wrong title, or a branch's name.
- **So "title first, number last" is still tested.** Only the top row's branch (:17) is loosened.

## AC3 and AC4
- **AC3 holds** once the ring is out. The sizes, the order of a step's parts and the move of "Show all of it" are clear and can be tested. Line 25 now agrees with the trial's waiting row at 390 px.
- **AC4 holds.** The ground behind the band, the amber line above it and the check with and without the band are sound.

## The owner's question
It is short, and the rest is true. "Eight locked tests' files" and "none loses its meaning" both hold. It is whole once fixes 1 and 2 are in.

## Can wait
1. **s030-names, the lane's end.** The mend uses the last mark that isn't a merge. The page's lane runs on to just before its merge (tl-map.js:438). A top title wrongly cut at the last mark, with lane left before the merge, would now pass. When the check author writes the mend, use the lane's end as drawn. Correct the comment at :9-12 too.
2. **s030-names, the lower row.** Line 18 doesn't get the lane's own room, though the page applies it there too. It is green now, but could go red for the same reason later.
3. **AC4's fail line, :79.** The amber line is itself a colour on the band. Add "but for the amber line".
4. **The question's "about one seventh", :213.** It was measured on Service-Desk only (:188). "On the desk's own list" would be exact.
5. **AC3, :54.** "Sections stand above everything in them" isn't true of a sprint inside a milestone, now the same size. "Above every step and card in them" is, and matches the fail line.

## Not checked
- Any run. The greens are the Builder's (scratch/rev/s035-reds.md). Only s028-rows and s030-names ran whole; for the other four files, only the mended checks ran.
- The two mends with choice A, beyond their lines in the plan.
- What the plan itself lists as not run (:159) or not tried (:191), and the other two projects' lengths.
- The parts of the plan outside your three questions.

## D-050 flag
This touches my own earlier checks.
- I passed draft 3, which named one locked test to change. The trial found eight files.
- I also reviewed the plans or locked checks of S-030, S-031, S-028's successors and S-034, whose tests are mended here.
- I can't say whether the ring line was already in draft 3. If it was, I missed it then.

