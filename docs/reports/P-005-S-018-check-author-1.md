# The Check author's return on S-018's locked checks, part 1, verbatim

*Recorded by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ) as `orchestrator`. Brief: docs/briefs/P-005-S-018-check-author.md, part 1. Commits 0685f1f6 and 0d468c5c on build/check-author/S-018 (local). The return follows unchanged.*

## Check author, S-018 part 1: locked checks done, three gaps open

Part 1's locked checks are written and committed on build/check-author/S-018, as two commits (0685f1f6 for the cases, 0d468c5c for the checks). Nothing was pushed or merged. Three gaps remain:
- **The census check (AC61) cannot pass here.** The four local clones are shallow, so the spec's own script stops before it finishes. Run on full clones it prints its pass line.
- **J1 is only partly covered.** I locked 23 of the many cases the spec lists for J1. The rest are listed under undone.
- **One fact in the spec reads otherwise on GitHub.** The spec says the preview deploy run 41310057067 has no approval record. GitHub's approvals endpoint returns one for it (shumpmaster, approved, environment `preview`).

Every check that runs code fails until the Builder's adapter exists. It always fails with a plain "does not exist yet" message, never a crash.

### changed (by file)
- `tests/acceptance/package.json`, `tests/acceptance/run-all.cjs`: the runner, copied from main's S-009 form.
- `tests/acceptance/S-018/package.json` and `run.cjs`: added so that `node --test tests/acceptance/S-018/` runs the S-018 files.
- `tests/acceptance/S-018/s018-lib.mjs`: shared helpers.
  - Runs the adapter.
  - Validates J1's event form and J16's session form.
  - Matches events and checks expected values.
  - Reads the colour family of a library token.
- Test files:
  - `s018-j1-events.test.mjs` (J1)
  - `s018-j1-rows.test.mjs` (J1-rows)
  - `s018-ac61-census.test.mjs` (J1-census)
  - `s018-j2-states.test.mjs`
  - `s018-j8-copies.test.mjs`
  - `s018-j11-experiments.test.mjs`
  - `s018-j16-sessions.test.mjs`
  - `s018-ac1-8-event-record.test.mjs`
  - `s018-ac46-e2-coverage.test.mjs`
- `tests/acceptance/S-018/README.md`: the adapter contract, how to run, the criterion and join table, departures from S-009's form, and 9 open points.
- `tests/acceptance/S-018/cases/`: real records, each case naming its sources. j1 has 23 cases, j2 has 17, j16 has 3, ac8 has 2.
  - The nested repository objects GitHub returns are left out.
  - Personal e-mail addresses are redacted.
- `checks/S-018/review-rubric.md`: R1 to R8, the screen-side judgement of AC1 to AC8.

**Adapter contract:** `node tests/desk/S-018/adapter.mjs <case file> <output file>`, inside the spec's `tests/desk/**`.
- Kind `read`: per project the case holds `main`, `files`, `commits`, branches and their commits, pulls and their commits and reviews, runs, approvals, statuses, deployments and their statuses, and `not_got`. Every GitHub object is in its REST form. The result is `{events: [J1 records], sessions: [J16 objects]}`.
- Kind `colours`: the result is `{colours: {state: library token}}`.
- Parts 2 and 3 may only add new kinds or optional fields.

### why
This is the brief's Part 1: the runner, the adapter contract, AC1–AC8, AC46, AC61 and joins J1, J2, J8, J11 and J16, written from the frozen spec before any build exists.

### verified
- **`node --test tests/acceptance/S-018/`** exits 1: 83 tests, 16 pass, 66 fail, 1 skipped. The failures:
  - 62 say `does not exist yet: the S-018 adapter tests/desk/S-018/adapter.mjs is not there yet`.
  - 3 say `does not exist yet: docs/handover/experiments/P-005-E2-result.md is not in this checkout` (my sparse checkout leaves that file out).
  - 1 is the census check: `git ... diff --name-only --diff-filter=A origin/main...origin/item/P-005 returned non-zero exit status 128`, followed by the test's hint that the clones are shallow.
  - No crash or syntax error.
- **`python3 governance/checks/v3_checks.py joins --root .`**: J1, J2, J8, J11 and J16 are no longer listed. The 12 left are the joins parts 2 and 3 own (J3–J7, J9, J10, J12–J15, J17).
- **The census check on full clones:** the spec's script, with only its repository paths and refs pointed at full clones in scratch (Service-Desk main ffbefc49, item/P-005 ec329466), prints `census check: 185 lines, every file placed once`.
- **Fakes** (scratch only, none committed):
  - A fake adapter built from each case's own expectations passes all 81 tests except the census one (environment). So any failure below comes from the break alone.
  - Each break was run and failed where expected:

| Break | Check that failed on it |
|---|---|
| GitHub's who field used as who (`who-github`) | J1 pull-agent, pull-owner-head ("is the GitHub who field … never `who`"), branch, check, all merges, deploy-no-approval; AC2 |
| Commit times marked offset unknown (`offset`) | AC6 tests at :129, :139; J1 commit |
| Reconstructed with no supporting records (`no-support`) | AC2 tests at :53, :62; J1 branch, pull-agent |
| Plain title guessed (`guess-title`) | AC1 test at :37 |
| Events marked "from a kept copy" (`kept-copy`) | AC7 |
| A proxy shown as who decided (`proxy-who`) | AC3 test at :84; J1 decision-dor-fail, gate-card, gate-view, ledger-rulings, ml-gate-question |
| A stalled step shown running (`no-stall`) | AC8 step-stalled |
| `skipped` read as cancelled (`skipped-cancelled`) | AC5; J2 skipped, neutral, stale, action-required |
| A review's recorded time copied into its occurred time (`occurred-copy`) | AC6 test at :145 |
| `other` given no name (`other-noname`) | form checks, AC1–AC5 |
| A waiting step shown failed or stalled (`waiting-failed`) | AC8 test at :166 |
| Merge writer given as GitHub (`merge-writer`) | J1 merge-orchestrator, merge-chief-of-staff |
| `_` files read as events (`underscore-event`) | J1 review-pr, gate-view; AC5 test at :122 |
| A ledger read as rulings in every project (`ledger-everywhere`) | J1 ledger-rulings |
| Failed shown as unknown (`stalled-unknown`) | J2 failure, timed-out, startup-failure, status-error; J1 check |
| Open session given an end (`session-ended`) | J16 no-end |
| Helpers dropped (`no-helpers`) | J16 helpers |
| Handover made for a session with no end (`handover-noend`) | J16 test at :32 |
| Waiting coloured `status-bad` (`waiting-colour`) | J2 colours test at :33 |
| Session name guessed (`session-name`) | J16 start-end |
| E1 line 3 pointed back at S-017 | J11: "P-005-E1 line 3: … spec: specs/S-017.md" |
| E1 line 21 citing "S-017 AC40" | J11: "E1 lines 13-30 still cite an earlier spec" |
| Spec table line :113 removed | J1-rows: "cards/README.md:113 … 0 lines in the spec's table" |
| Spec :100's quote altered | J1-rows: ":100: does not quote …" |
| J8's `run_attempt` field dropped | J8: "J8's fields changed" |
| Made-up E2 result with :36 `who` reconstructed and :43 `time` not recorded | AC46: "no row of AC46's table rules on it", "has no record of its time" |
| Census line SD-F01 removed (full clones) | census script: `no line: SD-F01` |

### Criterion / join → check

| Criterion or join | Check (file:line) or rubric line |
|---|---|
| AC1 | s018-ac1-8-event-record.test.mjs:24, :37, :42; form check in every case; rubric R1 |
| AC2 | :53, :62; R2 |
| AC3 | :73, :84; R3 |
| AC4 | :99; R4 |
| AC5 | :108, :122; s018-j2-states.test.mjs:33; R5 |
| AC6 | :129, :139, :145; R6 |
| AC7 | :155; s018-j8-copies.test.mjs:29 (skipped); R7 |
| AC8 | :166, :172 (cases/ac8); R8 |
| AC46 | s018-ac46-e2-coverage.test.mjs:39, :73, :94, :111 |
| AC61 / J1-census | s018-ac61-census.test.mjs:21, :27 |
| J1 | s018-j1-events.test.mjs:13, :24 |
| J1-rows | s018-j1-rows.test.mjs:51, :67 |
| J2 | s018-j2-states.test.mjs:17, :26, :33 |
| J8 | s018-j8-copies.test.mjs:20, :29 |
| J11 | s018-j11-experiments.test.mjs:26, :32, :42, :47, :52, :58, :63, :68, :73 |
| J16 | s018-j16-sessions.test.mjs:13, :32 |

### undone
- **J1 cases not written** (README open point 3). The 23 locked cover every kind and the "Who acted" values. Not yet covered:
  - rules (iii), (iv) numbering, (v), (vii), the other (viii) layouts, (viii)(b)–(d), (ix)(a)–(h), (x), (xi), (xiii), (xiv), (xvii)–(xix), (xx)(a)–(e);
  - "Who decided" (b);
  - the awkward cases: a deleted object, two `card` entries, an unknown form, a `gha-` session.
- **Real records that do not exist** (open point 4). On the four main branches there is:
  - no malformed or no-verdict pull-request verdict file (`parse_verdict` reads all of them);
  - no `-00:00` time;
  - no `Merged-By: chief-of-staff` merge on any main (f22a17d2 is reachable from item/P-005);
  - no pull request that names no agent;
  - no run past retention.
  - J2 values no real object held are real objects given that value, marked `altered`.
  - Deployment `waiting` has no case.
- **J8's copy test** is skipped until a records change writing copies is approved.

### needed outside my surface
- Full history in the clones where the census check runs, e.g. `git -C /home/user/<repo> fetch --unshallow` for each of the four.
- The Definer or Critic to judge J1 line 404's preview-run example (approval record found).

### open questions
1. Should a further Check-author pass add the remaining J1 cases before the checks are locked? Adding case files later changes what a locked check runs.
2. Is the adapter entry point and `colours` kind (open point 1) acceptable? The spec fixes neither.
3. Are the J2 cases built from altered real objects acceptable as "real-on-real" for values no record holds?
4. Is reading AC46 by E2's cited lines :34–:50 and a kind/state/who/time header correct? It was written without opening the result file (open point 7).
5. Are the interpretations in open point 9 right? They are: an agent verdict's `occurred_at` is "not recorded"; a branch's `who` comes from its `build/<id>/` name; blank usage gives tokens and context share "not recorded".

Files are in /home/user/wt-check-S018:
- tests/acceptance/S-018/README.md
- tests/acceptance/S-018/s018-lib.mjs
- tests/acceptance/S-018/*.test.mjs
- tests/acceptance/S-018/cases/
- checks/S-018/review-rubric.md

The full run's output is in /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/final-run.txt.
