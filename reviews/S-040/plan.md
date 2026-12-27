Verdict: PASS
Outcome: The plan is sound for its size. Nothing on home loses its only way to the list, and I found no fault it would let through. Make four small corrections before it goes to the owner; none needs another plan round.

Base for all paths: /tmp/claude-0/s/833008158648/scratchpad/df40

**Must-fix points: none that block.**

**Correct before the owner sees it**

1. **A second step in tests/desk/S-027/steps.mjs must change too (:17-21, `openNeedsYou`).** The plan (specs/S-040.md:65) names only :5-13.
   - `openNeedsYou` learns from the bar whether the panel is open. With no bar on home it will always read "shut" and tap the tab.
   - tests/acceptance/S-027/s027-count.test.mjs:62-63 opens the panel on home, leaves it open, then calls this step. The tab (z-index 40, timeline.css:132) lies under the panel's shade (48, :1134), so that locked test should go red.
   - Line :67 would then stop the work.
   - Mend: name :5-21, and say that both steps read "open" from the panel, not the bar.

2. **One of the Builder's tests is missing at :66.** tests/desk/browser/s034-order.mjs:244 opens home and waits for "the bar with its count". Without a bar it waits 60 seconds and fails.
   - I found no workflow or package file that runs this file, so the break could go unseen.
   - Mend: add :244, wait there for the tab's number instead, and have the Builder run the file once.

3. **Question 1 should not be asked as a choice** (see the third answer below).

4. **Question 2's recommended answer states no cost, while B states its own.** Add to A: "It is easier to miss: only the number changes." Also say what B leads to. AC1, AC2 and several checks would change, so B means a short redraft.

**The three things you asked**

1. **Is the table right and whole?**
   - For the locked files, yes. I read all of S-028's test files except s028-rows and s028-atwork, which I only searched, and s034-phone. Every place that needs the bar on home is in the table, and each line says what the plan claims.
   - The uses of the bar I found in S-030, S-031 and S-035 are on project pages. S-031's two tests on home need no bar.
   - tests/desk/s028-float.test.mjs and s035-page.test.mjs name the bar but don't use it on home, so leaving them out is right.
   - The gaps are points 1 and 2.
   - One row needs a word more. s028-glass.test.mjs:94 also demands at least three blurring pieces with the panel open. On home I count two without the bar, the panel and the tab bar. The row should say that home's floor becomes two, so the Check author doesn't drop it.

2. **Does something on home lose its only way?** No.
   - **A step known to wait:** home's line is always drawn (tl-home.js:592-594) and opens the panel by the same code as the bar (tl-float.js:388). The tab is there too.
   - **Scrolled down:** the tab bar's coming and going does not depend on a bar being drawn (tl-float.js:140-165).
   - **Closing:** focus already falls to home's line, then the tab (:312).
   - **Reload:** reopening does not use the bar (:492-496).
   - **One state is not named.** AC1's "None known yet" covers only a project still being read. The same holds when nothing is known to wait and a project can't be read: home then has no line that opens the panel. Nothing is lost, because home shows that project's own block and the tab works. Add "or one that can't be read".

3. **Are the questions fair and short, and is the yes needed?**
   - **The removal needs no second yes.** L-0249 is plain: "Yes, remove the side bar from home only". Offering "B. No" reopens what the owner settled.
   - AC4, AC5 and the S-031 line are not in L-0249's list, but they follow from it: a bar that isn't there can't be tapped twice or take the focus back.
   - **The owner must still be told what is lost.** L-0249 told them that the line and the tab stay, and that the tab opens a page. It did not say that the list is no longer always one tap away, or that "1 new" goes.
   - **Mend:** make question 1 a short statement, then ask only question 2. For example: "You ruled that the bar leaves home. What goes with it: scrolled down, the list is no longer always one tap away. You stop for about half a second or scroll up a little, then tap Needs you. That opens the list as a page, so you leave home; at the top, home's line still opens it over the page." Then ask question 2, and say that answering A approves the plan as written. That gives the freeze its approval without asking again.

**Lesser points**
- specs/S-040.md:79 lists the approved words that change, but leaves out specs/S-028.md:39 ("Something newly waits: Full, once, with '1 new'"). On home that row changes too. The matching row is specs/S-031.md:73.
- Everything else I checked in the cited code holds, including the push from Needs you to a project (timeline.js:1899).

**Not checked**
- The tests of S-036 and S-039, which are on other branches, and the two `git diff` claims (:81).
- How any of this looks or behaves in a browser. The red test in point 1 is from reading, not a run.

**D-050 flag:** I passed the plans or locked checks of S-028, S-031 and S-034 earlier. The approved words this plan changes, and the tests in its table, are ones I had checked. In those checks I did not ask whether the bar would cover the arrow on home's project cards, which is the fault behind this plan.

I read only and ran nothing. No fact here came from memory.

