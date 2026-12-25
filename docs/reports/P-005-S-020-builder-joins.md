*Recorded verbatim by the Orchestrator from the helper's return (builder-joins), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

## Builder return: join-test markers for the joins built at M7 (P-005, S-020)

**Branch:** build/builder/S-020-join-markers, cut from item/P-005 at 3e1d743d. One commit, 5b75de95, made as `builder <builder@agents.invalid>` with the trailers Outcome, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-joins` and `Spec: S-020`. It is pushed to origin. Worktree: /tmp/claude-0/s/249873984055/scratchpad/wt-joins

### 1. What changed
- **New file:** /tmp/claude-0/s/249873984055/scratchpad/wt-joins/tests/desk/s020-joins.test.mjs. It holds three tests, each running the real reader (`readTimeline`) and the real list (`pageModel`/`drawnRows`/`pageNode`), with no stubs.
- **Markers:** one-line `// join-test:` comments added beside existing tests in eight files under tests/desk/. Nothing else in those files changed.

Each join, the test that carries its marker, and why that test exercises the join:

| Join | Test carrying the marker | Why it exercises the join |
|---|---|---|
| S-020/J1 | s020-joins "J1, J16" | Records from the locked case S018-D2-session-batch1 (read only) plus a made-up run, a commit status, and a run the read did not get go through `readTimeline`. Every event must have exactly J1's 27 fields in J1's order, a kind from J1's set, an id of the form `<project>/<kind>/<source id>` and a state from J2's set, and must survive a JSON round trip. The run the read did not get comes out "no longer kept" with state unknown. The same records give the same list. |
| S-020/J2 | s018-states.test.mjs, beside "J2 runs" | Exercises src/lib/states.js, which the reader calls: the closed set of states and their colour tokens, GitHub's run values, the deployment case (waiting on you only when the owner is a required reviewer), and commit statuses. The model-step states (running, stalled, done) are exercised by the S-022/J2 tests below. |
| S-020/J3 | s020-joins "J3", and the existing s020-page "J3" test | The new test hands events to the page and checks: the title is plain_title or else title; number, state word, kind and writer are the record's; the marks (reconstructed, no longer kept, from a kept copy, recorded at, time not recorded) appear; rows read oldest first, an event with no time sits right after the event it follows, and the list ends at Now; each kind draws its own icon. |
| S-020/J7 (the outside check, D2, spec line 711) | s020-home "AC14, AC15: the banners…" | Hands home J7's record `{feed, state, since}` in the stopped, unknown, late and no-check cases (the up case is at line 154). Checks the banner gives "Stopped since" in Chicago time with the minutes since, on every page, plus the fallback words. |
| S-020/J14 | s020-bell.test.mjs, next to its existing `join-test: S-018/J14` | The whole last-look join: storage on the device only, new events counted after the look, a first open, a store that cannot be written, two devices. |
| S-020/J15 | s020-page "AC49, J15", and s020-page-2 "J15: the poll reads the runs at work" | The first checks the exact object handed to At work now (`{project, runs:[{workflow, status, since, html_url}]}`). The second checks the read itself through the real function code (queued, in progress and waiting runs, conditional requests, the 30-request cap). The failed-read case ("unknown") is s020-page line 158. |
| S-020/J16 | s020-sheets-2 "AC51 (5), J16", and s020-joins "J1, J16" | Session lines plus handovers go through `readSessions`/`readTimeline`. The new test checks J16's field list and its order, the role, the handover and the helpers. The sheets-2 test checks batch 1's values. |
| S-020/J17 | s020-sheets-2 "AC51 (5), J17", and s020-sheets "AC13, J17 (T3, T19)" | Covers present (sheets-2 line 105), unreadable (shown as "not recorded", never part-read) and missing records for the batch-1 session records and T3. Limit: these do not walk every AC55 row. That full walk is the locked S-018/J17 acceptance test, which is outside my lane. |
| S-022/J1 | s020-joins "S-022 J1" | Real commits carrying Milestone lines go through the reader's numbering and then the list. Checks the numbers 3.1.1, 3.1.2, 5 and 6; that only a phase with a numbered event gets a row (no Design row); that project-level rows come after the phases; and that adding a record with an earlier time shifts the numbers after it. |
| S-022/J2 | s023-s022-round, its "S-022 AC4, AC5: the stall" section | Runs the locked ac8 cases (read only) through `readTimeline`: the stall clock restarting, a step ended by an outcome whose session time differs, and a checks step running, then stalled, then ended. Not covered: "a step waiting on the owner is never stalled" and "a later record with an earlier time is ignored". |

Left without markers:
- **On purpose (L-0105):** S-020 J8, J9, J10, J12, M8's J7 (the action-button join, spec line 710, D3) and S-026 J1.
- **Not built:** S-021 J1, J2 and J3. The S-021 header says `milestones: M11`, and src/ has no map-leads code (no slide, no tap-to-land), so nothing at M7 can exercise them.

### 2. Why
Under L-0105, joins that are already built need their markers before item/P-005 merges into main, so that the joins check's warnings on that merge name only the later milestones' joins.

### 3. What I verified
- `npm --prefix src ci`: ran once.
- `npm --prefix src test` before: 1970 tests, 1969 pass, 0 fail, 1 skipped, exit 0.
- `npm --prefix src test` after: 1973 tests, 1972 pass, 0 fail, 1 skipped, exit 0. The first after-run hit my own 10-minute background limit and was stopped; the rerun is the result above.
- The nine touched test files run alone: 164 of 164 pass.
- `python3 governance/checks/v3_checks.py joins --root .` before: 19 violations, matching the brief's list.
- Same check after: 8 remain. They are S-020 J8 (line 712), J9 (713), J10 (714), J12 (716); S-021 J1, J2, J3; and S-026 J1.
- `surface_guard.py diff --range 3e1d743d..build/builder/S-020-join-markers`: OK, 1 commit. `surface_guard.py diff builder` on the changed files: OK, all 9 files are inside builder's surface.

### 4. What is undone
- The S-022/J2 gaps listed in the table, and the AC55 rows other than the session records and T3 under J17. Both are covered only by the locked acceptance tests.
- S-021's joins wait for M11.

### 5. What is needed outside my lane
- **The two J7s clash in the check.** S-020 numbers two different joins J7 (lines 710 and 711), and v3_checks matches markers by id alone. My `join-test: S-020/J7` marker for the outside check (line 711, which is M7's) therefore also clears M8's J7 (line 710). So the joins check on the merge will **not** name M8's J7, although L-0105 expects it to. Fixing this needs either a renumbering in the spec (Definer, by an amendment) or a check that matches by line (operating model). The Reviewer should know this when checking the merge branch against L-0105.
- **S-021 is in the brief's list, but its joins are M11's.** L-0105 does not list them among the later milestones' joins, so the joins check on the merge will warn for S-021 J1–J3 as well. The ledger entry or the merge case should say so.

### 6. Open questions
- Is a single shared marker for both J7 lines acceptable until the spec's numbering is fixed, or should the J7 marker wait so the merge warns for J7 (as the ledger wants) at the cost of also warning for the built outside-check join?

No memory was used.
