# S-035's locked checks: the timeline's list, in cards

Written by the Check author from specs/S-035.md (frozen 26 December 2026, with the question's A: L-0230), and from the owner's later answer on the room for the bar (L-0236, L-0239). Written before any work was seen. Not edited once locked; a new spec supersedes them.

**Run:** `node --test tests/acceptance/S-035/` from the repository root, Node 22. One file after another, one browser at a time. It needs `S018_CLONES`, the folder that holds the clones of the three projects (s035-cards and s035-length), and Playwright as S-027's checks do. No network.

## What each file holds
| File | Holds |
| --- | --- |
| s035-cards.test.mjs | AC1 and J1 (`join-test: S-035/J1`): fifteen lists of awkward records and the cards wanted of each; the three projects' real lists, whole and their newest 300 steps alone; the same rows, order, numbers, words and links as before the build |
| s035-length.test.mjs | AC2: the newest 100 rows at 440 px, at most 20% longer than before the build. At 390 and 320 px it gives the figure and holds only that nothing scrolls sideways |
| s035-look.test.mjs | AC3, and AC5's sizes: the order of a step's parts, the time, 30 px in from the row's box, the weights, the tags, the details' line, the buttons' touch, the cards' panels, more contrast and forced colours, every width in light and dark, text of 150% and 200%, the keyboard's stops |
| s035-band.test.mjs | AC4: the band's colour from edge to edge, the amber line, no word moved by the band, the pointer's ring and wash |
| s035-use.test.mjs | AC1, AC5 and J1 on the desk's own page: older steps above, filters, Show, a step that joins the card being read, grey and confirmed; "Show all of it"; each step's time and a lone card's number, in the plan's three ways; nothing under the "Needs you" bar's touch area (L-0236); the sizes of the sections' names |
| s035-mends.test.mjs | AC6: stray `**`, reviews' names, the Words sheet's entry, the close cross under the bar |
| s035-bytes.test.mjs | AC1: a ready-made list byte for byte the same, at version 1 |

Not tests: s035-lib.mjs (the rule, drawing, reading a page), s035-samples.mjs (the rows of every kind), s035-names.mjs (a review's name; S-018's d2-j3-screens and S-020's s020-d2-j17-not-recorded use it too), s035-levels.mjs (draws a list under its own phases, milestones and sprints).

## What the Builder keeps
- **A row** is found by `data-event`, a section by `.tl-lv` and its `.hd`, as today. A card needs no name of its own.
- **A card's heading** has the role of a heading and the accessible name "Pull request 630, <its whole title>", or "Pull request 630" where no title is held. It stands outside every row, just before its first.
- **A lone card's number** is a piece of text of its own that says "#630" and nothing else.
- **A band** is still carried by `c-wait` or `c-bad` on the row, and the row at the pointer by `is-centre`: AC4 takes them off and puts them on.
- **Drawing:** tests/desk/S-018/adapter.mjs goes on drawing a `view` case from the records it is handed. s035-levels.mjs hands view.mjs the levels, the sessions and the merges into other branches (`offMain`) as well, in the place of its `{ events: c.events, sessions: [], levels: [] }` and at the start of its `pageModel({ … })`; if either text changes, the checks stop and say "the setting".

## How the rule is read (the coordinator's answer, 26 December 2026)
The four points under "What makes a card" are taken to the letter. A merge that is only some pull request's last commit has no card, unless its own record links to that pull request. `supported_by` is not a link. A review is filed under a number whether its source is the bare path or GitHub's page of the file. The plan's table of counts is a little higher, and no check rests on it.

## Where the time and a lone card's number stand
`placeErrs` in s035-lib.mjs is the plan's sentence, used in s035-look and s035-use. The time stands last beside what and state. Where it can't fit there, it stands at the right of the next line. A lone card's number stands just before the time; where both don't fit, under the kind; where the time doesn't fit either, both on the next line. A state stands beside the kind where it fits, with 40 px to spare taken as fitting: these 16 and 24 for the face a tag has round its words. With less than 16 px to spare either way is right for the time and the number: the Check author's own allowance, since the plan names no gap between the state and what stands after it, and a build may choose one.

A lone card's number and time are placed by the page's own step once the page is on a screen. s035-look draws pages without their scripts, so there it asks only that the number is shown; s035-use holds the place on the live page, where all three ways come up.

A text's box is what is seen of it: words cut away with "…", or by the three lines of the details, lie over nothing. A kind, state or time that isn't seen whole, cut at its side, from below or gone, is a fault of its own.

## Large text
At 320 px s035-look makes the text 150% and 200% on every element, as S-028's check does; the page sets its own size again under `html`, so a size set there alone changes nothing. The check first proves that a kind has grown, or fails as "the setting". AC5 asks there that nothing scrolls sideways, overlaps or is cut. Where the time stands in large text is not asked: at 150% a lone waiting row's time can stand at the left on a line of its own, which the reviews have on record to be mended later.

## Pictures
Once in about a hundred openings the test browser opens a page zoomed in 1.71 times, as after a pinch, on the code before the build as on the build. The page's own measures don't show it, and two pictures in a row are then alike, so any check may turn red, or pass, by chance. `show` in s035-lib.mjs opens such a page again before anything is judged, five times at most. A picture is taken only once the fonts are in, two frames are drawn, the page isn't zoomed and two pictures in a row are the same. Past those limits the check is red and says "the setting". No judgement is made twice. A page zoomed out, as one too wide for the screen would be, is red at once.

## "Before the build"
Today's words, colours, icons, lengths and list come from the code at 9b5bab13, taken out of git while the checks run and drawn beside this tree's.

## Rulings after the plan was frozen
- **The room for the bar (L-0236, the owner's A; its measure in L-0239):** a step's time, its number, a card heading's number and "Show all of it" end 24 px further in than where the words ended before, which is 30 px in from the row's box (`data-event`), at every width, bar or no bar. None reaches under the bar's touch area (44 by 120 px) at 440, 390 or 320 px. A session's own id is not covered.
- **One step of colour (the chief-of-staff, 27 December):** AC4's "today's colour at any point" allows one step out of 255 in any one channel, because a browser rounds a colour differently when it is drawn another way and nobody can see one step. Two steps, or any other colour, is red. Up to 6 places in 100 may differ, for thin lines such as the card's own edge; a patch of 4 neighbouring places (3 px apart) may not.

## Older checks changed with this plan
S-018's d2-j3-screens, S-020's s020-d2-j17-not-recorded, S-028's s028-rows, S-030's s030-names, S-031's s031-fade, s031-map and s031-screens, and S-034's s034-list, as the plan names them. S-020's s020-ledger is the ninth, by the owner's answer in L-0238: lines 126, 138 and 157 join its list, and nothing else there changes.

## Left out, and why
- **Greying with a ready-made list.** The check of cards while the desk checks runs in a world with no ready-made list. With one, the page before the build stays ungreyed when main moves while it is open, against S-031 AC6. That fault is older than this plan and has a plan of its own, S-039.
- **An iPhone and what VoiceOver says aloud.** The checks hold names, roles and stops in Chromium; the rest needs a phone.
- **How fast the list opens.** S-032's measuring script times it.
- **Jumps, "Go to now" and the map's taps.** S-027's, S-030's, S-031's and S-032's checks hold them on the same page.

## On the code before the build (27 December 2026)
Each file run alone, one browser at a time. Counts are node's own, which count a file's parent test too.

| File | Pass | Red | Why red |
| --- | --- | --- | --- |
| s035-cards | 0 | 21 | no headings, no numbers on lone cards; in the real lists also reviews titled "not recorded" |
| s035-length | 4 | 0 | nothing is longer yet. It can only turn red on a build |
| s035-look | 5 | 7 | another order; the time not last nor at its place; a merge like a decision; states that are no tags; no card; no line in more contrast |
| s035-band | 6 | 2 | no card to have an amber line. The band, the ring and the wash are today's, and must stay so |
| s035-use | 0 | 11 | no headings or numbers; the time not last; the sections' sizes; "Show all of it" in another place; times under the bar |
| s035-mends | 1 | 3 | reviews' names, stray `**`, the Words sheet's entry |
| s035-bytes | 1 | 0 | the list's bytes must not change |

**Can't be red before the build:** the length, the bytes, the band's colour, "no word moves", the ring, a session's look, the buttons' 44 px, nothing cut or sideways. They hold what the build must not lose.
