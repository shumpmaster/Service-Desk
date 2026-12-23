# S-027 locked checks

*Written by the Check author from specs/S-027.md, frozen 22 December 2026, with its join sheets, before any work exists. S-027 extends S-020, S-022, S-023, S-025 and S-026 and supersedes none. One locked check of theirs changes, tests/acceptance/S-018/d3-j9-device-log.test.mjs:39-40, in a commit of its own.*

The owner's phone found faults that 580 passing tests had missed. So these checks open the real desk in a real browser at 390 by 844, tap it, and read the screen: src/public/ served as it is, src/functions/ called as Cloudflare Pages calls it, and only GitHub and the sign-in stood in for, at `fetch`. The judge never asks the desk's own code whether it is right.

## How to run

`S018_CLONES=<folder of the clones> node --test tests/acceptance/S-027/` from the repository root. It runs each part in a process of its own, two side by side (`S027_PARTS=1` on a busy machine); a part takes about a minute, the whole two to four. One part: `node --test tests/acceptance/S-027/s027-jumps.test.mjs`. Without `S018_CLONES` only J3's check of the other two projects' workflows is left out.

It needs Node 22, Python 3 with PyYAML, Git, Playwright (beside `node`, or its folder in `S027_PLAYWRIGHT`) and Chromium (/opt/pw-browsers/chromium, Playwright's own, or `S027_CHROMIUM`). Samples are small repositories made in `TMPDIR` and removed at the end. S-025's runner (tests/acceptance/S-025/run.cjs) stands beside this one, unchanged, and is still the run for AC12.

**AC1's two times are measured, not tested on every push:** `S018_CLONES=<folder> node tests/acceptance/S-027/s027-measure.mjs`, on a machine doing nothing else, about 15 to 25 minutes. It holds AC1's exact setting, prints each median, limit and spread and whether the slowing reached the page's worker, and ends with 1 if a median misses. `--code one` uses the column for the code in one file.

## Files

| File | What it proves | Red before the build because |
| --- | --- | --- |
| s027-jumps.test.mjs | AC10; `join-test: S-027/J1` | every Show on timeline goes to the project's page and names no step; the sheet has no Go to it |
| s027-now.test.mjs | AC11 | a page and the round button stop at the waiting cards |
| s027-count.test.mjs | AC6 | a plain, smaller number shows while sources are still out |
| s027-set.test.mjs | AC2, AC3, AC4; `join-test: S-027/J2` | no page asks for a set, so no greyed row is drawn |
| s027-refuse.test.mjs | AC5, J2's checks on the phone | the same |
| s027-stop.test.mjs | AC9, the stop record | the same |
| s027-keep.test.mjs | AC7, AC9's line in the device's log | the same |
| s027-limits.test.mjs | AC8 | the same |
| s027-server.test.mjs | J2, the server's address | `/api/ready` does not exist (404) |
| s027-job.test.mjs | J2's maker, AC9's comparison; `join-test: S-027/J3` | the maker and the workflow do not exist |
| s027-measure.mjs | AC1 | there is no set to measure (it says so and ends with 2) |

These pass before the build and must go on passing: the judge's own test (jumps), "its row is rolled into another" and "Could not be found" (jumps), "Nothing needs you" and "on home nothing asks" (count), "within a second" (set), the guard for a list with no set (stop), and the workflow check's own test (job).

Not test files: s027-desk.mjs (the desk served), s027-github.mjs (GitHub), s027-projects.mjs (the sample projects), s027-phone.mjs (the browser, its clock, what is read off the screen), s027-set.mjs (sets made and damaged), s027-world.mjs (all of it put together), s027-steps.mjs (the named steps), s027-jumps-lib.mjs (AC10's judge), and the proof's: s027-standin*.mjs and s027-patch.mjs. While the maker does not exist, s027-set.mjs puts placeholder files on the release, so a check fails on what the owner would see and not on a missing file.

## What the Builder provides

Nothing for AC6, AC10 and AC11: those run on the desk as it stands. For the rest, these names, which the spec leaves open:

**1. The maker,** `src/tools/ready-list.mjs`, run by the job and by these checks, with no network:

    node src/tools/ready-list.mjs --project shumpmaster/<name> --clone <full copy> --commit <sha> --pulls <file>
      --stop <file> --now <RFC 3339> --run <run id> --out <folder>

`--pulls` is GitHub's own list of the project's pull requests, as JSON. `--stop` is the stop record; the file may be missing. It writes `<version>-<commit>-list.json.gz` and `<version>-<commit>-reads.json.gz` to `--out` and ends with 0, or writes neither where the record stops it (AC9). Both files are one JSON object with, at its top, `project` ("shumpmaster/<name>"), `version`, `commit`, `made_at` and `run`; the rest of the form is the Builder's. In the second part every text stands as one string that matches the Git fingerprint it is stored under.

With `--against <folder>` in the place of `--out` it makes both parts again, compares everything but `made_at` and `run` with the two files there, and ends with 0 when they are the same and 1 when they are not (AC9's weekly comparison).

**2. The server's address,** `GET /api/ready?project=shumpmaster/<name>&version=<n>&part=list|reads`, with `&commit=<sha>` or `&refused=<sha>,<sha>`. It answers 200 with the bytes and `x-ready-commit`, `x-ready-run`, `x-ready-made`, `x-ready-size`, `x-ready-sha256` (64 hex) and `x-ready-uploader`; 400 (or 404) for a question it does not know; 404 for no such set; 429 with `retry-after` in seconds when GitHub limits it; 500 or more when GitHub fails. Never stored: `cache-control: no-store`, and each request to GitHub sent with `cache: "no-store"`, that header, or `cf: { cacheTtl: 0 }`.

GitHub's record of a file holds no run and no time made, and the server passes the file unread. So **the job writes them in the file's label on the release: `<run id> <RFC 3339>`**, and the server reads them there. The label can be edited later, so the phone checks both against the names inside, which the SHA-256 covers.

**3. The early request.** The first part is asked for by a script of its own (or in index.html) before app.js and timeline.js arrive; the check holds those two back.

**4. The log's line** (AC9): `{ "at", "event": "list", "project", "rows_ms", "confirmed_ms", "set", "refused" }`. `rows_ms` and `confirmed_ms` run from the page's start, `set` names the set's commit, `refused` the commit of each refused set. No other field. The check finds it in anything the page keeps on the device. The desk has no device log yet: the adapter answers `not_built` for S-020 J9's kind.

**5. The hooks the page already has and must keep:** `[data-k="tl-page"]` with `data-project` and the class `reading` while greyed; `[data-k="tl-list"]`, `[data-event]`, `.tl-lv`, `[data-k="tl-now"]`, `.tl-centre`, `[data-k="tl-round-now"]`, `[data-k="tl-branch-map"] [data-n]`, `[data-roll]`, `[data-k="tl-earlier"]`, `[role="dialog"]` with its Close, `[data-wait]`.

**6. Words read off the screen,** the spec's own: "As of 11:42 am, checking for anything newer"; "As of 11:42 am. Can't check whether this list was withdrawn, so it stays grey."; "Checking <project>…"; "Reading every record, which can take over half an hour" (or "about 5 minutes"); "9 things need you so far. Still checking Model-Lab."; "Needs you, 9 so far, may be more"; "Go to it"; "Go to now". Read more loosely, since the spec gives no words: a slow connection ("slow" and "still trying"), no connection ("no connection", "not connected" or "offline"), a step with no row ("has no row" or "not on the timeline", with the step named).

### The named steps

What waits on the owner is reached only through s027-steps.mjs: `openWhatWaits(page, place)`, `openNeedsYou(page)`, and `counts`, the place of each count. **S-028 moves what waits off the top of home and of a project's page. It then gives new ones in tests/desk/S-027/steps.mjs, whose exports replace these by name, and no locked check changes.** After `openWhatWaits` each step must be on the screen as `[data-wait="<id>"]`, holding its Show on timeline. What a count must say is not in the steps and stays locked. A step may only open and point; the Reviewer reads that file for anything more.

Tied to AC6's own words all the same, wherever they stand: s027-count.test.mjs needs the badge, the pill, Needs you's heading and home's sentence to exist and to read as AC6 has them, and s027-now.test.mjs needs the project's own link on home. No check needs a waiting step to be at a place.

## The proof

A right desk passes, and a wrong one fails. Before the build this is shown two ways, never in a normal run:

- **A small desk of the Check author's own** in the place of src/: `S027_DESK=right S027_MAKER=$PWD/tests/acceptance/S-027/s027-standin-maker.mjs node --test tests/acceptance/S-027/s027-set.test.mjs`. `right` passes every test of set, refuse, stop, keep, limits, count, now and server, every test of the maker, and all of jumps but three it draws nothing for (Go to it, the map's station, a rolled row). `S027_DESK=<fault>` is the same desk with one fault (s027-standin.mjs, `FAULTS`).
- **Today's desk with a right jump laid over it** in the browser: `S027_PATCH=right node --test tests/acceptance/S-027/s027-jumps.test.mjs tests/acceptance/S-027/s027-now.test.mjs` passes all but the two that need a set. `same`, `neighbour`, `card` and `silent` each fail.

Each fault below was run on 23 December 2026 and failed the part named:

| Fault | What is wrong | Fails in |
| --- | --- | --- |
| `uploader` | the server passes on a file from any account | server |
| `leak` | the key goes on to the redirect's host | server |
| `kept-server` | the answer may be stored | server |
| `grey-second` | the grey goes without the second part | set |
| `grey-stop` | the grey goes without the stop record | set, stop |
| `grey-newer` | the grey goes before what is newer is read | set |
| `half-join` | newer records join one at a time | set |
| `file-time` | a waiting time is drawn from the file | set |
| `eager` | the other reads do not wait for the first part | set |
| `no-sha` | the bytes are not checked against GitHub's SHA-256 | refuse |
| `no-names` | the names inside are not checked | refuse |
| `no-text` | the second part's texts are not checked against their fingerprints | refuse |
| `no-tree` | the second part is not checked against main's tree | refuse |
| `hidden` | hidden and offline time count in the 30 seconds | refuse |
| `late-lost` | a file that lands late is thrown away | refuse |
| `no-later-stop` | a withdrawal filed later in an opening is not obeyed | stop |
| `plain` | the count never carries a plus sign | count |
| `pill-only` | only the badge carries the plus sign | count |
| `home-asks` | home asks for the file | count |
| `sticky` | a late row takes the pointer though the owner has scrolled | jumps |
| `cap` | no limit on blob calls | limits |
| `not-kept` | nothing is kept between the parts | keep |
| `no-log` | no line in the device's log | keep |

## Not covered here

- **AC1** on every push (above). The clones hold no pull requests, so the measured lists have none.
- **Only a real iPhone shows** AC1's times, AC6's wait, AC7's closing and hiding by iOS, and AC10's and AC11's taps with Safari's own scrolling. Chromium stands in for it here.
- **Only GitHub and Cloudflare show** that the job runs, puts the second part up first, keeps the newest three sets of two versions, deletes withdrawn files when run by hand and reads the stop record with no key; the desk's key on a release's file; the processor time a call; and AC9's 30 and 5 minutes. J3's check reads the workflow, no more.
- **AC9's weekly report, its rule for withdrawing back to the last clean check, and the operating notes** are records and work of the Chief of Staff's. `--against` is the part that is code.
- **The version rising when the output changes** is the Builder's own test over fixed records (J2).
- **AC6's closed pull requests "where a question is held", and AC10's handover step:** the samples hold neither, as the desk reads neither from them today.
- **AC3's Late banner in a long read** is S-025 AC10's check; here only the slow connection is held to it.
