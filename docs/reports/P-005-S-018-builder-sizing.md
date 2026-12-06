# P-005: the Builder's return on sizing M7 and M8 (brief docs/briefs/P-005-S-018-builder-sizing.md), verbatim

*Recorded by the Chief of Staff (session_01QBwHGL5kDnagwPsJbcZjoK). The Builder ran read-only on a different model from the Check author's, 2026-12-04, 02:22 to 02:30 UTC, at item/P-005 0e3c1676. Its return follows unchanged.*

## What this means for you

Nothing failed and nothing was written. The reading shows the build is several times larger than the spec's estimate: my range is about 13,500 to 26,500 lines of code and 500 to 1,000 tests across the two milestones, against the spec's 3,500 to 6,000 lines and 160 to 260 tests, so even my low end passes the proposed ceiling of 12,000 lines. Four things in the desk's code do not fit the spec as frozen and need your ruling before Build starts: how the phone alerts are sent, three kinds of waiting item the desk lists today that the new list has no place for, the addresses the new screens share with the screens that stay, and new reading by the desk's server code. None of this is irreversible; it is a read-only finding.

## 1. Changed (by file)
Nothing. The checkout is clean at the commit named in the brief (command A below).

## 2. Why
The brief docs/briefs/P-005-S-018-builder-sizing.md, by the owner's answer R, "Read and re-size now (Recommended)" (decisions/questions/P-005-m6-build-needs.md).

## 3. Verified (commands and output)

All paths are under /tmp/claude-0/s/983857795497/scratchpad/builder-read unless given in full.

**What I read, and what I did not.** Read in full: the brief, AGENTS.md, governance/risk-paths.toml, the spec's acceptance criteria (specs/S-018.md:126-262), J1's head and form (:265-266), J2 to J7, J9, J10, J12 to J17 (:419-434), Build notes, Areas touched, Stop rule and the Builder's brief (:454-491, :587-591, :987-991), the three READMEs' adapter contracts (README.md:16-59, d2-README.md:9-65, d3-README.md:9-34, :144-166), and the src files cited below. Sampled only: J1's rules (:267-418, 151 lines, about 190 KB; I read its sizes and the start of its test list), the locked test files' bodies, docs/PROJECT.md (the lines the spec cites), the 88 library component files and the mockup (sizes only). The sizes in part 3.3 carry that limit.

**Commands.**

A. `git rev-parse HEAD; git status --short | wc -l` → `0e3c167656f0a04d0e913798d0019795763ef846`, `0`.

B. `cat src/lib/*.js | wc -l` → 19,239 (the desk's shared code, each file once). `wc -l src/public/app.js src/public/sandbox.js src/public/sandbox.css src/public/style.css src/public/sw.js | tail -1` → 7,736. `cat src/notify/*.mjs | wc -l` → 2,195. src/tools: 165 + 84 = 249 (from `git ls-files src | xargs wc -l`). Unique code today: about 29,400 lines.

C. `cat tests/desk/*.test.mjs | wc -l` → 49,565; `grep -c "\btest(" tests/desk/*.test.mjs | awk -F: '{s+=$2} END {print s}'` → 2,197; `git ls-files tests/desk | xargs cat | wc -l` → 93,248 (fixtures included). Today's ratio: about 75 tests and 1,700 test lines per 1,000 lines of code.

D. Locked checks: `cat tests/acceptance/S-018/*.test.mjs | grep -c '^test('` → 156 (part 1: 40 tests, 828 lines; part 2: 69, 1,762; part 3: 47, 1,450); `find tests/acceptance/S-018/cases -type f | wc -l` → 160.

E. The design: `wc -l docs/design/mockups/timeline-v56-craft.html` → 12,159 (its style block is lines 7-3624, its script lines 3631-12159, from `grep -n "<style\|</style>\|<script\|</script>"`); `ls docs/design/library/components | wc -l` → 89 (88 components and bundle.css, 1,272 lines).

F. Service-Desk's records: `git rev-list --count HEAD` → 4,562; `git rev-list --count --first-parent HEAD` → 951; `git ls-files queue decisions questions research reviews specs dispatch-log status docs/projects sessions docs/handoff docs/gates | wc -l` → 1,737; `git branch -r | wc -l` → 209.

G. A search of src/lib, src/public (app.js, sandbox.js, sw.js, the stylesheets), src/notify and src/tools for `rolls_into`, `supported_by`, `reconstructed`, `waits_on_owner`, `on_behalf_of`, `holds_up`, `changed_at`, `open_key`, `offset_known`, `no longer kept`, `Agent-Session` → no file holds any of them. No reader of J1's form and no list of J4's form exists yet.

### 3.1 Where each criterion lands

New file names are my proposals. Every module the page loads is written in src/lib/ and served from a byte-identical copy in src/public/lib/, listed by name in src/tools/build.mjs:25-28, so each new shared file is three changes (the file, its copy, the list) and every such pull request needs the Design reviewer (governance/risk-paths.toml, `[paths."src/public/**"]`).

**M7**

| Criteria | Lands in | What exists already |
|---|---|---|
| J1, AC1, AC2, AC3, AC6, AC7 (the event record) | new src/lib/events.js (the form, GitHub's kinds) and src/lib/eventforms.js (each project's record forms); the reads in src/lib/github.js, src/lib/api.js, src/lib/scheduler.js | Nothing in J1's form (G). Parsers to reuse: records.js (`entryShape`, `parseWorkflowRuns`), model.js:51-130 (`recordKind`, `parseRecord`), pulls.js (`parseTrailers`, `Merged-By`), j11.js (`verdictOf`), timefmt.js (Chicago time, config/projects.json:2) |
| "Who decided" (spec :130-138) | src/lib/events.js | model.js:43 `isOwnerRuling` reads something near it; the uptake rule is new |
| J2, AC5 | new src/lib/states.js; colours in the new stylesheet | feed.js:114-116 holds the old marks, not J2's set |
| AC4, AC8, J3, AC47 | new src/lib/tl-list.js (roll-up, order, numbers, the 2-hour stall) | feed.js:892 holds a 72-hour stall for another rule; timeline.js:13-43 holds the phases and standard milestones |
| J16, AC49, AC51, J15 | src/lib/events.js and new src/lib/tl-sessions.js; the active-runs read in github.js | cos.js:155 `parseSessionFile`, :230 `cosSessions`, :253 `helperLines`; handovers in docs/handoff/ are not read today |
| J17, AC55 (70 places, d2-README.md:66-140) | new src/lib/batch1.js, one parser per batch 1 record | None |
| J13, AC48, AC10 | new src/lib/tl-address.js; the page's start in src/public/app.js | page.js:13 `routeParts`; the scroll keeping at src/public/sandbox.js:5747-5774; store.js |
| AC9, AC14, AC15, AC16, AC54, J7 (home and its states) | new src/lib/tl-home.js; drawing in new src/public/timeline.js and timeline.css | home.js (763 lines) is the core home, a different screen; scheduler.js:19-20 holds the read timing |
| AC9, AC11, AC12, AC19's place (a project's page, its map, folds and paging) | new src/lib/tl-project.js and src/lib/tl-map.js; drawing as above | projectpage.js, workahead.js and feed.js `branchShape` are the old forms; little carries over |
| AC13, AC53, AC4's key (sheets, reader, checks, words) | new src/lib/tl-sheets.js, src/lib/tl-words.js | markdown.js (99 lines) for the reader; sheets.js is the old form |
| AC50, J14 | new src/lib/tl-bell.js | seen.js:7-16 keeps a last look under another key and rule |
| AC52 (the line, About, Ahead) | new src/lib/tl-ahead.js | workahead.js, values.js `launchOf` in part |
| AC17, AC56 | src/public/timeline.css; no example data | src/public/sandbox.css:431-440 sets IBM Plex, which AC17 replaces |
| AC37, J10 | nothing: src/widget/ does not exist (`ls src/widget` fails), so the check passes by finding no copy | |
| J8 | the `kept` field only; no copies exist | |

**M8**

| Criteria | Lands in | What exists already |
|---|---|---|
| J4, AC18, AC20, AC44, AC59 | src/lib/waiting.js (the list: ids, names, `holds_up`, `order`, `rank`, `changed_at`, spells), src/lib/model.js (deploys by required reviewer, handovers, the question rule for a project with no answer records), src/lib/board.js (the Waiting screen's new rows) | waiting.js:89-117 `waitingSet` and model.js:524 `buildModel`'s `flagged` are today's list; asked.js:63 `questionRows`; model.js:173 `decisionStates` is S-009's rule |
| AC18, AC58, AC57 (the priority list, Needs you, wait sheets, decoded cards) | new src/lib/tl-needs.js, src/lib/tl-card.js; drawing in src/public/timeline.js | board.js (1,399 lines) is the old board; its lanes carry over in idea only |
| AC21, J6 | new src/lib/tl-actions.js | links.js:18 `newFileUrl`, :101 the copy fallback, :113 `answerPlan` |
| AC22 | src/lib/tl-needs.js | board.js:1-10 keeps marks on the device under another key |
| AC23, AC25, J5 | new src/lib/alertrun.js, a pure function for the `alert-run` case; the live route is src/notify/**, outside the areas (3.4, item 1) | src/notify/sender.mjs sends today, by other rules |
| AC24 | src/lib/tl-address.js (the notice key to an address) | waiting.js:33 `parseWaitKey`; src/public/sandbox.js:5415 follows `?open=<key>` today |
| AC26, J9 | new src/lib/devicelog.js; More's row | metrics.js and weekly.js do the same for V1, in another form and path |
| AC60 | src/lib/tl-more.js; drawing | notifyview.js (339 lines) holds the switch's logic; usage.js; cos.js `helperLines` |
| AC40 | new src/tools/wait-count.mjs (reads full clones) with its rules in src/lib/waitcount.js | asked.js:126 `v5Waits` is a narrower count |
| AC41 | new src/tools/unseen-count.mjs, src/lib/unseen.js | None |
| AC42 | new src/tools/hand-check.mjs | None |
| AC43, J12 | src/lib/values.js | values.js:41 `parseValueChecks`, :371 `valuesView` read another file (values.js:17) |
| AC38, AC39 | no code of their own; held by the trap (d3-README.md:13) | |
| AC45 | docs/handover/P-005/ | |

AC46 and AC61 are M6's and are accepted.

### 3.2 The adapter

One file, tests/desk/S-018/adapter.mjs, run as `node tests/desk/S-018/adapter.mjs <case file> <output file>`, reading only the case file and the desk's code, with no network (part 3 runs it under a trap that refuses every socket and may shift the clock, d3-README.md:13). It writes `{ "case", "result" }`. Sixteen case kinds:

| Kind (contract) | Calls |
|---|---|
| `read` (README.md:24-48) | the event reader and the sessions reader, on the case's projects turned into the reader's input |
| `colours` (README.md:50) | states.js: each state's token name |
| `view` (d2-README.md:17-62) | the reader, the list and the screen's view code, then the page's own drawing on the test folder's fake page (tests/desk/sandbox-helpers.mjs), for `text`, `html`, `controls`, `rows`, `places`, with a fake device store for `last_look` and `typed` and the taps in `do` |
| `waiting-list`, `action-lanes` (d3-README.md:19, :24) | waiting.js's list, then each screen's rows from it, the core Waiting screen (board.js) among them |
| `widget-list` | src/widget/'s copy; not needed while none exists |
| `alert-run` | alertrun.js |
| `action-page` | tl-actions.js |
| `notice-open` | tl-address.js and the list |
| `decoded-card` | tl-card.js and batch1.js |
| `wait-count`, `unseen-count`, `hand-check` | the three counts' shared rules; `wait-count` reads the clone the case names with git |
| `device-log`, `device-log-link` | devicelog.js and links.js |
| `value-targets` | values.js |

Two things follow. The screens must be drawn by code a test can run without a browser, so each screen needs a pure part in src/lib/. And the Builder's own tests must sit in tests/desk/ itself, not a subfolder: the suite's command is `node --test ../tests/desk/*.test.mjs` (src/package.json:13), and package.json is a risk path outside the areas (governance/risk-paths.toml:16).

### 3.3 The size

Unique lines, counting each shared file once. The copies in src/public/lib/ add roughly half as much again to the raw diff.

| Part | M7 | Reached from |
|---|---|---|
| The new reads (server and page) | 600 to 1,100 | github.js 964 and api.js 302 lines today; the `jobs` part alone is about 260 lines (github.js:482-742) |
| The event reader, states, sessions, batch 1 records, numbers | 3,000 to 5,000 | today's reading code is 4,136 lines (records 1,022, model 945, j11 733, timeline 516, pulls 388, cos 262, prfiles 188, asking 82) for fewer forms; J1 covers 163 forms in four projects and the checks hold 44 J1 cases |
| The screens' pure parts | 3,000 to 5,000 | today's are 8,657 lines (board, home, feed, projectpage, workahead, workview, sheets, sandbox, portfolio, values, asked, notifyview) |
| The page's drawing | 2,500 to 4,500 | src/public/sandbox.js is 5,852 lines; the mockup's script is about 8,500 lines with its example data |
| The stylesheet | 1,500 to 3,000 | the mockup's style block is 3,617 lines; the library's bundle 1,272; sandbox.css 1,501 |
| **M7 code** | **about 10,000 to 18,000** | |
| **M7 tests** | **350 to 700 tests**, 8,000 to 16,000 lines, and the adapter (500 to 900 lines) | half of today's ratio (C), since 109 locked tests already cover M7 |

| Part | M8 | Reached from |
|---|---|---|
| The list and the core Waiting screen's rows | 600 to 1,100 | waiting.js 117; the list's part of model.js:524-870; board.js:429-610 |
| Priority list, Needs you, decoded cards, ask sheets, lanes | 1,950 to 3,500 | board.js 1,399, sheets.js 290 |
| Action pages, the alert run's logic, device log, More | 950 to 1,650 | links.js 129, metrics.js 171, weekly.js 165, notifyview.js 339 |
| The three counts and the value view | 1,270 to 2,250 | asked.js 333, values.js 700, exp001.js 216 |
| **M8 code** | **about 4,500 to 8,500** | |
| **M8 tests** | **200 to 400 tests**, 5,000 to 9,000 lines | as above; 47 locked tests cover M8 |

Not counted in M8: the live alert route, if the owner approves it, at 400 to 800 lines in src/notify/** and its tests (3.4, item 1).

**Beside the spec's estimate.** The spec: about 3,500 to 6,000 lines and 160 to 260 tests, ceiling proposed at 12,000 lines (specs/S-018.md:588). This reading: about 14,500 to 26,500 lines and 550 to 1,100 tests. The low end is 2.4 times the spec's high end and passes the proposed ceiling. The spec built its figure from S-013's and added the new screens by name; it did not count that the screens are a second desk beside the first (89 library components, a 12,159-line mockup), or that the reader covers four projects' forms.

### 3.4 Stop-rule triggers already visible

1. **J5 contradicts the sender, and meeting it needs src/notify/**, which is outside the areas and needs the owner's approval.** J5 has the route write, in clear in its run log, a notice line and a `read: true` line with each step's id, and find what it notified from those logs, keeping "no other list of what it sent". Today's sender keeps its memory in a signed, encrypted artifact (src/notify/state.mjs:1-5: "No title, path, number, endpoint, key or usage figure is in clear") and its log "holds counts, reasons and keyed hashes only" (src/notify/sender.mjs:3). It also groups three or more steps into a count-only notice (src/notify/sender.mjs:24, :276; src/notify/words.mjs:40-42), where AC23 says "none is only counted"; its first run sends one count (src/notify/words.mjs:45-48), where J5's fallback sends every step; it sends at one fixed urgency (src/notify/webpush.mjs:8), where AC25 has two levels; and it runs for its own repository only (src/notify/sender.mjs:33-37), where AC23 is "from every project". The locked checks can pass with a pure function in src/lib/, but the phone would not behave as AC23 says. Also: AC23 says Build starts no alert work until the owner rules on the route and its delay at the Design gate; I found no record of that ruling, of the outside check (J7) or of the Time Sensitive test (AC25) under decisions/ (`grep -rl -i "outside check\|alert route\|Time Sensitive" decisions/ questions/` names five files, none a ruling on them).

2. **J4 contradicts the list the desk makes today.** J4's kinds are a closed six, and the locked check fails any other (tests/acceptance/S-018/d3-lib.mjs:72, :94). Today's list has three more: a held loop, a merge to do by hand and a card that went missing (src/lib/waiting.js:6-15; made at src/lib/model.js:752, :762, :812, :847; drawn on the Waiting screen at src/lib/board.js:600, :606). The spec does not name them. AC20 requires the core Waiting screen to list exactly J4's steps in J4's order (tests/acceptance/S-018/d3-j4-waiting.test.mjs:149-160), so those three either leave the Waiting screen, stay outside the count, or J4 gains kinds. Also, today the desk's list and the sender's differ on purpose: the sender adds every waiting deploy and drops pull requests the automatic job may still merge and questions being asked in a session (src/lib/waiting.js:105-121), where J4 is "one list, made once".

3. **J13 contradicts the addresses in use.** J13 gives `#/` to the new home and `#/p/<repo>` to the new project page. The core screens, which stay until M10, hold both: every unknown address falls to the core home at `#/` (src/public/sandbox.js:4813) and `#/p/<name>` is the core project page (src/public/sandbox.js:4830). The project address can be told apart, since J13's carries the owner's name; `#/` cannot. Moving the core screens is outside this spec ("Retiring or redrawing a screen beyond that is the M9 and M10 spec's", specs/S-018.md:486).

4. **J1 needs the desk's server code to change.** The spec says no server code changes and names "the desk's server code" as its example of a path outside the areas (specs/S-018.md:486, :490). The server code is src/lib/api.js and src/lib/github.js, which the two functions call (src/functions/api/poll.js:2-5, blobs.js:2-5); it reads a fixed set of addresses (src/lib/github.js:98-123) under a limit of 30 requests a call (src/lib/github.js:41). J1's records include branches and their commits, reviews, run attempts and approvals, pending deployments, deployments and their statuses, pull-request events, active runs and the commit that added each record file (README.md:27-39; d2-README.md:15; d3-README.md:15), most of which it does not read; file history is allowed for two path forms only (src/lib/github.js:19). The files are inside src/lib/**, so by path this is in scope, but it is what the spec's sentence says would be a stop. A new address on the server would need a file in src/functions/, which is outside; the reads can ride the two calls that exist as optional parts.

5. **The portfolio is not a connected project in the code.** The spec counts it as one (specs/S-018.md:128) and J12 reads its value file "like any other record". The code reads it as "a read target of its own ... never a project", its branch, tree and blobs only (src/lib/github.js:381-394), and the build fails a portfolio entry that looks like a project (src/lib/configcheck.js:16-26). Its events and waiting steps need the server change of item 4, or a change to src/config/projects.json, a risk path the spec allowed "only before freeze" (specs/S-018.md:490).

6. **Risk-path files in src/lib/: none needs changing, as far as this reading goes.** The three are jobcand.js, ledgergrant.js and j22.js (governance/risk-paths.toml:20-22). The list is made in waiting.js and model.js, which the sender runs (src/notify/collect.mjs:6, :8) but which are not risk paths. So the spec's guess that the card-making code is one of the three (specs/S-018.md:488) does not hold.

7. **The frozen design:** I found no criterion that cannot be met without changing v56 or library 71, but I did not read the mockup or the components, so this is not cleared.

8. **The ceiling:** the estimate itself passes the proposed ceiling (3.3).

### 3.5 The order for M7

Each piece is one pull request and one review.
1. The adapter's frame and the states and colours (J2).
2. The new reads on the two server calls, with the test folder's fake server (after the ruling on item 4).
3. The reader for GitHub's seven kinds: form, who, writer, times, kept (AC1, AC3, AC6, AC7).
4. The reader for Service-Desk's own records: gates, decisions, research, stops, review rounds, "Who decided", the stall (AC8).
5. The reader for the other three projects' forms and the remaining round rules.
6. Sessions, handovers and the batch 1 records (J16, J17).
7. Order, roll-up and numbers (J3, AC4, AC47).
8. Addresses, the kept place, the shell and the base stylesheet with the system font (J13, AC48, AC10, AC17), after the ruling on item 3.
9. Home and its states and banners (AC9, AC14, AC15, AC16, AC54, J7).
10. A project's page: the list, folds and paging, the centre, At work now (AC11, AC12, AC49, J15).
11. The map card.
12. The sheets, the reader, the checks list, the session views, the key and the Words sheet (AC13, AC51, AC53).
13. The bell and the last look (AC50, J14).
14. The summary line, About and Ahead (AC52).
15. A sweep for AC55's and AC56's words, both widths, dark and contrast.

## 4. Undone
- J1's rules (specs/S-018.md:267-418), the locked tests' bodies, the mockup and the library components were sized, not read; the reader's and the screens' ranges are wide for that reason.
- I ran no locked check and no suite, since the brief allowed nothing that could write a file.
- E1 has not run (specs/S-018.md:590); I did not run it.

## 5. Needed outside my surface
- The owner's rulings on items 1 to 5 of 3.4, and a spec revision where a ruling changes J4, J5 or J13.
- If the live alert route is to be built: src/notify/** added to the areas, with the owner's approval on each pull request.
- The Chief of Staff or Orchestrator to decide whether waiting.js and model.js, which the sender runs with the notification secrets, should be risk paths; they are not today.
- The ceiling at the Build gate, set against 3.3.

## 6. Open questions
1. Is extending src/lib/api.js and src/lib/github.js "server code" in the stop rule's sense, or inside the areas as their paths say?
2. Where do the core screens live while the new home takes `#/`?
3. Do the held loop, the hand merge and the missing card stay on the waiting list, and under which kind?
4. Which alert route did the owner choose, and is any alert work in this build?
5. The read interval: the spec says every 2 minutes and the Late banner says so in words (AC14); the code reads every 60 seconds and calls a read stale at 180 (src/lib/scheduler.js:19-20). Which holds?
6. The read cost: one project holds 4,562 commits, 1,737 record files and 209 branches (F), each call is capped at 30 requests, and AC38 lists what a device may keep without naming a store of records. May the device keep the records it has read, and if not, how long may a first open take?
7. The checks' own open points that bear on the build: `holds_up` where a card's own milestone line differs from its spec's (d3-README.md:150), a decision card answered before the rule shows it (:160), and how AC41 tells a record that showed up late (:165).