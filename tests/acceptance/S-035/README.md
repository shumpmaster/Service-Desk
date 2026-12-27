# S-035's locked checks: the timeline's list, in cards

Written by the Check author from specs/S-035.md (frozen 26 December 2026, with the question's A: L-0230) before any work exists. Not edited once locked; a new spec supersedes them.

**Run:** `node --test tests/acceptance/S-035/` from the repository root, Node 22. One file after another, one browser at a time. It needs `S018_CLONES`, the folder that holds the clones of the three projects (s035-cards and s035-length), and Playwright as S-027's checks do. No network.

## What each file holds
| File | Holds |
| --- | --- |
| s035-cards.test.mjs | AC1 and J1 (`join-test: S-035/J1`): fifteen lists of awkward records and the cards wanted of each; the three projects' real lists, whole and their newest 300 steps alone; the same rows, order, numbers, words and links as before the build |
| s035-length.test.mjs | AC2: the newest 100 rows at 440 px, at most 20% longer than before the build. At 390 and 320 px it gives the figure and holds only that nothing scrolls sideways |
| s035-look.test.mjs | AC3, and AC5's sizes: the order of a step's parts, the time and a lone card's number, the weights, the tags, the details' line, "Show all of it", the cards' panels, more contrast and forced colours, every width in light and dark, large text, the keyboard's stops |
| s035-band.test.mjs | AC4: the band's colour from edge to edge, the amber line, no word moved by the band, the pointer's ring and wash |
| s035-use.test.mjs | AC1, AC5 and J1 on the desk's own page: older steps above, filters, Show, a step that joins the card being read, grey and confirmed; the sizes of the sections' names |
| s035-mends.test.mjs | AC6: stray `**`, reviews' names, the Words sheet's entry, the close cross under the bar |
| s035-bytes.test.mjs | AC1: a ready-made list byte for byte the same, at version 1 |

Not tests: s035-lib.mjs (the rule, drawing, reading a page), s035-samples.mjs (the rows of every kind), s035-names.mjs (a review's name; S-018's d2-j3-screens and S-020's s020-d2-j17-not-recorded use it too).

## What the Builder keeps
- **A row** is found by `data-event`, a section by `.tl-lv` and its `.hd`, as today. A card needs no name of its own.
- **A card's heading** has the role of a heading and the accessible name "Pull request 630, <its whole title>", or "Pull request 630" where no title is held. It stands outside every row, just before its first.
- **A lone card's number** is a piece of text of its own that says "#630" and nothing else.
- **A band** is still carried by `c-wait` or `c-bad` on the row, and the row at the pointer by `is-centre`: AC4 takes them off and puts them on.
- **Drawing:** tests/desk/S-018/adapter.mjs goes on drawing a `view` case from the records it is handed.

## How the rule is read (the coordinator's answer, 26 December 2026)
The four points under "What makes a card" are taken to the letter. A merge that is only some pull request's last commit has no card, unless its own record links to that pull request. `supported_by` is not a link. A review is filed under a number whether its source is the bare path or GitHub's page of the file. The plan's table of counts is a little higher, and no check rests on it.

## "Before the build"
Today's words, colours, icons, lengths and list come from the code at 9b5bab13, taken out of git while the checks run and drawn beside this tree's.
