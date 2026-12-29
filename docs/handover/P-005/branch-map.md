# The branch map: operating notes

## What this means for you
The map at the top of a project's page draws one line for each pull request of the phase you are reading, above the line for main. Some pull requests are not on it: **those that belong to no milestone.** They are in the list all the same, and the filter's panel says how many there are.

There is nothing to run or switch on. It draws what the desk has already read, and asks GitHub for nothing more. (S-030, specs/S-030.md.)

## What the map shows
| You see | It means |
|---|---|
| A line above main | One pull request: its commits, its opening, and the reviews and records that name it, oldest on the left. |
| Its name, "The job that makes Se… #612" | The pull request's title, cut to fit, and its number. The switch in the filter's panel has the whole title. |
| A number before the name, "3.2.1" | The plan names this pull request as a sprint. |
| The line curving down to main | It was merged there. What comes later, such as a review filed after the merge, stays on its line. |
| "open", "draft" or "closed" after the number | GitHub's own word. "Closed" means closed without merging. None of these lines comes down to main. |
| A dot on main's line | A merge into main, or a step that no record ties to one pull request, such as a decision. The desk doesn't guess. |
| A dot moving from main's line to another as the grey goes | A merge into another branch. Which pull request it belongs to is known only once main's commits are here. |

| A blue ring round a dot | The step at the pointer in the list. The map moves so that the whole ring shows. It stays blue while the page is greyed. |
| Other dots turned blue | Steps folded into the one at the pointer. One that waits on you or failed keeps its amber or red. |
| A dashed blue line and "Not on this map" | The step at the pointer has no dot here. The line stands at its place in time. A step with no time recorded has the words alone. |
| A dashed outline round some dots | The milestone or sprint whose heading is at the pointer, or the milestone you chose. |

(The ring and its line: S-049, specs/S-049.md. Before it, an arrow.)

## What it leaves out
- **Pull requests that belong to no milestone.** They are in no phase, so they are on no phase's map.
- **An agent's own branch, merged inside a pull request.** Its work shows on that pull request's line, not on one of its own.
- **Who carried a merge, where main's history can't say.** It stays on main's line.

## Good to know
- **The map is as tall as its lines need,** and the same height for every phase of a project, so the list stays put. The handle under it folds it to one line.
- **The filter's panel** lists the branches on the screen. "List all N branches" shows the rest, until you close the panel.

## For the Chief of Staff
- **The weekly hand check looks at the map too:** ready-made-lists.md, "Then the sample, checked by a person (V9)", step 5.
- **More than seven rows of lines?** Bring it to the owner: the map would take over half the screen.
- **A mark on the wrong line?** `pullsOfList` in src/lib/tl-map.js decides which pull request an event belongs to, and `carriersOf` in src/lib/pullcommits.js which one carried a merge into another branch.

## For the Builder who moves the map's frame (S-031)
- **The pointer has one kept line for the whole page.** `keepCentre(y)` in src/lib/tl-map.js holds it where it stood, so a map that grows moves neither the row being read nor the pointer. `keepCentre(null)` puts it back in the middle of the list's window.
- **Clear it wherever you move the frame yourself:** a slide, a fade that changes the height, a fold. If you don't, the pointer stays at the old line until the owner's next scroll.
- **Where it is cleared today,** all in src/public/timeline.js: the owner's scroll, a change of the window's size, a tap that draws the page again, a landing, and another page.
- **The row held has its own copy of the line,** `y` in `read` and `lost`. After a change of the window's size it is null, so that `hold` keeps the row and lets the pointer move. Do the same where you clear the line outside a drawing.

## For the Builder who changes the ring (S-049)
- **The drawing holds the ring and the line, unplaced;** `installMap` in src/lib/tl-map.js puts them where the pointer is. What a step's dot can't tell, such as a step with no dot, comes from `readOnMap` in src/lib/tl-page.js.
- **At a phase's heading the map goes to that phase's first dot,** as before S-049.
