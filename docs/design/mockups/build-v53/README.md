# Mockup v53: the plan is the page's Ahead, and the Plan tab goes

`../timeline-v53-craft.html`: v52 with each project's page carrying on past Now into **Ahead**, the map card turning with it to the plan ahead, and the Plan tab removed (round 9, answers 14 to 17; library: AheadSection, PlanAheadMap, AheadSheets, and the v53 notes on TabBar, RoundButton, NeedsTab, DeskHome, MapCard, ProjectSummary, BranchMap, MilestoneMap, PriorityList, ReadingOrder, FixedCentre and TopPills).

The owner (decisions/questions/P-005-design-round-9.md): answer 14, “Project specific plans”; answer 15, “I’m torn on this slightly, generally speaking I feel like the plan shouldn’t be a completely separate tab. I feel like it should be the intersection of completed, in progress and future work.”; answer 16, “Yeah that’s exactly what I mean”; answer 17, to the options page docs/design/mockups/options-r9-ahead/ (recommended: A, the tab removed): “I agree with your recommendations”.

## How it is built
`python3 v53.py ../timeline-v52-craft.html ../timeline-v53-craft.html`. A layer only: `source/ahead.css` before v52's last `</style>`, `source/ahead.js` before its last `})();</script>`, and a few `rep()` changes at the source, each asserted to match once:
- the title "Desk Timeline v53" and the footer "Mockup, version 53 (v52 with …; then version 52: …";
- **the Plan tab removed** from the tab bar in force (v40's `tab()`), with Desk lit on home *and* on a project's page; the plan buttons of the two earlier, dead tab bars cleared; the Needs-you view's rule that turned Plan off while it shows, removed. The bar is Desk and Needs you, with the round Now button;
- v31's "go to the phase" handler (the phase pill's menu and the phase row) hands a phase after the current one to Ahead (`window.__ahPhase`), whose heading for that phase it centres.

`source/ahead.js` is option A of `../options-r9-ahead/source/ah.js`, as drawn and checked there, with option B, the tab-as-a-jump, the example estimates and the phone's hash left out (no estimate is on record, so every row says "No estimate yet"). Elements are found by data attributes (`data-ah`, `data-ahk`, `data-ahms`, `data-ahgate`, `data-ahstd`, `data-ahorder`, `data-ahask`; a project's row by `data-sgp`, the tabs by `data-tab`) and classes, not by their words. `window.__ah` exposes the state and a few helpers for the checks.

## What changes
- **A project's page carries on past Now into Ahead** (the timeline, the widget; Model-Lab with no plan). The plain "Ahead" divider and its line; "Design, the rest" (M6's own row with its outlook, the three steps planned after Now, examples, and Design's standard steps folded); your next gate in the one blue ("Your next gate"), opening the gate's own sheet; each milestone to come in the plan's order with what it delivers, done when, its state, "No estimate yet" and an outlook only where something has happened (M9 and M10, Plan adjusted); Build's standard steps folded; the Launch gate and Launch; Not milestones yet; Change the order and Ask for something to become a milestone at the foot. What v52 listed below Now as "Not started" (the later phases, the steps planned after Now, Design's milestones not started) is hidden above the divider and shown in Ahead.
- **Its sheets**: each milestone's decoded card (what it delivers, done when with the plan's words, roughly when: no estimate yet, the idea, established and not yet, next, heading, outlook, records); the gate's own v52 sheet; Change the order (reorders Ahead and the map on the phone, not recorded); the ask (for Model-Lab, Ask for its plan to be shown here).
- **The map card follows**: once the divider passes the fixed centre, the card shows the plan ahead (done so far to a blue Now, then v34's dotted line and dashed rings, your next gate in blue, the later gate grey), its window over the stations whose rows are in view; back above the divider, the branch map returns. The line: "Design · spec stopped · next: the Build gate" (short form "Design · stopped · next: Build gate" below 380); the widget "Discovery · brief failed · next: Design gate"; Model-Lab "77 merged · nothing for you · no plan yet".
- **The phase pill's menu**: Build or Launch now goes to that phase's heading in Ahead (it did nothing once the phase's v52 rows were hidden).
- **The Plan tab is gone** everywhere: Desk and Needs you, with the round Now button; Desk lit on home and on a project's page; Needs you lit while its view shows. No glossary entry or help text named the Plan tab; the Plan icons remain only as unused entries in the icon table.

## Fixes carried from the options page
1. **Home keeps its priority list on coming back from a project**, by the Desk tab or by Back, from every project: v52's words layer renamed the stop's title before v41 named its event, so v43's list was never drawn ("2 things wait on you"). The renamed titles are named too.
2. **The list reads oldest first again** inside every phase, milestone and sprint: v26's sort ran twice since v44; each level is now marked sorted on itself.
3. **The planned map's names are legible**: the white edge of each name on v34's planned map (`svg.r8-plan`, which Ahead's map also is) is drawn under the letters, not over them.

## Checks
Playwright (Chromium), deviceScaleFactor 1: 393 by 852 and 360 by 740, light and dark, with the top inset 59; 393 light with reduced motion; 393 light with the top inset 0 and 200. Scripts in the session's scratchpad `v53/` (`check.js`; v51's own `chk51.js`, `chk50_on51.js` and `chk49on50_on51.js` rerun on v53 as `old_*.js`).

| Check | Result |
|---|---|
| Console errors, every run and view | none |
| Sideways scroll, every view and sheet | none (scrollWidth equals the screen width at 393 and 360) |
| Nothing cut (Ahead, its sheets, the map card's line, the plan-ahead map's words, the tab bar) | nothing cut; the line's short form below 380 |
| Text contrast in Ahead, its sheets, the map card and the tab bar | 4.67:1 at the lowest ("In progress · waits on you", v51's state tag), all 4.5:1 or better |
| Home: count, badge, the Needs-you tab; the timeline's pill | 3, 3, 3; 2 (every run) |
| Home keeps its list after the Desk tab and after Back, from each of the five projects | list shown, 3 rows, badge 3 (70 of 70) |
| The list oldest first (every visible level, each project) | oldest first everywhere |
| The map follows into Ahead and back (the timeline, the widget, Model-Lab) | branch map on Now; plan ahead past the divider, its window on the rows in view; branch map back above |
| No Plan tab anywhere (home, a project's page, the Needs-you view) | no `data-tab="plan"`; tabs "Desk, Needs you" with the round Now button; Desk lit on home and on a page, Needs you lit in its view |
| Every row of Ahead at the fixed centre (divider, rest, gates, M5 to M10, Not milestones yet, foot, no plan) | 13 views each run, all pass |
| The sheets: M7 and M6 cards, M5's card, Change the order, the ask, Model-Lab's ask, the Build and Launch gates' sheets | open, pass (the gate sheets' first run was flagged only because v52's gate sheet has no aria-label; a rerun by its heading confirms both gates open at 393 and 360, light and dark, insets 0, 59 and 200) |
| The phase pill's menu: Build | centres Build's heading in Ahead, the map turns |
| v51's own checks (`chk51`) rerun on v53: decoded cards, home's short form, Needs-you tab, rolled-up lines | 7 runs, no errors, nothing sideways, nothing cut, contrast unchanged |
| v50's and v49's checks (via v51's `chk50_on51`, `chk49on50_on51`) rerun on v53 | 7 runs each, no errors, nothing sideways; home after Desk "3 things need you", rows 1G, 2, 3, badge 3, the timeline's 2 |
| Library: `node source/check.js . <out>` | errors [] (83 cards, light and dark) |
