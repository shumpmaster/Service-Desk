# S-018 locked checks, part 1: the runner, the adapter contract, the event record and M6

Written by the Check author from specs/S-018.md (frozen 3 December 2026, c9357591; read on item/P-005 at ec329466) before any work exists, for the Builder and the Reviewer. Locked: never edited once committed; a new spec supersedes them. Part 1 holds AC1 to AC8, AC46 and AC61, and the joins J1 (with its two named tests, J1-rows and J1-census), J2, J8, J11 and J16. Parts 2 (`d2-` files) and 3 (`d3-` files) extend the adapter contract below and never change it.

Parts 2 and 3 state their additions to the contract, their cases, their criterion and join tables and their open points beside this file, in d2-README.md and d3-README.md.

## How to run

From the repository root, with Node 22 and nothing installed:

    node --test tests/acceptance/S-018/        # S-018's checks (package.json here points to run.cjs)
    node --test tests/acceptance/              # every locked check (tests/acceptance/run-all.cjs)

Until the Builder's adapter exists, every check that runs the code fails with `does not exist yet: the S-018 adapter tests/desk/S-018/adapter.mjs is not there yet`, and AC46's with `does not exist yet: docs/handover/experiments/P-005-E2-result.md is not in this checkout` where the checkout does not hold E2's result. The checks that read only records run now: J1-rows, J11, J8's field list, AC46's table and AC61 (open point 8 on AC61's needs).

## The adapter contract

The spec fixes no entry point for the reader (open point 1). The Builder supplies one adapter, inside the areas touched (tests/desk/**):

    node tests/desk/S-018/adapter.mjs <case file> <output file>        (run from the repository root)

It reads the case file (UTF-8 JSON), runs the desk's own code on it (the event reader in the desk's shared card-making code, J1's mechanism line 5) with no network, writes the output file `{ "case": "<the case's id>", "result": { … } }` and exits 0. It must not read anything but the case file and the desk's code. Each case has a `kind`; the result's fields are set by that kind. Part 1 fixes two kinds:

**`read`** (J1 lines 265-266, J16 line 433). "The reader is handed, per connected project, the records a read got, keyed by GitHub object id or by path at a commit, and which it did not get." The case:

    { "case": "<id>", "kind": "read", "now": "<RFC 3339: the moment of the read>",
      "projects": [ {
        "project": "<owner/repo>",
        "main": "<sha of the main branch read>",
        "files": { "<path>": "<text of the file on main at that sha>" },      a path not listed is not on main
        "commits": [ <GitHub commit object, GET /repos/{o}/{r}/commits/{sha}> ],   for each file at least the commit that
                                                                                    added it and the last that changed it
        "branches": [ <GET /branches/{name}> ], "branch_commits": { "<name>": [ <commit, GET /compare/main...{name}> ] },
        "pulls": [ <GET /pulls/{n}> ], "pull_commits": { "<n>": [ <GET /pulls/{n}/commits> ] }, "reviews": { "<n>": [ <GET /pulls/{n}/reviews> ] },
        "runs": [ <GET /actions/runs/{id}, or …/attempts/{k}> ], "approvals": { "<run id>": [ <GET /actions/runs/{id}/approvals> ] },
        "statuses": { "<sha>": [ <GET /commits/{sha}/statuses> ] },
        "deployments": [ <GET /deployments/{id}> ], "deployment_statuses": { "<id>": [ <GET /deployments/{id}/statuses> ] },
        "not_got": [ { "key": "<object or path>", "status": <HTTP status> } ]   records the read asked for and did not get
      } ],
      … "about", "spec", "sources", "expect", "expect_sessions", "altered": the checks' own, never read by the adapter }

GitHub's objects are as GitHub's REST API gives them, with two changes only: the `repository`, `head_repository`, `base.repo`, `head.repo` and `_links` objects GitHub nests are left out, and personal e-mail addresses read `redacted@invalid` (agent addresses `<id>@agents.invalid` and GitHub's noreply addresses are kept). A commit's `files` keeps `filename` and `status` (its `patch` is left out).

The result: `{ "events": [ <J1 event record> … ], "sessions": [ <J16 session object> … ] }`.
- `events`: every event the reader hands on for these records, each exactly in J1's form (line 266; every field present, of its type): `id`, `project`, `kind`, `kind_name`, `title`, `plain_title`, `outcome`, `state`, `state_word`, `who`, `on_behalf_of`, `writer`, `occurred_at`, `recorded_at`, `offset_known`, `piece`, `milestones`, `session`, `number`, `source`, `links`, `reconstructed`, `supported_by`, `kept`, `waits_on_owner`, `follows`, `rolls_into`. `source` (and each entry of `links` and `supported_by`) is a GitHub URL (`https://github.com/…`) or `<path>@<sha>`; a path may carry `:<line>` or `#<part>` before the `@` to name a line or part. `who`, `on_behalf_of` are a login or a role (the owner is `shumpmaster`, or `owner`/`the owner`; roles are compared without case, a leading "the " or "agent ", and with `-`, `_` and spaces alike).
- `sessions` (J16 line 433): one object per session whose lines the case holds: `session`, `role`, `started_at`, `ended_at` (null while at work), `doing`, `name`, `projects`, `started_from`, `handover`, `handover_needed`, `context_share`, `tokens`, `helpers`.

**`colours`** (J2 line 419). Case `{ "case", "kind": "colours", "states": [ <J2 state> … ] }`; result `{ "colours": { "<state>": "<library token name>" } }`, the colour the desk draws that state in, by its name in docs/design/library/tokens.json (`status-ok…` green, `status-wait…` amber, `status-bad…` or `problem` red, `accent…` blue, any other token, such as `text-2`, grey). The spec fixes no entry point for the colour (open point 1).

**Extending it (parts 2 and 3).** A part adds a new `kind`, or new fields to a `read` case's `projects[]` entries or to its result, each tied to its join sheet's line. It never renames, retypes or removes a field above, and a field it adds to a `read` case must be optional, so part 1's case files stay valid.

## The case files (real on real)

`cases/j1/`, `cases/j2/`, `cases/j16/` and `cases/ac8/` hold the records the adapter is run on. Every case's `sources` names each record it holds: the repository and path and the commit it was copied at, or the GitHub object (its API path) and the day it was read (3 December 2026). Files were copied from full clones of the four repositories at their main branches (Service-Desk ffbefc49, Model-Lab 32f1010, Personal-Org-Operating-Model ee16621, portfolio 7ca0159), except AC8's dispatch log, copied at 47620865, the commit whose last line was the dispatch it tests. The case's `expect` list is the check: each entry selects events (`match`: `kind`, `project`, `source_path` (a path@sha source's path), `source_has` (a substring of `source` or `id`), `title_has`, `piece`, `time` (the same moment as `occurred_at` or `recorded_at`)), says how many there must be (`count`, default 1), and what fields they must hold (`fields`; `"@owner"` is the owner, `{ "role": r }` a role, `{ "instant": t }` the same moment as t, `"nonempty"` a non-empty list), each with the spec line that fixes it (`why`). J2's cases that carry `altered` are real objects given one value no object on the four repositories held when read (open point 4). No case is invented.

## Every criterion and join of part 1, and its check

| Criterion or join (spec line) | Check (file:line), or rubric line |
|---|---|
| AC1 (142) | s018-ac1-8-event-record.test.mjs:24, :37, :42; every J1 case's form check (s018-lib.mjs `eventFormErrors`); rubric R1 |
| AC2 (143) | s018-ac1-8-event-record.test.mjs:53, :62; rubric R2 |
| AC3 (144) | s018-ac1-8-event-record.test.mjs:73, :84; rubric R3 |
| AC4 (145) | s018-ac1-8-event-record.test.mjs:99; rubric R4 |
| AC5 (146) | s018-ac1-8-event-record.test.mjs:108, :122; s018-j2-states.test.mjs:33; rubric R5 |
| AC6 (147) | s018-ac1-8-event-record.test.mjs:129, :139, :145; rubric R6 |
| AC7 (148) | s018-ac1-8-event-record.test.mjs:155; s018-j8-copies.test.mjs:29 (skipped until copies are approved); rubric R7 |
| AC8 (149) | s018-ac1-8-event-record.test.mjs:166, :172 (cases/ac8: running at 1 h 56 min, stalled at 2 h 11 min); rubric R8 |
| AC46 (197-209) | s018-ac46-e2-coverage.test.mjs:39, :73, :94, :111 |
| AC61 (211), `join-test: S-018/J1-census` | s018-ac61-census.test.mjs:21, :27 (the spec's own script, run as written) |
| J1 (265-418), `join-test: S-018/J1` | s018-j1-events.test.mjs:13, :24 (23 cases in cases/j1, listed below) |
| J1's second test, `join-test: S-018/J1-rows` (418) | s018-j1-rows.test.mjs:51, :67 |
| J2 (419), `join-test: S-018/J2` | s018-j2-states.test.mjs:17, :26 (17 cases in cases/j2), :33 |
| J8 (425), `join-test: S-018/J8` | s018-j8-copies.test.mjs:20, :29 (skipped: open point 6) |
| J11 (428), `join-test: S-018/J11` | s018-j11-experiments.test.mjs:26, :32, :42, :47, :52, :58, :63, :68, :73 |
| J16 (433), `join-test: S-018/J16` | s018-j16-sessions.test.mjs:13 (3 cases in cases/j16), :32 |

J1's cases (cases/j1/), each with the J1 line it holds: a commit by an agent and one by the owner (line 399; AC3; offset, line 412); a pull request whose head commit names an agent (#483) and one whose head commit is the owner's (#44) (line 400, 408); a branch (line 398); checks on an agent's commit and on the owner's (line 401); merges with `Merged-By: orchestrator` (1ff7837f), `Merged-By: chief-of-staff` (f22a17d2), none and no trailer (ffbefc49), and none with an agent's trailer (6be4297b) (line 403); a deploy with an approval record and one without (line 404); a re-run (line 411); pull-request verdict files with the verdict on line 3 and line 101, and a `_` file (line 267 (i)); a spec review with its `design_id` (line 267 (ii)); a gate view with its rounds beside an answer record named for its gate (line 267 (vi), (xii)); a gate card and ruling, a dor-fail card with a `Proxy:` answer and the log lines that raised it, a ruling with no card, a stop card and answer (line 405; "Who decided" (a); (viii)(a); (xvi)); research questions with no request in two projects ((xv)); Model-Lab's gate ruled as a question ((xii); "Who decided" (c)); ledger rulings by the owner and by a delegate in a project with no decisions/ folder, and a ledger beside decisions/questions/ ("Who decided" (d); (xx)(f)); a session's lines and a handover (line 267).

## Where this departs from S-009's form, and why
- The adapter is a reader of records, not of S-009's case form: J1 hands the reader GitHub's objects and files, so the case holds those objects as GitHub gives them.
- Expectations sit in each case file beside the records they are about, so a case and what it must give are read together; the tests apply them.
- tests/acceptance/S-018/package.json and run.cjs are added so that `node --test tests/acceptance/S-018/` (the brief's command) runs S-018's files; tests/acceptance/package.json and run-all.cjs are S-009's, as on main.

## Open points (for the Critic, the Reviewer and the Orchestrator; not resolved here)

1. **Entry points.** The spec names no entry point for the event reader, its handed-over form of a read, or the colour of a state. The checks use the narrowest form the join sheets allow: one adapter in tests/desk/** (inside the areas touched), whose `read` case holds GitHub's objects and the main branch's files and whose result is J1's list and J16's list; and a `colours` kind for J2's colour. Meanwhile every code check goes through that adapter.
2. **Matching an event to its record.** J1 fixes `source` as "<GitHub URL, or path@sha>" but not which URL (a run's `html_url`, a deployment's, a commit's) or how a line or part of a file is named. The checks find an event by its `source` (a path, or a substring such as a run id or `/pull/483`), its `kind`, its moment, its piece of work, or, for ledger entries, its `title` holding the entry's id (`L-0004`). A reader whose `source` names the record another way fails these matches; the Reviewer should then judge whether the record is still named (AC1).
3. **J1's test, coverage.** Line 418 lists far more cases than part 1 holds. Locked here: every kind and session item; each "Who acted" line that sets a value with real records; "Who decided" (a), (c) and (d); rules (i), (ii), (vi), (viii)(a) (one log layout), (xii), (xv), (xvi), (xx)(f); the re-run and offset awkward cases. Not yet written (undone; for a further Check-author pass before lock, or a later spec): (iii) experiment-check directories; (iv)'s numbering and its seven layouts; (v) cold readings; (vii); (viii)(a)'s other two layouts and (viii)(b) to (d); (ix)(a) to (h); (x); (xi); (xiii); (xiv); (xvii); (xviii); (xix); (xx)(a) to (e); "Who decided" (b); the awkward cases of a deleted object, two `card` entries, an unknown form and a headless `gha-` session.
4. **Records that do not exist.** Read on 3 December 2026 at the four main branches: no pull-request verdict file is malformed or has no `Verdict:` line (review_check.py's `parse_verdict` reads every one as PASS or FAIL), so `unknown` is checked on a gate view; no record holds a time written `-00:00`; no merge on any main branch carries `Merged-By: chief-of-staff` (f22a17d2, used here, is reachable from item/P-005); every pull request read names an agent by its head commit or its body's session link, so "a pull request with none" is not checked; no workflow run is past retention; and no run or status holds `queued`, `requested`, `pending` (run), `in_progress`, `timed_out`, `startup_failure`, `neutral`, `stale`, `action_required`, or a status `failure` or `error`. J2's cases for those values are real objects given the value, marked `altered`. A deployment's `waiting` (`waiting on you` only when the owner is a required reviewer) has no case: telling it needs the environment's protection rules, which J1 does not list among the records.
5. **A fact the spec relies on reads otherwise.** J1 line 404 says the preview run 41310057067 has no approval record (E2 :26). GitHub's `GET /actions/runs/41310057067/approvals` returned, on 3 December 2026, one approval: `shumpmaster`, `approved`, environment `preview` (as did 41161879935 and 37689475141). The no-approval deploy case uses deployment 8243809984 (environment notify, run 47013351241, approvals empty) instead. Whether line 404's example needs revising is the Definer's or Critic's to judge.
6. **J8.** No records change writing lasting copies is approved, so no copy exists and its path is unset; the copy test is skipped until then and is to be written with the change. Locked now: J8's field list, and AC7's "no copy" in every case.
7. **AC46**, written without opening E2's result: it finds the result's table by the lines the criterion cites (:34 to :50, a row each for the eleven kinds and the six waiting kinds; the header row above :34, with columns named kind, state, who and time), reads each of those four cells as `carried: <record>`, `reconstructed: <records>` or `not recorded` (experiments/P-005-E2.md line 19), and holds a reconstructed or not-recorded cell to the rows of AC46's table that rule on it (row C: :50; row D: :34 state, who, time, :35 state, :48 who, :49 state; row E: :34 kind). Cells outside kind, state, who and time (piece of work, milestones, project) are not checked by this test. If the result's form differs, the test fails and says at which line.
8. **AC61 here.** The spec's script reads /home/user/Service-Desk, Model-Lab, Personal-Org-Operating-Model and portfolio at origin/main and `origin/main...origin/item/P-005`. In this session those clones are shallow, so that range has no merge base and the script stops (`git diff … returned non-zero exit status 128`); the test says so. Run unchanged except for its repository paths and refs, on full clones (Service-Desk main ffbefc49, item/P-005 ec329466, the other three unchanged), it printed `census check: 185 lines, every file placed once`. The check needs full history where it runs.
9. **Interpretations.** An agent's verdict's time is `recorded_at` and its `occurred_at` is `not recorded` (J1 line 267: "for an agent's verdict this is `recorded_at` … not when it was given"), including reviews/63/reviewer.md, whose adding commit e4ca1d0f is the owner's; a branch's `who` is the role of its `build/<id>/` name (E2 :34's example), though build/builder/P-005-E2's commits over main are mostly the Orchestrator's, since it was cut from item/P-005; a session whose `usage` fields are blank has `tokens` and `context_share` `not recorded`; `plain_title` and `outcome` are `not recorded` in every case, since no case holds a batch 1 record; AC8's stalled step is read at a moment more than 2 hours after both its dispatch line and the commit that wrote it.
