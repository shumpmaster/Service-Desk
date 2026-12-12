Verdict: FAIL
Outcome: The page's numbering and the deployment due times hold up and no locked test that passed before fails now, but on the live desk the page can never read its own list or its runs, and two of its views say "nothing here" about parts it has not read.

## What I ran (checkout at 2a2109ac; baseline is a `git archive` of 69f0fa21 in the scratchpad, sharing the checkout's node_modules; `S018_CLONES=/home/user`)

| Run | 69f0fa21 | 2a2109ac |
|---|---|---|
| `node --test tests/acceptance/S-023/` | 525 tests: 247 pass, 198 fail, 80 skip | 525 tests: 305 pass, 140 fail, 80 skip |
| `node --test tests/acceptance/S-020/` | 518 tests: 234 pass, 205 fail, 79 skip | 518 tests: 291 pass, 148 fail, 79 skip |
| `npm --prefix src test` | 1724/1724 | 1746/1746 |

- **Compare by test name (TAP, nested names keyed):** S-023 has 0 tests that went from pass to not-pass, 58 that went the other way, and no names missing or added. S-020 has 0 pass to not-pass and 57 the other way. Baseline figures match the Builder's brief.
- **`npm --prefix src run build`:** PASS (3 connected projects; 54 page modules in step).
- **`cmp` src/lib against src/public/lib:** eventnumbers, eventreader, events, scheduler, tl-home, tl-page and tl-waiting are identical. api.js and github.js have no public copy, as expected for server code.
- **`surface_guard.py diff --range 69f0fa21..2a2109ac --branch build/builder/S-020-page`:** OK, 2 commits checked.
- **`v3_checks.py scope --base 69f0fa21`:** FAIL, 6 flags (below).
- **Authorship:** both commits are by `builder <builder@agents.invalid>`, with the session, Spec and Outcome trailers and no co-author lines.

## Findings

### Blocking

**B1. An unread part shows an empty "nothing here" state.** The brief's first check, against S-020:553 and AC14.
- Probe: `pageModel` with `events: null`, `runsActive: null` and `sheet: {kind:'sessions'}`. State is `checking`, and the text drawn includes:
  - "None is on record yet. A plan's phases and gates will show here." (phase pill menu, src/lib/tl-page.js:458). The pill itself still reads "Build".
  - "None at work here now" (src/lib/tl-page.js:577).
  - "No AI session has worked here in the records read." (src/lib/tl-page.js:578).
  - "No run is queued, in progress or waiting on GitHub." (src/lib/tl-page.js:568).
  - "No session here has ended with work open on record." (src/lib/tl-page.js:571).
- The sheet is reachable on the live desk: `#/t/p/<repo>/s/sessions/<id>` resolves with no not-found.
- Fix: while the state is `checking`, the menu and the sheet should say "Checking <project>…" for those parts.

**B2. On the live desk the page never reads its events or its runs, so AC11, AC12, AC49 and J15 work only through the test adapter.**
- src/public/timeline.js:129 and :153 hard-code `pages[repo] = { events: null, … runsActive: null }`. The comment at :108-110 says the desk's reads do not yet hold the main line's commits, the branches or the runs at work.
- So every project page shows "Checking <project>…" for good: list, Now and At work now (tl-page.js:282-283).
- J15 says "each read asks GitHub … for the project's workflow runs whose status is queued, in progress or waiting". No such read was added. The only run reads are by head SHA (github.js:106, :120).
- The adapter treats a missing `runs_active` as `[]` (tests/desk/S-018/view.mjs, `pageOf`). That is why J15 tests 90-95 pass.
- The first commit's Outcome, "A project's page is drawn on the desk from what was read", does not hold on the desk.
- If the Builder reported this as left over (I did not read docs/reports/), the Chief of Staff decides whether it is "a coherent part". As it stands, J15 and AC49 are refuted on the product.

### Not blocking

**N1. The two red locked tests: the build reads the spec correctly in both, and the tests are short.**
- **d2-ac12-13-53-56-words:37-38.** The owner's commit 1e177576 has number `5` and is drawn at project level, after phase 3 and its M4 fold. The test's `enclosing()` scans back to the nearest milestone row whatever its level, so it sees "under M4".
  - S-022 AC2 (specs/S-022.md:43) puts these rows "after the last phase row and everything inside it … no heading row or new mark is drawn". Nothing can tell them apart in the flat rows except the one-part number.
  - S-022's "What changes in the locked checks" (:94-95) fixes d2-ac47 :136-139 and :159-161 but not this test. A Check-author change is needed.
- **d2-ac47 ORDER_CASES, plan-order-altered.** In that case Service-Desk draws only phase 2, Design (milestone 2.1 M6), then rows 5 and on. M9 and M10 are Build milestones that have not begun, and Build has no events.
  - S-022 AC1 (:42): "A phase not reached stays in Ahead … and is not drawn in the list." The test wants milestone rows for them in the list, which contradicts AC1.
  - The first-record-altered case passes. A Check-author change is needed.

**N2. The six v3_checks scope flags are all inside the Areas the specs name.**
- The flagged files are eventnumbers.js, eventreader.js, events.js and tl-page.js (f90fd679, Spec: S-020), and api.js and scheduler.js (2a2109ac, Spec: S-023).
- S-020 Areas (specs/S-020.md:806) reads "src/lib/** (src/lib/api.js, src/lib/github.js and src/lib/configcheck.js named among them)". S-023 Areas (specs/S-023.md:112) reads "src/lib/** (… among them)". All six fall under both globs.
- The flags come from the checker reading the bracketed list as part of the path. That is the tooling fault L-0088 names (docs/LEDGER.md:1155-1156).
- L-0088's `extends_scope` covers other commits and files, so merging needs a new ledger entry in the range or a checker fix.

**N3. A due time can come from a commit that may be a work branch's (J1 read form only, not the live desk).**
- `reachedMainOf` returns the commit's own time when it is no newer than the oldest main-line commit the read holds, when the read holds fewer than 2, or when it holds none (src/lib/tl-waiting.js:107).
- Example: a branch commit dated before the window of main the read holds, merged inside that window. It gets its own branch time instead of the merge's time.
- This is the trust in file history that rulings-2 item 3 (finding 5) leaves for S-024. Before this round every commit was taken at its own time, so this is no worse. The new rule should still say "needs" rather than "own time" once S-024's form lands.

**N4. Item 2 of the Builder's brief is only partly built.**
- Built:
  - The deployments and their statuses (github.js:125-127, :854-867; api.js:230-249; scheduler.js:575-614, :1012-1025, :1334-1371).
  - No dating from a later deployment while an earlier one's statuses are unread (tl-waiting.js:428-433). I checked this and it holds; the scheduler asks statuses only for deployments made since the attempt began, which matches.
- Not built on the page:
  - A file's earlier version (`files_at`).
  - `file_history` and the portfolio's histories. Only the acceptance J1 form supplies them.
- The page's `oldest` read is now never trusted: `h.oldestMain` is never set anywhere in src (tl-waiting.js:301). A missing card therefore keeps its project at "Checking" on the live desk and asks for the same read every cycle. It is no longer dated from a status file touched once, as it was at 69f0fa21. That is safe, since no due time is guessed, but it is a step back on home for any project with a missing card.

**N5. Request budget.**
- Each deployments or statuses read is 1 request, counted in the call's 25-unit budget (api.js:242-243). Calls stay within `MAX_BLOB_CALLS_PER_CYCLE = 6` (scheduler.js:22, :1329).
- Room is not checked: up to 8+8 is subtracted from `fixed` (scheduler.js:606, :1337) with no clamp. Together with the existing extras (files 10, PRs 10, closed 3, usage 5) a call can go over 25, and api.js then rejects it ("budget … is over"). The extras already had this risk; the deploys widen it.
- Each deployments list reads one page (`per_page=100`, github.js:126). More than 100 deployments on one commit would drop the earlier ones without notice.
- I did not measure the first-open request count, which the Builder was asked to report.

**N6. A merged PR with a body but no milestone line no longer falls back to the commit's milestones (AC12).**
- src/lib/events.js:247 gives "not recorded" where the merge commit's `Spec:` trailer names a spec with `milestones:`.
- This is minor; AC12 allows "from the milestones line of its spec header".

## Open questions
1. My agent definition points to docs/archive/OPERATING_MODEL_v2.5.1.md §12 and a PR-body "What this means for you" check. That file does not exist in /home/user/Service-Desk, and this round has no PR body, so I followed the brief's Reviewer part. Is that the intended governing text?
2. B2: did the Chief of Staff mean the page's list and J15's active-runs read to land in this piece, or is a permanently "Checking" page an accepted interim state? The answer decides whether B2 stays blocking.
3. N1: the two test corrections go to the Check author against S-022 AC1 and AC2. Who files them?

Files:
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/tl-page.js
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/public/timeline.js
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/tl-waiting.js
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/scheduler.js
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/api.js
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/github.js
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/events.js
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/tests/desk/S-018/view.mjs

Run outputs:
- /tmp/claude-0/s/314175813734/scratchpad/runs/old-023.tap
- /tmp/claude-0/s/314175813734/scratchpad/runs/new-023.tap
- /tmp/claude-0/s/314175813734/scratchpad/runs/old-020.tap
- /tmp/claude-0/s/314175813734/scratchpad/runs/new-020.tap
- /tmp/claude-0/s/314175813734/scratchpad/runs/old-unit.txt
- /tmp/claude-0/s/314175813734/scratchpad/runs/new-unit.txt
- /tmp/claude-0/s/314175813734/scratchpad/runs/new-build.txt
