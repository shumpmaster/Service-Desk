# Every round of the times

The code before is main 7366e81e. This build is b010edf4, whose src/ is the one merged; later commits change records and one design card. Taken on 29 December 2026 on one machine with nothing else running, on a phone's processor slowed four times, with both codes joined as the deploy joins them. The script is tests/acceptance/S-049/s049-measure.mjs. The Service-Desk turns, the moment the steps of open parts are in, and the early scroll come from a copy of it that isn't in the repository.

"All parts left open" is a phone that remembers every phase, milestone and sprint open. The brackets give where the truth lies, by the script's own reckoning.

## What misses

| What | Limit | Measured | |
|---|---|---|---|
| The operating model's first rows, weak signal | no slower than before (L-0282) | **+0.07 s** (0.00 to +0.16): 5.56 against 5.53 | Slower by the rule. The owner accepts it for this merge (L-0288) |
| Service-Desk's whole list, normal signal | 4 s | **4.37**, all open **4.41** | The code before misses it too, with **4.26**; not shown slower |
| Steps of the parts left open, Service-Desk, normal signal | 20 s, a limit set for this run and not in the plan | 19.97, **8 of 16 rounds over 20** | On the edge, so not counted as met |
| Service-Desk in the blocks of five | see below | first rows weak **7.04** and **7.21** of 7; everything normal **20.57** and **22.68** of 20 | One block after the other can't tell the code from the machine; the turns below don't show the code slower |

## Service-Desk in turns, normal signal, 16 rounds

| Measure | Limit | Before | This build | All parts left open | This build against before | All open against before |
|---|---|---|---|---|---|---|
| First rows | 3.5 | 2.25 | 2.26 | 2.30 | -0.01 (-0.11 to +0.04) | -0.00 (-0.10 to +0.09) |
| Whole list | 4 | **4.26** | **4.37** | **4.41** | -0.03 (-0.25 to +0.11) | -0.00 (-0.26 to +0.18) |
| Everything in | 20 | 18.62 | 18.72 | 19.02 | +0.27 (-0.31 to +1.08) | +0.45 (-0.28 to +1.07) |

"Not shown slower" is weaker than "no slower": up to 1.08 s on "everything in" stays possible.

First rows, by round:

| Code | Seconds |
|---|---|
| Before | 2.28 2.42 2.55 2.24 2.26 2.41 2.36 2.18 2.13 2.35 2.44 2.21 2.18 2.13 2.24 2.15 |
| This build | 2.21 2.26 2.28 2.32 2.32 2.39 2.20 2.27 2.19 2.34 2.31 2.23 2.26 2.15 2.25 2.19 |
| This build, all parts left open | 2.48 2.39 2.33 2.30 2.25 2.31 2.18 2.37 2.12 2.34 2.28 2.52 2.29 2.13 2.14 2.18 |

Whole list, by round:

| Code | Seconds |
|---|---|
| Before | 4.21 4.59 4.58 4.16 4.59 4.42 5.16 4.18 4.09 4.55 4.74 4.27 4.22 4.21 4.25 4.10 |
| This build | 4.45 4.28 4.39 4.50 4.33 4.45 4.46 4.35 4.30 4.46 4.47 4.19 4.41 4.13 4.16 4.34 |
| This build, all parts left open | 4.57 4.55 4.47 4.42 4.31 4.45 4.20 4.74 4.08 4.40 4.37 4.53 4.47 4.20 4.09 4.22 |

Everything in, by round:

| Code | Seconds |
|---|---|
| Before | 19.32 19.54 19.39 18.41 19.68 18.39 19.81 17.90 18.25 19.25 19.55 18.84 18.39 17.88 18.21 17.86 |
| This build | 19.61 19.90 19.50 21.75 18.54 18.51 21.52 18.34 18.80 18.64 19.03 18.23 18.61 17.87 18.57 20.07 |
| This build, all parts left open | 18.19 19.41 20.55 18.53 20.33 19.42 19.74 21.34 18.62 21.47 18.34 19.87 18.30 18.22 18.10 18.42 |
| Steps of the open parts on the page | 19.10 20.35 21.93 19.52 21.38 21.19 20.68 22.38 19.59 22.46 19.32 20.80 19.20 19.16 19.02 19.32 |

## Model-Lab in turns, first rows, weak signal

- **As it opens:** 6.22 against 6.23, by turns -0.01 (-0.15 to +0.06). No slower, after 16 rounds.
- **All parts left open:** 6.32 against 6.27, by turns +0.07 (-0.06 to +0.15). After 16 rounds it couldn't be told (+0.09, -0.11 to +0.22), so the script went on to 32, as its rule says. No slower, at the very edge of the 0.15 s allowed (L-0286).

| Code | First rows, seconds, in round order |
|---|---|
| Before | 6.50 6.35 6.13 6.23 6.41 6.08 6.37 6.04 6.22 6.09 6.24 6.64 6.13 6.20 6.14 6.33 6.21 6.51 6.29 6.25 6.15 6.21 6.50 6.41 6.33 6.38 6.39 6.34 6.70 6.12 6.27 6.12 |
| This build | 6.20 6.35 6.30 6.09 6.22 6.08 6.42 6.16 6.12 6.20 6.29 6.30 6.24 6.21 6.11 6.42 – – – – – – – – – – – – – – – – |
| This build, all parts left open | 6.55 6.21 6.32 6.53 6.42 6.17 6.07 6.39 6.31 6.07 6.44 6.20 6.53 6.29 6.22 6.69 6.42 6.28 6.45 6.53 7.04 6.32 6.95 6.35 6.43 6.23 6.24 6.40 6.14 6.08 6.09 5.97 |

This build's own row stops at 16 because it was settled there.

## The operating model in turns, first rows, weak signal

- **By the rule it is slower:** 5.56 against 5.53, by turns +0.07 (0.00 to +0.16).
- **All parts left open:** 5.57, by turns +0.04 (-0.01 to +0.07), no slower. This project has no parts to fold, so both rows are the same page.

| Code | First rows, seconds, in round order |
|---|---|
| Before | 5.73 5.56 5.56 5.53 5.48 5.55 5.56 5.47 5.50 5.56 5.61 5.45 5.47 5.42 5.44 5.42 |
| This build | 5.95 5.57 5.90 5.56 5.63 5.68 5.55 5.58 5.54 5.52 5.52 5.78 5.54 5.43 5.46 5.50 |
| This build, all parts left open | 5.61 5.54 5.58 5.61 5.62 5.56 5.60 5.74 5.57 5.59 5.55 5.50 5.55 5.46 5.49 5.49 |

## The blocks of five, against S-036's limits
Medians in seconds.

| Project, signal | Limits | This build | All parts left open |
|---|---|---|---|
| Service-Desk, normal | rows 3.5 / whole 4 / everything 20 | 2.29 / **4.43** / **20.57** | 2.45 / **4.98** / **22.68**; steps of open parts 23.65 |
| Service-Desk, weak | 7 / 12 / 60 | **7.04** / 9.26 / 43.31 | **7.21** / 9.60 / 44.34; steps of open parts 46.30 |
| Model-Lab, normal | rows 3.5 / everything 20 | 2.92 / 10.78 | 2.85 / 10.29; steps of open parts 10.61 |
| Model-Lab, weak | everything 40 | 22.05 | 22.48; steps of open parts 22.82 |
| Operating model, normal | rows 3.5 / everything 20 | 2.73 / 9.89 | 2.65 / 10.54 |
| Operating model, weak | everything 40 | 20.37 | 20.83 |

## The page's size
4,007 bytes more as sent, of 4,096 at the most: 536,158 against 532,151.

## An early scroll, with all parts left open
Service-Desk, normal signal, five openings with one short scroll about 2.2 s after the first rows. Not in turns, and no limit counts here.

| Measure | Middle | Each |
|---|---|---|
| Steps of the open parts on the page | 5.08 | 5.08 5.26 5.17 5.08 5.00 |
| Everything in | **21.46** | 21.72 21.95 21.22 21.19 21.46 |

Without a scroll everything was in at 19.02 in the turns, so the scroll may cost about 2 s, over the limit of 20. That comparison isn't proven.

## S-033's steady check (s033d-steady)
Red: the grey goes after 246 s, not within 240 (L-0184). The code before is red too, with 245 s. One run each.

## Not covered
Service-Desk on a weak signal was not timed in turns on this code. Its first rows were 7.04 and 7.21 of 7 in the blocks of five. In turns on f415284d, before the last mend, both codes gave 6.99.

## The version before, and why it was mended
The first timing was on f415284d. It found a miss of this build's own: with all parts left open, Service-Desk was all in after **22.19 s** against 18.37 before, by turns +4.07 (+3.31 to +4.83), over 20 in all 16 rounds. The page drew the kept-open rows again at each of about 34 drawings while it was checked. Since df6f7974 they wait until the check is over or the reader moves. All the times above were then taken anew.

What else f415284d gave, for the record:

| Measure | This build then | Before | Difference by turns |
|---|---|---|---|
| Service-Desk weak, first rows / whole / everything, 16 rounds | 6.99 / 9.14 / 42.45 | 6.99 / 9.02 / 42.62 | +0.01 / +0.11 / +0.05, none shown slower |
| Service-Desk normal, first rows / whole / everything, 16 rounds | 2.26 / **4.39** / 19.04 | 2.22 / **4.21** / 18.26 | -0.02 / +0.01 / +0.14, none shown slower |
| Model-Lab weak, first rows, 16 rounds | 6.14 | 6.14 | +0.05 (-0.03 to +0.10), no slower |
| The same, all parts left open | 6.12 | 6.14 | +0.02 (-0.03 to +0.05), no slower |
| Blocks of five, Service-Desk normal | 2.35 / **4.61** / **20.74** | not run | |
| Blocks of five, Service-Desk weak | **7.05** / 9.09 / 42.81 | not run | |

Before the last count, one opening was run to see that the script works: 20.01 s for everything and 21.14 for the steps of the open parts. It is in none of the figures.
