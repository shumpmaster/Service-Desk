Verdict: FAIL
Outcome: The page now reads, keeps and places as S-025 says, and no locked test that passed before fails now, but three faults block: the page never shows "Can't read" when its commit list keeps failing, the desk's reserve leaves out several kinds of its own reads, and the project's own test suite now has a failing test.

This is round 4, so this FAIL goes to the owner. The three blocking findings are B1 to B3 below. Each is small to fix. Everything else the brief asked me to check holds, or is a fault in a locked test rather than in the work.

## What I ran
I ran these at the review range 7aa3caa2..0f16030a, checkout /tmp/claude-0/s/314175813734/scratchpad/wt-review. The baseline was a detached worktree at 7aa3caa2, which I have since removed. Every run used `S018_CLONES=/home/user` and its own TMPDIR under /tmp/claude-0/s/314175813734/scratchpad/rv10/tmp, which is empty now. The checkout's `git status` is clean.

**Locked runners, compared by test name** (TAP output, nested name and depth as the key; tools/tapcmp.py):

| Runner | 7aa3caa2 | 0f16030a |
|---|---|---|
| tests/acceptance/S-025/ | 575: 327 pass, 168 fail, 80 skip | 575: 353 pass, 142 fail, 80 skip |
| S-024/ | 533: 314 / 139 / 80 | identical, test for test |
| S-023/ | 525: 306 / 139 / 80 | identical |
| S-020/ | 518: 292 / 147 / 79 | identical |

- **No pass turns into a fail.** In S-025, 26 tests go from fail to pass.
- **Three S-025 tests are still red:** the E3 test (red by design), s025-page.test.mjs:35 and s025-reads.test.mjs:67.
- **The first-open figures (S-025 run):** every part is read by minute 25, at 3,377 counted requests (2,557 of them the page's) over 220 calls, with no wait at the floor.

**The other checks:**
- **`npm --prefix src test` with S018_CLONES set:** 1,775 tests, 1,774 pass, 1 fails (B3).
- **`npm --prefix src run build`:** PASS (3 projects, 54 page modules in step).
- **`cmp`:** each changed src/lib file that has a src/public/lib copy is byte-identical to it: eventbase, events, recordevents, scheduler, store and tl-page. api.js and github.js are server code and have no copy.
- **`surface_guard.py diff --range 7aa3caa2..0f16030a --branch build/builder/S-020-page`:** OK, 1 commit.
- **`v3_checks.py scope --base 7aa3caa2`:** OK, every spec-scoped commit is inside its Areas touched.
- **Authorship of 0f16030a:**
  - author `builder <builder@agents.invalid>`;
  - trailers `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-10d` and `Spec: S-025`;
  - no co-author line and no model name.

**Probes** (read-only scripts in /tmp/claude-0/s/314175813734/scratchpad/rv10/tools/, outputs in rv10/out/):
- probe.mjs and probe2.mjs: the floor case, minute by minute;
- probe3.mjs: the commit list failing 8 times;
- probe4.mjs: a later open from a store kept at b9a001ee, with a push.

## Blocking
**B1. S-025 AC3 is not built for whole-list failures.** AC3 (specs/S-025.md:50) says a commit-list page, branches page, compare or tree read that keeps failing "shows AC16's can't-read state from its third failure until it is read".
- In the code, `failed()` (src/lib/scheduler.js:2311-2320) only counts strikes for these reads.
- `desk.pageReads` (scheduler.js:812-822) passes no failure state to the page.
- **probe3:** the commit list answered 502 at minutes 0 to 7. At every minute from 0 to 13 the page said "Checking Service-Desk…" and never "Can't read". The desk's own read of the project had succeeded by then ("Waits on you here 2" was drawn).
- This is the same fault round 3 reported: S-020:553 requires a part that cannot be read to show the can't-read state.
- The locked case (s025-reads.test.mjs:200) checks only that the list is asked again, not what the page shows, so it passes.

**B2. The desk's reserve does not price every read the desk still has to make, each at the most it can make (S-026 AC1, Words, specs/S-026.md:19-22).** It is not margin-only: it prices the required blobs (1 each) and histories (2 each), the optional records, the compares, the extras and J24's commits reads. probe2 shows it working: in the floor case the page took about 570 counted requests before the reset while the desk's own read went on, and the remaining never went below 600. But four kinds of read are priced short (scheduler.js:714-735):
- **(a) The pulls read** is priced 5 once (scheduler.js:721). The Words price each page still to come of a cold read at 5, up to 3 pages, so up to 15.
- **(b) A deployments read** is priced 1 (scheduler.js:725-726), with none of the statuses reads it makes due ("counted with one statuses read for each deployment it can ask"). deploysDue also cuts each list to 8 (scheduler.js:644), so anything due past 8 is not priced at all.
- **(c) The verdict, waited J20 and staged-judgment reads** are one flat 5 (AFTER_PRICE, scheduler.js:41 and :727), added only when the project has any pull request.
  - verdictPhase makes one call for each own-branch pull request (scheduler.js:1456-1477).
  - waitedPhase makes one files read, price 3, for each waited pull request (scheduler.js:1500-1513).
  - The staged judgment can take up to 5 commit times and 5 job logs, about 20 (github.js:55-58).
- **(d) The next poll's parts with no ETag held** are priced (POLL_PRICE_COLD, 10) only when the project holds no ETag at all (scheduler.js:716 and :728). The owner checks of heads not asked before (up to 3, github.js:51) and AC79's lists for candidate heads not asked before (github.js:48-52) are never priced, though the Words count them.

The locked bound cannot see this, because `raisedFloorErrors` checks only against 500 + 100 (tests/acceptance/S-025/s025-lib.mjs:155). On Service-Desk's first open these kinds are small, so the locked figures hold. In a busy hour they eat into the margin without anything showing it, and the margin is the only thing between the desk's own reads and the 500 floor.

**B3. The suite has a failing test that passed at the baseline.** tests/desk/s020-first-open.test.mjs:151 throws `Cannot convert undefined or null to object` at 0f16030a. It reads `pr.files`, `pr.filesUnread` and `pr.mainLine`, which the new `pageReads` no longer returns.
- At 7aa3caa2 the same test passes: 6,129 events, the main line at 4,750 commits.
- Without S018_CLONES it is skipped, which hides it.
- The fix is to update the test to the new form. Until then the full suite is red, so the branch cannot be accepted.

## Points the brief asked about
**s025-page.test.mjs:35 (AC6, a later open): the test is wrong.**
- probe4 shows the only change at minute 1 is the At work row: "At work now" becomes "At work now · no AI session here" once the runs at work are read. The list rows change only once, at minute 3, when the reader runs again after the push (reader runs: minute 0 once, minute 3 once).
- `rowsKey` (s025-page.test.mjs:13) includes the "at work" row. S-025's Words (specs/S-025.md:22) define the page's list as running "from its first phase row to Now", and say At work now's parts "are its own".
- So the test contradicts S-025:22. The work follows AC6.

**s025-reads.test.mjs:67 (AC1): the test is wrong on both kinds of error it reports.**
- **The open card queue/P-004-dor-fail-1.md.** The work draws it at 2026-11-04T20:53:44Z, the dispatch-log `card` line's time. The test wants the card file's adding commit, 2a09981a at 20:54:17. S-018 J1 takes the card's event from the dispatch log's card line (specs/S-018.md:267) and picks the earliest card line (:414). The locked S018-J2-model-step case expects exactly 20:53:44Z, and S018-J1-two-card-lines does the same; both pass at 0f16030a.
- **The 20 handover files (2026-11-02 to 11-08).** The work writes `agent chief-of-staff`. The test wants each adding commit's writer ("the Orchestrator"). S-018 J1:267 says "handover: a handover file in docs/handoff/ on main … `writer` `agent chief-of-staff`", and the locked S018-J1-session case expects that; it passes.
- The test's `datedByAdding` (s025-reads.test.mjs:28) leaves out only dispatch-log/ and the ledger, so it applies AC1's rule to records that S-018 J1 (which S-020 and S-025 AC13 leave standing) dates and attributes differently. It contradicts specs/S-018.md:267 and :414.
- Apart from those, 978 events are dated and written by their adding commits, 482de75b included.

**The tree read against S-001 J1.**
- S-001 J1 step 4 reads `git/trees/{treeSha}?recursive=1` (specs/S-001.md:14551-14552).
- The poll asks by tree sha first, which matches J1. After a 404 it asks by the head commit's sha, and from then on it always asks by commit sha in that process (module-level `TREE_BY_COMMIT`, src/lib/github.js:108 and :401-409). J1 does not name this fallback.
- The page makes no tree read of its own. It takes the record set from the desk's own tree at the new head (scheduler.js:2155-2219), even where S-025 AC4 names a tree read for the 300-file case.
- **Why it is there:** the S-025 fake answers trees only by commit (tests/acceptance/S-025/s025-github.mjs:272-276).
- **Cost:** on GitHub, nothing, because a tree sha from the branch read does not 404. On a host that 404s, one counted request per repository per process. Neither the reserve nor AC7's figures count it, so it comes out of the margin of 100; on S-026's figures that is negligible.
- **Not blocking**, but the fake differs from GitHub here, and that belongs with the Check author rather than being worked around in the desk's code.

**S-020 to S-024 totals:** unchanged, as the table shows. The older fakes send no rate-limit headers. `rateWatch` (src/lib/api.js:298, :374, :381) then reports `{unreported: true}`, `noteRate` sets `unreported` (scheduler.js:699-708), and `room()` gives Infinity (scheduler.js:737-741).

**Where each call is sized** (all in src/lib/scheduler.js):
- **Poll call:** the runs at work go in only when `room() >= ACTIVE_PRICE` (3), at :1670.
- **Blob calls, while the desk's required reads remain:**
  - the desk's own batch is sized at :1574-1577, and the page's part at :1578, `pagePart(st, BLOB_BATCH - used, need)`;
  - the cycle's last call goes to the page alone if no call carried a page part, at :1566-1570, through `pageOnlyCall` (:1548-1557, `pagePart(st, BLOB_BATCH, need)`).
- **Blob calls, after the required reads:** the desk's pulls, extras, deployments, commits, optional records and retries are placed first (:1593-1629), then the page's part at :1631. The page-only last call there is at :1590-1594.
- **The sizing itself:** `pagePart` (:746-764) takes `units = min(left, floor(room))`. `room()` (:737-741) is the remaining less 500 less `reserve()` (:714-735, margin 100). `noteRate` (:699-708) keeps the lowest remaining of the hour. The call wrapper at :203-209 feeds it from each answer's `rate`.
- **No page part:** the verdict, waited and jobs calls, and "Earlier", which now reads nothing (:839).

**S25-9: confirmed.**
- `room()` is -Infinity until a remaining has been reported, so the first poll carries no runs at work and no blob call carries a page part.
- In probe.mjs, the first remaining was reported at log entry 0 (call 1, the head). The first page request came at entry 45 (call 4).

**S25-2 (AC10's live label): partly checked.**
- **The code:** the home label takes each project's `lastSuccessAt` (timeline.js deskWorld; tl-home.js:119-138, :315-318). That is set only when the cycle's outcome is ok (scheduler.js:1708). `blobPhase` reports "pending" only for the desk's own `missing` reads, so the page's parts do not count.
- **The run:** in the floor case, the desk's own read finished at minute 11 to 12. The page then waited at the floor from minute 12 to 29, with no Late banner and "Checking Service-Desk…" shown once at every minute. The locked AC10 test passes.
- **What I could not see:** the reads kind returns the page's view, which does not hold the home screen's "Live · as of" words, so I did not see the label itself drawn. The exception is N1.

## Not blocking
1. **N1. A page-only call that fails can fail the project's read.** In the first loop, a page-only call that fails for any reason, not only a refusal, is returned as the project's read failing (scheduler.js:1569). A transport error on a call that carries only page reads can then show the project as can't-read or late, against AC10.
2. **N2. An answer with no `rate` field counts as "unreported".** scheduler.js:207 treats any answer without `rate` that way, including the function's early replies, such as the token error. Until a report arrives, `room()` is then Infinity, so at most one call's page part is sized with no limit.
3. **N3. Page parts in flight in another project are not subtracted.** S-026 AC1's room subtracts "the price of the page's parts of calls sent and not yet answered". Within one project calls are made one at a time, but `room()` does not subtract another project's page part still in flight. That project may be reading because `cardsNeedMain` holds.
4. **N4. Production fetches carry a test-only field.** Every fetch sends `s025For` in its options (github.js:232, :249). Fetch ignores it, so it does no harm.
5. **N5. The old desk test's fake gives no `Link` header.** In tests/desk/s020-first-open.test.mjs, the commit list then reads as one page. That is why that run shows 2,592 events. It is a fault of the test's fake, not of the desk.

## Open questions
1. My launch instructions name docs/archive/OPERATING_MODEL_v2.5.1.md §12 (L-0112) as the checklist. /home/user/Service-Desk has no docs/archive/; its operating model is 3.10.1, and earlier handoffs log the same gap. So I followed the brief's Reviewer part, AGENTS.md and CLAUDE.md. This round has no PR body, so the "What this means for you" check does not apply.
2. Should s025-reads.test.mjs:67 and s025-page.test.mjs:35 go to the Check author, as contradicting specs/S-018.md:267 and :414 and specs/S-025.md:22, or should the owner rule which spec governs the card's time and the handover writer?
3. Should the S-025 fake answer `git/trees/<tree sha>` as GitHub does, so that the desk's fallback (github.js:401-409) can be dropped?

Files:
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/scheduler.js (:41, :207, :644, :699-764, :812-822, :1548-1631, :1670, :2311-2320)
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/github.js (:108, :401-409)
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/tests/desk/s020-first-open.test.mjs (:151)
- Runs: /tmp/claude-0/s/314175813734/scratchpad/rv10/out/ (base-S-0xx.tap, head-S-025.tap, head2-S-0xx.tap, unit.txt, probe.txt, probe2.txt, probe3.txt, probe4.txt)
- Probes: /tmp/claude-0/s/314175813734/scratchpad/rv10/tools/ (probe.mjs, probe2.mjs, probe3.mjs, probe4.mjs, tapcmp.py)
