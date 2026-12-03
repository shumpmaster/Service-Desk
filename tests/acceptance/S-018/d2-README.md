# S-018 locked checks, part 2: the timeline (D2; M7)

Written by the Check author from specs/S-018.md (frozen 3 December 2026, c9357591; read on item/P-005 at ec329466) before any work exists, for the Builder and the Reviewer. Locked: never edited once committed; a new spec supersedes them. Part 2 holds AC9 to AC17 and AC47 to AC56, and the joins J3, J7, J13, J14, J15 and J17. It extends part 1's adapter contract (README.md, "The adapter contract") and changes nothing in it: it adds one case kind, `view`, and two optional fields of a `read` case's `projects[]` entries. Its rubric lines are checks/S-018/review-rubric-d2.md, D2-1 to D2-19.

## How to run

As part 1 says (README.md, "How to run"): `node --test tests/acceptance/S-018/` runs every part's files, the d2- ones among them. Until the Builder's adapter exists, every d2 check fails with part 1's message, `does not exist yet: the S-018 adapter tests/desk/S-018/adapter.mjs is not there yet`; one is skipped (J17's "present" and "unreadable" for the records whose form is fixed nowhere yet, open point D2-1).

## The adapter contract, extended

The same adapter, run the same way (`node tests/desk/S-018/adapter.mjs <case file> <output file>` from the repository root; it reads only the case file and the desk's code, writes `{ "case", "result" }`, exits 0).

**Two optional fields of a `projects[]` entry** (of a `read` case and of a `view` case; part 1's cases stay valid):
- `read_at`: `{ "ok": "<RFC 3339>" | null, "failed": "<RFC 3339>" | null }`, the moment of this project's last successful read since the desk opened (null: none yet) and of its last failed one (null: none). A failed read later than the last good one means the project cannot be read now (AC14, AC16; J15's "the read fails"). Absent: read successfully at `now`.
- `runs_active`: `[ <GitHub workflow run object> ]`, the runs that `GET /repos/{o}/{r}/actions/runs?status=queued`, `…=in_progress` and `…=waiting` returned on this read, in part 1's form of a GitHub object (J15 line 432: "Each read asks GitHub, with the read key's Actions read, for the project's workflow runs whose status is queued, in progress or waiting"). Absent: none.

**The `view` kind** (J3, J7, J13, J14, J15, J17; AC9 to AC16, AC47 to AC56): what one place on the desk draws from one read. The case:

    { "case", "kind": "view", "now": "<RFC 3339: the moment the place is drawn>",
      "projects": [ <a read case's projects[] entry, with read_at and runs_active as above> ],
      "events": [ <J1 event record> … ],        optional: event records handed straight to the screens (J3's input),
                                                  in place of the reader's output; the projects' records are then not read
      "address": "<J13 fragment>",              the place opened (J13 line 430)
      "do": [ "load earlier" | "mark as seen" | "reload" | "open <J13 fragment>" … ],   optional: the owner's taps after opening, in order
                                                  (round 2 adds "open folds" and "read", below)
      "device": { "last_look": "<RFC 3339>" | null | "unwritable" },   the device's own storage for the desk (J14 line 431); "unwritable": storage that cannot be written
      "feed": { "feed", "state": "up|late|stopped|unknown", "since" } ,  optional: what the outside check hands the desk (J7 line 424)
      … "about", "spec", "sources", "altered", "feed_since", "events_from": the checks' own, never read by the adapter }

The result:

    { "address": "<the J13 fragment of the place now shown>", "screen": "home|needs|project|bell|more|words",
      "project": "<J1 project>" | null, "sheet": { "kind": "<J13 sheet kind>", "id": "<id>" } | null, "reader": "<record path>" | null,
      "not_found": "<the one line saying what could not be found (AC48)>" | null,
      "text": "<every word the place shows, in order>", "html": "<the place's markup>",
      "codes": [ "<each string drawn as a code, in grey (PlainTitle)>" ],
      "controls": [ { "label": "<accessible name>", "role": "<ARIA role>" } ],
      "waiting": [ { "id": "<J4 id>", "kind": "<kind word drawn>", "name": "<name drawn>" } ],   each waiting thing the place draws
      "events": [ <J1 event record> ],           what the reader gave (or the case's `events`)
      "rows": [ { "item": "phase|milestone|sprint|event|session start|handover|earlier|now|at work|ahead",
                  "event": "<J1 id>" | null, "number": "<as drawn>" | null, "title": "<as drawn>",
                  "kind", "state_word", "writer", "time": "<as drawn>",          for an event row
                  "marks": [ "reconstructed" | "no longer kept" | "from a kept copy" | "recorded at" | "time not recorded" | "new" ],
                  "rolled_up": [ "<J1 id of each event rolled into this row>" ] } ],   a project's list, top down, as drawn; [] elsewhere
      "centre": "<J1 id at the fixed centre>" | null,
      "records": [ { "title", "file", "opens": "<J13 fragment of the reader, or a GitHub URL>" } ] | null,   an event's sheet's Records part
      "session_tag": "Claude|Run|PR" | null, "session": "<session id>" | "not recorded" | null,         an event's sheet (SessionLink)
      "at_work": { "project", "runs": [ { "workflow", "status", "since", "html_url" } ], "sessions": [ "<J16 session id>" ], "pipeline": "unknown" | null } | null,
                                                  J15's object as AtWork is handed it, on a project's page
      "bell": { "dot": bool, "label": "<words>", "counts": { "<J1 project>": <n> } },   J14: the bell as drawn on this place
      "last_look": "<RFC 3339>" | null }         the value the device's storage holds after the taps

**Extended in round 2** (brief P-005-S-018-check-author-2b; every field below is optional or new, so nothing above changes meaning, and d2-lib.mjs `viewFormErrors` checks each one's form when it is given):
- Case `do` taps: `"open folds"`, the owner opening every folded phase, milestone and sprint on the place (AC11 has them folded unless opened; after it, `rows` holds every row inside them); `"read"`, the desk's next timed read, which reads the case's next `next_reads` entry in place of `projects` (AC10's "across each read"; J15's "the next read replaces it").
- Case `next_reads`: `[ [ <projects[] entry> … ] … ]`, the records each later read returns, in order.
- Case `device.typed`: `{ "<J13 fragment>": "<words typed at that place on this device>" }`, the device's own storage of half-typed words (AC10, J13's "another device").
- Result `typed`: `"<words shown in the place's box>"` | null.
- Result `waiting[]` gains `"holds_up": "<the words drawn on what it holds up>"` (AC12) and `"as_of": "<RFC 3339 of the read it is shown as of>"` | null (null: from this read; AC16 marks a failed project's waiting steps with their last read).
- Result `rows[]` gains `"code": "<the model id drawn in grey on a milestone row>"` | null (AC12, PlainTitle).
- Result `places`: `{ "<place name>": "<words drawn there>" | null }`, null where the place draws nothing (no meter, no flag, no tag); a place whose words are "not recorded" gives the string `"not recorded"`. Every name, the view it is read on and its words are in the table "AC55's places" below (round 3: one row for every place spec lines 170 to 176 name). Names that end in an id are one place per thing on the view: `row outcome <J1 id>`, `bell title <J1 id>`, `bell outcome <J1 id>`, `sprint line <sprint row number>`, `sprint branch <sprint row number>`, `checklist <workflow name>`, `choice <option letter>`, `choice brings|asks|cost <option letter>`. On an event's address (`#/p/<repo>/e/<id>`), the places describe the event at the pointer (its ShortCard, its tags and, for a session start, its SessionItem). A gauge's words are `"empty ring"` where the dashed empty ring is drawn with no number, else the number as drawn. A check that reads a place fails when the place is missing from the map (d2-lib.mjs `place`), so a place cannot pass by being left out.
- Part 3's `waiting-list` kind (part 3's README, J4) is run on part 3's own cases, copied into cases/d2/from-d3/, to give J4's `kind`, `name` and `holds_up` for each waiting thing; part 2 compares each place's `waiting` with it (d2-lib.mjs `j4Of`, `waitingWorld`).
- Rows' `writer`, `kind` and `state_word` are the J1 values each row was drawn from (J1's `writer` "the Orchestrator", say), not the words drawn for them (the desk draws "the scheduler"; AC53's checks read `text`). Rows' `number` and `title` are as drawn.

Each field is tied to its line: `address`, `screen`, `project`, `sheet`, `reader`, `not_found`, `centre` to J13 (line 430) and AC48; `rows` to J3 (line 420: icon by `kind`, word by `state`, the writer, the marks, the title by `plain_title` or else `title`, the number, a rolled-up line by `rolls_into`); `at_work` to J15 (line 432); `bell` and `last_look` to J14 (line 431); `records`, `session_tag`, `session` to AC13; `waiting` to AC53; `text`, `codes`, `controls`, `html` to the words the criteria quote (AC14 to AC16, AC50, AC53 to AC56). A project's address is `#/p/` and its J1 `project` value percent-encoded; the checks build every address from the events the reader gives (open point D2-2).

## AC55's places (round 3, C2-Q)

One row for every place spec lines 170 to 176 name, each once: its `places` name (or the result field), the view it is read on, the case it is checked on (one that holds the thing the place describes), and its exact words while the record is missing, with its words once present where the record's form is fixed today. "NR" is "not recorded"; "null" is: the place draws nothing. Tests: d2-j17-not-recorded.test.mjs (j17), d2-ac47-numbers.test.mjs (ac47).

| # | Place (spec line; record) | `places` name, on the view | Case | Missing: words | Present: words (fixed form) | Check |
|---|---|---|---|---|---|---|
| 1 | The list's row, title (170; T11) | `rows[].title`, project page | S018-D2-history | the record's own subject | the commit's subject (its plain title, the model's 3.8 text) | j17:80; d2-j3-screens.test.mjs:98 |
| 2 | The list's row, outcome line (170; T11) | `row outcome <J1 id>`, project page | S018-D2-history (5 commits without the trailer, 55 with) | NR | the commit's `Outcome:` trailer | j17:80 |
| 3 | ShortCard's first line, title (170; T11) | `short card title`, `#/p/<repo>/e/<id>` | S018-D2-history | the record's own subject | the subject | j17:80 |
| 4 | ShortCard, outcome (170; T11) | `short card outcome`, the same | S018-D2-history | NR | the trailer | j17:80 |
| 5 | The sheet's title (170; T11) | `title`, event sheet | S018-D2-history | the record's own subject | the subject | j17:80 |
| 6 | The sheet's outcome (170; T11) | `outcome`, event sheet | S018-D2-history | NR | the trailer | j17:80 |
| 7 | The bell's entries, title (170; T11) | `bell title <J1 id>`, `#/bell` after a last look before the ten newest events | S018-D2-history | the record's own subject | the subject | j17:80 |
| 8 | The bell's entries, outcome (170; T11) | `bell outcome <J1 id>`, the same | S018-D2-history | NR | the trailer | j17:80 |
| 9 | J1's `plain_title` and `outcome` behind rows 1-8 (170; T11) | read kind | S018-D2-history, -four-projects, part 1's cases/j1 | NR, NR | the subject (or NR), the trailer | j17:80 |
| 10 | The line on what a project is, under its name (170; T12) | `project line`, project page | S018-D2-four-projects, S018-D2-levels | NR | (`purpose:` line: open point D2-15) | j17:129, :176 |
| 11 | A project's plain name (170; T12) | `project name`, project page | S018-D2-four-projects | the repository's name (`<repo>` or `<owner>/<repo>`) | (`name:` line: D2-15) | j17:129 |
| 12 | ProjectSummary's line (170, 166; T17) | `project summary`, project page | S018-D2-four-projects (nothing waits, no status file); the waiting world (Q-033) | no count of what waits and no NR; with Q-033: "<n> thing(s) wait(s) on you" | (T17's line: fixed nowhere, D2-1) | j17:129 |
| 13 | About's purpose (170; T12, T17) | `purpose`, About sheet | S018-D2-four-projects | NR | (D2-15) | j17:129 |
| 14 | About's where it stands (170; T17) | `where it stands`, About sheet | S018-D2-four-projects | NR | (`state_line`: D2-1) | j17:129 |
| 15 | The phase pill (172; T18) | `phase pill`, project page | S018-D2-four-projects (no plan, no status file) | "No phases yet" | (D2-19) | j17:129 |
| 16 | Ahead (172; T18) | `ahead`, project page | S018-D2-four-projects | holds "No plan on record yet" | (D2-19) | j17:129 |
| 17 | PhaseSeries (172; T18) | `phase series`, project page | S018-D2-four-projects | "No phases yet", or null where the series draws nothing | (D2-19) | j17:129 |
| 18 | Not milestones yet (172; T31) | `not milestones yet`, project page | S018-D2-four-projects; S018-D2-levels (intake/later-work.md) | NR; the four items of intake/later-work.md | (`## Not milestones yet`: D2-15) | j17:129, :176 |
| 19 | The context meter (171; S2) | `context meter`, project page, SessionList | S018-D2-four-projects, -at-work, j16 start-end; S018-D2-session-batch1 | null | drawn (not null) | j17:129, :313, :356, :413 |
| 20 | HandoverFlag (171; S3) | `handover flag`, home, project page, SessionList | S018-D2-four-projects, j16 start-end; S018-D2-session-batch1 | null | drawn | j17:129, :313, :356, :413 |
| 21 | OutlookMark (174; T21) | `outlook mark`, project page, a card's sheet, the handover card | S018-D2-four-projects, part 3's cards, j16; S018-D2-session-batch1 | null | drawn | j17:129, :266, :313, :356, :413 |
| 22 | ActionPlan (175; A1-A4) | `action plan`, project page | S018-D2-four-projects | null | (batch 2: D2-1) | j17:129 |
| 23 | EventBubble's Needs and Why tags (175; T2) | `needs tags`, `why tags`, `#/p/<repo>/e/<id>` | S018-D2-four-projects | null, null | (batch 2: D2-1) | j17:129 |
| 24 | More's Usage: spend, the ceiling (175; T34); tokens and context (171; T9, S2) | `spend`, `ceiling`, `usage`, `#/more` | S018-D2-four-projects | "Not recorded yet", "Not recorded yet", NR | (D2-20) | j17:129 |
| 25 | When a milestone and a sprint began (172; T1, ReadingOrder) | the rows' order and numbers | S018-D2-levels, S018-D2-sprint | its first record | (`- start:`: D2-15) | ac47:171 |
| 26 | What a milestone delivers (172; T31) | `delivers`, `#/p/<repo>/s/milestone/<M id>` | S018-D2-levels (M4, M6 to M10) | NR | (D2-15) | j17:176 |
| 27 | Its rough finish (172; T31) | `finish`, milestone sheet | S018-D2-levels | "No estimate yet" | (D2-15) | j17:176 |
| 28 | What it needs (172; T31) | `needs`, milestone sheet | S018-D2-levels | NR | (D2-15) | j17:176 |
| 29 | AheadSheets' Done when (172; T4) | `done when`, milestone sheet | S018-D2-levels | holds the plan line's own `done when …` words | (D2-15) | j17:176 |
| 30 | The Gauge (172; T4) | `gauge`, milestone sheet | S018-D2-levels | "empty ring" | (D2-15) | j17:176 |
| 31 | A gate's sheet's "what it waits for" (172; T4) | `gate gauge`, `#/p/<repo>/s/gate/<J4 id>` | part 3's S018-D3-J4-sd-2026-11-13 (P-005-dor-3) | "empty ring" | (D2-15) | j17:176 |
| 32 | The owner's order; a milestone not begun (172; T31, T1) | the milestone rows' order | S018-D2-levels | the plan's section 3 order | (D2-15) | ac47:171 |
| 33 | The steps planned next (172; T31, AheadSection) | `steps next`, project page | S018-D2-levels | null (no record says what is meant to happen next) | (`- next:`: D2-15) | j17:176 |
| 34 | The line on what a sprint is (170; T12) | `sprint line <n>`, project page | S018-D2-sprint (M4's sprint, PR #465) | NR | (the pull request's `## Purpose`, which #465 predates) | j17:176 |
| 35 | A sprint's branch (175; T16, S5) | `sprint branch <n>`, project page | S018-D2-sprint | NR, or the pull request's branch as GitHub gives it | (batch 2: D2-1) | j17:176 |
| 36 | A pull request's branch (175; T16) | `pull branch`, the pull request's sheet | part 1's S018-J1-pull-agent; S018-D2-sprint | GitHub's head branch | — | j17:176, :239 |
| 37 | A pipeline run's session (171; T3, SessionLink) | `session`, `session_tag`, a run's sheet | part 1's S018-J1-check | NR, tag Run | (`started_by`: D2-1) | j17:220 |
| 38 | A pipeline run's tokens (175; T10) | `run tokens`, a run's sheet | part 1's S018-J1-check | NR | (batch 2: D2-1) | j17:220 |
| 39 | CheckList's rules row (173; T19) | `checklist <workflow name>`, a run's sheet | part 1's S018-J1-check (governance, failed, on a pull request's branch) | the run's own word (J2), never "Passed" for a failed run | (`waits-on-owner`: D2-1) | j17:220 |
| 40 | A research record's milestone (175; T29) | `milestone`, the research event's sheet | part 1's S018-J1-research-no-request | NR | (batch 2: D2-1) | j17:249 |
| 41 | Records on working branches (175; T27) | — | — | not shown | — | open point D2-21; rubric D2-18 |
| 42-48 | A card's idea, established, left open, next, heading, outlook, marks (174; T21) | `idea`, `established`, `left open`, `next`, `heading`, `outlook`, `marks`, a card's, gate's or question's own sheet; the handover card for `outlook` and `marks` | part 3's waiting cards, gates and questions (sd-2026-11-12-failure, -11-13, -11-17, po-q033-open); j16 start-end; S018-D2-session-batch1 | NR each | the handover card: the snapshot's outlook and marks, and its idea, established, left open, next and heading shown; a card's own block: D2-1 | j17:266, :313, :356, :413 |
| 49 | No outlook mark (174; T21) | `outlook mark` (row 21) | as row 21 | null | drawn | j17:266 |
| 50 | Each choice's plain label (174; T13) | `choice <letter>`, a question's own sheet | part 3's questions (P-003-S-009-criteria, -pre-freeze, P-005-s012-pr-counted, -pr-return, Q-033) | the option's words as the record gives them | (S-040 AC2's option form: D2-15) | j17:266 |
| 51 | Its cost, what it brings, what it asks (174; T13, T23) | `choice cost <letter>`, `choice brings <letter>`, `choice asks <letter>` | as row 50 | NR each | (D2-15) | j17:266 |
| 52 | How sure, what would change it (174; T24) | `sure`, `would change it` | as row 50 | NR, NR | (D2-15) | j17:266 |
| 53 | The short form's "Your answer brings:" (174; T23) | `your answer brings`, the question's own sheet | as row 50 | NR | (D2-15) | j17:266 |
| 54 | Where the wording failed (175; T22) | `wording failed`, a failure card's sheet | part 3's sd-2026-11-12-failure (P-003-failure-15) | NR | (batch 2: D2-1) | j17:266 |
| 55 | What was challenged or tried (175; T25) | `challenged`, a card's sheet | part 3's cards | null | (batch 2: D2-1) | j17:266 |
| 56 | What a step took: its cost (175; T26, T34) | `step cost`, a card's sheet | part 3's cards | NR | (batch 2: D2-1); its sessions, rounds and time: D2-20 | j17:266 |
| 57 | A session's plain name, SessionList (171; S1) | `session name`, `#/p/<repo>/s/sessions/<session id>` | j16 start-end; S018-D2-session-batch1; its unreadable variant | NR | the start line's `name`; unreadable: NR | j17:313, :356, :413 |
| 58 | The session's tag (171; S1) | `session tag`, SessionList | j16 start-end | holds its role (Chief of Staff) and the day it began | — | j17:313 |
| 59 | SessionItem's name (171; S1) | `session item name`, `#/p/<repo>/e/<session start id>` | S018-D2-at-work; S018-D2-session-batch1 | NR | the `name` | j17:313, :356 |
| 60 | At work now's session name (171; S1) | `at work session name`, project page | S018-D2-at-work (an open session) | NR | — | j17:313 |
| 61 | SessionList's context (171; S2) | `context`, SessionList | j16 start-end; batch1; unreadable | NR | holds 91% (the end line's `context_used` 0.91); unreadable: NR | j17:313, :356, :413 |
| 62 | SessionList's What it took (171; T9, S2) | `what it took`, SessionList | as row 61 | NR | holds 91% (tokens stay null by the model); unreadable: NR | j17:313, :356, :413 |
| 63 | SessionItem's It took (171; T9, S2) | `it took`, `#/p/<repo>/e/<session start id>` | S018-D2-at-work; batch1 | NR | holds 91% | j17:313, :356 |
| 64 | SessionLink's bubble (171; T9, S2) | `session bubble`, the sheet of a commit naming the session | S018-D2-at-work (f4800c27); batch1 (its own commits) | NR | holds 91% | j17:313, :356 |
| 65 | Context meter on SessionList (171; S2) | row 19 | — | — | — | — |
| 66 | HandoverFlag on SessionList (171; S3) | row 20 | — | — | — | — |
| 67 | SessionList's Handover needed (171; S3) | `handover needed`, SessionList | j16; batch1; unreadable | NR | holds the reason; unreadable: NR | j17:313, :356, :413 |
| 68 | A session's project (171; T32) | `session project`, SessionList | j16; batch1 | NR | P-005, or its plan's name | j17:313, :356 |
| 69 | Its part there (171; T32) | `session part`, SessionList | j16; batch1 | NR | NR (no fixed form: D2-1) | j17:313, :356 |
| 70 | Started from (171; T32) | `started from`, SessionList | j16; batch1; unreadable | NR | the `from_handover`; unreadable: NR | j17:313, :356, :413 |
| 71-74 | Got done, You ruled, Still open, Next starts with (171; T32) | `got done`, `you ruled`, `still open`, `next starts with`, `#/p/<repo>/s/handover/<event id>` | j16 (a handoff without those headings); batch1 (part 35) | NR each | holds the first line under each heading | j17:313, :356 |
| 75 | Read the handover (171; T32) | `read the handover`, the handover card | j16; batch1 | the reader's address of the handoff file, `#/p/<repo>/r/<path>` | the same | j17:313, :356 |
| 76 | What a step took: sessions, rounds, time (175; T26) | — | — | — | — | open point D2-20 |
| 77 | Steps with no record of their own (176; T28) | — | — | — | — | open point D2-22; rubric D2-18 |

## The case files (real on real)

`cases/d2/` holds the records part 2's checks run on; each names its sources (repository, path and the commit copied at, or the GitHub object and the day read, 3 December 2026), copied as part 1's were (README.md, "The case files"; full clones at Service-Desk ffbefc49, Model-Lab 32f1010, Personal-Org-Operating-Model ee16621, portfolio 7ca0159). Personal e-mail addresses anywhere in them, commit signature payloads included, read `redacted@invalid`.
- `S018-D2-history`: the last 60 commits on Service-Desk's main (J3, AC11, AC47, J14).
- `S018-D2-levels`: the same 60 commits with the files a phase, milestone and sprint are read from on that main (the plans P-003 and P-005, docs/sprints/*, status/*.toml, specs S-009 and S-014), so that AC47's levels have something to count inside (C2-A); round 3 adds intake/later-work.md at ffbefc49 (AC55 row 18). 55 of its 60 commits carry the `Outcome:` trailer (AC55 rows 1-9).
- `S018-D2-four-projects`: each connected project's main head commit, nothing waiting (AC9, AC14, AC16, AC54, J7, J13, J17); `feed_since` is the created_at of the alert route's last run read (desk-notify run 47013351241).
- `S018-D2-milestones`: commit c67094e4 (`Spec: S-014`) beside specs/S-014.md (`milestones: M4`) and the plan P-003 with its status file, and the owner's commit 1e177576 naming none (AC12).
- `S018-D2-sprint` (round 3): milestone M4's one sprint, as P-003's plan names it (` · sprints: PR #465`): the pull request as GitHub gives it (read 3 December 2026), its 14 commits, its merge commit on main, the plan, specs/S-014.md (`milestones: M4`) and status/P-003.toml at ffbefc49. The only real sprint on the desk's main: docs/sprints/ holds the template's files, unfilled (AC47's sprint rows, AC55 rows 34-36).
- `S018-D2-at-work`: a Chief of Staff session with a start and no end line, whose own commit f4800c27 adds questions/P-002-plan-place.md (AC51's reconstructed placement); three real runs given the statuses queued, in_progress and waiting (`altered`, open point D2-4); a finished governance run (J15, AC49).
- `S018-D2-J3-times`: event records handed to the screens, read by hand from reviews/89/reviewer.md and its adding commit cb5c81dc, with J1's values (the verdict's writer "the Orchestrator", its state passed/Passed; C2-I); two copies with their times taken away (`altered`), for J3's awkward cases.
- `S018-D2-session-batch1`: a real Chief of Staff session's lines (session_01QBwHGKTEFs33uZUc51nZ5x, as on Service-Desk's main) with SAMPLE values of batch 1's keys written on its real id, in the form fixed by Personal-Org-Operating-Model specs/S-040-batch1-forms.md (AC3) and checked on the desk's main by governance/checks/v3_checks.py:2633-2645 (SESSION_KEYS, SESSION_OPTIONAL, SNAPSHOT_KEYS, OUTLOOKS, MARKS) and :2704-2716; every sample value is listed in the case's `sample` field, and the lines pass that file's `session_line_problems` with no problem. Beside them the real handoffs …-p005-34.md and …-p005-35.md, whose headings Got done, You ruled, Still open and Next starts with are the model's fixed ones (C3-G; J17's "present" and "unreadable").
- `from-d3/`: six of part 3's J4 cases, byte for byte as on orch/P-005-S018-locked at d026d00d (cases/d3-j4/ last changed at 939f9bf3; still the same at fd20da60), each naming its own sources: S018-D3-J4-sd-2026-11-13, -sd-2026-11-17, -sd-2026-11-12-failure, -sd-main-pulls, -deploy-waiting and -po-q033-open. Never edited here. They give real waiting things of the kinds card, question, gate and deploy, and Holds-up lines (C2-C, C2-D, C2-F). Round 3 adds a seventh, S018-D3-J4-sd-2026-11-17-answered (two questions answered and gone from the list; J13's "a step no longer waiting", C2-Y). `po-q033-open` is Personal-Org-Operating-Model's tree at 2981b9d, a side-branch commit that was never a main tree (the case's own note; part 3's open point d3-5), where questions/Q-033 waits with no answer; d2-lib.mjs `waitingWorld` adds the other projects' heads from S018-D2-four-projects to it.
- Removed in round 2: `S018-D2-waiting` (Q-035). Q-035 and its answer came in the same first-parent commit, f04aec9, so it never waited on a main branch (C2-B); as J4 (line 421) and part 3's cases show, no owner question waits on the four main branches today, so a real waiting question is taken from a real tree that was never a main (part 3's q033, open point d3-5) instead of marking Q-035 `altered`.
Part 2 also runs part 1's cases (cases/j1, cases/j16) through the `view` kind, unchanged.

## Every criterion and join of part 2, and its check

| Criterion or join (spec line) | Check (file:line), or rubric line |
|---|---|
| AC9 (152) | d2-ac9-14-16-54-home.test.mjs:23; d2-j3-screens.test.mjs:98, :103 (list oldest first, ending at Now, At work now, Ahead); rubric D2-1 |
| AC10 (153) | d2-j13-addresses.test.mjs:63 (reload keeps the place), :98 (typed words stay on their device), :121 (across each read); rubric D2-2 |
| AC11 (154) | d2-ac11-paging.test.mjs:21 (folds opened), :34; rubric D2-3 |
| AC12 (155) | d2-ac12-13-53-56-words.test.mjs:16 (milestone row and its grey code), :41 (Holds up on home and Needs you: the stop card's M6, M7, M8 from its own record, a gate's phase, J4's milestones or "not recorded"); rubric D2-4 |
| AC13 (156) | d2-ac12-13-53-56-words.test.mjs:80, :96; d2-j17-not-recorded.test.mjs:220; rubric D2-5 |
| AC14 (157) | d2-ac9-14-16-54-home.test.mjs:28, :36, :48; rubric D2-6 |
| AC15 (158) | d2-j7-outside-check.test.mjs:23, :38 (above what waits), :56, :70, :79; rubric D2-7 |
| AC16 (159) | d2-ac9-14-16-54-home.test.mjs:61, :111 (with waiting steps); d2-j15-at-work.test.mjs:77; rubric D2-8 |
| AC17 (160) | rubric D2-9 only (widths, contrast, 44 px, font need a browser) |
| AC47 (161) | d2-ac47-numbers.test.mjs:27, :43, :62, :82, :118 (the levels, an event inside the row that holds it), :171 (the order things started); d2-j3-screens.test.mjs:98 (each event row carries its event's number); rubric D2-10 |
| AC48 (162) | d2-j13-addresses.test.mjs:38, :63, :72, :78, :89; rubric D2-11 |
| AC49 (163) | d2-j15-at-work.test.mjs:17, :35, :53, :86, :99; rubric D2-12 |
| AC50 (164) | d2-j14-last-look.test.mjs:33, :54, :65, :77; d2-j17-not-recorded.test.mjs:80 (the bell's entries); rubric D2-13 |
| AC51 (165) | d2-j3-screens.test.mjs:134 (placed, reconstructed), :148 (not placed); d2-j17-not-recorded.test.mjs:313, :356; part 1's s018-j16-sessions.test.mjs; rubric D2-14 |
| AC52 (166) | d2-j17-not-recorded.test.mjs:129, :176; d2-ac9-14-16-54-home.test.mjs:61 (About's Next); rubric D2-15 |
| AC53 (167) | d2-ac12-13-53-56-words.test.mjs:116, :129, :155 (each waiting kind and name against J4, at every place, a handover among them); rubric D2-16 |
| AC54 (168) | d2-ac9-14-16-54-home.test.mjs:36, :78, :99; rubric D2-17 |
| AC55 (169-177) | the table "AC55's places": d2-j17-not-recorded.test.mjs:80, :129, :176, :220, :239, :249, :266, :313, :356, :413, :440 (skipped: D2-1, D2-15); d2-ac47-numbers.test.mjs:171; rubric D2-18 |
| AC56 (178) | d2-ac12-13-53-56-words.test.mjs:216; rubric D2-19 |
| J3 (420), `join-test: S-018/J3` | d2-j3-screens.test.mjs:98, :103 (part 1's 23 J1 cases), :106 (awkward cases), :134, :148 |
| J7 (424), `join-test: S-018/J7` | d2-j7-outside-check.test.mjs:23 (stopped), :38 (stopped, with waiting), :56 (unknown), :70 (up, late), :79 |
| J13 (430), `join-test: S-018/J13` | d2-j13-addresses.test.mjs:24, :32, :38, :44, :50, :57, :63, :72, :78, :89, :98, :110, :121, :134 (about, sessions, milestone, handover sheets), :150 (a step no longer waiting) |
| J14 (431), `join-test: S-018/J14` | d2-j14-last-look.test.mjs:33, :54, :65, :77, :86 |
| J15 (432), `join-test: S-018/J15` | d2-j15-at-work.test.mjs:17, :35, :44, :53, :77, :86, :99 (a waiting deploy run, also J4's deploy) |
| J17 (434), `join-test: S-018/J17` | d2-j17-not-recorded.test.mjs:80, :129, :176, :220, :239, :249, :266 (missing), :313 (missing), :356 (present), :413 (unreadable), :440 (skipped) |

## Where this departs from part 1's form, and why
- Part 2's cases are records only; the place, the device and the feed are set by each test, since one set of records is drawn at many places (`view` cases are built at run time from the case file).
- Shared helpers part 2 needs are in d2-lib.mjs, beside s018-lib.mjs, which part 2 does not change.

## Open points (for the Critic, the Reviewer and the Orchestrator; not resolved here)

- **D2-1. J17's "present" and "unreadable" for the records whose form is fixed nowhere yet.** J17 (line 434) asks for sample records "in the form the test names", and says "No field name is assumed before the batch is in force". Fixed today, and checked present: batch 1's session keys and snapshot (Personal-Org-Operating-Model specs/S-040-batch1-forms.md AC3, on the desk's main since cb03ee60, governance/checks/v3_checks.py:2633-2645), the handoff's headings and T11's commit trailer `Outcome: <one plain sentence>` with the subject as the plain title (the model's 3.8 text, OPERATING_MODEL.md "Plain titles and outcomes", and Service-Desk AGENTS.md "Titles, outcomes and purposes", on its main since cb03ee60). Round 2 named the trailer among the unfixed forms; that was wrong, and round 3 checks it on 55 real commits (AC55 rows 1-9). The plan's and the question's forms are fixed too (S-040 AC1, AC2), with no sample here (D2-15). Still fixed nowhere: the dispatch log's `outcome`, `state_line` (T17's where it stands) and `started_by` (T3); the card's block copied from the return for a card stub, a gate case's ask and a stop card (T21, T13, T23, T24 for cards other than a question); T19's `waits-on-owner`; a session's part in a project (T32: S-040 gives `project` but no part); and the whole of batch 2 (A1-A4, T2, T10, T16's sprint branch, T22, T25, T26's cost, T27, T29, T34). The search: `git grep -n -E "state_line|started_by|waits-on-owner" main` in each of the four clones (src/, tests/desk/, docs/handover/ and docs/reports/ left out) finds them only in Personal-Org-Operating-Model's OPERATING_MODEL.md:379 ("Pipeline and checks, by their own specs"), CHANGELOG.md:17, docs/LEDGER.md:2358, docs/proposals/3.8-batch-1.md:23, :34, :56, :67, two review records, and specs/S-040-batch1-forms.md:84 ("out of scope: the pipeline's own fields … their own spec"). Their "present" and "unreadable" stay a skipped test (d2-j17-not-recorded.test.mjs:440) until those specs fix them; "missing" is checked on real records (the table "AC55's places"). This stays an open point for the Chief of Staff to take to the owner.
- **D2-2. Entry points and the address of a project.** As part 1's open point 1: the spec names no entry point for the screens, so the `view` kind is the narrowest form that carries what the joins hand the screens and the words the criteria quote. J13 gives `#/p/<repo>` without saying whether `<repo>` is percent-encoded or whether it is J1's `project` value (`<repo>`, which part 1's cases give as `<owner>/<repo>`); the checks use J1's `project`, percent-encoded. J13 says `<id>` is "J4's" for a sheet; for `about`, `sessions` and `milestone` sheets no id is defined, and the checks use the project, the session id and the milestone's model id (M4). The `do` taps (`load earlier`, `mark as seen`, `reload`, `open <address>`) are the checks' own names for the owner's actions.
- **D2-3. No outside check exists (J7).** Which check, its period and grace are chosen in Design (plan line 184). The J7 object handed in the tests is J7's own form with a real time (the alert route's last run's start); its `feed` name is the workflow's. Whether the outside check sends the owner a notice is not checkable by the desk's tests (rubric D2-7 checks that the desk sends none).
- **D2-4. No run was at work when read.** On 3 December 2026 no Service-Desk run was queued, in progress or waiting; the J15 case gives three real runs those statuses (`altered`, with what each was). A run "waiting for the owner's deploy review → also a J4 `deploy` entry" (J15) is part 3's J4 and is not checked here.
- **D2-5. J14's count, read so.** "Rolled-up events counted in the step they roll into" is read as: a new rolled-up event makes its step count once, whether or not the step itself is new; a step and its rolled-up events count once together. "Waiting steps left out" is read as events with `waits_on_owner` true. A different reading of either changes d2-j14-last-look.test.mjs:33's expected count only where a project's records hold rolled-up or waiting events after the last look.
- **D2-6. "Can't read since <time>".** AC16 does not say whether <time> is the last good read or the first failed one; the check accepts either (the case gives the last good read and the last failed read).
- **D2-7. AC53 against J4.** Part 2 runs part 3's `waiting-list` kind on part 3's own cases (cases/d2/from-d3/) and on S018-D2-session-batch1, and compares J4's `kind` and `name` for each entry with each place's `waiting` (d2-ac12-13-53-56-words.test.mjs:155). The kinds card, question, gate, deploy and handover are required; the handover is S018-D2-session-batch1's (its end line flags a handover with a reason and names the handover written, and no later session starts from it, so by AC59, line 193, J4 lists it as `handover`, "Start the next session"; C2-R). A pull request's sample waits on part 3's open point d3-7 (C2-AD); rubric D2-16 holds it meanwhile.
- **D2-8. A record's own words against the card map's names.** AC55 has the desk show a record's own subject as its title until the batch 1 record for T11 exists, and real subjects say "plan review", "Definer", "orchestrator" (for example Personal-Org-Operating-Model ec7245cd, "S-042: plan review round 3 …"). AC53 says the desk never calls a spec review a plan review. The checks read AC53 as binding the desk's own words, and leave out each event's title and record row titles before checking (d2-lib.mjs `deskWords`); the rubric line D2-16 says so.
- **D2-9. AC11's page size.** The spec gives none. The check holds only that 60 events are not all drawn on opening and that earlier pages reach the first record. A Builder whose first page holds 60 or more events fails it; if the Critic reads "never all at once" as allowing that for a short history, the check is too strict.
- **D2-10. A session start's place.** J1 gives a session start event a `project`; AC51 places a session in a project's list only where its own commits touch that project's piece of work. J3's check lets a session start or handover event be absent from its project's list, never drawn twice; AC51's checks hold both sides on real records (d2-j3-screens.test.mjs:134: f4800c27 touches questions/P-002-plan-place.md, so the session is a row marked reconstructed; :148: a session whose only commit touches its own lines has no row). "Touches a piece of work" is read as a commit changing a file named for a P-, S- or Q- id; the spec names no finer rule.
- **D2-11. Not checked by code.** AC17 (widths, contrast, control size, font) needs a browser and is a rubric line only. AC15's "the desk sends no notice of its own" is the sender's (part 3's J5) and the rubric's. AC50's bell sheet layout (groups, two lines, one line for what waits) and AC52's summary line from a status file are rubric only: no real record set here holds a status file the reader is known to read for the phase.
- **D2-12. Folds (C2-J).** AC11 has phases folded unless opened, and no tap for that was named; round 2 adds the `"open folds"` tap. Before it, `rows` holds the rows a folded list draws; the whole-list checks (J3, AC47, AC11's paging) open the folds first.
- **D2-13. AC56's strings are a sample (C2-M).** The mockup marks its examples in its words and layout, not in any form a test can read, so the list cannot be derived from it; the check names 24 of the mockup's strings by line (lower-case "an example" taken out, since real records hold it), and rubric D2-19 holds the rest.
- **D2-14. AC14's age (C2-P).** "Age unknown" and the newest record's age on home's rows stay rubric only (D2-6): AC14 gives no form for the age (minutes, hours, "2 h"), so a test would assume one.
- **D2-15. The plan's and the question's fixed forms, present: not written.** S-040 AC1 and AC2 fix a plan's `name:` and `purpose:` lines, its plan-ahead lines (`- delivers:`, `- start:`, `- finish:`, `- needs:`, `- done when:`, `- next:`), `## Not milestones yet`, and a question's `## In plain words` block, option parts and recommendation parts; no plan or question on any main uses them yet. Their places (AC55 rows 10-13, 18, 25-33, 42-53) are checked "missing" on real plans and questions; their "present" samples are not written in part 2, as round 2's Critic accepted, so a build that reads them wrongly once they appear is caught by the rubric (D2-18) only.
- **D2-16. Which snapshot entry and which handoff line.** A handover's sheet draws its sections from the handoff file and its outlook and marks from the end line's snapshot; the spec does not say which line of a section is its headline, nor which snapshot entry a handover with several projects shows. The checks take the first non-empty line under each heading and the snapshot entry for the session's project; a different, equally faithful choice would fail them.
- **D2-17. An event no sprint holds (C2-T).** AC47 numbers an event inside its sprint (2.2.2.10) and says each level is counted inside the one above; it does not say where an event outside any sprint is counted. The check takes an event row's number as the number of the row that holds it plus one part, at whatever depth (inside its sprint, its milestone or its phase), so both readings pass; a fake that numbers such events inside their milestone passes every d2 check. A sprint row is required only on S018-D2-sprint (M4's sprint, PR #465, as its plan names it): S018-D2-levels' sprint files are the template's, unfilled, so nothing there ties an event to a sprint. A spec gap for the owner.
- **D2-18. The bell and what waits.** AC50 has the bell's sheet give one line for what waits and send the owner to Needs you; AC53 lists the bell's sheet among the places a waiting thing's kind and name are drawn. The check compares a bell entry's kind and name with J4's only where the bell draws one, and requires none.
- **D2-19. T18 on a repository with status files.** The model's 3.8 text: "Every repository a desk shows keeps `status/<item>.toml` in the shared form, or `status/README.md` whose first line is `plan: <path>`". Service-Desk keeps status/*.toml written by its Orchestrator (S-012), but no text says whether that is "the shared form", and its status/README.md does not open with `plan:`. So the phase pill, Ahead and PhaseSeries are checked only where no plan and no status file exist (S018-D2-four-projects); on Service-Desk's own records their words are the rubric's (D2-15, D2-18).
- **D2-20. What a step took (T26) and More's usage once recorded.** AC55 has the desk work out a step's sessions, rounds and time from the dispatch log now, but gives no rule for counting them (which lines are one step, what a round is), so they are rubric only; the step's cost is checked "not recorded" (row 56). More's Usage once T9 and S2 exist (a total over sessions? per project?) has no form in the spec; it is checked "not recorded" on records with no session (row 24).
- **D2-21. Records on working branches (T27).** "The records the desk cannot read on working branches: not shown." Which records the desk cannot read there is the desk's (its read key), not a record's, so no case can hold one; rubric D2-18.
- **D2-22. Steps with no record of their own (T28).** None of the thirteen kinds line 176 names has a record of its own, and such a step "appears only where another record shows it happened", which no record in these cases does for any of them; rubric D2-18.
- **D2-23. Part 1's T11 check against the trailer (a cross-part note).** Part 1's s018-ac1-8-event-record.test.mjs:37 holds that `plain_title` and `outcome` are "not recorded" in every case ("none in any case"), but part 1's own S018-J1-check and its J2 run cases hold agent commits with the `Outcome:` trailer, T11's record in the model's 3.8 text. Part 2 expects that trailer as the event's `outcome` (AC55 row 9). The two cannot both pass; part 2 does not change part 1's file. For the Chief of Staff to route to part 1's author.

