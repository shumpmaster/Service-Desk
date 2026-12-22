Verdict: PASS
Outcome: The plan map, phase pill, slide and larger touch areas work on real records with nothing false shown; what remains is two brief flaws during the slide and an older gap: the branch map does not change phase.

Read: `c0c964e4..89334f00`, in my own worktree. I drove the page in Chromium at 360 px (touch checks also at 1280) on the three projects' records in the local audit clones, plus the portfolio.

1. **Plan map against Ahead: holds.**
   - On Service-Desk (M11, M9, M10, Launch gate) and Model-Lab (M9 to M15, two gates), every milestone and gate has its station, in Ahead's order and state.
   - Nothing is drawn as reached. No real record has a reached milestone ahead, so only the unit test covers that ring.
   - Personal-Org-Operating-Model has no plan: it draws Now and the "No plan on record yet" words, with no rings. The portfolio has no map card, as before.
2. **Phase pill: holds.** It matched the row at the pointer at every step down all three pages. Rows in no phase, and all of Ahead, show the current phase. It kept its phase through a minute's redraw and "load earlier", and a reload in Ahead kept the current phase. Folding and unfolding the map card also works.
3. **Slide: holds, with two brief flaws below.**
   - Scroll position, back and forward, the landing and the final state are right. Focus and place are the same with reduced motion on, where nothing moves.
   - A sheet opened by address from home does not slide.
4. **Touch areas: no tap lands on the wrong control in the list.**
   - I tested five points on each control's drawn box, 23 to 53 controls a page. Every one reached 44 px; on the base, event titles were as low as 19 px.
   - In the project menu, a row's last 1 px now belongs to the row below, which is harmless.
   - Check this again once builders 13 and 14's row changes are joined.
5. **Cost: holds.** Scrolling made no reads. A scroll step took about 0.8 ms on average, 9 ms at worst.
6. **Core screens: hold.** Home, Work and two other core addresses open with no errors and no leftover layer, even when opened mid-slide.

**Locked tests at 89334f00:** 18 map, page, words, address and card files gave 241 results, 2 red. The same 2 are red at c0c964e4 with the same messages: AC53 (a handover sample), and J17 with AC55/AC52 (`places` for the handover flag and spend). S-025 and the full desk suite were not run. The surface guard passes, and the s020 map and ahead-map desk tests pass (41 of 41).

**Not blocking** (both in `/home/user/Service-Desk/src/public/timeline.js`)
- **A sheet tapped during the slide.** About, tapped mid-slide, is drawn off-screen until the slide ends (0.42 s at most), then stands correctly. `readyPush` leaves the slide running because it is the same project. Ending the slide whenever the new place is a sheet or reader fixes it.
- **A redraw during the slide.** Tapping a fold mid-slide makes the new page jump into place while the old one still slides over part of it, until the slide ends. A read arriving then should do the same; I did not test that.

**Your judgement: should the branch map follow the phase in view? Yes, but neither AC settles it by its own words.**
- **AC52** says only that Ahead gives the plan "(AheadSection, AheadSheets, PlanAheadMap)". It says nothing about earlier phases.
- **AC9** names both TopPills and "the BranchMap with MilestoneSelect", and says the list marks "the row at the fixed centre **and its station on the map**". With the map held on Build, a Discovery row has no station, so AC9 leans towards following.
- **The frozen design settles it.** TopPills says "the pill follows the phase at the FixedCentre, and so does the map". v56's own code does this (`phLook`, about line 6948, and `r8Phase`, about 7558).
- **The owner agreed to it.** Round 7's drawing for answer 20 has "the lit pill and the map follow the phase at the fixed centre", and answer 23 is "Yes, build it into v31". That is later than MilestoneSelect (answers 18 and 19), whose "whole current phase" answers the map zooming in on one milestone.
- **So this is a gap in the build, not a question for the owner.** It predates this change and was not in this brief, so it does not block. It needs its own small piece: the map redraws when the phase changes, staying within S-025's limits.

Both my worktrees are removed and nothing of mine is running. `b15` now shows an uncommitted change to `src/public/lib/tl-map.js`. It is not mine, and this verdict covers only the committed 89334f00.
