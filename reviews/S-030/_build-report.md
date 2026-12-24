# S-030, the project's branches on the map: build report

Measured and run on build/builder/S-030-join at 0ed69e87: S-030's build (e52076e3 and the mend of the grey's name), the long grey's mend (#622, 72f1afa5) and S-032's trial page (7d8f0ebe), over main cab277a7.

What this pull request holds is build/builder/S-032-first at 56458ede: the same build on main with #622, with S-031's trial page, and with S-032's again after the owner approved that plan (L-0180); its page now says No only when all three tries fail. In src/ and tests/ nothing else differs, src/joined.json included. The reviews name commits of the earlier join; they were passed on the same files.

## Opening times, 24 December
Joined copies in Chromium on a phone slowed four times, nothing else running. Service-Desk's real list with its pull requests; the branches in turns with #622 alone.

| Medians, rows / grey's end in seconds | Limits | With the branches (5 each) | #622 alone (2 each) |
| --- | --- | --- | --- |
| Service-Desk, normal | 3.5 / 20 | 2.7 / 18.0 | 2.7 / 18.4 |
| Service-Desk, weak | 8 / 60 | **8.5 / 60.3** | **8.5** / 60.0 |

- With the branches, normal: rows 2.6 to 2.8, grey 17.5 to 18.6. Weak: rows 8.4 to 8.6, grey 60.1 to 60.7. **Every weak opening misses both limits.**
- #622 alone: normal grey 16.7 and 20.2; weak grey 59.8 and 60.2. Two openings are too few to say what the branches cost; the difference is within the spread.
- Most of the weak grey is one download: the ready-made list's second part took 45.9 of 60.7 seconds in the opening looked into.
- Model-Lab, one opening each: normal 1.8 / 7.4, weak 5.2 / 22.3. Personal-Org-Operating-Model: normal 1.6 / 7.4, weak 5.0 / 20.4. Their weak limits are 5.5 / 40. Both ran on the clones at the freeze, with merged pull requests only.
- Every Service-Desk opening made 24 calls and 2 downloads, all in the first minute.
- Left out: runs, deployments, commit statuses and the other projects' pull requests in Service-Desk's stand-in; Safari; the page's worker isn't slowed.

## Runs
2,984 passed, 0 failed, 6 skipped, with no rerun; s028-timing passed alone afterwards.
- On 3a0959df: the desk suite (2,528, 4 skipped for clones it isn't given), the joined browser check, S-029's four, and S-027's files but set and count (1 skipped in s027-pulls, which waits for the owner's ruling).
- On 1dadd8d2, which adds only locked checks: s027-set and s027-count as mended, S-030's five (1 skipped: today's timeline draws no deployment and no commit status), S-028's eight, S-025's page and reads, S-023's four and S-024's two.
- 0ed69e87 adds one desk test, tests/desk/s030-grey.test.mjs, green on the joined head.
- A first full run failed two desk tests on a plain colour in the map's styles. It has a name now, `--map-code`, and the run began again.

## On the real list
2,044 of 2,044 marks of Service-Desk stand on the lane worked out apart from the build.

## Known limits
- A check of main whose own link names a pull request's page goes on that pull request's lane. The desk's reader adds no such link itself.
- Not tried on an iPhone or in Safari.
