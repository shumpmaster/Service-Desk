Verdict: FAIL
Outcome: The bell and the map card sit together cleanly at both widths in both themes, but when a cut hides the current phase's heading, the "N new since you looked" count disappears from the page, which the bell did not do on its own.

**In plain English.** The bell sits at the end of the pill row inside the map's floating band. It stays there at the top of the page and when scrolled, and it never overlaps the pills, the card or the open filter panel. On headings, the fold dot and "N hidden" sit together without crowding. On the operating model's page, which has no plan, "5 new since you looked" comes first and "Nothing open matches “Research”" sits under it, as the brief says. There is one problem. On a project with a plan, the count lives in the current phase's heading. The map's cut hides any heading with nothing kept under it. When the cut leaves nothing in the current phase, the count goes with the heading. In that state Model-Lab's page shows only "Nothing open matches “Reviews and checks”…", while the bell above still shows its dot. That is the blocking finding.

**What I ran** (everything is under /tmp/claude-0/s/370755368728/scratchpad/dr-bell/r7/)
- **Checkout.** /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell at c177f75b. `git status` was clean before and after. `cmp` shows the src/lib and src/public/lib copies of tl-page.js, tl-map.js and tl-bell.js are identical.
- **Base worktrees.** I made two detached worktrees of my own: a99846bf (map, no bell) and 745fbe0e (bell, no map). Both are now removed and pruned.
- **CSS merge check.** For timeline.css, head minus a99846bf equals the bell side's own added lines exactly, and head minus 745fbe0e equals the map side's. The merge removes no CSS line, and neither side's added lines contain a colour literal (grep for hex and rgb() found none).
- **Fixture pages.**
  - tools/gen7.mjs is the map's round-4 generator with a bell model attached (a last look on 16 Dec) and 15 new states. It writes drawnRows to gen/*.rows.json.
  - tools/cap7.cjs captured them over the real CSS (style.css, sandbox.css, timeline.css on html.sb.tl-page): 360×740 and 414×896, light and dark, at scroll 0 and 400. That is 120 captures in shots/.
- **Real desk.**
  - tools/real7.cjs runs the head's own timeline.js (createTimeline, installMap) over the same CSS. It draws Service-Desk, Model-Lab and Personal-Org-Operating-Model, with last looks held.
  - At each project, width and theme it captures:
    - the page at the top and scrolled 420;
    - the filter panel open, then closed;
    - each cut by real taps (Service-Desk: Your decisions, Research, branch 3.2.1 off; Model-Lab: Reviews and checks; Operating model: Research, Big moments), at the top, scrolled and full page;
    - the bell's sheet, and the page after closing it.
  - That is 184 captures in real/, with report.json and summary.txt. The same harness ran at both base worktrees (real-base/, real-bell/).
- **Tests.** `node --test` on s020-bell, s020-map*, s020-ahead: 79 pass, 0 fail. The full suite, locked runners, surface_guard and trailers are the Reviewer's, as the brief assigns.
- **Clean-up.** The TMPDIRs are emptied after their runs. No process of mine is still running.

**Blocking**
1. **The J14 count is lost when the cut hides the current phase heading** (part A item 1: P-001-design-discovery.md answer 8; S-020 AC50 and J14; the brief's "behave as on their own").
   - **Code.**
     - The count is drawn only inside the current phase's heading (src/public/lib/tl-page.js:710).
     - levelNode returns nothing for a heading the cut empties (:697).
     - The fallback line at :870 checks whether the tree holds the current phase, not whether its heading is drawn. So with the heading cut away, no count is drawn anywhere.
     - The code's own rule at :869 ("with no phase heading on the page … the count heads the list on a line of its own") no longer holds after the merge.
   - **Real desk.** Model-Lab with "Reviews and checks" (real/Model--414-dark-cut-review-top.png) draws no `.tl-newc` and no heading, only "Nothing open matches…". Before the cut the same page shows "2 new since you looked", and so does the bell side, 745fbe0e (real-bell/).
   - **Fixture.** gen/sd-hidephase (Service-Desk, Research with 3.2.1 off) reads "Nothing open matches “Research · 1 branch hidden”" with no count. The operating model in the same kind of state keeps "5 new since you looked" above the line (real/Person-360-dark-cut-research-top.png).
   - **Why it matters.** The same state reads differently depending on whether the project has a plan.

**Checks that pass**
- **The bell in the band (items 11, 12, 25).**
  - In all 176 page captures, the 44×44 capsule is at the row's right end (x 300 at 360 px, x 354 at 414 px) and inside `.tl-band`. It overlaps neither pill nor the map card, at the top or scrolled (y 58, then y 8 when sticky).
  - Against base a99846bf, the band, card, summary line, filter button, ✕ and open panel boxes are identical in 152 of 160 comparable captures. The other 8 differ only by the page's scroll after a redraw.
  - The project pill narrows by 52 px to make room for the bell. Example: Service-Desk 260 to 208 at 360 px (real/Servic-360-light-top.png, real/Servic-414-light-panel.png).
- **The map card with its line and filter, panel open and closed.** The card's top row and filter button sit where they did at base. The open panel spans the card's edge and never meets the bell.
- **`new` marks with a cut on.**
  - Research cut on Service-Desk: "Phase 3 Build · 10 hidden · 4 new since you looked". Fold dots on 3.2 and 3.2.1, and one row dot on 3.2.1.3. drawnRows gives the same marks (gen/b-research.rows.json).
  - "Your decisions" hides milestone 3.2, which holds all four new events. No dot is drawn, and the heading says "4 hidden · 4 new since you looked" (real/Servic-360-light-cut-you-scroll.png).
- **Fold dot beside "N hidden."**
  - The 7×7 dot sits before "SPRINT 3.2.1" (x 63) on the label line. "3 hidden" is 400 12px/16px on the meta line, next to "4 events" (x 130 against x 187).
  - Contrast is 4.84:1 light and 7.33:1 dark (real/Servic-360-dark-lane-3.2.1-scroll.png).
- **"Nothing open matches" after the count line (no-plan project).**
  - The count is 600 13px/18px with 8 px below (y 372). The line under it is at y 400, 400 13px/18px.
  - Contrast: 15.72:1 and 4.84:1 light, 18.82:1 and 7.33:1 dark.
  - On a plan project, "Nothing open matches" comes first and the phase heading carrying the count follows it, which reads correctly.
- **Contrast, width, errors, tokens (items 10, 12, 25).** 0 texts under 4.5:1, 0 sideways scroll and 0 page errors in all 304 captures. The only errors logged are my harness's, from one branch switch it could not tap after a cut. The merge adds no new size, weight or colour.

**Non-blocking (already at base a99846bf, not made worse)**
- **"…sits in folded milestones" when nothing anywhere matches** (item 19; tl-page.js:874).
  - The words say the matching events sit in folded milestones. On the operating model (no milestones, Research 0) and on Model-Lab (Reviews and checks 0) there are none.
  - Identical text at base (real-base/).
- **`.tl-mempty`'s spacing is zeroed.** Its margin (timeline.css:675) computes to 0, because sandbox.css:78 sets `p` margins to 0. This is the same cause as round 6's finding 1.
- **Carried.**
  - Long project names run under the phase pill (dr-map round 1).
  - On a row without a number, the new dot sits alone on its own line.
  - No web font is loaded (item 23).

**Open question.** For the Chief of Staff: should the count, when the cut hides the current phase, take the no-plan line's place at the top of the list (as :869 says) or not show at all? The first matches the bell on its own. That is my reading, but it is your call.

Nothing in this report came from memory.
