# #636: the older and newer locked tests

Run on 27 December 2026 at c1febc63. The page's code is the same at the pull request's head; since then only four files in tests/acceptance/S-039 and records changed. Other work was on the machine for part of it.

| Tests | Result |
|---|---|
| S-025's runner (everything older than S-026) | 581 tests, 68 red, every one on L-0126's list |
| S-039, ten files, at 94195b74 | all green |
| S-040 | all green |
| S-034, S-035, S-032, S-030, S-029 | all green |
| S-033 | all green but s033d-steady, below |
| S-031 | all green |
| S-027 | all green but s027-set, below |
| S-028, alone on the machine | all green, s028-bar and s028-home among them |

## Red on today's desk too
- **s033d-steady,** "the whole wait … is within 4 minutes": the grey went after 263 s here and after 276 s on origin/main (5fe7eab9); the limit is 240. One run each. The cause isn't known.
- **s027-set:** the first run was red on part 14, the order the code files are asked for in. Then three runs of each, in turns, on a busy machine: red here in 2 of 3, on origin/main in 3 of 3. Part 14 was red in 2 of 3 here and 1 of 3 on main; part 10 in 1 and 2; parts 5 to 8 came and went on both.

## Once red, and mended
- **s039-after,** first run: "its grey went 10 ms before the list was built". The page was right and the check measured two clocks; it now looks at what is on the page (df0309ef).
