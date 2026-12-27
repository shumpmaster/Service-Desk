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
- **A strip at the right of each step stays free.** Times, numbers and "Show all of it" stand 24 px in, so that the Needs you bar never covers them. The strip is there even when nothing needs you, so no row moves when the bar comes or goes. "Show" on a rolled-up line still reaches under the bar, as before: scroll a little to tap it.
- **A merge can stand outside its pull request's card.** It joins one only where its own record links to that pull request.
- **It opens a little later on a weak signal.** Model-Lab's first rows came 0.039 seconds later than before, in 7 of 10 pairs of openings. The cause was not found. They were already past their limit of 5.5 seconds, and still are.

## For the Chief of Staff
- **A step in the wrong card, or in none?** `pullOf` in src/lib/tl-page.js is the one place that decides it. Look at the links in the step's own record first.
- **A review's name looks wrong?** `titleOf` in src/lib/tl-sheets.js makes it.

## For the Builder who changes the list
- **Each row draws its own piece of the card,** by classes from `cardNodes` in src/lib/tl-page.js: `cd1` is the first piece, `cdn` the last. There is no box round them, so a row still stands directly in the list.
- **Lists made ready keep a sprint's own title** (`recordTitle`). Give it the names above and the lists' bytes change.
- **Not mended, and older than the cards: the blue wash can go out while nobody scrolls.** The desk redraws the page as time passes, and that takes the wash off the row at the pointer. It is put back only when the redraw adds or removes a part of the page, or at the next scroll (the observer at the end of `installMap` in src/lib/tl-map.js). A redraw that only changes words leaves the row unwashed. In a browser on 27 December 2026, the code before the cards and the code with them each lost it at 2 of 20 stops; the cause was found by reading.
