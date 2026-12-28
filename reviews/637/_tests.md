# What was run for the gaps plan (S-036, S-037)

The code is that of bff2a76b; 4b06cc22 has the same `src/`. Most older browser files ran on an earlier step of the same work, as named here.

| What ran | On | Result |
|---|---|---|
| tests/desk, every file | bff2a76b | green |
| 252 files without a browser: tests/desk's rest, S-036, S-037, S-033, the older list job's | fb0bbd57 | green, but s036-job, which is red only for Model-Lab's own older job file |
| S-036's look and stand-in | fb0bbd57 | green |
| S-037's page, with the mended measuring tool | 4b06cc22 | 6 of 6, twice; a page that waits for the whole file is red, as it should be |
| 41 browser files of S-030 to S-040 | 7d6d9c89 | green but those below |
| The last browser files of S-027 to S-031 | fb0bbd57 | green but those below |
| s027-jumps three times; s035-cards and s036-look once | 70a5a80d | green |
| S-040's home and between | bff2a76b | green |
| S-025's long runner | dcf49518 | 582 tests, 69 red: 68 on the list accepted in L-0126, and the count changed under L-0262 |
| S-025's request tests, with that change | 70a5a80d | 20 of 21; the one red is on L-0126's list |

## Every red, and today's desk beside it

| File | This work | Today's desk (877c4947) |
|---|---|---|
| s027-jumps, a step of the portfolio | a real fault, mended in bff2a76b; the test's own short wait changed too (L-0262) | green with the older test |
| s035-cards | the new line about sessions; changed under L-0261 | green |
| s033d-steady | red | red |
| s031-glass-casings, light | red on a busy machine; not run again | red on a busy machine |
| s033d-page, s033d-list, s031-checking | red once each, then green three times | green three times; s033d-list red once earlier |
| s027-count | red once; in part runs on a busy machine red in 1 of 3; then green three times | in the same part runs red in 2 of 3, then green three times |
| s027-pulls | once 20.9 seconds of 20, then green | green |
| s027-refuse | red in 2 of 4 runs | red in 2 of 3 runs |
| s030-names, contrast | red once at fb0bbd57, green three times at bff2a76b; being looked into | those cases green three times |
| Nine files of S-020 | red | the same cases red |
