# The list's cards: operating notes

## What this means for you
In a project's list, neighbouring steps of one pull request now stand together in a white card. No step moved, and none is hidden: a pull request whose steps lie apart in time has several cards.

There is nothing to run or switch on. It draws what the desk has already read, and asks GitHub for nothing more. (S-035, specs/S-035.md.)

## What the list shows
| You see | It means |
|---|---|
| A card with a heading and "#630" at its right | Two or more steps in a row that belong to pull request 630. The heading is its title. |
| A card with no heading, "#630" beside the time | One step of that pull request. |
| "Pull request" as a card's heading | The desk doesn't hold that pull request's title. |
| A step with no card | Its record names no pull request, or more than one. The desk doesn't guess. |
| A session's start or handover, never in a card | The plan keeps these out of every card, even where the record links to a pull request. |
| A card with an amber line round it | A step in it waits on you. |
| A dark round icon | A merge of a pull request into main. |
| "Review of #632 by the reviewer" | That review's record has no title, so the desk names it by what it reviewed and who gave it. |

## Good to know
- **The page greys for a moment each time the project changes,** also when it was opened from a ready-made list. It says "Checking Service-Desk…" until the new steps are in. On a slow connection it stays grey longer and says so, and on a lost one it then says "Can't read since". From a ready-made list those last words can come up to 35 seconds later than on another page. (S-039)
- **The blue mark stays on the row you're reading** when the page is redrawn. (S-039)
- **What's planned next follows Now.** Under Now stand the box that says whether an AI session is at work, then the plan, headed "Ahead". The eleven icons, with the line that says when checks and deploys were read, are last on the page. Scrolled to the very end, the blue mark stays on the plan's last row. On a tall phone that row can be behind the map, so you see the blue arrow beside the icons and no blue row. (S-041)
- **A strip at the right of each step stays free.** Times, numbers and "Show all of it" stand 24 px in, so that the Needs you bar never covers them. The strip is there even when nothing needs you, so no row moves when the bar comes or goes. "Show" on a rolled-up line still reaches under the bar, as before: scroll a little to tap it.
- **A merge can stand outside its pull request's card.** It joins one only where its own record links to that pull request.
- **It opens a little later on a weak signal.** Model-Lab's first rows came 0.039 seconds later than before, in 7 of 10 pairs of openings. The cause was not found. They were already past their limit of 5.5 seconds, and still are.

## For the Chief of Staff
- **A step in the wrong card, or in none?** `pullOf` in src/lib/tl-page.js is the one place that decides it. Look at the links in the step's own record first.
- **A review's name looks wrong?** `titleOf` in src/lib/tl-sheets.js makes it.

## For the Builder who changes the list
- **Each row draws its own piece of the card,** by classes from `cardNodes` in src/lib/tl-page.js: `cd1` is the first piece, `cdn` the last. There is no box round them, so a row still stands directly in the list.
- **Lists made ready keep a sprint's own title** (`recordTitle`). Give it the names above and the lists' bytes change.
- **The blue wash goes with the drawing** (S-039). `carryMark` in src/public/timeline.js gives each new drawing the mark of the row that has it on the screen, before the drawing gets there. So a redraw that only changes words keeps it. It takes the place of the mark that tl-page.js puts on the step an address names; that one stands only while the page is landing on its step.
- **When a page opened from a ready-made list greys** (S-039). Until the list is confirmed, as before. After that, only while main, its branches or its pull requests aren't read to the newest, or while the list is built again for them (`current` in `deskWorld`, src/public/timeline.js). A list built again that these give nothing new doesn't grey it (`quiet` in `readPage`): one built for a session file, or because the next read of the branches found main at the commit the page had already read. The page compares what was read then and now (`sameForm`). Where it can't show them to be the same, it greys. If you add a part to the list's key, add it to `line` beside it too, unless it's a part of the session files.
