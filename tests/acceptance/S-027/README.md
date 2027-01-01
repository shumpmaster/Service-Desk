# S-027 locked checks

*Written by the Check author from specs/S-027.md, frozen 22 December 2026, with its join sheets, before any work exists. S-027 extends S-020, S-022, S-023, S-025 and S-026 and supersedes none. One locked check of theirs changes, tests/acceptance/S-018/d3-j9-device-log.test.mjs:35, :39-40, in commits of its own.*

The owner's phone found faults that 580 passing tests had missed. So these checks open the real desk in a real browser at 390 by 844, tap it, and read the screen: src/public/ served as it is, src/functions/ called as Cloudflare Pages calls it, and only GitHub and the sign-in stood in for, at `fetch`. The judge never asks the desk's own code whether it is right.

## Who runs these, and when

No job runs them: the desk's own build runs only the Builder's tests in tests/desk/, so nothing here runs by itself on a push. They are run by hand:

- **The Builder,** the part its step touches, and the whole before it hands over.
- **The Orchestrator,** the whole on the branch before it is merged (CLAUDE.md, "run the full suite"), and again when a later plan changes what they read.
- **The Reviewer,** the whole once in its own session, with no S027_DESK, S027_MAKER or S027_PATCH set.

## How to run

`S018_CLONES=<folder of the clones> node --test tests/acceptance/S-027/` from the repository root. It runs each part in a process of its own, two side by side (`S027_PARTS=1` on a busy machine); a part takes about a minute, the whole two to four. One part: `node --test tests/acceptance/S-027/s027-jumps.test.mjs`. Without `S018_CLONES` J3's check of the other two projects' workflows is left out, and s027-grey.test.mjs and s027-pulls.test.mjs fail, naming it.

It needs Node 22, Python 3 with PyYAML, Git, Playwright (beside `node`, or its folder in `S027_PLAYWRIGHT`) and Chromium (/opt/pw-browsers/chromium, Playwright's own, or `S027_CHROMIUM`). Samples are small repositories made in `TMPDIR` and removed at the end. S-025's runner (tests/acceptance/S-025/run.cjs) stands beside this one, unchanged, and is still the run for AC12.

**AC1's two times are measured, not tested, once before the release and not with the rest:** `S018_CLONES=<folder> node tests/acceptance/S-027/s027-measure.mjs`, on a machine doing nothing else, about 15 to 25 minutes. It holds AC1's exact setting, prints each median, limit and spread and whether the slowing reached the page's worker, and ends with 1 if a median misses. `--code one` uses the column for the code in one file. The desk is served as Cloudflare serves it, over HTTP/2 and with its compression (s027-edge.mjs, with the sources), as the trial behind AC1's limits served it; the ready-made file is gzip already and goes out as it is. Each line gives the bytes sent. Before 23 December 2026 it sent the code uncompressed over HTTP/1.1, 2.4 MB where the site sends about 0.8. No limit, delay, speed or sample changed. **Before 24 December 2026 it opened the projects without their pull requests, so every time given for the grey till then was too short for the live desk.** Now it holds every one main's history tells of; `--pulls <folder>` adds the open ones and those closed without merging, from pages of GitHub's `/pulls?state=all` kept there. It needs `openssl`.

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
| s027-early.test.mjs | AC4, and S-029 AC5, for tl-build.js ("The worker's file, asked for by early.js") | early.js never asks for it |
| s027-gaps.test.mjs | AC2, AC6: what the first checks let through ("Added after the build") | red on the build of 23 December 2026, not only before it |
| s027-unfinished.test.mjs | AC4, as L-0157 reads it: a phone holding an unfinished read | red on main at 69906540: the set is never asked for |
| s027-grey.test.mjs | AC1, AC4: each project as it was at the freeze ends its grey within the first minute's calls | red on main at 15c9e231 for Model-Lab and Personal-Org-Operating-Model, green for all three at 1d9bd2bd; with 45 questions waiting in Service-Desk, red at both, and with 120 red at 1d9bd2bd |
| s027-place.test.mjs | AC2: the row at the pointer stays through a later read, on a page left alone | red on main at 15c9e231: some reads take the row away |
| s027-pulls.test.mjs | AC1's grey, AC2, AC8's 12 calls | not only before the build: a third page of pull requests waits for a later minute |
| s027-measure.mjs | AC1 | there is no set to measure (it says so and ends with 2) |

These pass before the build and must go on passing: the judge's own test (jumps), "its row is rolled into another" and "Could not be found" (jumps), "Nothing needs you" and "on home nothing asks" (count), "within a second" (set), the guard for a list with no set (stop), and the workflow check's own test (job).

Not test files: s027-desk.mjs (the desk served), s027-edge.mjs (Cloudflare's edge in front of it, for the measuring alone), s027-github.mjs (GitHub), s027-projects.mjs (the sample projects), s027-phone.mjs (the browser, its clock, what is read off the screen), s027-set.mjs (sets made and damaged), s027-world.mjs (all of it put together), s027-steps.mjs (the named steps), s027-unfinished.mjs and s027-unfinished-read.json (the owner's phone: an unfinished read kept), s027-jumps-lib.mjs (AC10's judge), and the proof's: s027-standin*.mjs and s027-patch.mjs. While the maker does not exist, s027-set.mjs puts placeholder files on the release, so a check fails on what the owner would see and not on a missing file.

## What the Builder provides

Nothing for AC6, AC10 and AC11: those run on the desk as it stands. For the rest, these names, which the spec leaves open:

**1. The maker,** `src/tools/ready-list.mjs`, run by the job and by these checks, with no network:

    node src/tools/ready-list.mjs --project shumpmaster/<name> --clone <full copy> --commit <sha> --pulls <file>
      --stop <file> --now <RFC 3339> --run <run id> --out <folder>

`--pulls` is GitHub's own list of the project's pull requests, as JSON. `--stop` is the stop record; the file may be missing. It writes `<version>-<commit>-list.json.gz` and `<version>-<commit>-reads.json.gz` to `--out` and ends with 0, or writes neither where the record stops it (AC9). Both files are one JSON object with, at its top, `project` ("shumpmaster/<name>"), `version`, `commit`, `made_at` and `run`; the rest of the form is the Builder's. In the second part every text stands as one string that matches the Git fingerprint it is stored under, but for the ledger's, whose lines may be stored once each. Which records' texts it must hold is `KEPT` in s027-job.test.mjs.

With `--against <folder>` in the place of `--out` it makes both parts again, compares everything but `made_at` and `run` with the two files there, and ends with 0 when they are the same and 1 when they are not (AC9's weekly comparison).

**2. The server's address,** `GET /api/ready?project=shumpmaster/<name>&version=<n>&part=list|reads`, with `&commit=<sha>` or `&refused=<sha>,<sha>`. It answers 200 with the bytes and `x-ready-commit`, `x-ready-run`, `x-ready-made`, `x-ready-size`, `x-ready-sha256` (64 hex) and `x-ready-uploader`; 400 (or 404) for a question it does not know; 404 for no such set; 429 with `retry-after` in seconds when GitHub limits it; 500 or more when GitHub fails. Never stored: `cache-control: no-store`, and each request to GitHub sent with `cache: "no-store"`, that header, or `cf: { cacheTtl: 0 }`.

GitHub's record of a file holds no run and no time made, and the server passes the file unread. So **the job writes them in the file's label on the release: `<run id> <RFC 3339>`**, and the server reads them there. Both uploads carry it, as `gh release upload desk-ready-list "<file>#$GITHUB_RUN_ID $MADE"` or as `label=` in GitHub's upload address; the time is the one the first job gave the maker as `--now`, handed on, never a new one. J3's check refuses a workflow without it. The label can be edited later, so the phone checks both against the names inside, which the SHA-256 covers.

**3. The early request.** The first part is asked for by a script of its own (or in index.html) before app.js and timeline.js arrive; the check holds those two back.

**4. The log's line** (AC9): `{ "at", "event": "list", "project", "rows_ms", "confirmed_ms", "set", "refused" }`. `rows_ms` and `confirmed_ms` run from the moment the project's page was asked for: the tap, or the start of the load when the address itself names the project. `set` names the set's commit, `refused` the commit of each refused set. No other field. The check finds it in anything the page keeps on the device. The desk has no device log yet: the adapter answers `not_built` for S-020 J9's kind.

**5. The hooks the page already has and must keep:** `[data-k="tl-page"]` with `data-project` and the class `reading` while greyed; `[data-k="tl-list"]`, `[data-event]`, `.tl-lv`, `[data-k="tl-now"]`, `.tl-centre`, `[data-k="tl-round-now"]`, `[data-k="tl-branch-map"] [data-n]`, `[data-roll]`, `[data-k="tl-earlier"]`, `[role="dialog"]` with its Close, `[data-wait]`.

**6. Words read off the screen,** the spec's own: "As of 11:42 am, checking for anything newer"; "As of 11:42 am. Can't check whether this list was withdrawn, so it stays grey."; "Checking <project>…"; "Reading every record, which can take over half an hour" (or "about 5 minutes"); "9 things need you so far. Still checking Model-Lab."; "Needs you, 9 so far, may be more"; "Go to it"; "Go to now". Read more loosely, since the spec gives no words: a slow connection ("slow" and "still trying"), no connection ("no connection", "not connected" or "offline"), a step with no row ("has no row" or "not on the timeline", with the step named).

### The named steps

What waits on the owner is reached only through s027-steps.mjs: `openWhatWaits(page, place)`, `openNeedsYou(page)`, and `counts`, the place of each count. **S-028 moves what waits off the top of home and of a project's page. It then gives new ones in tests/desk/S-027/steps.mjs, whose exports replace these by name, and no locked check changes.** After `openWhatWaits` each step must be on the screen as `[data-wait="<id>"]`, holding its Show on timeline. What a count must say is not in the steps and stays locked. A step may only open and point. s027-steps.mjs refuses a file that exports anything but `openWhatWaits`, `openNeedsYou` and the five places of `counts`, that changes the settings, or whose text holds, even in a comment, `process`, `global`, `globalThis`, `import`, `require`, `eval`, `Function` or `constructor`. The Reviewer still reads it: **S-027's own build adds no steps.mjs, and one that is there fails the review.**

Tied to AC6's own words all the same, wherever they stand: s027-count.test.mjs needs the badge, the pill, Needs you's heading and home's sentence to exist and to read as AC6 has them, and s027-now.test.mjs needs the project's own link on home. No check needs a waiting step to be at a place.

## The proof

A right desk passes, and a wrong one fails. Before the build this is shown two ways, never in a normal run:

- **A small desk of the Check author's own** in the place of src/: `S027_DESK=right S027_MAKER=$PWD/tests/acceptance/S-027/s027-standin-maker.mjs node --test tests/acceptance/S-027/s027-set.test.mjs`. `right` passes every test of set, refuse, stop, keep, limits, count, now and server, every test of the maker, and all of jumps but three it draws nothing for (Go to it, the map's station, a rolled row). `S027_DESK=<fault>` is the same desk with one fault (s027-standin.mjs, `FAULTS`).
- **Today's desk with a right jump laid over it** in the browser: `S027_PATCH=right node --test tests/acceptance/S-027/s027-jumps.test.mjs tests/acceptance/S-027/s027-now.test.mjs` passes all but the three that need a set. `same`, `neighbour`, `card` and `silent` each fail; `silent` also fails the portfolio's step.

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
| `one-call` | the comparison goes in one call with what waits on the owner | set |
| `no-sha` | the bytes are not checked against GitHub's SHA-256 | refuse |
| `no-names` | the names inside are not checked | refuse |
| `no-text` | the second part's texts are not checked against their fingerprints | refuse |
| `no-tree` | the second part is not checked against main's tree | refuse |
| `hidden` | hidden and offline time count in the 30 seconds | refuse |
| `late-lost` | a file that lands late is thrown away | refuse |
| `late-over` | a file that lands after today's reading is done takes the confirmed list's place | refuse |
| `late-read` | today's reading starts after 45 seconds without the file, not 30 | refuse |
| `slow-again` | a failed second part is asked for again after 7 seconds, not at once | refuse |
| `short` | a second part is given 30 seconds, not 90 | refuse |
| `start-over` | a failed second part sends the page back to the first | refuse |
| `no-run` | the run and the time inside a part are not checked against GitHub's record | refuse |
| `no-later-stop` | a withdrawal filed later in an opening is not obeyed | stop |
| `slow-stop` | a withdrawal is obeyed two checks late | stop |
| `plain` | the count never carries a plus sign | count |
| `pill-only` | only the badge carries the plus sign | count |
| `home-asks` | home asks for the file | count |
| `sticky` | a late row takes the pointer though the owner has scrolled | jumps |
| `dead` | Show on timeline on a step in the portfolio says nothing | jumps |
| `early-lost` | "could not be found" is said while records are still being read | jumps |
| `cap` | no limit on blob calls | limits |
| `not-kept` | nothing is kept between the parts | keep |
| `no-log` | no line in the device's log | keep |
| `page-start` | the log's times run from the page's start, not from the tap | keep |

## Added after the build

The reviews of the build (#613, at 6aea603a) found faults these checks had let through. s027-gaps.test.mjs adds them; no earlier check changed. What each showed on that build:

- **AC2, "never sooner".** A pull request is merged after the set was made. While the read that tells of merged ones is still out (45 seconds, past a call's own 30) or refused, the build lets the grey go without it, on a first opening and a later one: four red. With the read answering, the merge and its pull request are there when the grey goes: two pass, and hold it to that. The stand-in GitHub had always answered "none"; it now answers with what a check merges (`gh.mergePull`), and "none" otherwise.
- **AC2, "the row at the pointer stays there, its folds open".** A reader scrolls to a row, or to a fold they opened, while the list is grey; then 0, 3 or 17 newer events join, with the waiting cards arriving above or mostly there already, and the browser's scroll anchoring off (Safari on an iPhone has none) or on. The build moves it in all sixteen, by 5 to 2,465 px from the pointer's mark. **Allowed: 1 px, measured from the mark.** "There" is the pointer, the one place the sentence names; "stays" allows no movement a person could see, and 1 px is only the rounding of a scroll. On a page made to keep the row level with the mark, all sixteen pass.
  - **More than AC2, so not asked here:** that the map card, and the mark with it, holds still on the screen. On that build the card grows and the mark comes down 23 px as the list is confirmed. A still card is held by the Builder's own desk test (tests/desk/), by the Orchestrator's ruling of 23 December 2026.
  - **While the mark moves, a row held still on the screen fails here,** by those 23 px, though the mark may still point into it. With a still card the two are the same.
- **AC6, the plus sign on the project's pill,** at 360 and 390 px, for Service-Desk and for the longest project name with a count of one digit and of two. Each character must be whole, on one line. The build drops the plus sign to a line of its own, out of sight, in five of six, and "13+" shows as "1"; Service-Desk at 390 px passes. With the count kept on one line, all six pass.

**Two times in s027-refuse.test.mjs, measured apart from the crowd.** On #613's last runs "none within 30 seconds" and "the second part fails once" failed now and then on a desk that was not late: up to five tests ran at once in one process, on clocks 5 and 10 times the wall's, so a second the machine lost counted as five or ten. The two now run one after the other once the rest are done (which run three at once, not five), on a clock twice the wall's, and the first allows for the page's clock starting a moment after the desk's. The limits are the same: 26 to 42 seconds, and under 6. At the wall's own pace the build starts reading after 31 seconds, shown, hidden or offline, and asks again after 0.1. A desk that starts at 45, or asks again after 7, fails: the stand-in's `late-read` and `slow-again`, and the build itself slowed that much in the browser. `S027_TELL=1` prints the times.

**How long a source is held in s027-count.test.mjs.** The page gives a read up after 30 seconds and asks again 5 minutes later, so a source held longer than that brings the plain 10 far later than the check waits, on a desk that does nothing wrong. At 10 times the wall's clock those 30 seconds were 3, and opening the panel by a real tap took up to 2.6 of them. The parts that hold one source now run at 4 times, and at 2 where the panel is opened while it is held; the quiet they wait for is as long on the page's clock as before. The plain 10 must still come within 15 seconds of the wall's, which is less of the page's clock than it was. A hold that passed the 30 seconds all the same fails as "the setting: …".

**Which Close button s027-jumps.test.mjs taps over the greyed list (L-0203).** In the check of a step newer than that list, it is now the first one that can be seen, as elsewhere in that file: S-032's page holds two hidden sheets before the step's card.

## An unfinished read (L-0157)

On 23 December 2026 the owner's phone held an unfinished read of Service-Desk from an older preview, and the desk took it for "a list it may use": it never asked for the set. s027-unfinished.test.mjs puts such a store on the phone (how it was made: s027-unfinished.mjs) and holds the desk to AC4 as L-0157 reads it: a set on offer, by address and by way of home; a read the desk itself left unfinished; a read that gave up on some files, GitHub having refused their histories three times, which is unfinished too; its guard, that one file GitHub never gives does not make a phone with a list from a set ask again at each opening; a set that is refused or never lands, where what was read is kept and used (AC5); and no set, where the desk's own read goes on. The first rows drawn must be the set's own, every one, not a mix that only shows while greyed. Browser cases, because what is wrong is what a phone's store makes the page do; only AC1's 3.5 seconds are on the phone's own clock.

- **"Before any other read of the project", not "before the desk's code has loaded".** AC4 asks the second of a new device only. A phone with an unfinished read is neither new nor holding a list; L-0157 says only that it asks for the set and replaces its read, and the page cannot tell the two apart before its code has loaded without opening a store of megabytes. AC1's 3.5 seconds hold for it all the same.
- **On main at 69906540 seven are red**, each because the set was never asked for, and the guard is green, as it should be. In the last, the rest already holds there: with that one line out it passes.
- **They can pass:** `S027_UNFINISHED=none` runs them on a phone that holds nothing, and on that same desk all pass. The guard was proved with `S027_UNFINISHED=forgets`, which empties the phone between openings: caught. `=loses` throws away what the phone had read, and the three checks that hold it to be used catch it; `=mixed` puts a dated row of another list among the first drawn, and the first check catches it.
- **Two settings read the store by its own field names** (`filesAt`, `adding`, `keptAt`, `texts`), to be sure the phone holds what the check is about. If a field is renamed, "the setting: …" fails or the kept store has to be made again: that is the check's fault, not the desk's.
- **The 3.5 seconds are on the phone's own clock.** On a busy machine, run that check alone before calling it red: `node --test --test-name-pattern="good set on offer" tests/acceptance/S-027/s027-unfinished.test.mjs`.
- **The owner's undated rows do not show on main with the sample:** its kept list has 25 records with no date, and the page draws none of them. So the check that no such row is drawn was proved apart: `S027_UNFINISHED=undated` puts one under the newest row for a fifth of a second in the first two checks and the one that gave up, and all three catch it.

## The grey and the minute's calls (AC1, AC4)

On 23 December 2026 a change to the desk left Model-Lab grey for a minute on a new phone, where it had been about 8 seconds, and every check here passed. **Why none could see it:** they open small samples, on which that same desk still ends its grey in under a second (tried with 9 to 129 pushes, with and without a waiting question), and only s027-measure.mjs opens the real projects, which is run once before the release. The other checks would hardly have noticed a minute anyway: on their clock, 5 to 20 times the wall's, it passes in 3 to 12 seconds, about what they wait for a list.

s027-grey.test.mjs opens each real project, at AC1's commits and one push behind, on a new phone at the wall's own clock, and holds one thing: the grey is gone without waiting for the next minute's calls. Calls come back a minute after they were made (AC8), so a grey that waits for them goes after 59 seconds or more; one that does not went within 6. The check parts the two at 50 seconds from the project's first check, and holds no time closer than that. **It needs `S018_CLONES`, and fails without it.**

**With many steps waiting in Service-Desk,** made up, so it needs no clones: 45 and 120 questions wait there and Model-Lab's page opens on a new phone. Every project's grey waits for the stop record on Service-Desk's main (AC2), and the desk read that behind Service-Desk's own waiting steps, so enough of them put it off to the next minute. This is older than the change above: at 1d9bd2bd the 45 took 60 seconds and the 120 took 121. `S027_DESK=right` passes both. The reading is L-0170: the stop record is read within the first minute's calls, however many steps wait.

**What it can't see:**

- a grey of 20 to 50 seconds, past AC1's limit but no wait for the next minute;
- a weak signal, a slow phone or GitHub's own delays: it has none of them (s027-measure.mjs has all three);
- pull requests: this one opens the projects without them (s027-pulls.test.mjs has them);
- the projects as they grow after the freeze: it opens them at AC1's commits.

`S027_DESK=right` has not been run on the three real projects, only on the made-up cases; that they can pass is shown by the desk at 1d9bd2bd. On a busy machine, run the file alone before believing a red.
## As many pull requests as a real project has (AC1, AC2)

Service-Desk has 566 pull requests on 24 December 2026, 555 of them opened by the freeze. With them, a new phone's grey went after about 128 seconds, not 20, and no check here saw it: the clones hold none, and the stand-in GitHub gave the few a check merged on one page. s027-pulls.mjs now pages them as GitHub does, for whatever order, states and page size the desk asks with (forwards: it refuses `last` and `before`, and says so), and s027-pulls.test.mjs holds two things.

- **The grey goes within AC1's 20 seconds of the tap,** with 555 of them (AC1: "each project at its size at the freeze"), on the real Service-Desk at AC1's commits (needs `S018_CLONES`, and fails without it) and on a made-up project with 45 questions waiting. The setting is no harder than AC1's normal signal: GitHub's delays as AC1 has them, the second part landing 8 seconds after the tap, as its 5.2 MB would (specs/S-027.md, Facts), a phone that isn't slowed and no limit on the line. So a red here is past AC1 too; a green says nothing of a slow phone or a weak signal, which s027-measure.mjs measures. No minute before the grey goes holds more than AC8's 12 calls for the project's files and pull requests.
- **It never goes sooner than what those pages tell** (AC2). The newest pull request was opened and closed since the list was made, and an older one closed since: the 291st from the newest and the 266th from the oldest, so on the third page of a hundred whichever come first. With every page after the first held for 45 seconds of the page's clock, or refused for 60, or all after the first two hundred held, the grey may go only if the page knows both. So a desk that reads or waits for two pages alone is red. A desk that asks for the last changed first, and so needs no later page, passes too.

**The oldest one waits for a ruling, and is skipped until then.** S-027's J2 has "pull requests that are open or have changed since" read again before the grey goes, with no limit; S-001's J12 has the desk read the newest 300 by opening date. The two frozen texts disagree on two cases, both older than those 300 and changed since the list was made: a pull request open then and closed without merging since, and one closed already and changed since, as by new words in its description. The test holds the first. What the page showed of it when run, before the mend (cab277a7) and on it (fd4eeef8): once the grey had gone, nothing at all. Its row was gone from the list, and its own address said "Can't find that event in what the desk has read". The second was not run. The last test in the file holds J2's words on it. `S027_OLDEST=1` runs it; without that it is skipped, with this reason. The ruling says whether it is then run always or goes.

Growth past the freeze's size is not held to the 20 seconds: AC1 doesn't speak of it.

**Where they come from.** The real project's 541 merged ones are read from main's own history: number, title, description, files, tip and time. Git holds neither a branch's name nor the time it was opened, so those are made up, and so are the rest: closed without merging, each with a description as long as the project's mean, 1,700 letters. Nothing recorded from GitHub is kept here.

## A page left alone (AC2)

On 23 December 2026 S-030's checks found the desk losing its place: a page opened at an event and left untouched scrolled itself about 2,500 px away when a later read brought a new commit, at some reads and not at others. s027-place.test.mjs opens four phones at events up and down the list, six times over, each round resting half a second longer before the commit, and follows every page through two such reads: 48 in all. The row must end within 3 px of where it stood from the pointer's mark, and marked.

**It must not move in between either.** AC2 says the row stays, not that it comes back, and S-028's checks caught a page drawn about 32 px off for a moment. So the row is read just after each picture the phone draws, from the commit until the page is still, and must be in its place and marked in every one. While the page draws no pointer's mark, the row is measured from the top of the screen. The two kinds are told apart in the message: "moved" is where it ended, "of N pictures drawn" is on the way. No finger touches the page; s027-gaps.test.mjs has the reader who scrolls.

- **What it can't see:** a picture the browser draws between two of the page's own turns, as a real iPhone's own scrolling may.
- **What it showed on 23 December 2026:** on main's desk (15c9e231) 41 of 48 reads left the row somewhere else, 66 to 1,621 px away. On the desk mended for it (fb5163c8) none did, and no picture showed the row out of place.
- **The proof** is laid over the desk under test, so it needs one that passes. `S027_PLACE=right` holds the row from outside and must still pass; `drift` lets it slip 8 px and `blink` moves the page 32 px for a moment and back, and each fails in all 48 reads. `unmarked` takes the row's mark away: 48 of 48, tried on main's desk. There `right` cures where the row ends, in all 48, but not the pictures on the way: main's desk draws no list at all in up to 8 of them, which 42 reads showed.
- Each round has a project of its own, or the later memos are rolled up and the check can't tell that a read has come. `S027_PLACE_PHONES` sets how many phones a round has. It takes about two and a half minutes.

## The worker's file, asked for by early.js

The owner was asked under S-038 whether, on a page with a ready-made list on its way, the background worker's file, tl-build.js, may be asked for only once app.js runs; on every other page, and when no list comes, it stays early as today. index.html loses its line for it and early.js asks instead. These checks go in only with the owner's yes.

- **s027-early.test.mjs**, without a browser: early.js run alone (s027-early.mjs), app.js not yet run. It asks once at home, at Needs you, at the portfolio and where the phone keeps the list; on a project's page it asks after the answer that there is no list, and not before, during or after a list that comes. Any way of asking counts: a line put into the page, a request, a worker. It ends the older "every code file is asked for without waiting" for this file alone.
- **s027-set.test.mjs** (AC4) holds the same in the browser, with a list, at home, and with no list on the release.
- **What is read here:** "when no list comes" is held for the server's plain answer that there is none (404). A request lost on the way or left without an answer is not held, as the question doesn't name it.
- **The proof:** `S027_EARLY=<name> node --test tests/acceptance/S-027/s027-early.test.mjs`, over the early.js that doesn't ask yet. `right` passes; `never`, `loaded` (late), `first`, `after-part`, `kept-late`, `none-late`, `home-late` and `twice` fail, run on 30 December 2026. S027_DESK's `worker-late`, `worker-never` and `worker-first` are the same for the browser: they are run in s027-set.test.mjs, not in s029-page, which opens the real desk's joined page. On 30 December 2026 `right` passed 21 of 21 there, and `worker-late` failed 2, `worker-never` 3 and `worker-first` 1.

## Not covered here

- **AC1**, measured apart (above); its 20 seconds for the grey also stand in s027-pulls.test.mjs, on an easier setting.
- **Only a real iPhone shows** AC1's times, AC6's wait, AC7's closing and hiding by iOS, and AC10's and AC11's taps with Safari's own scrolling. Chromium stands in for it here.
- **Only GitHub and Cloudflare show** that the job runs, puts the second part up first, keeps the newest three sets of two versions, deletes withdrawn files when run by hand and reads the stop record with no key; the desk's key on a release's file; the processor time a call; and AC9's 30 and 5 minutes. J3's check reads the workflow, no more.
- **AC9's weekly report, its rule for withdrawing back to the last clean check, and the operating notes** are records and work of the Chief of Staff's. `--against` is the part that is code.
- **The version rising when the output changes** is the Builder's own test over fixed records (J2).
- **What a kept read holds** (J2) is taken from the Orchestrator's reading of today's desk, 23 December 2026, not from the plan's words, which do not list it.
- **J1's card and its question sharing one event.** The samples hold no such pair, and neither S-027 nor S-020 J1 says by what in the records the two share an event, so a check here would fix a rule the plan does not have. If the Builder finds a rule in the desk's reader, its own test holds it.
- **AC6's closed pull requests "where a question is held", and AC10's handover step:** the samples hold neither, as the desk reads neither from them today.
- **AC3's Late banner in a long read** is S-025 AC10's check; here only the slow connection is held to it.
