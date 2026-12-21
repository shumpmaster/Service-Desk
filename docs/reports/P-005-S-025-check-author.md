## Outcome
S-025's checks are written, committed and pushed on `build/check-author/S-025`. There are two commits on 5307ab18: be8bce88, then 7f036c7f. The surface guard passes on the range: 2 commits, OK.

Nothing called for a stop:
- **The two push cases** hold in every order I tried. That is 72 runs of a stand-in desk through the fake, and each run is also checked against git.
- **The range check** found no file whose adding commit differs across any of the five locked ranges.
- **S-020, S-023 and S-024's runners** give the same results test for test before and after these files.
- **Still waiting for P-005-E3:** the fake's GraphQL rate-limit part. One test fails, by design, until it is built.

Five open points (S25-1 to S25-5) need the Chief of Staff or the Definer. S25-1 matters most: as written, the floor case could fail a correct desk whose page reads go first.

All files are in `/tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-025/`.

## What each check does
- **s025-github.mjs: the fake GitHub, built from git on the clones (item 1).**
  - It answers:
    - main's head
    - trees and blobs (both forms)
    - the commit list `commits?sha=` (git rev-list, 100 a page, `Link rel="last"`)
    - file histories `commits?path=&sha=`
    - compare (status from `merge-base --is-ancestor`; 250 commits with no Link, or paged; at most 300 files, on the first page only; 404 for a gone commit)
    - the branches query as GraphQL POSTs (J12's form, 100 a page)
    - empty pull requests, deployments, statuses and runs.
  - Every answer has an ETag, and a matching request gets a 304 that does not count. Every other answer takes one off the remaining. The hour resets on the shared clock, at the named minute or an hour after the hour's first counted request. At 0 remaining a request gets a 403.
  - It also moves the head, injects named faults and refusals, and marks commits gone. It logs every request with its call, cycle, read kind, whose read it was, whether it counted, and the remaining.
- **s025-github.test.mjs:** holds the fake to the Facts' answers:
  - the commit list at 131984fa: 47 pages, the root last
  - the three long histories' last pages
  - 482de75b's file and time
  - every compare answer in the checks file's section 3
  - ETags and 304s, resets, faults and the log.
  - It also confirms my reading of the record files gives the Facts' counts exactly: {0:3, 1:3, 2:519, 3:1025}.
- **s025-ranges.test.mjs:** the range check, run in every run.
- **s025-order.test.mjs (`join-test: S-025/J2`):** the any-order proof, described below.
- **s025-reads.test.mjs (`join-test: S-025/J1`, `S-025/J2`), item 2:**
  - J2's result form, and the adapter's log matching the fake's, call for call.
  - First open, against AC7's figures: at most 30 issued a call; at most 6 blob calls a cycle; floor 500; at most 4,500 counted; every part read within 60 minutes.
  - AC1: each event's time is its file's adding commit (482de75b at 2026-11-17T03:20:45Z; the dispatch log's history page 3).
  - AC2 branches: open branches are exactly those git finds off main; AC2's read order; every commit page pinned to `sha=131984fa`; no compare.
  - Floor case.
  - Push during a first open (e88db7f8, then ede68a51 at minute 10, then 131984fa at minute 30), checked against a baseline with no move. Also the one-move case.
  - A history read that fails three times.
  - A later open: at most 3+⌈b/100⌉ counted in minutes 0 to 4.
  - Pushes from kept stores at b9a001ee (which includes two ledger versions) and at 818df643 (a 300-file compare, one tree read).
  - Three rewrite cases: diverged, behind, and 404.
  - A capped read: a scratch copy with 12,000 commits added.
  - A grown project: 600 record files added.
  - A store that refuses writes.
- **s025-page.test.mjs, item 3:** AC5, AC6 (first open and later open), AC8, AC9, AC10, AC11, AC12.
- **run.cjs and package.json:** S-024's runner unchanged (its hooks, redirects and tests, in its order), then S-025's tests. It adds no hook or redirect.
- **README.md:** documents the J2 contract.
  - The adapter loads the fake from `input.fetch.module`.
  - It must mark each call with `gh.beginCall({cycle, kind})`.
  - It must tag each request `x-s025-for: page|desk`.
  - `views` must be given for each minute; `events` and `html` are needed only in the last view.
  - `store` may be `"refuse"`.

  The Builder adds the adapter side.

## The any-order proof
The stand-in desk is in s025-standin.mjs. It follows AC2 and AC4 as written: pinned at page_shown, the commit list read to its end at the pinned head, each poll's new head compared and joined, and the floor at 500. It runs through the fake in these orders:
- the page's first call at minute 0, 5, 12 or 26 (and 31 for the floor case)
- in each cycle, the desk's own reads first or the page's first
- the compare before or after the commit list's first page
- the desk's own reads at 10 or 25 requests a call.

That is 40 runs of the floor case and 32 of the one-move case, each against a baseline in the same order with no move. Every run passes the same rules the locked tests apply (`pushDuringLogErrors`) and the case's deadline. The stand-in's adding commits and joined commit list also match git at the final head. All three orders the spec names are covered.

| Case | Every part read by | Extra counted over baseline | Allowed |
|---|---|---|---|
| Floor case | minute 40 to 51 | 85 to 87 | 89 |
| One-move case | minute 20 to 46 | 30 to 31 | 32 |

The allowed figures are the push figures over my reading of the record files.

## The range check
For every file in both trees at both ends, I compared the oldest commit of its history.

| Range | Files | Differ |
|---|---|---|
| e88db7f8..131984fa | 4,658 | 0 |
| ede68a51..131984fa | 4,681 | 0 |
| b9a001ee..131984fa | 4,595 | 0 |
| 818df643..131984fa | 2,794 | 0 |
| e88db7f8..ede68a51 | 4,658 | 0 |

For the push figure computed from git over the wider record-file set: e88→ede is 38, ede→main 59, b9a→main 214 (ledger versions 70007a08 and fd1bc131), and 818→main 1,233.

## Before and after runs
I ran each with `S018_CLONES=/home/user` and a TMPDIR of my own, emptied after each run.

| Runner | Before (5307ab18) | After (be8bce88) |
|---|---|---|
| S-020 | 518 tests: 234 pass, 205 fail, 79 skipped | the same results test for test |
| S-023 | 525: 247 pass, 198 fail, 80 skipped | the same |
| S-024 | 533: 255 pass, 198 fail, 80 skipped | the same |

The failures were already on the base commit.

In `node --test tests/acceptance/S-025/`, the S-024 part gives the same results as S-024's own runner. The S-025 tests give:
- **Pass:** the fake's tests, the record-count test, both any-order proofs and the range check.
- **Fail as expected before the build:** the E3 test, and all 28 tests that run the desk.

The existing adapter answers `not_built` for the `reads` kind. My second commit (7f036c7f) makes each of those 28 tests fail with "does not exist yet: the adapter's `reads` kind (S-025's J2) is not built" instead of a type error. That commit also corrects the README's proof figures to the ones the test prints.

Stopped run: the first full S-025 run hit my 10-minute background time limit while it was in the reads tests. I reran the page, reads and range files after the fix: 28 tests, 1 pass (the range check) and 27 fail with the not-built message.

## What waits for E3
P-005-E3 has not run. The fake's branches-query answers carry no `x-ratelimit-*` headers yet and leave the REST remaining alone. Each one is still logged as counted, so AC7's totals count it either way.

`E3 = 'pending'` in s025-github.mjs, and one test fails, naming E3, until E3's result is built in:
- Outcome 1: GraphQL answers carry `x-ratelimit-resource: graphql` and their own remaining.
- Outcome 2: they also take one off the REST remaining.
- Outcomes 3 and 4: the work stops.

The floor, push-during and grown-project tests may need this part before they fully cover the branches pages.

## Open questions
- **S25-1, for the Chief of Staff:** the floor case says no read, the desk's own included, takes the key below 500. AC7 holds only the page's reads to the floor and doesn't say who takes a cycle's calls first.
  - A desk whose page reads go first would read to 1,500. The desk's own ~1,463-request first read would then take the key below 500, and the case would fail it.
  - A desk whose own reads go first, as the spec's estimate has it, passes.
  - I wrote the check as the spec words it.
- **S25-2:** J2's views cover only the project's page. So AC10's live label on home is checked only through the Late banner.
- **S25-3:** AC12's three pill cases aren't locked as cases. No real record gives "a plan, every part read, no event in a phase". Service-Desk's status files hold no phase, and the phase form isn't in my pack. The test checks only that the pill names a phase or "No phases yet" once every part is read, and "Checking" before.
- **S25-4:** the branch-event match is my reading: an event of kind `branch` naming the branch or its head sha. A branch already on main must have no such event in any state but `done` or `passed`.
- **S25-5:** for AC1's "time from its adding commit" I accept the author or committer time, as either `occurred_at` or `recorded_at`.
- **The floor case's minute-10 poll:** order-independence there assumes the poll has room under the key. It could only be refused if every one of the 70 calls before minute 10 used about 29 or 30 counted requests; the measured maximum is 25. This is explained in the README.
- **The clones' origin refs have moved since 18 December** (origin/main is now d2741c0a). All expected values are computed from git at run time, not hard-coded.

Files (all in `/tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-025/`):
- README.md
- run.cjs
- package.json
- s025-github.mjs
- s025-git.mjs
- s025-lib.mjs
- s025-cases.mjs
- s025-standin.mjs
- s025-github.test.mjs
- s025-ranges.test.mjs
- s025-order.test.mjs
- s025-reads.test.mjs
- s025-page.test.mjs
