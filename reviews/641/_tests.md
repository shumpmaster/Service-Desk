# What was run for this pull request

src/ and tests/ are those of 225809c2; later commits change records only.

## The runs
| What ran | On | Result |
|---|---|---|
| tests/desk, whole | 225809c2 | 2,756 passed, 0 failed, 4 skipped |
| S-047's locked checks | a5e096f9 | 31 of 31 |
| s041-page 8, s041-order 4, s030-names 9, s030-still 5, s031-glass-pills 3, s031-map 25, s028-home 10, s035-look 12, s035-cards 21 | 225809c2 | all passed |
| s025-order 4, s025-page 10, s025-ranges 1, s025-reads 18, s027-unfinished 8, s029-check 9, s029-join 20 | 225809c2 | all passed |
| s036-bell 5, s036-checks 12, s036-file 14, s036-home 18, s036-leave 5, s036-list 7, s036-real 10, s036-sessions 6, s036-standin 2, s036-weekly 1, s036-words 12; s037-maker 13, s037-opener 9, s037-page 6, s037-server 7, s037-weekly 4 | 225809c2 | all passed |
| s030-merges 4, s030-lanes 7, s030-switches 4, s030-room 6 | 225809c2 | all passed |
| s031-broken 10, s031-checking 18, s031-glass-casings 3, s031-fade 19, s031-glass-folded 3, s031-glass-foot 7, s031-glass-icons 3, s031-glass-names 3, s031-glass-grey 3, s031-glass-lanes 3, s031-screens 8 | 225809c2 | all passed |
| s032-front 14, s032-land 7, s032-older 2, s032-head 19, s032-wrong 12, s032-ninety 5, s032-weekly 5, s032-year 2 | 225809c2 | all passed |
| s033d-job 7, s033d-maker 9, s033d-records 6, s033d-size 4, s033d-list 12, s033d-page 18, s033d-server 13, s033d-weekly 5 | 225809c2 | all passed |
| s036-look 5 | 225809c2 | all passed |
| s039-after 3, s039-idle 3, s039-join-pushes 5, s039-after-moves 3, s039-grey 1, s039-lost 3, s039-join-moves 3, s039-join-session 2, s039-wash 11, s039-offline 1 | 225809c2 | all passed |
| s027-jumps | 225809c2 | 3 of 15 red once, "waited 12 s"; then 15 of 15 three times, in turns with main (three times 15 of 15) |

Not run: S-033/s033d-steady, which is known to be red now and then on main too. The files of S-030 to S-039 in the rows just above s027-jumps ended after the code review was written.

s025-reads ran out of its 1,200 seconds the first time, with 7 cases green and none red; alone, with more time, all 18 passed.

## Red here and on main alike
| File | Red | Why |
|---|---|---|
| S-018/d3-j9-device-log | 8 of 8 | the test can't read the log: "result.lines is not a list" |
| S-025/s025-github | 1 of 10 | by its own words it waits for the experiment E3, which hasn't run |

Both were run on main 1767cb4a on 28 December, with the same cases red.

S-036/s036-job was red in 5 of 7 cases in my run, and that was my run's fault: I had given it a copy of Model-Lab from 22 December. Without that copy it passes 7 of 7, here and on main.

## The times
On a slowed processor, five openings to a block. Every round is in _timings.md beside this file.

| First rows, weak signal | Limit | This build | Main 1767cb4a | How |
|---|---|---|---|---|
| Model-Lab | 6.0 s | **6.12** | **6.20** | ten rounds in turns |
| Operating model | 5.5 s | **5.6** | **5.7** | one block each, not in turns |
| Service-Desk | 7 s | 6.88 | 6.87 | eight rounds in turns |

Bold is over the limit; the owner accepted both rows (L-0282). An earlier five rounds of Model-Lab, before the rule was written, went the other way: 6.12 here, 6.04 on main. All other rows are within theirs. Service-Desk's whole list on a normal signal is 3.9 s here and 3.95 on main, against 4.

## The server's calls
On a quiet machine 33 calls took over 10 ms before and 16 after, a fall of 17 where 12 was asked. The board check with an unchanged list takes at most 1.9 ms, against 5. In one of three earlier runs on a busy machine one kind of call, files of over 2 MB, was 3.3 ms slower than before; the other runs didn't show it.

## Which commit each review read
The security review is filed as _security-review.md: S-047 names it security-reviewer.md, but the record check allows that name only for a reviewer on the roster in governance/SURFACES.md, and there is none for security.

The security review read d482824d. Two commits of S-047 came after it: b2f2697c (a full phone saves the page's records once more) and a5e096f9 (the kept list is looked for later). The code reviewer read both and found neither needs a new security review; the handover sentence the security review calls wrong has been corrected. The design review read 225809c2.
