Verdict: FAIL
Outcome: The new reads stay within budget, B2's live reads are now built, and no locked test that passed before fails now, but on the live desk the page never reads the project's plan, so the phase pill says "No phases yet" and "None is on record yet" for a project that has phases.

## What I ran
I used the checkout at 58a336cd. The baseline is a `git archive` of 2a2109ac at /tmp/claude-0/s/314175813734/scratchpad/r2/base, sharing the checkout's node_modules. Every run used `S018_CLONES=/home/user`.

| Run | 2a2109ac | 58a336cd |
|---|---|---|
| `node --test tests/acceptance/S-023/` | 525: 305 pass, 140 fail, 80 skip | 525: 306 pass, 139 fail, 80 skip |
| `node --test tests/acceptance/S-020/` | 518: 291 pass, 148 fail, 79 skip | 518: 292 pass, 147 fail, 79 skip |

The baseline figures match my round 1 figures.

- **Compare by test name** (TAP, nested names as the key):
  - Both suites have 0 tests that went from pass to not-pass, and no names missing or added.
  - In each suite one test went from not-pass to pass: "AC14: the live label gives the as-of time, and each project's list ends with Now and how long since it was read".
  - The locked case S020-J4-sd-missing-card (S-023's copy) passes, and so does -found.
- **`npm --prefix src test`**, run without S018_CLONES: 1761 tests, 1760 pass, 0 fail, 1 skipped. The skipped one is the first-open test, which I ran on its own below.
- **`npm --prefix src run build`:** PASS (3 connected projects, 54 page modules in step). `git status` is clean afterwards.
- **`cmp`:** every changed src/lib file that has a copy is identical to its src/public/lib copy: eventnumbers, eventreader, events, records, scheduler, tl-home, tl-page, tl-waiting. api.js and github.js are server code and have no copy.
- **`surface_guard.py diff --range 69f0fa21..58a336cd --branch build/builder/S-020-page`:** OK, 4 commits checked.
- **`v3_checks.py scope --base 69f0fa21`:** FAIL with 11 flags.
  - The 6 from round 1, plus 5 from 58a336cd: api.js, events.js, records.js, scheduler.js and tl-page.js, all under Spec S-020.
  - Every flagged file sits under `src/lib/**`. That glob is in S-020's Areas (specs/S-020.md:806) and in S-023's (specs/S-023.md:112), so the spec's Areas cover all 11.
  - The flags come from the L-0088 tooling fault (the checker reads the bracketed list as part of the path). Ruling 13 leaves this to a ledger entry at merge.
- **First-open test** (tests/desk/s020-first-open.test.mjs): it passed in 27 s on the fake clock, not 25 minutes.
  - Desk's first read: 153 function calls, 1463 GitHub requests (history 695, blob 676, runs 44, branch 22, pulls-open 22, pulls 3, tree 1), over 22 simulated minutes.
  - Page shown, then 4 more minutes: 9 calls, 43 requests (runs at work 15, branches 3, main line 1, plus the polls).
  - What the page reads holds: 100 main-line commits (more: true), 230 branches, 0 runs at work.
  - The test asserts only that the reads arrive, not any budget figure.
- **Authorship:** 418a5569 (Spec: S-023) and 58a336cd (Spec: S-020) are both by `builder <builder@agents.invalid>`. Each has `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-10b`, Spec and Outcome trailers, and no co-author lines.
- **Shared files:** none outside src/lib/tl-*.js is changed more than 3 times in 69f0fa21..58a336cd. timeline.js has exactly 3 changes.
- **Probes:** in /tmp/claude-0/s/314175813734/scratchpad/r2/probe/ (p1 to p4.mjs).

## Round 1 findings, checked against the new commits

**B2 (live reads): resolved as far as ruling 1 names the reads, but see B3.**
- What was added:
  - The main line, from `commits?sha=<head>`, 100 to a page, at most 2 pages a call (scheduler.js `pageDue`).
  - The branches, by the fixed GraphQL `BRANCHES_QUERY` sent to the GraphQL address J12 already uses (github.js:96-104), up to 3 pages.
  - J15's runs at work, one conditional request for each of queued, in_progress and waiting (github.js:426).
- timeline.js:168-190 now fills `world.pages` from `desk.pageReads`.
- No server address is added; src/functions is untouched.

**Budget: holds.**
- In the blob call, each main-line or branches page costs 1 unit (api.js:268-269), within `BLOB_BATCH` 25.
- In the poll call, `readActive` answers `null` when `counter.n + 3 > 30` (github.js:427), and it is read last, after `jobs`.
- The page's reads ride in the optional loop, so they never take room from the core reads. They are sized to `left`, which is what remains after the extras and the clamped deploys (scheduler.js `pageDue` and the loop at about :1510-1520), and they count toward MAX_BLOB_CALLS_PER_CYCLE.

**B1 (Checking everywhere): resolved for events, runs and sessions, not for phases.**
- My probe (p3.mjs) gives these results:
  - Unread events, runs or sessions each give "Checking <project>…" in the phase menu, At work now, the sheet's header, the session list, the pipeline and the handover lines.
  - "None at work", "No AI session" and "No run is queued" appear only once the part concerned is read.
  - The pill's own label still says "No phases yet" while events are unread. Its menu says "Checking". That is part of B3.

**N3, ruling 8 plus the L-0070 case: exactly as ruled, except one edge.**
- `reachedMainOf` (tl-waiting.js:101-128), probed in p4.mjs:
  - No main line read: null, so "needs".
  - A commit on the main line: its own time.
  - A branch commit with a merge the read holds: the merge's time.
  - A branch commit inside the line held, with no merge the read holds: null.
  - A line of 1 commit with a newer commit: null. The old `mainLine.length < 2` path is gone.
  - A commit older than the whole line: its own time. That is the one exception the locked case needs.
- The edge is in non-blocking item 2.

**N4: resolved.** `parseHistory` keeps `oldestSha` (records.js:415-421), the history cache key moves to v2 and v1 is removed, and `withOldestMain` (timeline.js:131-136) sets `oldestMain` only where the read shows the commit on the line. `cardsNeedMain` and `pageDue` read further back, capped at 50 pages.

**N5: resolved.** The deploy reads are clamped to `left` (scheduler.js ~:1513-1517). A full page of 100 is kept as `more` and gives "needs" (tl-waiting.js:431, :445). I measured the first-open count above.

**N6: resolved.** See events.js:269-273. It works only where the read holds the spec file's text, which the live desk does not (B3).

**`due_at`:** I found no guessed time.

## Findings

### Blocking

**B3. On the live desk the page never has the plan or record files, so a project with phases shows "No phases yet" and "None is on record yet". The list also leaves out the record files' events without saying it is still reading them.** This is S-020:553 and ruling 2, unmet on the live path.
- The cause is in src/public/timeline.js:
  - :180 sets `files: {}`.
  - `pageForm` (:102-124) hands the reader only the session files. Its own comment says "a record file's own events need the file's text, which the desk does not keep".
  - The desk never reads docs/projects/*.md at all (nothing in model.js or scheduler.js asks for it).
- As a result:
  - `planNames({})` is empty and `numberEvents` makes no levels.
  - The phase pill (tl-page.js:484) says "No phases yet", which the design reserves for "a project with no plan" (timeline-v56-craft.html:3142).
  - Its menu (tl-page.js:472) says "None is on record yet. A plan's phases and gates will show here."
- Probe p1.mjs feeds `deskWorld` Service-Desk's origin/main tree, which holds docs/projects/P-005.md, and its 100 newest main-line commits. Result: events 100, levels 0, `phase` null, `hasPlan` false, and both strings are drawn.
- AC11's folded phase and milestone rows therefore never appear on the desk, and there is no "Checking" for them. The phase pill now disagrees with home's phase whenever home has one.
- Verdict files, cards, rulings and the dispatch log are left out of the list in silence. `parts.events` is true, so nothing says "Checking".
- Linked point: while events are unread, the pill label already says "No phases yet" (tl-page.js:484), while its menu says "Checking".
- Fix: until the plan and record files are read for the page, the pill and its menu say "Checking <project>…" and the list's state counts them as an unread part. Alternatively, read those files into the page's form.

### Not blocking

1. **`desk.wantEarlier` makes blob calls outside the cycle's cap of 6** (scheduler.js:765). Each "Earlier" tap or scroll-up past the window makes its own call of up to 3 units. The cap at MAX_MAIN_WANT 50 pages bounds it to about 25 calls per head. Two existing reads already sit outside the cap (scheduler.js ~:1392, ~:1600), so this follows a precedent, but S-020:553 says "within today's cap of 6 blob calls a read cycle".
2. **The time test at tl-waiting.js:113 uses `>=`.** A commit at the same second as the oldest main-line commit keeps its own time. The ruling allows only "older than the whole main line". The effect is negligible, but it goes slightly beyond the ruling.
3. **The portfolio's page stays "Checking" for good.** timeline.js:214 still sets `events: null, runsActive: null`. Nothing on it is false, but it never fills.
4. **J15's failure paths.**
   - A runs-at-work answer that failed (`false`) makes `active` null, so the page shows "Checking" indefinitely rather than J15's "unknown" or AC16's can't-read.
   - An answer of `null` over the 30 limit keeps the last list (scheduler.js:713-735). J15 says "Nothing is stored; the next read replaces it", so a stale list can show.
5. **An earlier deployment with a full page of statuses.** At tl-waiting.js:439-440, an earlier deployment whose statuses list is a full page of 100 counts as "read". If the run's status lies past page 1, a later deployment could be chosen. This is an unlikely edge.
6. **The main line is re-read on every opening.** Its pages are neither kept nor conditional (scheduler.js:625, :648), so each opening pays 1 to 3 requests more than AC38's "only a device's first open" intends.

## Open questions
1. My instructions name docs/archive/OPERATING_MODEL_v2.5.1.md §12 (L-0112) as the checklist. That file does not exist in /home/user/Service-Desk (`ls docs/archive` gives no such directory), so I followed the brief's Reviewer part. This round has no PR body, so the "What this means for you" opening check does not apply.
2. B3: ruling 1 named only the main line, the branches and the runs. Should the plan and record files' reads for the page land in this piece? Or is a "Checking" state for phases and record events the accepted interim? In either case, "No phases yet" for a project with a plan has to change.
3. The two red locked tests from round 1 (d2-ac47 plan-order-altered; d2-ac12-13-53-56-words:37-38) are left to the owner and the Check author under ruling 12. Who files them?

## Files
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/public/timeline.js
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/tl-page.js
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/tl-waiting.js
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/scheduler.js
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/github.js
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/api.js

Run outputs and probes:
- /tmp/claude-0/s/314175813734/scratchpad/r2/runs/old-023.tap
- /tmp/claude-0/s/314175813734/scratchpad/r2/runs/new-023.tap
- /tmp/claude-0/s/314175813734/scratchpad/r2/runs/old-020.tap
- /tmp/claude-0/s/314175813734/scratchpad/r2/runs/new-020.tap
- /tmp/claude-0/s/314175813734/scratchpad/r2/runs/unit-new.txt
- /tmp/claude-0/s/314175813734/scratchpad/r2/runs/build.txt
- /tmp/claude-0/s/314175813734/scratchpad/r2/runs/first-open.txt
- /tmp/claude-0/s/314175813734/scratchpad/r2/cmp.py
- /tmp/claude-0/s/314175813734/scratchpad/r2/probe/p1.mjs
- /tmp/claude-0/s/314175813734/scratchpad/r2/probe/p2.mjs
- /tmp/claude-0/s/314175813734/scratchpad/r2/probe/p3.mjs
- /tmp/claude-0/s/314175813734/scratchpad/r2/probe/p4.mjs
