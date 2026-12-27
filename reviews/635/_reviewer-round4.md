Verdict: FAIL
Outcome: The build is not in question; my PASS on it stands. One of its locked checks is: the one for large text never makes the text larger, so it proves nothing about large text. Once that is put right, a change in this range would let a step's time vanish unseen there. Both are small mends in the checks. Everything else I was asked to look at holds, but for one looser spot (N1).

**Reviewed:** the changes to tests/acceptance/S-035 from 98824a3a to 1ef4d473, against specs/S-035.md, L-0236 and L-0239. I tried them on the build in redo/w (a7decc49), whose src/ is the same as d1733ebf and whose S-035 checks are the same as 1ef4d473.

## Must be mended first

**1. The large-text check draws today's text size** (tests/acceptance/S-035/s035-look.test.mjs:85).
- **The rule:** AC5 asks for "320 px with large text". The check is named "at every width, in large text".
- **The cause:** it sets the larger text on `html` only. The page sets its own size again on `.tl` (src/public/timeline.css:101, `text-size-adjust: 100%`), so nothing grows.
- **Shown in the browser,** with the check's own page and styles at 320 px:

  | Styles | Height of the kind, "Decision" |
  |---|---|
  | None | 16 px |
  | The check's "large text" | 16 px |
  | 200% on every element, as S-028's check does | 31 px |

- **What goes wrong:** the two large-text runs only repeat the plain 320 px ones. A build that broke in large text would pass.
- **Whose it is:** it was there before this range. I hold it because these are the final locked checks for that rule.
- **The build itself is sound here.** I repeated the check's tests for sideways scrolling, overlap and cut words at a true 150% and 200%, in light. I found no fault.

**2. A word hidden from below is no longer noticed in that check** (s035-lib.mjs, `runs`; s035-look.test.mjs:87-88).
- **The rule:** "A row's kind, state and time wrap before any is cut". The README says a cut kind, state or time "is a fault of its own".
- **The cause:** a text with nothing left to see is now dropped from the row's list, and `cut` measures only what is lost at the right. So a time that wraps to a second line and is hidden there is simply not in the list, and nothing asks for it.
- **Shown:** I planted a first line that hides what runs past 80 px, at a true 200%. The time vanished on 7 rows, and the check's tests gave 0 faults. At 150%, with a limit of 58 px, 6 rows lost it, again with 0 faults.
- **Is it looser than before?** Yes, in this check. Before, a hidden time still had its full box and lay over the title. With a similar plant at today's size, that older way found 3 of the 5 rows that lost their time.
- **Why it matters only with point 1:** at today's text size the time's own check still catches it at 440, 390 and 320. In large text nothing else would.
- **What would do:** ask there that each row's kind, states and time are all seen, and count what is cut from below as well.

## Not blocking

- **N1. One place is looser than before.** A state pushed onto a line of its own for no reason, with the time beside it, now passes. I planted it at 440 px and `placeErrs` found nothing. The old check wanted the time on the kind's line for every row that doesn't wait. The plan doesn't forbid it in so many words, and the length limit might catch it. I'd add that a state stands beside the kind where it fits.
- **N2. "Under the kind" has no lower limit.** A number placed beside the details, far below the kind, passes. The old check had none either.
- **N3. The zoom guard is only in `show`.** s035-use opens the desk's own page without it. It reads positions there and not pictures, so I expect no harm.

## The points you asked about

| Point | What I found |
|---|---|
| The 16 px allowance | Fair. By the check's own sum the build needs 9 px to put the pair on one line, so 16 lets a build wrap up to 7 px too early. At 17 px to spare it is red. A time at the left of the second line is red too. |
| A lone card's place, moved to the live page | A gain. s035-look runs none of the page's scripts, so it could not judge this. s035-use wants all three ways to occur at least once. |
| "Only what is seen counts" | Right for headings cut with "…" and for details of three lines. Wrong for words hidden from below: point 2. |
| The foot of a card | Not bent. A corner rounded by 16 px really does show the ground there. The new second line of looking, 10 px in, runs to 5 px from the end. What it gives up is a sliver at the edge. |
| The card's right side | Stricter. It is found in the picture, and a card nothing waits in is now looked at on both sides. |
| A heading's number | Stricter: it must now stand clear of the title as seen. A title that ran on without "…" would lie over the number, and that is still red. |
| Could the zoom guard hide a real fault? | I found no way. The pages it opens have no scripts, so they can't zoom themselves. A page that always opens zoomed in is red after five tries, and one zoomed out is red at once. Nothing is judged before the guard has passed. |
| A review sourced to GitHub's page | The sample's new id is true to life. All 15 such reviews filed under a number in the operating model's list have that form, and no review in the three lists differs. |
| Merges into other branches | The old sample drew one as a merge into main. Telling the page is right, and it stops if the text it swaps ever changes. |

**Was any check bent to fit the build?** I found none that was. Each change has a reason in the plan or in how a page is drawn. The claim that no change is looser is not right, though: see point 2 and N1.

## What I ran, and what I didn't

- Two short browser runs, 5 and 7 seconds, one browser at a time, with my own plants, using the checks' own drawing and reading. They were not the check files themselves.
- `placeErrs` on made-up rows, and the reviews' ids over the three kept lists.
- I did not run the suite, repeat the ten runs of `look` or plant the Check author's nine faults again. I did not see the 1.71 zoom happen. Those stand on the Check author's word.

**Open questions:** none for the owner.

I changed nothing in any repository. The checks' own drawing put its temporary files in scratch/ca35-tmp.

