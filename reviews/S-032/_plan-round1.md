Verdict: FAIL
Outcome: A short list first is the right idea, and the sums behind the choice add up. But the seconds between the two lists aren't yet true everywhere, frozen words and locked tests are missed, and question 1 leaves out what the owner gives up.

Paths are under scratch/d32/. "S-032:54" means a line of specs/S-032.md.

**Must fix: what the owner sees between the two lists**

1. **A jump to an old waiting step lands among the wrong neighbours.** This is the page's main jump.
   - The short list holds "every step that waits on the owner, however old" (S-032:41), without the steps round it. Its row would stand right beside much newer ones as if nothing lay between, though AC3 promises the same rows and order.
   - The map does the same: it spaces steps by their count, 30 px each (src/lib/tl-map.js:262-264). So the old step stands next to the newest ones, and its surroundings change when the whole list lands. AC4's "the part of the map on the screen" can't stay.
   - AC3 puts "still loading" only past the oldest row and at the map's left end.
   - Say what stands in every gap, in list and map. Or carry the steps round each old waiting one. S-020 AC19 asks for the step "among the events … just before and after it".
2. **The bell and home are missing from AC3's table.**
   - The bell counts what is new from whatever list the page holds. "Mark as seen" then marks everything up to that list's time (src/lib/tl-bell.js:210-226).
   - With only the short list, a device that remembers its last look could show too low a number, and mark steps as seen that it never showed.
   - Home's strip draws from the same list (src/public/timeline.js:723).
   - Say what both do until the whole list is there.
3. **A "still loading" line at the pointer has no rule.** An owner scrolling back will stop just there. J2 names the case but doesn't answer it, and AC4's "the row at the pointer stays" can't hold for a line that goes away. Say which real row is held.
4. **The job checks less than AC3 promises.** It compares only "the opening page" (S-032:43), and the evidence covers the opening's 20 rows (S-032:119). AC3 promises all the newest rows. Two of 160 points already differed in order. Compare every row, fold and map lane the short list can draw.

**Must fix: criteria that can't hold or be checked**

5. **The 150 KB ceiling contradicts itself.** "Never more than 150 KB" (S-032:41) and "never above 150" (:22) stand against "past 150 KB if it must" (:43). Holding fewer of the newest 300 doesn't help when one merge folds in hundreds of steps, or many old steps wait. Say what gives way, and what AC1's 6 seconds means then.
6. **The year's test may prove nothing.** The short list also holds all phases, milestones and sprints, every pull request that names a sprint, and the plans' milestone lines. All of these grow. The trial with 41,155 steps came out at the same 68 KB, and the plan doesn't say whether they grew too. Say how the made-up project is made, with these growing at today's rate.

**Must fix: frozen words and locked tests not named**

7. "Changes neither" (S-032:9) isn't so:
   - **S-031 AC6:** the map stays "until the new one replaces it in the one draw that ends the grey". AC4 here replaces it earlier, while still grey.
   - **S-030 AC5:** the filter's cuts keep "the same rows and the same counts … before and after the grey ends". AC3 here shows fewer rows and no counts.
   - **Locked tests:** they aren't "all under tests/acceptance/S-027/". s029-page.test.mjs:72-73 needs the `list` request to go before every other, so it fails. S-030's checks of the filter while grey, and S-031's of the greyed map, also need a look.
   - The stop rule (S-032:140) would stop the work on these as written.

**Must fix: the simplest way**

8. **One simpler form isn't weighed: the short list as an extra that may be missing.** The whole list and records don't change. So keep the version, and let a missing or bad short list mean "ask for the whole list, as today".
   - The old and new desks would then work with the same sets. There'd be no half-made changeover, and going back wouldn't need three approvals first.
   - AC6 now throws away a good whole list because its short one is bad.
   - It needs S-027 J2's version rule named as changed. If it is worse, say why.
9. **The order can't work as written.** It tries a preview before the three workflow changes (S-032:110), but with a new version the preview then has no sets. S-027 says no preview is judged before all three projects have one (specs/S-027.md:148).

**Must fix: question 1**

10. It doesn't say what a yes means:
    - Older steps come **later than today** on a weak signal: about 10 to 12 seconds (limit 14), where the whole list now shows at about 8.5.
    - Only the newest rows stay at 5 seconds. The "still loading" gap grows with the project: by the plan's own sums, to 20 seconds or more in a year.
    - While it loads, the filter has no counts, and an older step may show only as a card or a line.
    - The 5 seconds is a sum. Nothing has been tried in a browser.
    - The three workflow approvals come later, each on its own.

**The choice itself**
- I checked the table's sums and they hold. Tighter packing only buys weeks, so the short list is the right pick.
- Not checking with an iPhone whether it opens Brotli is fair, since no Brotli row wins even if it does.

**What it asks of the three projects:** one workflow approval each, said plainly. Point 8 could make those approvals safe in any order.

**Question 2** is clear, and right to ask.

**Can wait**
1. Give the grey's time as measured today. If it is already near 60 seconds, the 0.8 more could break AC1 by the time this is built.
2. "It is always in the short list" (S-032:54) isn't true of a step newer than the set. S-027 AC10 covers that one; say so.
3. The phase pill's jump to an older phase isn't in AC3's table.
4. Say what the line reads when the whole list keeps failing or the phone goes offline. "Still loading" alone wears thin.

**Not checked:** I ran nothing and measured nothing. I read the parts of the bell, map and page code that the points cite, not all of it. I didn't open the index-test report.

**D-050 flag:** I passed the plans of S-027, S-030 and S-031, and S-029's locked tests, which this plan extends or breaks.
