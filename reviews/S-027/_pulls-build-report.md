# P-005, the pull requests' pages: build report

Branch build/builder/P-005-pulls, first at fd4eeef8, final at 72f1afa5, on main cab277a7 (#621). Spec S-027 (AC1, AC2, AC4, AC8). No frozen criterion changes.

The sections down to "Known limits" describe fd4eeef8. The final figures and runs are at the end.

## The fault
A project with more than 200 pull requests fills the three pages the desk reads, and the grey waits for all three. They took calls of their own. With Service-Desk's real list, the 12 calls in 61 seconds ran out after page 2, nothing asked for page 3 when calls came free, and the check at 60 seconds was still inside the window. It went at about 125 seconds. The same lines are in every merge from #613 to #620.

## What changed
- src/lib/scheduler.js: a page of the pull requests rides in each of the comparison's calls (5 of a call's 25). What is left goes in calls of its own, and `moreFill`'s timer now asks for it as soon as a call comes free. After a failed read it no longer rides, so a slow answer holds back the comparison once at most.
- src/public/lib/scheduler.js and src/joined.json: generated.
- tests/desk/s027-pull-pages.test.mjs: new, 8 tests. tests/desk/s027-opening.mjs: a repository with n open questions.
- docs/handover/P-005/ready-made-lists.md: how long the grey should last, and the limit of 300.

## Times without a browser
Node, the real list of 75d446e0, main at 5fc253f3, 566 pull requests, AC1's GitHub delays, 170 ms to the desk, one run each. "Late" is the wait added to each part's answer.

| First / second part late | Grey gone, main | Grey gone, this branch | This branch's calls |
| --- | --- | --- | --- |
| 0 / 0 s | 11.3 s | 11.9 s | 8 |
| 1.5 / 7 s | 127.3 s | 15.9 s | 12 |
| 1.5 / 35 s | not run | 42.9 s, before the last small change | 12 |

A browser on main's scheduler took 129.4 s (one opening, normal signal).

## Checks run at fd4eeef8
- `node --test tests/desk/s027-pull-pages.test.mjs`: 8 of 8. An earlier form of the same 8, run with cab277a7's scheduler: 3 fail (36 open questions, 120 s grey; 60 open questions, 120 s; the first page not in the comparison's call). They use 850 pull requests.
- 32 desk files on S-023, S-025, S-027, J12 and the call budget, one at a time: 0 fail.
- `npm --prefix src run build`: pass. Surface guard: OK.

## Known limits
- **When a lot waits on the owner:** those reads go first (AC4). With 60 or 90 open questions in the test the grey goes just after 61 seconds, not in 20.
- **No calls to spare in the 7-second case:** it uses all 12. More waiting cards than today would put the last reads past the first minute.
- **Older than the newest 300** (S-001 J12): a pull request renamed after its merge, or closed without merging, is not read again. S-027 J2 says "changed since" with no limit. It goes to the owner as its own question.

## Final figures, 24 December (page code 15cc7c77, same src/ as 72f1afa5; these replace any earlier times)
Service-Desk, joined page, real list, 566 pull requests. Limits: normal rows 3.5 s and grey 20 s; weak 8 s and 60 s.
- Normal, three openings: rows 2.7, 2.7, 2.8 s; grey gone 17.8, 17.7, 21.7 s. Main, once: 2.8 s and 128.5 s.
- Weak, three openings: rows 8.7, 8.5, 8.6 s; grey gone 62.0, 61.5, 61.0 s. Main, once: 8.6 s and 135.2 s.
- A deploy waiting: normal 2.9 s and 19.7 s; weak 8.6 s and 60.5 s.
- Weak misses both limits; one normal opening of four misses the grey's.
Model-Lab: normal 1.9 and 11.9 s, weak 5.2 and 22.5 s. Personal-Org-Operating-Model: normal 1.8 and 9.2 s, weak 5.1 and 21.1 s. Their pull requests were made up, 129 and 475.

## Added after fd4eeef8
- The pull requests' list stands at its first page's head, so a merge between two pages has the first page read again.
- What waits on the owner goes first after the first minute too.
- Main's older commits are asked for 12 pages at a time while a page fills from a ready-made list, 6 otherwise.

## Locked files, on 15cc7c77
- S-027 green: pulls (1 skipped), gaps, limits, refuse, stop, grey, jumps, keep, now, place, server, unfinished, job. S-029's four, the joined browser check, and S-025's order, page, reads and ranges: green.
- s027-set: red in 4 of 16 runs, parts 12 and 16; main red in 4 of 15, parts 14 and 15. With a delay put in on purpose both parts go red on main and on this code alike. The delay behind the first three reds was not caught as it happened.
- s027-count part 16: red in 8 of 9 runs here and 7 of 9 on main.
- s025-github: 9 of 10; the red waits for the result of experiment P-005-E3.
- S-023's folder: the same 71 red here and on main. S-024's runner: the same 67.
