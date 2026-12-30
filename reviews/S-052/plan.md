Verdict: PASS
Outcome: The plan puts a line where earlier steps are missing, and looks for the cause of the lost steps before it mends them. It can be tested as written.

File: specs/S-052.md, draft 5 at e2e1ff75. Draft 3 put in the two additions of round 2; draft 4 (a8858041) changed AC2 and passed round 3; draft 5 puts in round 3's three additions.

**Round 1, draft 1 at 24b9bf1e: FAIL,** six points of wording. **Round 2: PASS,** as handed over:

File: /tmp/claude-0/s/833008158648/scratchpad/df52/specs/S-052.md, draft 2 at b6983800.

Outcome: all six points of round 1 are mended. The new parts hold, but for one leftover line that says the opposite of AC3, and one missing line about keeping the two parts' checks apart.

## The two additions
1. **:51, the library card LevelRails.** "The list's own line never stands in one" contradicts the new AC3 (:30), where the line does stand in a sprint inside a milestone the owner opened. **Put instead:** "adds: the list's own line never stands above one of that part's own steps".
2. **:11, the two parts.** Nothing says that part 1's locked checks can be green without part 2. AC5's check also isn't locked until the trial's times are in. **Add:** "Each part's locked checks stand in files of their own, as S-049's did. Part 2's are locked after its trials, and part 1 merges without them."

With these two in as written, I don't need to see it again.

## The six points
| Round 1 | Now |
|---|---|
| 1. The loaded trial hid the fault | **Met.** Two trials, the first with the check's own 6 s. The weak evidence of ten clean runs is said (:80-87) |
| 2. The small trial lacked a case | **Met.** Four cases, with an old step at the pointer (:72-79) |
| 3. AC5 couldn't fail | **Met.** It has a time, and a list never built or never asked for fails it (:39-43) |
| 4. AC4 promised too much | **Met.** The exceptions are named, and 25 steps at once are checked at Now (:34-38) |
| 5. A part inside a part | **Met** in "Words", AC3 and J1, but for :51 |
| 6. The owner's question | **Met** (:111-118) |

## What you asked me to press on
- **The split:** right. The line needs nothing from part 2, and rollback and cost are given for each part. It needs only addition 2.
- **The 10 seconds:** a fair choice. S-025:82 does say 5 s for a first open's last read, on a slowed phone. An ordinary push takes about 1.6 s, reading included. So 10 is well clear of normal and still catches a stuck grey. Giving any higher number to the owner is right.
- **The 130 seconds:** the sum holds: 60 for the first builder, 60 for the second, then the 10. It is the longest case. With the builder's code already loaded, the first wait is only 20 s, so the check should expect about 90 there.
- **The innermost part:** it matches how the desk sorts its steps today (tl-page.js:612-616).

## The question for the owner
Plain and whole, taking the pictures as there. It says what a tap does, what both choices cost, that two more mends come with the answer, and that these may end as checks alone. The folder docs/handover/P-005/s052-gap/ isn't in this tree yet. It must be filed before they are asked, as :110 cites it.

## Lesser
- **AC5 (:39):** say that the seconds count only while the page is on the screen. The desk stops its own waiting when the page is hidden (timeline.js:488).
- **Facts:** add an earlier sighting of a stuck grey. In reviews/636/_s039-design-round2.md:21 the page stayed grey for over 40 s, with the clock sped up. It wasn't seen again in 17 tries. It is weak, but it is the only other one on record that I know of.
- **Stop rule (:105):** say whether "three each" is for each part or for both together.

## What stays unproven
- **The cause of the lost steps.** It is by reading only, until the small trial.
- **Whether the grey really sticks,** or is only slow on a busy machine.
- **That no locked test must change.** The list was found by reading, before S-038's work. One that turns red stops the work.

## Not checked
I read only and ran nothing. I had no Git, so I read draft 2 whole instead of the diff. I didn't see the pictures or S-038's unfinished code.

**D-050 flag:** I passed S-049's and S-039's plans, on which this rests. I raised neither the far-off button nor the check that can't tell stuck from slow.

No fact here came from memory.


---

# Round 1, as handed over

**Verdict FAIL**

File: /tmp/claude-0/s/833008158648/scratchpad/df52/specs/S-052.md, draft 1 at 24b9bf1e.

Outcome: the gap line is a sound, small mend, and the cause given for the lost steps fits the code. But the loaded trial can't bring back the fault it is meant to explain, AC5 can't fail, and AC3, AC4 and the owner's question each promise something that isn't so. All five are mends of wording.

## Must fix

**1. The loaded trial (:58) would hide the lost steps.**
- The fault needs the second push to land while the first is still grey. That happens only because the check gives up after 6 s and sends the next push (s039-lib.mjs:135-137; s049-checks6.md, section 3).
- Told to watch the grey for 60 s, the trial holds the next push back until the grey goes. The two pushes then never share a drawing. It could end in "shows nothing" for that reason alone.
- **Mend:** two loaded trials.
  - *For lost steps:* the check's own 6 s, ten runs.
  - *For the grey:* one push, then no other for 60 s, ten runs.
- **Say what ten clean runs mean.** If the fault still comes once in three, ten clean runs happen by chance about 1 time in 60. If it comes once in ten, about 1 in 3. So "shows nothing" is weak evidence, and :59 should say so.

**2. The small trial (:57) needs one more case.** If the cause is that nothing is handed over while the page settles, then **one** push should lose one step too. Two in one drawing would only make it two.
- **Mend:** four cases: one push and two, settled and settling. Each has an old step at the pointer, by its address, as in `s039-grey` (pull request 717).
- Expected if the cause is right: 0 and 0 lost when settled, 1 and 2 when settling. Any other result means the cause isn't fully understood.

**3. AC5 (:32) can't fail as written.**
- "Goes by itself" has no time.
- The condition "and its list is built" leaves out the likeliest fault. If the list is never built, or its build is never asked for, the criterion is met with the page grey for ever.
- **Mend:** count from the last answer the push needs. For example: "Once the last answer it needs is in, the grey goes within N seconds with no other push or check." Give N, with its reason. A silent build is given 20 s, then 60 s (:71), so that case needs a limit of its own or must be named as left out. Say also what holds when a read fails: the grey stays, and the page says why.

**4. AC4 (:28) promises too much: "no step it showed goes".** Some steps rightly go:
- a commit that a merge folds into another step's row;
- a step whose branch was rewritten or deleted on GitHub;
- a step in a part the owner folds, or one the map's filter hides.

A check written to the letter would be red on right code.
- **Mend:** "No step it showed drops off because newer ones came in." List these exceptions, and say that a step folded into another's row counts as still there.

**5. AC3 (:26) clashes with AC1 when an open part stands inside a part the owner opened.** The desk goes by the **innermost** part (tl-page.js:612-616). Say the owner folds and reopens a milestone, and the page itself opens the newest sprint inside it. That sprint's steps still belong to the list, and are counted in its number. If the earliest step is there, AC1 wants the line above it, and AC3 forbids it ("never stands in such a part").
- **Mend:** define both by the innermost part, here and in "Words" (:11). Add the case to J1.

**6. The owner's question (:78-84) isn't whole, and one line isn't quite true.**
- *"A tap there brings the steps in at that place"* (:81). AC2 (:21) says that steps of a part further up come in there, out of sight. Say "most come in there; steps of an earlier part come in at that part".
- After a tap the line moves up, above the newly shown steps. Say so.
- *"Steps … never drop off its top as new ones land"* (:84) needs AC4's exception: back at Now, the list may return to its newest steps.
- The third mend, the grey that can stick, isn't mentioned. Nor is it said that either may end in checks alone if the trials show nothing (:59). One plain sentence does it.

## Your five points
1. **Can each criterion fail?** AC1, AC2 and AC3 can, once AC3 is mended. AC4 would fail on right code. AC5 can't fail.
2. **The new line beside what is there:**
   - *Folds:* yes, but for point 5.
   - *"Earlier here":* yes, it has its own name and count.
   - *The row being read:* yes. AC2's 2 px is S-049's own measure, for headings and steps alike. One thing to settle: the focus stays on a line that may now be far off the screen. That is as with the list's button today, but say it is meant.
3. **No locked test changes:** I found none that must, by reading.
   - Every look-up I found takes the list's button by `data-k="tl-earlier"` or as the first "earlier" button in the list. So the gap line must carry neither `data-k="tl-earlier"` nor `data-earlier`, and must come after the list's button. **Write that down:** :43 says only "its own".
   - Name one more to run first: **S-035's s035-look.test.mjs:94-95**. It wants the same keyboard stops in the list as the old code, in the same order, and the gap line is a new stop. Its sample looks short enough that nothing is left out, so it should stay green.
   - `drawnRows` (tl-page.js:868-871) lists the page's rows for the older checks. Say whether the gap line appears there.
4. **The trials:** not sharp enough yet. See 1 and 2.
5. **The question:** the owner's to answer, and plainly written. **Yes, show a picture first.** They choose by picture, and "where a line stands" is hard to judge from words. Show A and B on the real list, each with the page's top and the gap. For A, add the moment after a tap. File the picture and cite it in the question.

## Lesser
- **AC1 (:15 and :18):** "shows whenever that button does" and "none is drawn where…" contradict each other. Add "but for the case below".
- **AC2 (:21):** "the new ones stand below the line" isn't always so, by its own next sentence. Say "those of the same part".
- **"The earliest step" (:11):** some steps have no recorded time and are always drawn. Say they don't count.
- **:91:** S-035's length check measures the newest 100 rows and allows 20% (s035-length.test.mjs:8-17). It doesn't measure the page's height. Running it first is still right.
- **AC4 (:30):** give the check a number, such as 25 steps landing at once at Now. With fewer than 20, the case never arises.
- **Two mends in one plan:** the line and the lost steps share little but files. If the trials drag on, say that the line may land alone.

## Not checked
I read only and ran nothing. I read parts of the page's code, not S-038's unfinished work, which will move these lines. I searched the locked tests by the button's names and for tests that go through the list's buttons. A test that finds it some other way could still turn red.

**D-050 flag:** I passed S-049's plan, whose folds this line must fit, and S-039's, whose check can't tell stuck from slow. I raised neither the far-off button nor that limit then.

No fact here came from memory.


---

# Round 3, draft 4 at a8858041, only what changed in AC2: PASS, as handed over

**Verdict PASS** on what changed in AC2, with three small additions, worded below, to go in before the freeze.

File: /tmp/claude-0/s/833008158648/scratchpad/o52/specs/S-052.md, draft 4. I judged AC2, the S-049 row in the table, J1's new case and the two new facts. I also saw that both of my additions from round 2 are in.

Outcome: the change is right and closes a real gap. Reading the code, I find the likely cause convincing. The desk puts the focus back without scrolling, and then S-049's rule (timeline.js:2032-2037) scrolls up by the whole distance to the button.

## The three additions
1. **The exception must cover the row being read too (:26, :51).** S-049's rule moves the page for **any** control or row in the list that gets a visible focus and starts above the bar's foot. A tall step at the pointer often starts there. Focusing it after a key press would then move the page, against the 2 px. The table names only putting the focus "back".
   - **In AC2, add:** "The page doesn't move for either focus, even where the row being read starts under the bar."
   - **In the table's S-049 row, put:** "the page doesn't move when the desk itself sets the focus after an 'Earlier' press, on the row being read or on the list's button. For every focus the owner moves, its words stand." Then drop "Its words stand", which isn't quite so with an exception.
2. **What gets the focus where the row being read is a heading.** Today's code would make the whole milestone focusable (timeline.js:1177-1179), and a screen reader might then read out all that is in it. **Add:** "On a heading, the focus goes to its one control (S-049 AC9); on a step, to the step itself."
3. **Where no row is being read.** This happens when none is near the pointer (timeline.js:1421). **Add:** "With no row being read, it goes to the step that stood right under the line."

With these in as written, I don't need to see it again.

## Your questions
- **S-049 AC9:** no clash once addition 1 is in. Its locked check goes up the list with Shift+Tab (s049-fold-voice.test.mjs:24-26), which is the owner's own move, so it stays green. **The exception must hang on the desk's own press,** not on "a key was used", or that check goes red.
- **S-020's older test** (tests/desk/s020-page-2.test.mjs:134): no clash. It wants the focus back on the list's button after that button, and AC2 keeps that. s049-earlier.test.mjs:81 wants only that the focus isn't lost.
- **AC3:** no clash. Which row is being read doesn't depend on whose part it stands in.
- **Can its check fail?**
  - *By script:* yes. The list's button threw the page to its top 4 times of 4.
  - *By key, on the gap line:* yes, for a build that sends the focus back to the list's button. A tall step at the pointer, starting under the bar, catches addition 1. Make it a case.
  - *By key, on the list's button:* hardly. To press it by key you must first be on it, so it is on the screen. Keep it, but it proves little.
  - *VoiceOver itself:* no. A script's press stands in for it. Say so in the plan, and try it once on a real iPhone after the deploy.
  - Prove the script and key cases red on code without the mend before locking.
- **Is the focus on the row being read right?** Yes, for one press: that is where the person is, and the page stays still. The cost is for someone who wants several pages by keyboard. After each press they must go back up through the new steps to reach the line again. The list's button keeps its focus and does that better, which is one more reason for choice A. If they choose B, this point has to be thought through again.

## What to tell the owner
No new question; it doesn't change A or B. One sentence is owed when you report their answer or the freeze, because it changes how an approved plan (S-049) works: "We also mend this: loading earlier steps by keyboard or VoiceOver could throw the page to its top. Now it stays where you were reading." Say "could", as it was seen only by a script so far.

## Lesser
- If leaving the rule out for one press shows another cause (:96), AC2 still stands. Say that the mend then follows that cause, as part 2 does.

## Not checked
I read only and ran nothing. The cause is by reading, mine as well as the plan's. How VoiceOver treats a focus set by the page on an iPhone is untested. I didn't open the pictures.

**D-050 flag:** I passed S-049's plan with "a focused row is never left under the bar", and didn't see that it could move the page when the desk sets the focus itself. I passed this plan's draft 2 without asking about a press that isn't a touch.

No fact here came from memory.

