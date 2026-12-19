Builder report: P-005 piece 10, round 4 (S-025 and S-026)

**Where it stands.** S-025 and S-026 are built. On branch build/builder/S-020-page I committed one new commit, 0f16030a, on top of the merge 7aa3caa2. It is pushed normally (225de94f..0f16030a), with no force. In the S-025 runner, every S-025 test passes except three:
- the E3 test, which is red by design;
- two tests that I believe conflict with other locked checks (explained under "Open questions").

No S-020, S-023, S-024 or S-025 test that passed at the baseline is red now.

## 1. What changed, file by file
All paths are under /tmp/claude-0/s/314175813734/scratchpad/wt-builder10.

- **src/lib/github.js**
  - The blob call has a new `page` part, one GitHub request per item, each marked as the page's read. Each item is one of:
    - a commit-list page at a sha;
    - a branches page (the GraphQL query);
    - a tree, a blob, or a path's history page;
    - the ledger at a version (`contents?ref=`);
    - a compare page.
  - A failed item answers `{ok:false,status}`. Only a rate limit or a 401 stops the call.
  - Commits are cut to sha, parents, message, author name and date, and committer date. An author email is sent on only when it is an agent's `@agents.invalid` address.
  - The poll reads the tree by tree sha, as J1 says. If a host answers 404, the desk reads it by the head commit's sha from then on (see "Open questions").
- **src/lib/api.js**
  - Checks every `page` item. Each item counts 1 of the 25.
  - The old mainLine and branches fields are gone.
  - New `rateWatch`: every answer now carries `rate` with the lowest core remaining and reset GitHub reported in that call, `{unreported:true}`, or null.
- **src/lib/scheduler.js**
  - The page reader (`createPageReader`) plans the reads in this order:
    1. compares;
    2. the whole commit list at the pinned head, with no cap;
    3. the branches, a round every 5 minutes;
    4. then the tree, the ledger's history and versions, and each record file's history page 1 (or its last page) and blob, plans and specs first.
  - It applies the answers:
    - a failed item is asked again in a later cycle, and a history or blob is given up after 3 tries;
    - an `ahead` compare joins its commits; anything else rewrites main.
  - It keeps a versioned store and builds J1's read form. Adding commits go in a new `adds` field, so AC51's session placing still reads only `files` (needed for AC8).
  - Sizing:
    - the floor is 500 + the desk's reserve + 100, taken from the lowest remaining GitHub reported this hour;
    - the desk's own parts are placed first in every call;
    - the page reads nothing before GitHub has reported a remaining, except where answers carry no rate headers (older fakes), which never starve it;
    - the runs at work ride the poll only with room for 3;
    - `waits` is logged.
  - When the desk's own reads take the cycle's other five blob calls, the sixth is the page's alone (S-026's "either order" above the floor). Without this, a failed commit-list read was not asked again in the next cycle.
- **src/lib/store.js**
  - `createPageStore` (IndexedDB, every read and write guarded) and `memoryPageStore`.
  - The reader and the store live inside existing modules so that src/tools/build.mjs stays untouched, inside S-025's Areas.
- **src/lib/eventbase.js**
  - `filesOf(c)` covers `files` and `adds`; a per-path index makes a commit list of thousands quick.
- **src/lib/recordevents.js**
  - The owner's verdict file (reviews/N/owner.md) now takes its adding commit's writer (AC1).
  - Commit `files` checks now also see `adds`.
- **src/lib/events.js**
  - A branch event's title is its head commit's headline when the branches query gave one, and it links the head commit (AC2).
  - Branches read without a message keep their name as title, so S-018's cases are unchanged.
- **src/lib/tl-page.js**
  - On a first open, while any part is unread, the list draws no rows (Now included) and ends with "Checking for anything newer…".
  - The pill menu says "Checking", so "Checking <project>…" shows once on the page.
  - "Not begun" and "No events yet" are held back while the list is being read.
  - Now names the time of the read the list is drawn from (`listAt`).
- **src/public/timeline.js**
  - The page form comes from the reader, plus the session lines and J12's pulls.
  - The event reader runs only when a read changes what the page holds, and never while a later open's read is unfinished. A `pageBuilds` counter is exported.
  - AC9: a project never read whose reads fail stays "Checking"; "Can't read since" needs a read held on the device.
  - Restoring the scroll position now stops once every project's read has answered.
- **src/public/sandbox.js**: passes the IndexedDB store; keeps the page's read when the page is hidden.
- **src/public/lib/***: the build's copies.
- **tests/desk/S-018/reads.mjs** (new) and **adapter.mjs**: the `reads` kind (J2).
- **tests/desk/s020-home, s020-page-2, s020-page-3 test files**: updated to the new read API and to S-025 AC6 and AC9.

Round 3's fixes are kept: the phase pill, "Earlier", contrast under the tag ruling, grey titles, branch titles and times.

## 2. Why
To carry out S-025 AC1 to AC12 and S-026 AC1 under the owner's rulings ("Desk's reads first", "Accept smaller room"), within S-025's Areas touched.

## 3. What I verified (baseline = the merge 7aa3caa2, run in /tmp/claude-0/s/314175813734/scratchpad/b10d/base)
- **S-025 runner** (`S018_CLONES=/home/user node --test tests/acceptance/S-025/`): 575 tests, 353 pass, 142 fail. The baseline was 327 pass, 168 fail. 26 tests turned green, none turned red. The 139 other failures were already failing at the baseline.
- **S-025's own tests, 534 to 575:** all pass except these three.
  - **542 (E3), fail:** red by design.
  - **548 (AC6, later open), fail:** "minute 1's rows differ from the last view's" is gone. What still fails is "Not begun" and "No events yet" drawn at minute 1 (see "Open questions" 1).
  - **560 (AC1), fail:** 1 open card and 113 handovers (see "Open questions" 2). 978 events are dated and written by their adding commits.
- **What passes**, in brief:
  - J2 form and agreement;
  - AC7's first-open figures: every part read at minute 25, 3,377 counted (2,557 the page's), 220 calls, no wait at the floor, no idle cycle;
  - AC2 branches;
  - floor, push-during, one-move, history-fails, list-fails, later open, b9a and 818 pushes;
  - the three rewritten-main cases, the capped read, the grown project, the refusing store;
  - AC5 (both), AC6 first open, AC8, AC9, AC10, AC11, AC12;
  - the any-order and raised-floor tests.
- **S-020 runner:** 518 tests, 292 pass, 147 fail, the same as the baseline by test name (0 red, 0 green).
- **S-023 runner:** 525 tests, 306 pass, 139 fail, the same as the baseline (0 red, 0 green).
- **S-024 runner:** 533 tests, 314 pass, 139 fail, the same as the baseline (0 red, 0 green).
- **`npm --prefix src test`:** 1,775 tests, 1,774 pass, 0 fail.
- **`npm --prefix src run build`:** "build: PASS (3 connected projects; 54 page modules in step)".
- **cmp of src/lib against src/public/lib** for scheduler, store, tl-page, events, eventbase and recordevents: identical.
- **`python3 governance/checks/surface_guard.py diff --range 225de94f..build/builder/S-020-page --branch build/builder/S-020-page`:** FAIL, 22 violations. Every one is a commit by orchestrator or check-author that arrived through the merged item/P-005, not mine. On my own range, 7aa3caa2..build/builder/S-020-page, it says "OK: 1 commit(s)".
- **`python3 governance/checks/v3_checks.py scope --base 225de94f`:** "OK: every spec-scoped commit stays inside its spec's Areas touched".
- **git status:** clean. The private TMPDIR (/tmp/claude-0/s/314175813734/scratchpad/b10d/tmp) is empty.
- **Full outputs:** /tmp/claude-0/s/314175813734/scratchpad/b10d/out/new5-S-025.tap, new5-S-020.tap, new5-S-023.tap and new5-S-024.tap; the baselines are base-*.tap in the same folder.

## 4. What is not done
- Tests 548 and 560 stay red for the conflicts below.
- I have not measured AC5's main-thread timings (1.5 s, 5 s); no locked check measures them here.
- The exported `openBranches`, `MAX_MAIN_PAGES` and `BRANCH_PAGES` in timeline.js and github.js are no longer used but are left in place.

## 5. Needed outside my lane
Rulings on Open questions 1 to 3. Each needs a spec or check change by the Check author, or a ledger entry, not a builder change.

## 6. Open questions
1. **AC6 later-open test (s025-page.test.mjs:35, the b9aPush case).** It forbids "Not begun" and "No events yet" at minutes 0 to 1, before the head moves at minute 2. At minute 1 the kept head has been confirmed by the poll, the branches have been read, and the page shows no "Checking". So under S-025 AC4 ("A 304, or the kept head again, changes nothing") and AC6 ("When any part … is unread"), every part is read and the kept milestones' own words apply. Minute 0 is already greyed, because the project's own read is still unfinished. Passing the test would mean keeping a confirmed list greyed with nothing unread. Which reading holds?
2. **AC1 test (s025-reads.test.mjs:67) against S-018's locked J1.** The S-025 test wants handovers written by their adding commit ("the Orchestrator") and the open card P-004-dor-fail-1 timed by its adding commit. S-018 J1 says the opposite:
   - line 267: a handover's writer is "agent chief-of-staff";
   - line 414: an open card is timed by its dispatch-log `card` entry.
   
   I built the S-025 way first, and three locked S-018 tests turned red: J1 S018-J1-session, J1 S018-J1-two-card-lines and J2 S018-J2-model-step. So I kept S-018's rule. Which rule wins?
3. **Tree read in the S-025 fake versus J1.** The fake GitHub resolves `git/trees/<x>` only as a commit or ref, so a tree sha answers 404. S-001 J1 (specs/S-001.md:14552) reads trees by tree sha, and the real GitHub takes either. I kept J1's form, with a fallback to the commit sha after a 404. That costs one extra counted request per opening against the fake. Should J1 or the fake change?
4. **Branch rows now show the head commit's title, not the branch name.** This is what makes AC2's locked check pass. The name stays in the event's id and source, but it is no longer the row's title. Is that what the owner wants?
5. **One baseline caveat.** I compared against the merge 7aa3caa2 (225de94f plus item/P-005), not 225de94f alone.
