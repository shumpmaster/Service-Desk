# Build report: the desk's code in one file (S-029, build/builder/S-029)

Outcome: the desk's code reaches the phone as one file instead of 67, beside the small early request and the background worker's file. On a weak signal the first rows show about 2 seconds sooner. Final head: b7c41df8e0bd6d9716c1c6a2ad7d2ba88b88f981, which holds #617 and P-005-ahead up to ffea3a80. It differs from 0f1d0f3b, named below, by one line of the operating notes.

## Not shown, or shown only in part
- **There is little room on a weak signal.** Service-Desk's first rows take 7.5 s of 8. Model-Lab's take 5.2 of 5.5, and its slowest opening took 5.5. In the first run Service-Desk's slowest came within 0.1 s of the limit on both signals. The limits hold for the middle of five.
- **The machine was not quite empty for the times.** Small desk tests ran beside about a third of both runs.
- **The weak-signal gain compares two days.** The separate files' times are from S-027's build and the joined ones from today, with other changes to the desk between them. The paired measure, which opens both copies in turn, was made on a normal signal only.
- **The slowed processor reached the page but not its worker,** on every row, so a real phone may be slower, most of all in the grey's end.
- **Not tried** in Safari, on an iPhone or on a real deploy. The first real deploy is the preview's.
- **Known limit:** if the code arrives cut short but still valid, the page stays at "Checking…" until it is reloaded.
- **Three desk tests were skipped.** They compare each project's ready-made list with the desk's own read and need saved pull requests we don't have.

## AC1's times
The locked measure with `--code one` on a joined copy, five openings for each row. In seconds: the middle, with fastest to slowest in brackets. **Every middle is inside its limit, in both runs.**

**Final head b7c41df8, 23 December 2026, 23:47 to 23:59 UTC.** Load 1.0 to 3.7, 2.1 on average.

| Signal | Project | Rows | Limit | Grey's end | Limit |
|---|---|---|---|---|---|
| normal | Service-Desk | 2.4 (2.3 to 2.5) | 3.5 | 15.2 (14.6 to 16.0) | 20 |
| normal | Model-Lab | 1.7 (1.7 to 1.8) | 3.5 | 7.1 (6.8 to 7.4) | 20 |
| normal | Personal-Org-Operating-Model | 1.6 (1.6 to 1.6) | 3.5 | 6.6 (6.6 to 6.7) | 20 |
| weak | Service-Desk | 7.5 (7.4 to 7.6) | 8 | 54.2 (53.8 to 54.6) | 60 |
| weak | Model-Lab | 5.2 (5.0 to 5.5) | 5.5 | 22.5 (22.2 to 22.9) | 40 |
| weak | Personal-Org-Operating-Model | 4.8 (4.8 to 4.9) | 5.5 | 20.5 (20.2 to 20.6) | 40 |

**First run, on 05233140, the same day, 22:17 to 22:29 UTC.** It met the limits too. It was taken again only because P-005-ahead then changed five of the page's files. Load 1.2 to 3.2, 2.1 on average.

| Signal | Project | Rows | Grey's end |
|---|---|---|---|
| normal | Service-Desk | 2.9 (2.7 to 3.4) | 17.8 (16.7 to 18.4) |
| normal | Model-Lab | 2.0 (1.7 to 2.0) | 8.2 (7.8 to 8.7) |
| normal | Personal-Org-Operating-Model | 1.8 (1.7 to 2.1) | 8.4 (7.9 to 8.7) |
| weak | Service-Desk | 7.7 (7.5 to 7.9) | 54.1 (54.0 to 54.6) |
| weak | Model-Lab | 5.1 (5.0 to 5.1) | 22.3 (22.0 to 22.3) |
| weak | Personal-Org-Operating-Model | 4.8 (4.7 to 4.8) | 20.4 (20.2 to 20.6) |

Why the normal signal was quicker the second time was not looked into. Read nothing about the code into it.

**First rows on a weak signal, against the separate files**

| Project | Separate, S-027's build | Joined, b7c41df8 |
|---|---|---|
| Service-Desk | 9.5 | 7.5 |
| Model-Lab | 6.8 | 5.2 |
| Personal-Org-Operating-Model | 6.7 | 4.8 |

The separate column is from reviews/S-029/_build-review-round1.md. Model-Lab gave 6.8 again with separate files on 3768463e, in three openings.

## Does joining lengthen the grey?
The first review asked this, since the joined copy's grey had ended later on a normal signal. **It does not, as far as the paired measure shows:** the two copies opened in turn, five times each, normal signal, middle in seconds.

| Project | Rows, separate | Rows, joined | Grey's end, separate | Grey's end, joined |
|---|---|---|---|---|
| Service-Desk | 2.5 | 2.4 | 16.3 | 16.0 |
| Model-Lab | 2.1 | 1.8 | 63.9 | 63.6 |

This was made on 90860bbb, before the mend of the grey that lasted a minute (#617). Model-Lab's 64 s is that fault, in both copies alike. Personal-Org-Operating-Model was not in it.

## Download size
The desk's own files in one first opening, compressed as the measure's stand-in for Cloudflare does it:

| | Files | Sent | Before compression |
|---|---|---|---|
| Joined, b7c41df8 | 10 | 0.51 MB | 1.65 MB |
| Separate, 3768463e | 86 | 0.89 MB | 2.69 MB |

That is about 43% less. On the final head app.js is 1,212,490 bytes, or 373,632 with gzip, and it is fetched whole after each deploy that changes the page's code. The project's data is not in these figures: for Service-Desk the ready-made list alone is 7.31 MB.

## Tests
| What | On | Result |
|---|---|---|
| Build, 62 page modules in step | 0f1d0f3b | pass |
| Joined page in a browser: Home, a project's page and Needs you read the same as from the separate files | 0f1d0f3b | pass; 67 code files asked for, 3 once joined |
| S-029's page file | 0f1d0f3b | 16 passed, 0 failed |
| S-029's check file | 0f1d0f3b | 9 passed, 0 failed |
| S-029's join and workflow files | 0f1d0f3b | 20 and 6 passed, 0 failed |
| S-027's fourteen locked files on the joined copy | 0f1d0f3b | 174 passed, 0 failed |
| Whole desk suite, each file in its own process | 8baa0968 | 197 files, 2,445 passed, 0 failed, 3 skipped |
| S-018, S-020 and S-025's locked checks, with S-023's and S-024's | 4164d901, separate files | 581 tests: 433 passed, 80 skipped, 68 red, all 68 allowed by L-0126 |

0f1d0f3b adds one desk test to 8baa0968 and changes no code; b7c41df8 changes only the operating notes. The fourteen are the twelve, the grey check (6) and the place check (1). None needed a second run.

## For the merge
- src/joined.json was made again after the last merge that changed code. If another change to the page reaches main first, it must be made again.
- The surface guard names four commits on this branch that are not the Builder's: 12d5260d, 9a585b26 and d62b0ba5 (Check author) and f6d8879a (Chief of Staff). They were merged in on purpose.
- See on the pull request itself that "Browser check" really ran on GitHub's own Chrome.
