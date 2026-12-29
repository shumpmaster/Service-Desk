# What was run for this pull request

src/ is that of df6f7974, unchanged in b010edf4 and in every later commit, which change records, one design card and one handover note. 29 December 2026.

## The desk's own tests
tests/desk, whole, on df6f7974: 2,784 passed, 0 failed. Build, join and surface guard pass.

## The page's locked checks
The number after each file is its tests passed. 1b8c37be and f415284d are the code before the last mend, which changes only when the steps of parts left open are drawn.

| File | Last run on | Result |
|---|---|---|
| s025-order 4, s025-ranges 1, s025-reads 18 | b010edf4 | all passed |
| s025-page 10 | df6f7974 | all passed |
| s025-github | b010edf4 | **9 passed, 1 failed**, twice: "waits for E3" |
| s027-grey 6, s027-place 1 | df6f7974 | all passed |
| s027-count 24, s027-gaps 28, s027-job 9, s027-jumps 15, s027-keep 5, s027-limits 6, s027-now 4, s027-pulls 6, s027-refuse 29, s027-server 8, s027-set 19, s027-stop 12, s027-unfinished 8 | 1b8c37be | all passed |
| s028-atwork 4, s028-bar 21, s028-cards 13, s028-count 8, s028-glass 13, s028-home 10, s028-rows 12, s028-timing 1 | b010edf4 | all passed |
| s028-panel 23 | 1b8c37be | all passed |
| s029-check 9, s029-join 20, s029-page 16, s029-workflows 6 | b010edf4 | all passed |
| s030-lanes 7, s030-merges 4, s030-names 9, s030-room 6, s030-still 5, s030-switches 4 | b010edf4 | all passed |
| s031-broken 10, s031-checking 18, s031-glass-casings 3, s031-glass-folded 3, s031-glass-foot 7, s031-glass-grey 3, s031-glass-names 3, s031-glass-pills 3, s031-map 25, s031-screens 8 | b010edf4 | all passed |
| s031-glass-icons 3 | b010edf4 | red once with three browsers at a time, then all passed alone |
| s031-fade 19, s031-glass-lanes 3 | df6f7974 | all passed |
| s032-head 19, s032-ninety 5, s032-weekly 5, s032-wrong 12, s032-year 2 | b010edf4 | all passed |
| s032-front 14, s032-land 7, s032-older 2 | df6f7974 | all passed |
| s033d-job 7, s033d-maker 9, s033d-page 18, s033d-records 6, s033d-server 13, s033d-size 4, s033d-weekly 5 | b010edf4 | all passed |
| s033d-list | b010edf4 | **red**, 4 runs of 4; **red on 7366e81e too**, 2 of 2. In the counted rerun 10 passed, 2 failed |
| s033d-steady | b010edf4 | **1 passed, 2 failed** (one case and its parent): 246 s, limit 240; **red on 7366e81e too**, 245 s. One run each |
| s034-list 14, s034-notice 6, s034-phone 2, s034-ready 4, s034-since 21, s034-weekly 4 | b010edf4 | all passed |
| s035-band 8, s035-look 12, s035-mends 4 | b010edf4 | all passed |
| s035-bytes | b010edf4 | skipped by its own rule since S-036 |
| s035-cards 21, s035-length 4 | 1b8c37be | all passed |
| s035-use 11 | df6f7974 | all passed |
| s036-bell 5, s036-checks 12, s036-file 14, s036-home 18, s036-leave 5, s036-real 10, s036-standin 2, s036-weekly 1 | b010edf4 | all passed |
| s036-job 7, without S018_CLONES | b010edf4 | all passed |
| s036-list 7, s036-look 5, s036-sessions 6 | 1b8c37be | all passed |
| s036-words 12 | df6f7974 | all passed |
| s037-maker 13, s037-opener 9, s037-page 6, s037-server 7, s037-weekly 4 | b010edf4 | all passed |
| s039-after 3, s039-after-moves 3, s039-grey 1, s039-idle 3, s039-join-moves 3, s039-join-session 2, s039-lost 3, s039-offline 1, s039-wash 11 | 1b8c37be | all passed |
| s039-join-pushes 5 | f415284d | all passed, twice |
| s040-between 7, s040-home 13 | b010edf4 | all passed |
| s041-order 4, s041-page 8 | b010edf4 | all passed |
| s047-answers 10, s047-kept 12, s047-room 8, s047-time 1 | b010edf4 | all passed |
| s049-fold-bar 6, -fold-kept 13, -fold-line 9, -fold-place 4, -fold-quick 3, -fold-voice 5, -ring-look 5, -ring-place 11 | df6f7974 | all passed |
| s049-held 8 | df6f7974 | all passed, three times |

## What is red, and what isn't explained
- **S-033/s033d-list is unsteady today, and the cause isn't found.** It was red in every one of six runs in the evening, four on this build and two on main 7366e81e, each time in other cases. The same file passed 12 of 12 in the morning on 10a749f0, an earlier state of this build, and gave 1 red of 12 on that same commit in the evening. So the same code gave both results. The page waits for a piece of the list that never comes. Whether that is the check, the machine or the desk isn't known. It is on the list to look into.
- **S-033/s033d-steady:** 246 s against 240; main has 245 s. One run each.
- **S-025/s025-github:** one case waits for the experiment E3, which hasn't run.
- **S-031/s031-glass-icons:** red once with three browsers at a time, then green alone. Cause not proven.
- **S-028/s028-glass:** red once on 74afc956 ("Change the order" not found within 8 s), and green in every run since. Not reproduced, cause not proven.

## The oldest checks
The 45 files of S-009, S-018, S-019 and S-020 that were red on 10a749f0 were red on main 7366e81e too, in the same files with the same counts and names. They were not run again on the last code.

The times are in _timings.md beside this file.
