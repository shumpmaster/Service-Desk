# S-025 locked checks

*Written by the Check author from specs/S-025.md, frozen 18 December 2026 at draft 5 (read on item/P-005 at 5307ab18), with its join sheets, specs/_S-025-github-checks.md and experiments/P-005-E3.md, before any work exists. S-025 extends S-020, and S-023 where its reads are concerned, and supersedes none of S-020, S-022, S-023 or S-024. These files are its section "What changes in the locked checks", items 1, 2, 3 and 5 (item 4 is the reviewers'). No file under tests/acceptance/S-018/, S-020/, S-023/ or S-024/ is edited. Never edited once locked; a new spec supersedes them, but for the one part the spec leaves for later: the fake's GraphQL rate-limit part, built from E3's result once it is in ("What waits for E3").*

## How to run

`S018_CLONES=/home/user node --test tests/acceptance/S-025/` from the repository root, Node 22, nothing installed, with full clones of Service-Desk, Personal-Org-Operating-Model and Model-Lab under `S018_CLONES`, and `TMPDIR` set to a folder of the runner's own (S-020's s020-ac40-new-kinds.test.mjs leaves large clones there; S-025's scratch copies go there too and are removed when the process ends). From S-025's freeze this is the run the Build gate reads for the timeline (item 5). It runs, in one process, exactly what S-024's runner runs, in its order, with its hooks and redirects (S-020's, S-023's, S-024's; s023-supersede.mjs's and s024-supersede.mjs's redirects), and then every *.test.mjs here. S-025 adds no hook, no case copy and no redirect. `node --test tests/acceptance/S-024/`, `…/S-023/` and `…/S-020/` stand unchanged beside it.

Which tests may be red once the build is in: those S-024's README names (AC61's census, with AC61's one expected finding only), and, until experiments/P-005-E3.md's result is built into the fake, s025-github.test.mjs's "waits for E3" test. None else.

**Before the build.** Every test that runs the desk fails with `does not exist yet: the adapter's `reads` kind (S-025's J2) is not built` (the adapter answers `not_built` for a kind it lacks), or `does not exist yet: the S-018 adapter … is not there yet` without the adapter (s025-reads.test.mjs, s025-page.test.mjs). A result not in J2's form fails every such test, naming what is missing. s025-github.test.mjs (but its E3 test), s025-order.test.mjs and s025-ranges.test.mjs run with no build and pass, given the clones; without them they fail, never skip.

## Files

| File | What it is |
| --- | --- |
| s025-github.mjs | The fake GitHub from a clone (item 1). Not a test file. |
| s025-git.mjs | Git helpers; the range check; AC7's push figure from git; the record-file sets. Not a test file. |
| s025-lib.mjs | The `reads` kind's runner (J2); J2's form and its agreement with the fake's log; AC7's "Always"; AC2's order; the push-case rules; the scratch clones. Not a test file. |
| s025-cases.mjs | The runs of the `reads` kind, named once and shared by the two test files below. Not a test file. |
| s025-standin.mjs | The stand-in desk for the any-order proof. Not a test file, and not the Builder's desk. |
| s025-github.test.mjs | The fake held to the Facts' answers (item 1). |
| s025-ranges.test.mjs | "Adding commits across the locked ranges" (item 2). |
| s025-order.test.mjs | The any-order proof of the two push cases (item 2; the owner's approval). |
| s025-reads.test.mjs | Item 2: AC1 to AC4, AC7. `join-test: S-025/J1`, `join-test: S-025/J2`. |
| s025-page.test.mjs | Item 3: AC5, AC6, AC8 to AC12. |
| run.cjs, package.json | The runner (item 5). |

## J2: the adapter's `reads` kind

The Builder adds one kind to tests/desk/S-018/adapter.mjs, run as every kind is (`node tests/desk/S-018/adapter.mjs <case file> <output file>`, from the repository root, with the network refused by S-018's d3-trap.mjs). The case is J2's input:

    { "case", "kind": "reads",
      "clone": "<path of the clone (or scratch copy) the fake answers from>",
      "ref": "<sha main stands at from minute 0>",
      "fetch": { "module": "<path of s025-github.mjs>", "owner", "repo", "start_ms", "log_file", "rate", "gone", "faults" },
      "clock": { "start": "<RFC 3339 of minute 0>" },
      "minutes": <how many minutes the run lasts>, "page_shown_at": <the minute the page is first shown>,
      "store": <a store a run returned> | null | "refuse",
      "head_moves": [ { "at": <minute>, "ref": "<sha>" } ] }

The adapter builds the fake once, on its own simulated clock, and runs the desk's real scheduler, api.js and github.js on that clock with the fake's `fetch` as their only network:

    const { createFakeGitHub } = await import(input.fetch.module);
    const gh = createFakeGitHub({ ...input.fetch, clone: input.clone, ref: input.ref, head_moves: input.head_moves, clock });
    // clock: { now() } in ms, the same clock the desk reads; minute 0 is input.clock.start (input.fetch.start_ms)

It marks each call of the desk's function with `gh.beginCall({ cycle, kind })` (`kind` "poll" or "blob"), and tells the fake on each request whose read it is, with the header `x-s025-for: page` for the page's reads (J12's branches query among them, Words, "The desk's own read") or `x-s025-for: desk` for the desk's own (or `init.s025For`). The fake moves main's head at each `head_moves` minute of the clock; the adapter hands the moves to it and does nothing else with them. The page is shown from `page_shown_at`. `store` stands in for IndexedDB: the object the adapter reads and writes as the desk would the device's store, `null` for an empty one, or `"refuse"` for one that refuses writes.

The output's `result`:
- `log`: one entry per call, in order, `{ minute, cycle, kind, issued, counted, requests: { <read kind>: n }, page: { <read kind>: n } }`, the read kinds exactly `head`, `tree`, `blob`, `history`, `commits`, `compare`, `branches`, `runs`, `ledger`, `other` (docs/LEDGER.md's history reads and its versions' reads are `ledger`), `page` the page's, `counted` the call's counted requests. The n-th entry is the fake's call n; the checks hold every figure of it to the fake's own log (s025-lib.mjs `agreementErrors`), and read the fake's log for every figure.
- `waits`: the minutes the page's reads waited at the floor.
- `builds`: `{ <minute>: <times the event reader ran in that minute> }`.
- `views`: `{ <minute>: <the view kind's result for the project's page> }`, one for each whole minute from `page_shown_at` to `minutes - 1`, each in the `view` kind's result form (S-018 d2-README.md). To keep the result small, `events` and `html` are needed only in the last minute's view; every view carries `text`, `rows`, `places` and `at_work`.
- `store`: the kept read, handed to a later run as its `store`.

A request made outside any marked call, or not told as the page's or the desk's own, fails J2's check. The fake answers only GET (and the GraphQL POST); a write fails.

## The fake GitHub (item 1)

s025-github.mjs answers from git on the clone, in GitHub's forms as specs/_S-025-github-checks.md records them: the head (`commits/main`, conditional, or `git/ref(s)/heads/main`, `branches/main`), the tree (`git/trees/<sha>?recursive=1`), blobs (`git/blobs/<sha>`, or `contents/<path>?ref=`), `commits?sha=<sha>` (`git rev-list <sha>`, in its order, `per_page` up to 100, a `Link` header with `rel="last"`), `commits?path=&sha=` (`git log <ref> -- <path>`, likewise), `compare/<a>...<b>` (`status` from `git merge-base --is-ancestor`; `ahead_by`, `behind_by`, `total_commits`; commits oldest first, `per_page` with a `Link` header or 250 with none; `files`, at most 300, from git's diff of the merge base and b with rename detection, on the first page only; a 404 for a commit named gone or not in the clone), the branches query (POST `/graphql`: every ref under the clone's refs/remotes/origin/, main at the moved head, 100 a page, `pageInfo` and `nodes` with `target.oid`, `committedDate`, `messageHeadline` and the commit's author and committer), and empty pull requests, deployments, statuses and runs at work. Every answer carries an ETag, and a matching `If-None-Match` gets a 304. Every REST answer carries `x-ratelimit-remaining` and `x-ratelimit-reset`: the remaining starts at the test's figure (5,000 unless named), falls by one for every answer that is not a 304, and returns to 5,000 at the reset: the minute the test names, or an hour after the hour's first counted request, on the shared clock. At 0 remaining a request is answered 403 and counts nothing. It logs every request with its call, cycle, read kind, whose read it was, its status, whether it was counted, the remaining after it, and what it named (sha, path, page, blob, compare's base and head and status). It moves the head at the named minutes, answers a named request with an error a named number of times, and refuses one (401).

Its answers are held to the Facts' in s025-github.test.mjs: the commit list at 131984fa (47 pages, git's 4,680 in order, the root last), the three long histories' last pages and oldest commits, 482de75b's file, every compare answer of section 3 (identical; ahead 31 0 with 54 files; diverged 82 362; behind 0 28; 404; 307 commits as 250 with no Link and as 4 pages of 100 with files on page 1 only; 1,862 commits with 300 files and 19 pages), ETags and 304s that do not count, the reset on the clock, faults, refusals, gone commits and the log.

It agrees with git by construction (item 1's last sentence): it cannot find a difference between GitHub and git. That is the Facts' live checks' and the Reviewer's (item 4).

### What waits for E3

experiments/P-005-E3.md has not run. The fake's GraphQL rate-limit part is built from its result once it is in, and not before (item 1). Until then the branches query's answers carry no `x-ratelimit-*` headers and leave the REST hour's remaining as it is, and each is logged as counted (Words, "Counted requests": every GraphQL request counts, whichever limit GitHub counts it against), so AC7's totals count it either way. `E3` in s025-github.mjs reads `pending`, and s025-github.test.mjs's last test fails, naming E3, until it is built in. What changes then: under E3's first outcome, the answers carry `x-ratelimit-resource: graphql` and their own remaining, the REST hour untouched; under its second, they also move the REST hour's remaining by one each. Under its third or fourth, the work stops (the owner's answer at the freeze). The floor tests (floor, push during a first open, grown project) read the REST remaining the fake reports, and so may need E3's part before they say all there is to say about the branches pages.

## The record files

The spec's record files are the Builder's `pageFileClass`'s, which these checks never read (src/** is the Builder's). Two sets stand in for it, each named where used:
- **RECORD_SUPERSET** (s025-git.mjs): every file under the folders the census's record forms live in. AC7's push figure's k and m are counted over it, so a build is held to at most the requests a superset allows, never fewer than its own record files allow.
- **RECORD_LIKELY**: the Check author's reading from the Facts' counts alone (Words, Facts "Record files"): the plans, specs/S-*.md, decisions/**/*.md, queue/*.md but the hold cards, dispatch-log/*.jsonl, docs/LEDGER.md, reviews/**/*.md, research/*.md, experiments/*.md, triage/*.md and docs/handoff/*.md. It gives exactly {0: 3, 1: 3, 2: 519, 3: 1025} at 131984fa, 1,550 (s025-github.test.mjs). The stand-in desk reads it, the any-order proof counts its push figure over it, and AC1's dating check holds the events of its files (but the dispatch log's and the ledger's) to their adding commits.

## Item 2: s025-reads.test.mjs, through the `reads` kind on Service-Desk at 131984fa

Each run is named in s025-cases.mjs; the clock's minute 0 is 2026-12-18T02:00:00Z.

- **J2**: the result's form, and its log equal to the fake's call for call and read kind for read kind.
- **First open** (key used by nothing else, page shown from minute 0, 65 minutes): at most 30 issued a call and 6 blob calls a cycle; no read below the floor or refused; at most 4,500 counted up to the minute every part is read and in the first 60 minutes; no wait at the floor; every part read within 60 minutes (the first minute the page's view draws a phase, milestone, event or Now row: AC6 draws none while a part is unread); no cycle before then with fewer than 6 blob calls.
- **Adding commits** (AC1, J1): every event of a record file (RECORD_LIKELY, but the dispatch log and the ledger) not marked reconstructed carries, as its `occurred_at` or `recorded_at`, the author or committer time of the oldest commit `git log 131984fa -- <path>` gives; none of them "not recorded"; an event of the handover added by the merge 482de75b carries 2026-11-17T03:20:45Z; dispatch-log/2026-11.jsonl's history page 3 (its last, ending 909bac37) is read.
- **Branches** (AC2, J1): every branch git finds open (`git merge-base --is-ancestor <head> 131984fa` false) has a `branch` event naming it (by name or head sha) in the last view, and no branch on main by git is drawn other than `done` or `passed`; claude/new-session-yxwr2g is on main; AC2's order (no page blob, history or ledger read in a call before the one in which the commit list's last page and the last branches page answered); every commit-list page asks `sha=131984fa…`; all 47 pages read; no compare. The open count is git's on the clone at run time (77 of 229 in the Facts on 18 December; the clone's refs may have moved since).
- **Floor** (2,000 remaining, reset at minute 30, 95 minutes): the page waits at the floor; no read, the desk's own included, takes remaining below 500; while a part is unread the list is not drawn, and from the minute after the desk's own read's last blob, history or tree request no view shows the Late banner; every part read by minute 90; no idle cycle but while waiting.
- **A push during a first open**: the floor case's key, a first open at e88db7f8, the head moved at minute 10 to ede68a51 and at minute 30 (the first cycle after the reset) to 131984fa, against a baseline first open at e88db7f8 with no move and the same key. s025-lib.mjs `pushDuringLogErrors`: every commit-list page `sha=e88db7f8…`; the compares exactly e88db7f8...ede68a51 and ede68a51...131984fa, every page read; the commits the list and the compares give are `git rev-list 131984fa`'s; no page request made again (the same path, blob or commit-list page at the same sha; the ledger's reads are their own kind, so its new history at 131984fa is not a repeat); the page's counted requests, but the branches pages and the runs at work, exceed the baseline's by at most the sum of the two moves' push figures from git (97 over RECORD_SUPERSET). Every part read by minute 90; then the last view's events (id, times, writer, kind, state) are a first open's at 131984fa.
- **The one-move case** (key used by nothing else, the move at minute 10 alone): the same rules, final ede68a51, one compare; every part read within 60 minutes.
- **A history read that fails**: reviews/204/design-reviewer.md's history answered 502 three times: exactly three asks, in three cycles; its events drawn at `occurred_at` "not recorded"; the page leaves being read within 60 minutes. A later open from that store reads its history again and dates it by 08cd0f63.
- **A later open, nothing changed** (the first open's store): in minutes 0 to 4 at most 3 + ⌈b/100⌉ counted for the page (b the refs the fake lists, main among them: 6 at 131984fa); the runs at work after the first three all 304; no page blob, history, commit-list, compare or tree read, and no commit-list or compare read by anyone; the kept list drawn at minute 0.
- **A push** (kept stores from first opens at b9a001ee and at 818df643; the head moved at minute 2 to 131984fa): the page's counted requests, but branches and runs, at most ⌈n/100⌉ + t + 2k + m + ℓ from git (`git rev-list --count`, `git diff --name-status -M`, `git log --first-parent` for the ledger, over RECORD_SUPERSET); no commit-list page; then a first open's events. b9a001ee's range holds the ledger's two first-parent versions 70007a08 and fd1bc131 (checked from git). 818df643's compare lists 300 files: a tree read at 131984fa, at most one by the page.
- **A rewritten main**, from kept stores: diverged (kept 1ba2efd9, main at 131984fa), behind (kept 131984fa, main at ede68a51), 404 (kept d2812dd5, named gone, main at 131984fa). The commit list read again at the new head to its end; every path whose history the first run read and the new tree holds read again; no page blob read of a blob sha the first run read; then a first open's events at the new head (the first open's at 131984fa; the one-move case's at ede68a51, the same by the range check).
- **A capped read**: a scratch copy (a bare repository borrowing the clone's objects and holding its refs) with 12,000 empty commits on main from `git fast-import`: every part read within 60 minutes; AC2's order; the commit list read to its end, git's 16,680; no "Checking Service-Desk…" once every part is read.
- **A grown project**: a scratch copy with 600 research memos added on main, one a commit: the first open passes 4,500 counted; the page waits at the floor; the list not drawn and no Late banner (from the desk's own read's end) while a part is unread; every part read within 120 minutes.
- **A store that refuses writes**: a first open's figures and a first open's events.

## Item 3: s025-page.test.mjs

- **AC6, first open**: in every view before every part is read: no phase, milestone or event row; "Checking Service-Desk…" exactly once in the text; the `phase pill` place says "Checking"; neither "Not begun" nor "No events yet".
- **AC6, later open** (the b9a001ee push): the kept list drawn at minute 0; its rows (item, event, number, title) unchanged until the first change, which is the last view's list, whole; no "Not begun" or "No events yet" before it.
- **AC5**: at most 100 event rows on opening (the first open's list once read; the later open's kept list); the reader runs at most once in a later open with nothing changed, and never from minute 2 (its polls answer 304); after a first open's list is read, the reader does not run again (from the minute after).
- **AC8**: the first open's last view: At work now names no session, and reads "no AI session here".
- **AC9**: every read failing from the first, nothing kept: "Checking Service-Desk…" at every minute, no "Can't read since", no Late banner before minute 4, AC14a's "Late: no read has worked …" from minute 5.
- **AC10**: the floor case, in the minutes the page waits at the floor after the desk's own read is done: no Late banner.
- **AC11**: a later open a day on (from the first open's store), every read failing: "Can't read since <time>" with a time of the kept read's run, not of this opening's.
- **AC12**: once every part is read the pill names a phase or "No phases yet", never "Checking"; the minute before, "Checking".

## The any-order proof (item 2; the owner's approval)

s025-order.test.mjs runs the stand-in desk (s025-standin.mjs) through the fake on the two cases' own commits, key and moves, in every order: the page's first call at minute 0, 5, 12, 26 or 31 (31 for the floor case only); in each cycle the desk's own reads first or the page's first; a compare made before the commit list's first page or only after it; the desk's own reads at 10 or 25 requests a call; the page's at 25. That is 40 runs of the floor case and 32 of the one-move case, each against a baseline in the same order with no move. Each run is held to `pushDuringLogErrors`, the rules the locked cases hold the Builder's desk to, and to the case's minutes, and the stand-in's own adding commits and commit list are checked against git at the final head. The test also checks that the runs cover each order the spec names: the page's first call before minute 10 with the compare after the commit list's first page; after minute 10 with the compare before it; and after minute 10 with the compare after it.

The stand-in follows AC2's order and AC4 as written: its reads pinned to main's head at minute 0; the commit list read to its end at that head whenever its first page is asked; each new head the poll finds compared with the one before it in the page's next call, its commits joined to the list, its files changing the record files (added or renamed: a history and a blob at the new head; changed: a blob; removed: dropped; the ledger: one history read and a blob for each version it brings, found as the first-parent commits that bring in a commit of the ledger's history); reads begun after a compare at the new head; the floor at 500. Its desk's own first read is the Reviewer's 1,463 requests less the 454 histories reading 6 says it shares with the page. Result on 18 December 2026: every run of both cases passes; the floor case's runs read every part by minute 40 to 51 and add 85 to 87 counted requests over their baselines against 89 allowed (the two moves' push figures over RECORD_LIKELY), the one-move case's by minute 20 to 46 and add 30 or 31 against 32. The test prints each run's line.

One assumption sits under the floor case's order-independence, outside the orders the spec names: the desk's poll at minute 10 must have room under the key, so that it sees ede68a51 before 131984fa. Before minute 10 at most 10 cycles of 7 calls run; at the Reviewer's measured at most 25 requests a call that is at most 1,750 of the key's 2,000. Only if every one of those 70 calls used about 29 or 30 counted requests could the key reach 0 before the minute-10 poll, and then the poll would see 131984fa only after the reset, making one compare where the case expects two. The stand-in's page-first runs reach the floor and then let the desk's own reads take the key to 0 by about minute 20, after the minute-10 poll, and the case holds.

## The range check (item 2)

s025-ranges.test.mjs, before locking and in every run: for every file in the tree at both a range's start and its end (not only record files, as the Facts did), the last line of `git log --format=%H <start> -- <path>` against `<end>`'s. Result on 18 December 2026: e88db7f8..131984fa 4,658 files, ede68a51..131984fa 4,681, b9a001ee..131984fa 4,595, 818df643..131984fa 2,794, e88db7f8..ede68a51 4,658: none differs. So the locked push, push-during-first-open and ledger-range cases stand.

## Open points

- **S25-1. The floor case's "no read takes remaining below 500".** The spec's floor case says no read, the desk's own included, takes the key below 500. AC7 holds only the page's reads to the floor and does not say whose reads take a cycle's calls first. A desk whose page takes the first calls would, with the key at 2,000, read the page to the floor (1,500) and then leave its own first read (about 1,463) less than 500, so the desk's own reads would take the key below 500 and be refused, and the floor case would fail it. A desk whose own reads go first (as the spec's estimate has them, "the first 22 of them the desk's own first read") passes. The check is written as the spec says; whether the spec means the desk's own first read to go first is the Chief of Staff's to settle.
- **S25-2. Views of the project's page only.** J2's `views` are the project's page; AC10's live label ("Live · as of <time>") is drawn on home, so it is checked here only through the Late banner on the page. Home's live label under a long page read is left to the Design reviewer's check.
- **S25-3. AC12's three cases are not locked as cases.** The spec asks for "the pill with every part read, a plan and no event in a phase, with and without a status-file phase". No real record on the clones gives a project with a plan, every part read and no event placed in a phase, and Service-Desk's status files hold no phase (status/P-005.toml at 131984fa: `stage`, `state`, no phase), and the status file's phase form is not in this pack. The test locks what the records give: the pill names a phase or "No phases yet" once every part is read, and "Checking" before. The cases themselves need a record form the Chief of Staff can name.
- **S25-4. Branch events.** J1's event form for an open branch (its `source` or `title`) is not fixed in this pack; the branches check takes an event of kind `branch` naming the branch's name (as a whole word) or its head sha, and holds an on-main branch to no such event in a state other than `done` or `passed`.
- **S25-5. The adding commit's time.** AC1 says "time … from its adding commit"; the check accepts the commit's author or committer time as either of the event's `occurred_at` and `recorded_at`, since J1 shows a merge-added file's time "recorded at".
