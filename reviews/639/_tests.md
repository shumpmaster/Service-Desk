# What was run for S-041 and the held page's mend

| What ran | On | Result |
|---|---|---|
| tests/desk, every file | 8f426a02 | 2,745 passed, 0 failed, 4 skipped |
| tests/desk, every file | a964f8ca (with the mend) | 2,746 passed, 0 failed, 4 skipped |
| s041-page, s035-look, s031-checking | 8f426a02 and a964f8ca | green |
| s041-order, with the library's card | 8f426a02 with the card | 4 of 4 |
| s030-names, eight more S-031 files | 8f426a02 | green |
| s027-jumps, s035-cards, and S-031's glass-foot, glass-pills, map and screens | 2226758e | green, no failures; the first two were red on an earlier step of S-041, before the gaps plan's last mend and changed tests came in |
| s028-home, the part that went red | 8f426a02 and bff2a76b, ten times each | red once on each: the held page |
| s028-home | a964f8ca, ten times | green ten times; about three times in four that would be so without the mend too, so the proof is the next row |
| The fault made on purpose, a script's scroll | without and with the mend | held in 8 of 8, and in 0 of 12 |
| Real touch events, slow and quick | without and with the mend | held in 0 of 30, and in 0 of 32 |
| s033d-steady | with and without the mend | red on both: 249 and 247 seconds of 240; red on main before too. Likely cause: about 11.5 MB has to come down, which at the test's 0.4 Mbit/s takes about 230 of the 240 seconds |

A run of the browser list from 01:22 to 01:43 UTC on 28 December was thrown away, its greens too: a helper script of our own had filled the machine's memory. All of it was run again.
