# P-005: the Builder's round 3 return on M7's first piece, the timeline's reader, verbatim

*Recorded by the Chief of Staff (session_01QBwHGNEWNnDQPk2bek2tcZ). The Builder ran round 3 on 7 December 2026, about 6 minutes, on build/builder/S-020-reader, tip 7e74dabd (pushed as a backup), against the Reviewer's round 2 (reviews/S-020-pieces/_reviewer-reader-round2.md). Its return follows unchanged. Item 4 corrects round 2's return (docs/reports/P-005-S-020-builder-reader-2.md, item 3), which is kept as it was.*

## Builder return, round 3: P-005, S-020, the event reader

Round 3's blocking point is fixed: the uptake of the recorded mark is now d4b8f1bd on Service-Desk's main and stays there when later syncs come. The other two fixes are in too, and nothing that passed before has been lost. I did not build rule (x) or (xx)(e) this round.

- **Branch:** `build/builder/S-020-reader`, in /tmp/claude-0/s/879961061283/scratchpad/wt-builder.
- **Tip commit:** `7e74dabd1be19f124721cb8ba8a20270aae37fa1`. This round is that one commit; its parent is round 2's a46777e6.
- **Identity:** author and committer are both `builder <builder@agents.invalid>`. Trailers: `Agent-Session: session_01QBwHGNEWNnDQPk2bek2tcZ/builder-S020-reader-3`, `Spec: S-020`, `Outcome:`.
- **Not pushed or merged.**
- **Lines this round (copies in src/public/lib not counted):**
  - code: 27 added, 22 deleted
  - tests: 60 added, 1 deleted
- **Lines since 164d19ba:** code 1,702 added and 6 deleted; tests 357 added and 4 deleted.

### What I did, item by item
1. **The uptake ("Who decided" (b), specs/S-020.md:415; tests/acceptance/S-018/README.md:144). Blocking; fixed.** In src/lib/recordevents.js, `uptakeIndex` now:
   - finds the ledger entry naming S-042 and reads its `date:`;
   - takes the first main-line commit, on or after that day, that changed both docs/LEDGER.md and governance/OPERATING_MODEL_VERSION;
   - requires main's version file to read 3.9.0 or later.

   On Service-Desk that is d4b8f1bd (L-0062, dated 2026-12-01, committed 2026-12-01T03:11:41Z).

   New tests in tests/desk/s020-reader-round3.test.mjs, built on the locked case S018-J1-who-decided-b-after. The case file is only read; the tests add commits in memory, as the Reviewer's probe did.
   - **Real records:** `questions/P-005-copying-job.md` gives who chief-of-staff, on_behalf_of owner.
   - **A later commit like 9c50e328 (version 3.10.0, changing both files, ledger L-0077 added):** still chief-of-staff and owner.
   - **A later sync changing only the version file (3.10.1):** still chief-of-staff and owner, so (b) stays on.
   - On round 2's code, the two later-sync tests failed (I checked by stashing this round's source changes) and they pass now.

2. **The writer from a commit with no trailer (:409). Fixed.** `agentAuthor` in src/lib/eventbase.js now recognises only `orchestrator <orchestrator@agents.invalid>`. Any other `<id>@agents.invalid` author with no trailer gives `not recorded`.
   - Test: in tests/desk/s020-reader-round2.test.mjs, "The record writer …". A `builder` commit with no trailer gives `not recorded`, the same commit with an `Agent-Session:` trailer gives `agent builder`, and `orchestrator` with no trailer gives `the Orchestrator`.

3. **A session start with no `doing` (AC1). Fixed.** Its title is now `not recorded`, not `''` (src/lib/sessionevents.js).
   - Test: in s020-reader-round3.test.mjs, "J16, AC1: a session start with no `doing` line is titled `not recorded`". It failed on round 2's code and passes now.

4. **Correction to round 2's return.** Round 2 said "In the locked case, L-0001 now gets 74d2e974 at 2026-09-24T14:59:13Z." That is wrong.
   - On S018-J1-ledger-rulings the reader gives L-0001 `{"who":"owner","writer":"not recorded","recorded_at":"not recorded","source":"docs/LEDGER.md:5@ee166218…"}`.
   - All 138 rulings have `recorded_at` `not recorded`.
   - This is the correct answer. The case's main is not among its two commits, so the read holds no first-parent line, and 74d2e974 is not on Personal-Org-Operating-Model's first-parent line anyway. Its main-line adding commit is cce4767f, which the case does not hold.
   - My round 2 desk test for the ledger uses records I built, with a held main line; it shows the rule, not this case.

5. **Left as you asked:** the AC8 reading and the ledger approximation are unchanged.

6. **Rule (x) and (xx)(e): not built this round, for lack of time.** S018-J1-experiment-checks-and-x and S018-J1-summary-rounds still fail, as in rounds 1 and 2.

### Verified (commands and output)
- **Locked suite:** `S018_CLONES=/home/user node --test tests/acceptance/S-020/` gives 512 tests, 176 pass, 257 fail, 79 skipped. Compared by test name with the runs at 164d19ba, round 1 (630c9f10) and round 2 (a46777e6), no test that passed in any of them fails now. The `read` tests still failing are the same as in round 2:
  - J1 experiment-checks-and-x: rule (x)
  - J1 summary-rounds: (xx)(e)
  - AC51 at-work: the read assertions pass; it fails at the view call
  - the two AC47 whole-list tests: they need the view

  My case checker gives 67 pass and 2 fail.
- **`npm --prefix src test`:** 1636 tests, 1636 pass, 0 fail, 0 skipped.
- **`npm --prefix src ci`:** added 40 packages. It reports 5 high severity vulnerabilities; this branch does not change dependencies.
- **`npm --prefix src run build`:** `build: PASS (3 connected projects; 47 page modules in step)`.
- **`cmp src/lib/X src/public/lib/X`:** identical for eventbase.js, eventnumbers.js, eventreader.js, recordevents.js, sessionevents.js, reviewrounds.js and events.js.
- **`python3 governance/checks/surface_guard.py diff --range 164d19ba..build/builder/S-020-reader --branch build/builder/S-020-reader`:** `OK: 4 commit(s) in 164d19ba..build/builder/S-020-reader checked (0 merge(s) skipped, 0 exempt, 0 human)`.
- **`git status --short`:** clean.

### Changed, by file (this round)
- **src/lib/recordevents.js:** `uptakeIndex` works from the S-042 entry's date; `dayOf` moved to module level.
- **src/lib/eventbase.js:** `agentAuthor` recognises only the Orchestrator's identity; its doc comment updated to match.
- **src/lib/sessionevents.js:** a start with no `doing` is titled `not recorded`.
- **src/public/lib/:** regenerated copies.
- **tests/desk/s020-reader-round3.test.mjs (new):** 4 tests.
- **tests/desk/s020-reader-round2.test.mjs:** the writer test updated for item 2.

### Undone
- Rule (x) and (xx)(e).
- The view side of AC51 and AC47.

### Needed outside my surface
- **Check author:** a locked case holding 9c50e328, to pin the uptake on real records, and a ruling on AC8's reading.
- **Spec or check author:** if ledger times are to be read more often than they are now, the read would have to carry docs/LEDGER.md's patch or its per-commit contents.

### Open questions
1. **The uptake test uses the commit's UTC date.** It compares the commit's committer day in UTC with the entry's `date:`. A commit made late on the entry's local day could carry the next UTC day; it is still found, as "on or after". A commit dated before the entry's day is never taken.
2. **Still open from earlier rounds:**
   - AC47's numbering of events with no milestone, which is with the owner.
   - The (xviii) leftovers the Reviewer noted: a session's `who` and a pull request verdict file's `who` in a project with no roster.
