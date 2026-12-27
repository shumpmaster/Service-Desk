Verdict: PASS
Outcome: The list's locked checks can be filed as they stand at a81a09c6. Large text is now truly larger, a hidden time, state or kind turns the check red, and no check was bent to fit the build. My PASS on the build at d1733ebf stands: nothing in src/ has changed since.

**Reviewed:** the changes to tests/acceptance/S-035 from 98824a3a to a81a09c6, against specs/S-035.md, L-0236 and L-0239. I tried them on the build in redo/w, whose src/ is the same as d1733ebf. This replaces my review of 1ef4d473, which was a FAIL.

**Must fix:** none.

## My earlier points

**1. Large text is truly larger: mended.** The check now enlarges every element, to 150% and to 200%. I put the old way back, with the size on `html` only. The check went red: "the setting: the text has not grown: a kind is 16 px tall, 16 at today's size".

**2. A hidden word is noticed: mended.** I ran the check itself with faults planted in the page's styles:

| Planted in a step's first line | Result |
|---|---|
| Nothing: the page as built | Passes |
| Cut at 80 px (my first plant) | Red, 40 faults |
| Cut at 58 px (my second) | Red, 74 faults |
| The time partly hidden from above | Red, 148 faults |
| The time partly hidden at the right | Red, 250 faults |

**N1. A state on a line of its own for no reason: mended.** The same plant as before is now red at 440, 390 and 320 px.

**N2. A number far below the kind: mended.** It must now stand above the title. I read this one and didn't plant it.

**N3. The zoom guard is only in the drawn pages: left as it is, and I agree.** s035-use reads positions there and not pictures. The README names the guard's place, but I didn't find the reason for leaving it written down in this change.

## Was the 40 px allowance bent to fit the build?

No. The state really doesn't fit there. I measured the waiting review at 320 px on the build:

| | Width |
|---|---|
| Room left beside "Review" | 166.0 px |
| The tag's words alone | 144.7 |
| The whole tag: the words, its icon and the space round them | 173.7 |
| The whole tag and the gap before it | 179.7 |

- It is 13.7 px short, so the build is right to wrap it. The check counted 21 px to spare only because it measures the words and not the tag.
- The true extra for this tag is 35 px, so 40 is 5 more than it needs.
- A plain tag such as "Merged" has no icon and needs about 20. There the check would let a build wrap up to 20 px too early. That is loose, but small: the needless wraps I planted had 93 px or more to spare.
- On the build, the check found no fault of place at 440, 390 or 320.

## The whole range, from 98824a3a

| Change | What I found |
|---|---|
| The time's place, and the 16 px allowance | Fair. By the check's own sum the build needs 9 px, so a build may wrap up to 7 px too early. A time at the left of the second line is red. |
| A lone card's number, now judged on the live page | A gain. The drawn pages run none of the page's scripts, so they could not judge it. All three ways must occur. I ran this check on the build and it passes. |
| Only what is seen counts | Right, now that hidden words are asked for by name. |
| The foot of a card | Not bent. A round corner really does show the ground there. |
| The card's right side, and a heading's number | Both stricter. |
| The zoom guard | I found no way for it to hide a fault of the page. Those pages have no scripts, so they can't zoom themselves. It stops after five tries, and a page zoomed out is red at once. |
| A review sourced to GitHub's page | The sample's id is true to life: all 15 real ones have that form. |
| Merges into other branches | The old sample drew one as a merge into main. Telling the page is right. |

**Is any check looser than the plan's words?** I found none that matters. What is left is the allowances above and N4.

## Not blocking

- **N4. A word cut at its left edge is not noticed.** I moved the kind 12 px past a cut left edge and the check passed. `cut` measures only the right, and `under` only above and below. The check before this range had no rule for it either. The README says "cut at its side", which is a little more than the check does.
- **N5. In large text, the time's place is not asked, only that it is seen whole.** The README says so plainly. It is the flaw I reported at d1733ebf: at 320 px and 150%, a lone row's time can stand at the left on a line of its own. It still needs its mend later.

## What I ran, and what I didn't

- The large-text check seven times, once as built and six times with a change planted, about 45 seconds each, one browser at a time.
- The live page's check of the time and number, once, 23 seconds. One short run to measure the tags. The mended files were read from a81a09c6 in memory.
- I did not run the whole suite, repeat the ten runs of `look`, or plant the Check author's own faults again. I did not see the 1.71 zoom happen. Those stand on the Check author's word.
- An iPhone and VoiceOver are outside these checks, as the README says.

**Open questions:** none for the owner.

I changed nothing in any repository. The checks' own drawing used scratch/ca35-tmp for its temporary files.

