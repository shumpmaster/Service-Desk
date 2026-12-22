## map at Ahead

build/builder/S-020-ahead-map at 89334f00, against c0c964e4.

In plain English: scrolling past Now, the map card turns into the plan ahead. It shows a blue Now, a dotted line, a ring for each milestone and your next gate in blue, and it keeps in step with the list. The phase pill now follows the list, and opening a project slides in from the right and back again. One thing stops it: the milestone names on the new map are chopped in the middle of words. On Model-Lab three of the seven read "The screeni…", so you can't tell them apart by name.

Verdict: FAIL

Outcome: one small fix, the milestone names on the map; everything else in the piece passes.

**What I ran**
- The desk in a browser on the real records of Service-Desk, Model-Lab and the operating model: the map at Ahead at 360, 414 and 1280, light and dark. The scrolling, folding, touch-area and slide checks were at 360.
- The change's own tests: 11 of 11 pass. The timeline's code files match their public copies.
- No page errors, and no sideways scroll at 360.

**Blocking**
1. **Names cut mid-word (AC17: "nothing is cut mid-word where the design gives a short form").**
   - PlanAheadMap gives that short form: "a short name (one word or two)". `shortOf` in src/lib/tl-planmap.js cuts at the eleventh letter instead: "The timelin…", "The screeni…" (M10, M12 and M15), "The first m…", "What the ow…".
   - The builder did copy v56's own cut. But v56 uses it only as a fallback, because its milestones have hand-written short names ("Timeline", "You first") and ours have none on record. The spec outranks the mockup.
   - Suggested fix, with nothing invented: drop a leading "The" and cut only between words, for example "Screening runs", "Branch map…", "First methods". Names Ahead's list also shows stay whole there and in the ring's title.

**What holds**
- **The turn (AC52, PlanAheadMap).** The card turns as Ahead's divider passes the pointer, and turns back above it. Its height does not change (216 on Service-Desk, 172 on Model-Lab).
- **In step with the list.** On every row of Ahead I stopped at, the arrow stood on that row's station and the window moved along. On Model-Lab's ten stations, the map slides to keep the arrow in view.
- **Gates.** "Launch gate · yours" and "Build gate · yours" are in the one blue; later gates are grey.
- **No plan.** The operating model shows "No plan on record yet · its plans are in its own records".
- **The phase pill (AC9, TopPills).** It named the right phase at all 38 headings I stopped at. In Ahead it keeps the project's own phase, as v54 rules. Its menu shows the gates between phases, and a later phase goes to its heading in Ahead.
- **The slide (Motion M4, v34).** Opening comes in from the right and Back reverses it. Home returned to where I had left it. With reduced motion there is no slide.
- **Touch areas (AC17).** The menu's rows and one-line event titles now take 44, and the summary line 45.

**Your other two questions**
- **The folded card that does not turn: leave it.** MapFold gives the folded card one line: the row's number, the phase and the squares. Neither it nor PlanAheadMap asks for a turn. In Ahead it reads "Design" with no number, which is true, and folding and opening kept the row at the pointer exactly in place.
- **Should the branch map change with the phase in view? Yes, and no owner question is needed.**
  - TopPills says "the pill follows the phase at the FixedCentre, and so does the map (MilestoneSelect)". It carries the owner's later answers (20 to 23); MilestoneSelect carries 18 and 19.
  - v56 does the same: its notes say the whole-phase map follows the phase at the fixed centre, and its code redraws it (`phLook`).
  - The two cards agree if "the whole current phase" means the phase in view. The exception is Ahead, where the plan map shows.
  - Today the pill can say "Design" above Build's map. The map stayed put before this change too, so I did not count it as blocking. The mismatch is new, though, so fix it before M7 is accepted, in this round if it is small.

**Not checked**
- I judged the slide from positions and still shots, not how smooth it feels on a phone.
- I did not test "Change the order" moving the rings.

**Shots** are in /tmp/claude-0/s/833008158648/scratchpad/dr-am-shots:
- a.png: the map at Ahead in all three projects
- b.png: 1280 wide, the folded card, the phase menu, and a jump to Launch
- c.png: opening and going back, and late rows in dark

**Made-up parts:** pull request #9001 is one of the "3 things wait on you" on Service-Desk. Everything else is real records.

Nothing came from memory. I did not read the Builder's return, I changed nothing in the repository, and no browser of mine is left running. All three pieces are now returned, and I am ready for the joined tree.

