Verdict: PASS
Outcome: All five faults I was asked to check are fixed, no locked test that passed at 0f16030a fails at 3c77bfff, and the project's own test suite and build pass, so piece 10 can join the timeline's branch. What remains are notes and one locked test that contradicts the frozen spec.

## What I ran
I reviewed 0f16030a..3c77bfff in /tmp/claude-0/s/314175813734/scratchpad/wt-review. The checkout was detached at 3c77bfff and `git status` is clean. The baseline was a detached worktree at 0f16030a (rv10/base5), which I have since removed. Every run used `S018_CLONES=/home/user` and a TMPDIR under /tmp/claude-0/s/314175813734/scratchpad/rv10/tmp, which is empty now.

**Locked runners, compared by test name** (rv10/tools/tapcmp.py; outputs in rv10/out5/):

| Runner | 0f16030a | 3c77bfff |
|---|---|---|
| S-025 | 575 tests: 353 pass, 142 fail, 80 skip | 576 tests: 355 pass, 141 fail, 80 skip |
| S-024 | 533: 314 / 139 / 80 | the same results, test for test |
| S-023 | 525: 306 / 139 / 80 | the same |
| S-020 | 518: 292 / 147 / 79 | the same |

- **No pass turns into a fail.**
- In S-025, the AC1 test ("item 2, first open (AC1, J1)…") was renamed by the corrected checks. Matched by meaning, it went from fail to pass (head ok 561).
- One test is new and passes: "item 1: git/trees/<x> resolves <x> to a tree…".
- **Still failing in S-025:**
  - the E3 test, which fails by design;
  - s025-page.test.mjs:39 (AC6, later open), discussed below;
  - AC61's census test, which fails at both ends.
- The first S-025 run was stopped at my one-hour background limit during S-023. I reran S-023 and S-020 for both commits, and those results are complete.

**The other checks:**
- **`npm --prefix src test` with S018_CLONES set:** 1,782 tests, all pass, none skipped.
- **`npm --prefix src run build`:** PASS (3 projects, 54 page modules in step).
- **`cmp`:** each changed src/lib file is byte-identical to its src/public/lib copy (recordevents.js, scheduler.js, tl-page.js). github.js has no copy.
- **surface_guard:**
  - 0f16030a..ea45e3f8: OK, 1 commit.
  - b7c1925b..3c77bfff: OK, 1 commit.
  - The full range 0f16030a..3c77bfff flags only 526facaf (check-author) and 863b5829 (orchestrator), the commits the merge brings in. Nothing else is flagged.
  - The merge b7c1925b changes only tests/acceptance/S-025/ and reviews/S-025/_critic-checks-round4.md against ea45e3f8.
- **Authorship:** ea45e3f8, b7c1925b and 3c77bfff are each by `builder <builder@agents.invalid>`, with trailers `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-10e` and `Spec: S-025`. None has a co-author line or a model name.

**Probes** (read-only scripts in rv10/tools5/, outputs in rv10/out5/):
- probe3.mjs: the commit list answering 502 eight times.
- f1.mjs: a later open from b9a001ee's kept read, with a push at minute 2.
- probe.mjs: the floor case, for S25-9.
- f2.mjs: a first open per project, checking each ledger ruling's time against git.

## B1, B2, B3, F1, F2
- **B1: fixed.**
  - The reader records the time of the first failure (`strike`, src/lib/scheduler.js:2283-2288).
  - `stuck()` (:2553-2561) reports a commit-list page, branches page or compare that has failed 3 times (STRIKES) and is not yet read.
  - `pageReads.failing` (:928) passes it to the page.
  - timeline.js:325 and :392-395 draw AC16's state, only when the device holds a read (AC9).
  - probe3: failures at minutes 0 to 7 show "Can't read since" from minute 2, the third failure, to minute 7. From minute 8, once the list is read, the page is back to Checking.
- **B2: fixed.** `ownPrice` and its helpers (scheduler.js:740-834) now price every kind S-026 AC1's Words list (specs/S-026.md:20):
  - the records' blobs, histories and optional records (:744);
  - the pulls read at 5 for each cold page still to come, at most 3 pages (:746), or 5 on a head move;
  - the extras (:748), with files at 3;
  - J24's commits reads (:750);
  - deployments with no cut at 8, each with its statuses reads, and each statuses read due (`deploysPrice`, :785-794; `deploysDue(st, Infinity)`);
  - the verdict reads, 1 for each blob due (:796-814);
  - the waited J20 reads, 3 each (:816-828);
  - the staged judgment at 1 + 5 + 5×3 (:830-834), only while it has candidates;
  - the next poll's parts with no ETag held (`pollPrice`, :763-779): the branch on a first poll, the open pull requests and both kinds of run on the head at 3 pages each, owner checks not asked before, and AC79's runs list and per-head lists not asked before.

  I found no kind missing. The one short price is in N1 below.
- **B3: fixed.** tests/desk/s020-first-open.test.mjs now reads through `pageReads(...).done` and `form()`. It asserts:
  - the commit list is read to its end, matching git's count;
  - more than 10 ledger versions are read;
  - more than 1,000 record files are read.

  It passes in the full suite (ok 1602), with 6,133 events.
- **F1: fixed** as far as the reads go.
  - `pageAsOf` is set only when a finished read finds the list whole (scheduler.js:1856).
  - `pageReads.at` returns `pageAsOf`, or else the kept read's time (:925-927).
  - timeline.js:321 passes it to the page as `listAt`.
  - f1 probe: Now · 8:00 at minute 0, then 8:01. It stays at 8:01 at minute 2, while the compare after the push is under way, and moves on from minute 3, once the list is rebuilt.
- **F2: fixed.** `ledgerFirstHeld` (src/lib/recordevents.js:485-500) ties each ruling to the first version holding it on the first-parent line (`mainLine` runs oldest first, src/lib/eventbase.js:184), from the versions the read holds (`files_at`).
  - Personal-Org-Operating-Model (f2 probe, first open at 811d01fe): all 141 ledger rulings match git's first first-parent version holding them. None is "not recorded".
  - Service-Desk: the corrected AC1 test passes.
  - Model-Lab: I could not run it through the adapter, because the test config (tests/desk/helpers.mjs, J7_FILE) has no Model-Lab, so reads.mjs fell back to Service-Desk and drew nothing. Its LEDGER.md uses the same `## L-nnnn` headings, so the same code path applies, but I have not run it.

## Points the brief asked about
- **s025-page.test.mjs:39 (AC6, later open): the test contradicts the spec, and the work is right.**
  - The test fails with "minute 1's rows differ from the last view's".
  - f1 probe: at minute 1 the only change in the rows `listKey` compares is the Now row's title, from "Now · 8:00 pm" to "Now · 8:01 pm". The list rows apart from Now change only at minute 3, after the push. The test's own diagnostic line says "the rows change at minute 1; minutes held unread: 0".
  - `listKey` (tests/acceptance/S-025/s025-lib.mjs:273) takes `listRows`, which includes the Now row and its title (:267-272).
  - That contradicts specs/S-025.md:75, "A minute's passing changes only the words that name times ('Read 1 min ago', 'Now · <time>')". It also goes beyond :89, which holds only the rows' "numbers and states" until every part is read. And it contradicts the F1 ruling that the time "moves on as later reads land".
  - Not blocking against the work.
- **The as-of time moving on a later open before the page's own branches read.**
  - In my run it moves even earlier than the brief says: at minute 0, when the desk's head read answers 200 with the kept head, and again at minute 1 on a 304. The page's own branches pages come only at minute 2 (calls 5-7).
  - **Against AC11:** it matches the words. specs/S-025.md:105 defines the time as "the last finished read, by AC10". AC10 (:104) counts only the desk's own read and leaves the page's list parts out. AC4 (:59) says a 304 or the kept head "changes nothing". So once the head is confirmed, the kept commits, records and places stand.
  - **What is not yet confirmed:** the branch list itself. AC4 (:66) and AC7 (:98) read it again in the first minutes, and the time overstates how fresh the branch rows are until then.
  - The greyed state also ends at minute 1 (`done = whole && checked`, scheduler.js:920), before that branches read. The owner-ruled locked reading (`laterOpenUnread`, s025-lib.mjs:280-295) counts a later open as unread until its last branches page answers. I see that as a tension with AC6 (:89), not a breach of AC11, and leave its weight to the Design reviewer and the owner (not blocking).
- **S25-9 holds.**
  - `room()` is still -Infinity until a remaining is reported (scheduler.js:836-840), or Infinity where none comes.
  - probe.mjs: the first remaining is reported at log entry 0 (call 1, the head), and the first page request comes at entry 44 (call 4).
  - In the floor case the lowest remaining is 600. The page waits at minutes 12 to 29, with no Late banner and "Checking Service-Desk…" once each minute.

## Not blocking
1. **N1 (B2's remainder):** a deployments read not yet answered is priced at 1 + 8 statuses reads (scheduler.js:791, `STATUSES_PER_CALL`). One page of its answer (`per_page=100`, github.js:159) can name up to 100 deployments. Those statuses reads join the reserve once they are due, because the reserve is counted again after each answer. So the gap is only the in-flight window (round 4's N3).
2. **N2:** under B1, the time in "Can't read since <time>" moves each minute (8:02 … 8:07), because the desk's own read keeps finishing. That is AC11's letter (:105, by AC10). But "nothing from Service-Desk after 8:07 pm shows" is said while the commit list has been failing since 8:00. The reader holds that first-failure time (`failing`), but the page shows `read.ok` (tl-page.js stateNode). This is the Design reviewer's call.
3. **N3:** round 4's N1 is fixed: a page-only call fails the project's read only when it is refused (scheduler.js:1664 and :1688). The tree-read fallback is gone (github.js:399-404) now that the fake answers by tree sha.

## Open questions
1. My launch instructions name docs/archive/OPERATING_MODEL_v2.5.1.md §12 as the checklist. Service-Desk has no docs/archive/, as in round 4, so I followed the brief's Reviewer part, AGENTS.md and CLAUDE.md. This round has no PR body, so the "What this means for you" check does not apply.
2. Should s025-page.test.mjs:39's `listKey` leave out the Now row's title, as contradicting specs/S-025.md:75? That is for the Check author or the owner.
3. On a later open, should the greyed state and the as-of time wait for the opening's first branches read (the locked `laterOpenUnread` reading), or stand as built under AC11's "by AC10"?

Files:
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/scheduler.js (:740-834, :920-928, :1664, :1688, :1856, :2283-2288, :2553-2561)
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/recordevents.js (:467-500)
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/public/timeline.js (:321-331, :391-395)
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/tests/acceptance/S-025/s025-lib.mjs (:267-295)
- Runs: /tmp/claude-0/s/314175813734/scratchpad/rv10/out5/ (base5-S-0xx.tap, head5-S-0xx.tap, unit.txt, probe.txt, probe3.txt, f1.txt, f2-*.txt)
- Probes: /tmp/claude-0/s/314175813734/scratchpad/rv10/tools5/ (f1.mjs, f2.mjs, ml.mjs, probe.mjs, probe3.mjs)
