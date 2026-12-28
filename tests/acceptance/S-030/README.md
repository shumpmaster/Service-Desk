# S-030: the locked checks

Written by the Check author from specs/S-030.md (frozen 2026-12-23), before any work exists. Run: `node --test tests/acceptance/S-030/`, or one file at a time. They open the real desk in a browser, on S-027's sample projects and stand-in for GitHub, with S-030's sample pull requests laid over them (s030-samples.mjs).

| File | Holds |
| --- | --- |
| s030-lanes.test.mjs | AC1; `join-test: S-030/J1` |
| s030-merges.test.mjs | AC2, and AC5's "Only what was merged" before and after the grey; `join-test: S-030/J2` |
| s030-names.test.mjs | AC3 |
| s030-room.test.mjs | AC4 |
| s030-switches.test.mjs | AC5 |
| s030-still.test.mjs | how these checks wait for a map to stand still; nothing of the desk's |
| checks/S-030/review-rubric.md | what a person looks at: AC6's times, AC7, the library, a real list |

AC6's "no new read of GitHub" and the list's version also stand in S-025's and S-027's locked checks, which run with these.

## What the checks look for

Of the page as built, and to be kept: the map's card `[data-k="tl-map"]`, the map `[data-k="tl-branch-map"]`, the plan's map `[data-k="tl-plan-map"]`, a mark `[data-n]` with its event's number and a circle at its place, the filter's `[data-map-panel]` and `[data-map-cut]`, its switches (`role="switch"`), and the words "Show or hide the map" and "Clear the selected milestone". Everything else is read as drawn: a line is a stroked path, a name is SVG text, a lane is where the marks and the line are.

## The proof

`S030_DESK=right` lays s030-standin.mjs over today's map code as the browser loads it, and the checks should pass; `S030_DESK=<fault>` breaks one thing, and its check should fail. Unset, the checks read the desk as it is: red for S-030's missing parts until it is built. The stand-in is told by the test, from the sample's making, which pull request each mark belongs to, so it says nothing of whether the desk can work that out; only the build shows that. It is told by the event, and of a pull request opened while the page stands as it is opened, so a later read adds its lane; `rowjumps` is the desk before S-030, whose row goes down with the pointer as the map grows. In `pointerslides` the row stays and the pointer slides off it; in `pointerstuck` the pointer never goes back to the middle.

The Needs you bar is S-028's own, found by its accessible name as S-028's checks find it. So s030-room.test.mjs's part on the chip and the bar has a right desk only where S-028 is built; elsewhere it ends at "the setting: no Needs you bar on the page".

## Read here, not said in so many words

- "Cut to 22 letters": 22 letters, the "…" with them or after them.
- What a mark belongs to is the sample's own making, never the desk's answer.
- Every word of a lane's name, with its number and "open", "draft" or "closed", reads at 4.5 to 1 or more. AC3's own 3 to 1 is for the lines; for words S-020 AC17 stands: "text has at least 4.5:1 contrast" (specs/S-020.md:443). It is measured on the screen as painted, the names hidden for the second picture, so against what truly lies there: the card, the reader's window, the milestone's tint and the two together. Each piece of a name, its title, its number and its word, is measured over its own place. **The names' own 3 px outline in the card's colour is not counted as ground:** it goes with the letters in the second picture. So a grey that reads at 4.5 to 1 on the outline alone, and not on the tint around it, is red. Also left out: lines, marks, the arrow and the milestone's dashed outline where they pass behind a name, and the worst tenth of what is left. No rounding: 4.39 is red.
- **A picture counts only if the page stood still while it was taken** (L-0272). Where it stands, its scroll, its height and the map's place, is read before the first picture and after the last. If any of it changed, they are taken again, five tries at most, and then it is red with "the page never stood still". Only places decide this, never the contrast. So for the words, and for the lines as painted.
- **A map stands still after five equal looks** (`stillMap`; 28 December 2026). The wait gives up only when both 15 seconds and 40 looks are over, so a machine that gives a look every few seconds isn't taken for a restless map. A map that keeps changing is red however long it is watched: s030-still plants one. It waits for the branches' map also while the card shows the plan's, as the page may be on its way to a row of the list. Only a check that asks for it (`orPlan`: s030-names, down the whole page) moves on from the plan's map, after five looks.
- No name stands on the map for a lane whose line, curve and all, is out of the map's sight (AC1, AC3): looked at from 60 places down the list, 360 px wide, on a project with no plan whose branches are short and their names long.
- Main's switch hides a pull request's merge, which sits on main; the pull request's own switch may hide it or not.

- A name shows as much as fits: a lane with 60 px or more in view, clear of its ends, has its name there, cut if need be. Today's rule hides a name longer than what is left of its lane.
- A project with no plan keeps its lanes' names as they are today, the branch and "#801" (AC1); only its inner merges move (AC2) and its greys change (AC3).
- What each cut counts, and the fourteen merges "Only what was merged" keeps, are the desk's before S-030 (3caa09a6), read there on this sample and locked in s030-merges.test.mjs.
- While the page is greyed, that desk draws neither the map nor the filter. If the build draws them then, the checks look at them greyed too; if not, only at the draw that ends the grey.

- When a later read makes the map taller, the pointer keeps its line on the screen, with the same row at it (S-027 AC2), and so it does in the draw that ends the grey. At the owner's next scroll it stands in the middle of the list's window again.

## Not covered by a sample

- A deployment or a check of main that names a merge commit, and a commit status on a pull request's own commit: today's desk draws none of them (S-028: "Checks and deploys from GitHub are not in M7's list") and says so on the page, by the owner's ruling (L-0123, decisions/questions/P-005-checks-deploys.md). s030-lanes.test.mjs makes a deployment naming a sprint's merge and a status on #716's commit, and is skipped, with that reason, while the page says so. Once the desk shows them it runs by itself. Until then its two wrong desks, `deploylane` and `statusmain`, can't be told from the right one, and the rows' addresses it looks for (`/deploy/…7002`, `/check/status-9101`) are a guess.
- Inner merges standing on lanes before the grey ends (the wrong desk `early`): on a new phone today's desk draws no map while it is greyed, so there is nothing to see and `early` passes. s030-merges.test.mjs looks at the greyed map too, wherever one is drawn.
- Main's history that does not reach the first commit: the sample's always does. The moment before main's commits come is covered.
- 172 lanes at once: the rubric's S30-1 and S30-4.
