# S-018 locked checks, part 2: the timeline (D2; M7)

Written by the Check author from specs/S-018.md (frozen 3 December 2026, c9357591; read on item/P-005 at ec329466) before any work exists, for the Builder and the Reviewer. Locked: never edited once committed; a new spec supersedes them. Part 2 holds AC9 to AC17 and AC47 to AC56, and the joins J3, J7, J13, J14, J15 and J17. It extends part 1's adapter contract (README.md, "The adapter contract") and changes nothing in it: it adds one case kind, `view`, and two optional fields of a `read` case's `projects[]` entries. Its rubric lines are checks/S-018/review-rubric-d2.md, D2-1 to D2-19.

## How to run

As part 1 says (README.md, "How to run"): `node --test tests/acceptance/S-018/` runs every part's files, the d2- ones among them. Until the Builder's adapter exists, every d2 check fails with part 1's message, `does not exist yet: the S-018 adapter tests/desk/S-018/adapter.mjs is not there yet`; one is skipped (J17's "present" and "unreadable", open point D2-1).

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

Each field is tied to its line: `address`, `screen`, `project`, `sheet`, `reader`, `not_found`, `centre` to J13 (line 430) and AC48; `rows` to J3 (line 420: icon by `kind`, word by `state`, the writer, the marks, the title by `plain_title` or else `title`, the number, a rolled-up line by `rolls_into`); `at_work` to J15 (line 432); `bell` and `last_look` to J14 (line 431); `records`, `session_tag`, `session` to AC13; `waiting` to AC53; `text`, `codes`, `controls`, `html` to the words the criteria quote (AC14 to AC16, AC50, AC53 to AC56). A project's address is `#/p/` and its J1 `project` value percent-encoded; the checks build every address from the events the reader gives (open point D2-2).

## The case files (real on real)

`cases/d2/` holds the records part 2's checks run on; each names its sources (repository, path and the commit copied at, or the GitHub object and the day read, 3 December 2026), copied as part 1's were (README.md, "The case files"; full clones at Service-Desk ffbefc49, Model-Lab 32f1010, Personal-Org-Operating-Model ee16621, portfolio 7ca0159). Personal e-mail addresses anywhere in them, commit signature payloads included, read `redacted@invalid`.
- `S018-D2-history`: the last 60 commits on Service-Desk's main (J3, AC11, AC47, J14).
- `S018-D2-four-projects`: each connected project's main head commit, nothing waiting (AC9, AC14, AC16, AC54, J7, J13, J17); `feed_since` is the created_at of the alert route's last run read (desk-notify run 47013351241).
- `S018-D2-milestones`: commit c67094e4 (`Spec: S-014`) beside specs/S-014.md (`milestones: M4`), and the owner's commit 1e177576 naming none (AC12).
- `S018-D2-waiting`: Personal-Org-Operating-Model's questions/Q-035-approve-s042.md, an owner question with no answer (AC53, AC54).
- `S018-D2-at-work`: a Chief of Staff session with a start and no end line; three real runs given the statuses queued, in_progress and waiting (`altered`, open point D2-4); a finished governance run (J15, AC49).
- `S018-D2-J3-times`: event records handed to the screens, read by hand from reviews/89/reviewer.md and its adding commit cb5c81dc; two copies with their times taken away (`altered`), for J3's awkward cases.
Part 2 also runs part 1's cases (cases/j1, cases/j16) through the `view` kind, unchanged.

## Every criterion and join of part 2, and its check

| Criterion or join (spec line) | Check (file:line), or rubric line |
|---|---|
| AC9 (152) | d2-ac9-14-16-54-home.test.mjs:22; d2-j3-screens.test.mjs:97, :102 (list oldest first, ending at Now, At work now, Ahead); rubric D2-1 |
| AC10 (153) | d2-j13-addresses.test.mjs:63 (reload keeps the place); rubric D2-2 |
| AC11 (154) | d2-ac11-paging.test.mjs:21, :33; rubric D2-3 |
| AC12 (155) | d2-ac12-13-53-56-words.test.mjs:13; rubric D2-4 |
| AC13 (156) | d2-ac12-13-53-56-words.test.mjs:27, :43; d2-j17-not-recorded.test.mjs:52; rubric D2-5 |
| AC14 (157) | d2-ac9-14-16-54-home.test.mjs:27, :35, :47; rubric D2-6 |
| AC15 (158) | d2-j7-outside-check.test.mjs:23, :40, :53, :62; rubric D2-7 |
| AC16 (159) | d2-ac9-14-16-54-home.test.mjs:60; d2-j15-at-work.test.mjs:69; rubric D2-8 |
| AC17 (160) | rubric D2-9 only (widths, contrast, 44 px, font need a browser) |
| AC47 (161) | d2-ac47-numbers.test.mjs:17, :31, :50, :70; d2-j3-screens.test.mjs:97 (each event row carries its event's number); rubric D2-10 |
| AC48 (162) | d2-j13-addresses.test.mjs:38, :63, :72, :78, :89; rubric D2-11 |
| AC49 (163) | d2-j15-at-work.test.mjs:17, :35, :53; rubric D2-12 |
| AC50 (164) | d2-j14-last-look.test.mjs:33, :54, :65, :77; rubric D2-13 |
| AC51 (165) | d2-j3-screens.test.mjs:130; d2-j17-not-recorded.test.mjs:41; part 1's s018-j16-sessions.test.mjs; rubric D2-14 |
| AC52 (166) | d2-j17-not-recorded.test.mjs:31; d2-ac9-14-16-54-home.test.mjs:60 (About's Next); rubric D2-15 |
| AC53 (167) | d2-ac12-13-53-56-words.test.mjs:63, :76, :92; rubric D2-16 |
| AC54 (168) | d2-ac9-14-16-54-home.test.mjs:35, :77, :88; rubric D2-17 |
| AC55 (169-177) | d2-j17-not-recorded.test.mjs:16, :31, :41, :52, :63, :68 (skipped); rubric D2-18 |
| AC56 (178) | d2-ac12-13-53-56-words.test.mjs:124; rubric D2-19 |
| J3 (420), `join-test: S-018/J3` | d2-j3-screens.test.mjs:97, :102 (part 1's 23 J1 cases), :105 (awkward cases) |
| J7 (424), `join-test: S-018/J7` | d2-j7-outside-check.test.mjs:23 (stopped), :40 (unknown), :53 (up, late), :62 |
| J13 (430), `join-test: S-018/J13` | d2-j13-addresses.test.mjs:24, :32, :38, :44, :50, :57, :63, :72, :78, :89, :98 |
| J14 (431), `join-test: S-018/J14` | d2-j14-last-look.test.mjs:33, :54, :65, :77, :86 |
| J15 (432), `join-test: S-018/J15` | d2-j15-at-work.test.mjs:17, :35, :44, :53, :69, :78 |
| J17 (434), `join-test: S-018/J17` | d2-j17-not-recorded.test.mjs:16, :31, :41, :52, :63, :68 (skipped: D2-1) |

## Where this departs from part 1's form, and why
- Part 2's cases are records only; the place, the device and the feed are set by each test, since one set of records is drawn at many places (`view` cases are built at run time from the case file).
- Shared helpers part 2 needs are in d2-lib.mjs, beside s018-lib.mjs, which part 2 does not change.

## Open points (for the Critic, the Reviewer and the Orchestrator; not resolved here)

- **D2-1. J17's "present" and "unreadable" cases cannot be written yet.** J17 (line 434) asks for a test that "hands the desk sample records with each AC55 record missing, present, and present but unreadable, in the form the test names", and in the same line says "No field name is assumed before the batch is in force; the Builder takes them from the batch's records when it lands". AC55's last paragraph (line 177) asks the same. No batch 1 or batch 2 record exists, so a "present" form would be an assumed one. Meanwhile: "missing" is checked on real records (every place's "not recorded" or the design's words); "present" and "unreadable" are a skipped test (d2-j17-not-recorded.test.mjs:68), to be written with the batch. This makes half of J17's test, and AC55's "then sample records holding each", impossible to check now.
- **D2-2. Entry points and the address of a project.** As part 1's open point 1: the spec names no entry point for the screens, so the `view` kind is the narrowest form that carries what the joins hand the screens and the words the criteria quote. J13 gives `#/p/<repo>` without saying whether `<repo>` is percent-encoded or whether it is J1's `project` value (`<repo>`, which part 1's cases give as `<owner>/<repo>`); the checks use J1's `project`, percent-encoded. J13 says `<id>` is "J4's" for a sheet; for `about` and `sessions` sheets no id is defined, and the checks use the project and the session id. The `do` taps (`load earlier`, `mark as seen`, `reload`, `open <address>`) are the checks' own names for the owner's actions.
- **D2-3. No outside check exists (J7).** Which check, its period and grace are chosen in Design (plan line 184). The J7 object handed in the tests is J7's own form with a real time (the alert route's last run's start); its `feed` name is the workflow's. Whether the outside check sends the owner a notice is not checkable by the desk's tests (rubric D2-7 checks that the desk sends none).
- **D2-4. No run was at work when read.** On 3 December 2026 no Service-Desk run was queued, in progress or waiting; the J15 case gives three real runs those statuses (`altered`, with what each was). A run "waiting for the owner's deploy review → also a J4 `deploy` entry" (J15) is part 3's J4 and is not checked here.
- **D2-5. J14's count, read so.** "Rolled-up events counted in the step they roll into" is read as: a new rolled-up event makes its step count once, whether or not the step itself is new; a step and its rolled-up events count once together. "Waiting steps left out" is read as events with `waits_on_owner` true. A different reading of either changes d2-j14-last-look.test.mjs:33's expected count only where a project's records hold rolled-up or waiting events after the last look.
- **D2-6. "Can't read since <time>".** AC16 does not say whether <time> is the last good read or the first failed one; the check accepts either (the case gives the last good read and the last failed read).
- **D2-7. AC53 against J4.** AC53's test is to compare J4's `kind` and `name` with each screen's. J4 is part 3's join; part 2 compares the names each place draws (`waiting`) with each other and with the wait sheet. Part 3's J4 output is to be compared with `waiting` by a later check, or by part 3 extending this.
- **D2-8. A record's own words against the card map's names.** AC55 has the desk show a record's own subject as its title until the batch 1 record for T11 exists, and real subjects say "plan review", "Definer", "orchestrator" (for example Personal-Org-Operating-Model ec7245cd, "S-042: plan review round 3 …"). AC53 says the desk never calls a spec review a plan review. The checks read AC53 as binding the desk's own words, and leave out each event's title and record row titles before checking (d2-lib.mjs `deskWords`); the rubric line D2-16 says so.
- **D2-9. AC11's page size.** The spec gives none. The check holds only that 60 events are not all drawn on opening and that earlier pages reach the first record. A Builder whose first page holds 60 or more events fails it; if the Critic reads "never all at once" as allowing that for a short history, the check is too strict.
- **D2-10. A session start's place.** J1 gives a session start event a `project`; AC51 places a session in a project's list only where its own commits touch that project's piece of work. The J3 check therefore lets a session start or handover event be absent from its project's list (never drawn twice), and the AC51 check fails a session item that is not marked reconstructed.
- **D2-11. Not checked by code.** AC17 (widths, contrast, control size, font) needs a browser and is a rubric line only. AC15's "the desk sends no notice of its own" is the sender's (part 3's J5) and the rubric's. AC50's bell sheet layout (groups, two lines, one line for what waits) and AC52's summary line from a status file are rubric only: no real record set here holds a status file the reader is known to read for the phase.
