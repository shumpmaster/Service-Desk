Verdict: FAIL
Outcome: Round 4 fixes R3-B1 and N-A to N-D, and every run is clean, but one sheet tells the owner that Mark as seen "starts the count there" right above the line saying Mark as seen can't be kept, where the button is not offered.

## In plain words
The main problem is fixed. Mark as seen no longer loses events when the list it was counted from is out of date. Probe P2 now keeps the 12:00 event as new. The button no longer appears when it would do nothing. No locked test got worse, and the same five bell tests now pass in every runner.

One false sentence is left, and it blocks. Take a device whose storage can be read but not written, for example because it is full. If a project there has no last look yet, the sheet says "Model-Lab has no last look on this device yet: Mark as seen starts the count there." The sheet offers no Mark as seen. The next line reads "Mark as seen can't be kept on this device… each visit is a first look." The fix is one condition.

## What I ran
- Checkout: /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell at 64d23029. Its tree was clean before and after.
- Baseline: a detached worktree at c6462c87 (rv-bell/base), with `npm ci`. I removed it with `git worktree remove --force`, needed because of its node_modules.
- `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`. TMPDIRs rv-bell/tmp/{b,h,n}, emptied after each run. All three are empty now.
- **Surface guard:** `surface_guard.py diff --range c6462c87..64d23029 --branch build/builder/S-020-bell` printed "OK: 11 commit(s) in c6462c87..64d23029 checked (4 merge(s) skipped, 0 exempt, 0 human)" and exited 0.
- **cmp:** all 56 files in src/public/lib are byte-identical to their src/lib sources. src/lib also holds access, api, configcheck and github, which are server-only and absent from public/lib on both sides.
- **Desk tests:** `npm --prefix src test`, with S018_CLONES set: 1866 tests, 1866 pass, 0 fail, 0 skipped.
- **Build:** `npm --prefix src run build` printed "build: PASS (3 connected projects; 56 page modules in step)".
- **Locked runners:** compared by test name, with the set of results per name (round 3's flip.py).
  - My first background job hit the 2-hour tool limit during S-020, because the machine was heavily loaded by other reviewers' runs. I reran S-020 on both sides to completion.
  - S-025 ran with `timeout 7000` and finished.

| Runner | c6462c87 (pass / fail / skip) | 64d23029 (pass / fail / skip) |
|---|---|---|
| S-025 | 390 / 106 / 80 | 395 / 101 / 80 |
| S-024 | 348 / 105 / 80 | 353 / 100 / 80 |
| S-023 | 339 / 106 / 80 | 344 / 101 / 80 |
| S-020 | 325 / 114 / 79 | 330 / 109 / 79 |

  - Both sides have the same test names in every runner: S-025 has 520 names, S-024 477, S-023 469 and S-020 463. None is missing on either side.
  - Exactly five tests change in each runner, all from fail to pass: the S-018 J14 tests (the label and counts, Mark as seen, the first open, storage that can't be written, and "not recorded" times).
  - The "ledger: each S-020 copy…" test now passes on both sides, because c6462c87 carries the allowance.
- **Probes:** in-memory node scripts in /tmp/claude-0/s/370755368728/scratchpad/rv-bell/probe4/. p.mjs covers P2, N-A, N-B, a list read at exactly the look, eight quiet states, five welcome states and a future-dated event. ck.mjs covers storage that can't be written while looks are held.
- **Commits:**
  - All three new commits are by `builder <builder@agents.invalid>` (author and committer): e6bd0fc3 (the merge of c6462c87), 01371841 and 64d23029.
  - Each ends with an `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13d` (or `-13e`) and `Spec: S-020` trailer.
  - None names a model or a co-author.
  - e6bd0fc3 brings in only item/P-005's three files: _critic-checks-research-2.md, the S-020 README and s020-ledger.test.mjs.
- **PR-body rule ("What this means for you"):** the REST list of open PRs shows only #473, and none exists for build/builder/S-020-bell. There is no body to check, so the rule could not be applied.

## Blocking finding
**R4-B1. With storage that can't be written but a look already held, the sheet points to a Mark as seen it does not offer.** (src/lib/tl-bell.js:453; the offer is decided at :397)
- noCompareLines adds ": Mark as seen starts the count there" whenever `b.changes` is true. Its offer check does not look at `b.cantKeep`. When cantKeep is true, the sheet shows the can't-keep words instead of the button.
- How the state is reached: timeline.js:540–541. After a failed write, markSeen returns `{ looks: <the old looks>, kept: false }`, and the page sets `cantKeep: true` while keeping those looks. The bell is then not a first look, so a counted project with no look lands in `fresh0`.
  - Example: the owner had marked Service-Desk earlier. Storage is now full, Model-Lab is counted for the first time, and the owner taps Mark as seen.
- Probe ck.mjs, with looks {Service-Desk: 06:00} and cantKeep, on both the quiet sheet and the sheet with new events, gives:
  "Model-Lab has no last look on this device yet: Mark as seen starts the count there. … Mark as seen can't be kept on this device: its storage can't be written here, so each visit is a first look."
- Why it blocks:
  - It breaks the call under test ("no word of a button that isn't there"), which is also the stated outcome of commit 01371841.
  - The two sentences contradict each other. "Each visit is a first look" is also shown under a sheet that is comparing.
- Fix: use `b.changes && !b.cantKeep` at :453, and add a desk test with looks held and `cantKeep: true`. No test covers this state today; the cantKeep tests at s020-bell.test.mjs:118 and :274 both use `looks: {}`.

## The calls, tested
- **Mark as seen writes `min(list's as-of time, tap)`, never earlier than the previous look: holds.**
  - P2 (look 09:00, list read 10:00 in this visit, event 12:00, tap 15:00) stores 10:00. After a full read the total is 1.
  - The desk test at s020-bell.test.mjs ("R3-B1 … probe P2") also checks that the value never moves back and never passes the tap.
- **A list strictly older than its look reads "Nothing to compare yet"; a list read at the moment of the look counts as compared: holds.**
  - N-B probe, for a kept list and for one read in this visit: the label reads "Nothing to compare yet in Service-Desk", and the line reads "Service-Desk's list was read at 2:00 am, before you last looked, at 6:00 am: it is compared once it is read again."
  - EQ probe (list read at the look): "Nothing since you looked", with no button, since a tap would write nothing.
- **Mark as seen is offered only when a tap would change a stored look: holds.**
  - P6 (round 3's N-A state) gives changes=false and no button.
  - Wherever a button is drawn, `changes` is true.
  - Exception: under cantKeep, no button is offered, as the call intends, but R4-B1's words still point to one.
- **The welcome: mostly holds.**
  - A project counted: Mark as seen is named and the button is offered.
  - None counted: "…The count of what's new starts from a project's page, once you open it."
  - Only the portfolio: "Welcome. This is all your projects at once."
  - A project counted, storage can't be written: the can't-keep words.
  - See N-1 for storage that can't be written with no project counted.
- **`lists: false` on the portfolio: holds.** deskWorld sets `lists: true` at timeline.js:342 and `lists: false` at :383, and the bell reads `pg(p).lists !== false` at :660.
  - A project with no page entry now reads "Not counted yet" (desk test dom3), which removes round 3's fragility.
  - timeline.js has 5 hunks against 3fe8bd6c, as the Chief of Staff's call allows.
- **The Builder's new words:**
  - "Compared with your last look: X (last …)." This is plain and true under the heading "Nothing since you looked". "last" there means the last event, which is a little ambiguous next to "last look". Not blocking.
  - "X has no last look on this device yet: Mark as seen starts the count there." True only while the button is offered (R4-B1).
  - "X's list was read at …, before you last looked, at …: it is compared once it is read again." Plain and true.
  - "Nothing counted" (heading): plain and true. It appears only when no project is counted.

## Round 3 findings
- **R3-B1:** fixed (see above).
- **N-A:** fixed. Desk test "N-A: Mark as seen is offered only where it would change a stored look".
- **N-B:** fixed. Each project is named once in the label, and the test splits the label by name to check this.
- **N-C:** fixed. The quiet heading is short ("Nothing since you looked"), and the line under it names the projects once. "Not counted yet" is said once.
- **N-D:** fixed. The comment at s020-bell.test.mjs has moved to its own line.

## Checklist (OPERATING_MODEL v2.5.1 §12, "Reviewer brief")
1. **Mechanism:** real. `seen.upTo` is the list's as-of time for every counted project (tl-bell.js:207–211), and `changes` (:252–258) is computed from the same values markSeen uses. Nothing is special-cased.
2. **Test changes:**
   - Strengthened: the P2 test, the N-A, N-B and words-once tests, the welcome tests, and the `lists` flag tests (DOM and deskWorld).
   - Neutral: the sheet-text assertions updated to the new words. Two fixtures moved Lab's look earlier (15:00 and 2026-12-09T12:00) so that their kept lists stay newer than the look and the tests still exercise the quiet and kept paths. The test "kept[A] equals NOW" is tighter than ">LOOK".
   - Weakened: none.
3. **Likeliest production failures:**
   - (a) Storage that can't be written while looks are held: R4-B1, not covered.
   - (b) A list out of date when the owner taps: covered (P2).
   - (c) The portfolio misdetected: covered (deskWorld test).
4. **New dependencies, network calls or data flows:** none.
5. **Rulings:**
   - L-0094 holds.
   - L-0095's "nothing lost" holds for the list's age. Two narrower windows remain (N-2 and open question 1).
   - The departure from "the moment" is the Chief of Staff's call, to be recorded at the join.
6. **Redesigns:** not applicable.
7. **Surface guard:** OK.

## Non-blocking findings
- **N-1 (tl-bell.js:333–334).** With storage that can't be written and no project counted, the welcome says "The count of what's new starts from a project's page, once you open it." It does not give the can't-keep words. On such a device the count never starts. The sheet has both lines; the welcome has only the promise. The Chief of Staff's call ("when storage can't be written, it uses the sheet's can't-keep words") is not met in this state. Probe p.mjs "W cantKeepNone".
- **N-2 (scheduler.js:1792, 1831, 1860).** I found this by reading the code; I did not probe it.
  - The list's as-of time is `lastSuccessAt = clock.now()`, taken at the end of the cycle.
  - The page's list is read at the start of the cycle (`loadPage`), before the poll, blob, verdict, waited and jobs phases.
  - An event that occurs inside that cycle (for example a run starting during the blob phase) is not in the list but is dated before `listAt`. Mark as seen then puts the look past it, and it is never shown as new.
  - The window is one cycle long, much narrower than R3-B1's. Recording the time at the start of the cycle's page read would close it.
- **N-3 (future-dated event).** If an event's time is later than its list's read time (clock skew), Mark as seen writes the list's time and the event stays new. The button then disappears (changes=false), so the sheet shows "1 thing happened while you were away" with no Mark as seen until a later read moves past it. Probe p.mjs "SK". This is rare and harmless, but AC50's "Mark as seen clears all of them" does not hold there.
- **N-4 (timeline.js:528–529).** The comment still says Mark as seen "writes the moment it is pressed". Stale.

## Open questions
1. J14 counts events whose occurred_at (for a commit, its author time) is after the last look. A commit made before a look but pushed after it is never shown as new, whatever Mark as seen writes (events.js:217). The frozen rule itself makes "nothing lost" (L-0095, and the Chief of Staff's reading) unreachable for late-pushed commits. Should the owner be asked, or should this go in the ledger as a known limit?
2. As in round 3, writing the list's time rather than "the moment" departs from J14 and AC50's wording. The Chief of Staff says this goes to the ledger at the join. I am confirming that it is still pending.
3. Process: Service-Desk does not hold docs/archive/OPERATING_MODEL_v2.5.1.md. I used /home/user/Personal-Org-Operating-Model/docs/archive/OPERATING_MODEL_v2.5.1.md §12, "Reviewer brief", items 1–7.

## Housekeeping
- I edited nothing in the repository. The baseline worktree is removed and my TMPDIRs are empty.
- I stopped no process. None of mine is left running. The S-025, S-020 and map runs still going belong to other agents.
- Nothing in this report came from memory, and I found nothing worth saving.

Outputs are in /tmp/claude-0/s/370755368728/scratchpad/rv-bell/out4/: {b,h}-S-0{20,23,24,25}.tap, head-npm.txt, head-build.txt and status.

Probes:
- /tmp/claude-0/s/370755368728/scratchpad/rv-bell/probe4/p.mjs
- /tmp/claude-0/s/370755368728/scratchpad/rv-bell/probe4/ck.mjs

Key files:
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell/src/lib/tl-bell.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell/src/public/timeline.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell/src/lib/scheduler.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell/tests/desk/s020-bell.test.mjs
