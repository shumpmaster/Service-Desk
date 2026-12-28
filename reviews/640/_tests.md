# What was run for #640

## Why the older test failed
s030-names compares two pictures of the map, one with the words and one without. On 28 December the Builder traced its "too pale" words: while it took the pictures, a heading above gained a line and the page scrolled 20 px to keep the row in place. The words were then compared with the wrong ground. One good picture moved down 20 px gave the same false figures to the last digit, on the code before and after the gaps plan. Filmed at normal speed through ten such moves, no frame showed the map in the wrong place.

The test now takes both pictures again when the page's scroll, its height or the map's place changed between them, five tries at most, then fails with "the page never stood still". It never decides on the contrast.

| Planted fault | The test |
|---|---|
| One picture in three taken with the map 20 px low, then the page scrolls | red before, green now |
| Letters truly pale; names without their edge; lines washed out | red, also with the page moving |
| The page moves at every picture | red, "the page never stood still" |

## The runs
| What ran | On | Result |
|---|---|---|
| tests/desk, whole | f149e534 | 2,746 passed, 0 failed, 4 skipped |
| s035-look | f149e534 | 12 of 12 |
| s041-order | f149e534 | 4 of 4 |
| s041-page, busy machine (load 14) | f149e534 | case 3 red: a real fault that main has too (L-0277) |
| s030-names, busy machine (load 14) | f149e534 | case 6 red: "the map never stood still in 15 seconds" |
| s041-page, quieter machine | f149e534 | green three times, 6 of 6 |
| s030-names, quieter machine | f149e534 | green three times, 9 of 9 |

src/ and tests/ are the same at f149e534 and at the pull request's head; only records differ.

## The two reds
- **The row that jumps.** When a newer read takes a row out of the plan above the one being read, that row moves. Slowed 4 times, at the plan's end: 20 px in 9 of 9 runs here, 8 of 8 on main and 10 of 10 on 8f426a02. In mid-plan: 107 px in 11 of 11, 10 of 10 and 7 of 7. A trial mend: 0 px in 18 runs. The mend comes in the next merge.
- **The map's wait.** The check needs five equal looks in 15 seconds; on the busy machine three fitted. Case 6 didn't go red again alone, neither here nor on main; case 5 did once, here, with the same words, at load 21 to 27.
