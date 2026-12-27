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
| A card with an amber line round it | A step in it waits on you. |
| A dark round icon | A merge of a pull request into main. |
| "Review of #632 by the reviewer" | That review's record has no title, so the desk names it by what it reviewed and who gave it. |

## Good to know
- **A merge can stand outside its pull request's card.** It joins one only where its own record links to that pull request.
- **It opens a little later on a weak signal.** Model-Lab's first rows came 0.039 seconds later than before, in 7 of 10 pairs of openings. The cause was not found. They were already past their limit of 5.5 seconds, and still are.

## For the Chief of Staff
- **A step in the wrong card, or in none?** `pullOf` in src/lib/tl-page.js is the one place that decides it. Look at the links in the step's own record first.
- **A review's name looks wrong?** `titleOf` in src/lib/tl-sheets.js makes it.

## For the Builder who changes the list
- **Each row draws its own piece of the card,** by classes from `cardNodes` in src/lib/tl-page.js: `cd1` is the first piece, `cdn` the last. There is no box round them, so a row still stands directly in the list.
- **Lists made ready keep a sprint's own title** (`recordTitle`). Give it the names above and the lists' bytes change.
