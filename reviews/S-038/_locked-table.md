# S-037's locked checks, split between S-036's going live and S-038

For the Check author. It stood in S-038's draft 2 and is corrected here. The checks are at build/check-author/S-037, a4ca5d15, not on main. Found by reading, not by running. By L-0234 and L-0235: four files go live with S-036 (the list and the records, each plain and packed). "Stays" goes live with S-036; "Comes here" waits for S-038.

| File | Stays | Comes here |
| --- | --- | --- |
| s037-maker | :25 not cut; :29 for the list and the records: each file names its project, version, commit, time, run and part; :65 for the list and the records; :68, :71, :75, :78 the sign; :82 but for the names; :88 with four files | :29 the cut, six files, and the day the new records reach back to; :33, :41, :45, :48, :53, :57, :62; :65 for the new records |
| s037-server | :25 and :29 for the list and the records; :28, :33, :36, :37 | :25 and :29 for the new records; :32 |
| s037-page | :57, :76, :79 with two files, :82, :87 | :21 to :54, :60 to :73 |
| s037-weekly | :46 to :48 for the list and the records | :46 to :48 for the new records; :49, :52 |
| s037-measure, s037-measured | Three times and S-036's room | The newest two weeks' time; s037-share whole |
| Older ones | S-032's two; s033d-job for four files; s033d-maker, -page, -weekly, -zlib; s027-job | s033d-size (its records in two); s033d-steady; S-027's sample sets (59cc1759); s033d-job for six files |

- s033d-make needs no change.
- **To run first (S-037:101):** s027-grey, s027-pulls and s032-year come here, as they rest on the cut.
- **New in S-038:** tests/acceptance/S-018/d3-j9-device-log.test.mjs:40 lists the fields the log's "list" line may hold. The line gains two: that no step was confirmed early (S-038 AC5), and the name of a step put right (S-037 AC4).
