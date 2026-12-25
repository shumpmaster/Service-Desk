*Recorded verbatim by the Orchestrator from the helper's return (builder-mainline-3), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

## Builder return: main-line dating, round 3 (P-005, S-020)

All three findings are fixed and pushed. One result is not what the brief expected: the S-025 AC1 test at s025-reads.test.mjs:63 still fails after the item/P-005 merge. My change did not cause this; see "Undone" below.

Branch: build/builder/S-020-mainline. It went from 335b8832 to the merge 37d55e66 (origin/item/P-005 at 138fe14a, `--no-ff`, as builder), then to 7c3ecee5, my commit. Pushed; origin matches 7c3ecee5. Worktree: /tmp/claude-0/s/249873984055/scratchpad/wt-mainline

### 1. What changed
- **Finding 1 (blocking).** `PAGE_STORE_VERSION` goes from 1 to 2. The kept read is now saved under a new name, `pageStoreName(project)` = `<project>#page-v2`. On load, the old v1 name (the bare project name) is deleted.
  - `createPageStore` and `memoryPageStore` gained a `remove(name)`.
  - Files: src/lib/scheduler.js and src/lib/store.js, with identical copies in src/public/lib/.
  - Four tests in my lane that looked up the kept read by the bare project name now use `pageStoreName`: tests/desk/s020-sheets-6.test.mjs, s025-cant-read-later-open.test.mjs, s025-cant-read-no-list.test.mjs and s025-later-branches.test.mjs.
- **Finding 2.** `histFirst` is now kept and restored with the read.
- **Finding 4.** When a push read as ahead changes a spec whose whole history is held, the history is now kept. It is marked `grown` with the head it was complete up to. No history read is made.
  - A new `heldHolds(p)` decides whether `form()` gives the held history, using the spec's new text.
  - It gives it when `frozen_at:` names a commit in the held history.
  - It gives it when `frozen_at:` names a day and every later main-line commit, walking back to the held head, falls after that day.
  - Otherwise it gives nothing. That covers no `frozen_at`, a same-day later commit, the new text not yet read, and a held head the walk cannot reach. With no `frozen_at`, a full history would hold two or more changes and give no event either, so the two devices still agree.
  - A history whose first page is held but not its last is still dropped on a change. A rewrite clears `grown`.
  - A history read later clears `grown` for that path.
- **Tests.**
  - New file tests/desk/s020-mainline-kept.test.mjs with 4 tests: finding 4 on a kept device and a fresh one, by day and by named commit; finding 4's cases with no event; finding 2's interrupted two-page history; finding 1 on the desk (a v1 kept read is not restored, the bare name is deleted, the v2 name is saved, and the frozen event appears).
  - tests/desk/s020-mainline.test.mjs: one test's wording now matches the new behaviour. Its assertion is unchanged.

### 2. Why
- The brief's three items: Reviewer findings 1, 2 and 4.
- S-025 AC4 (specs/S-025.md:48-73): a kept read moves to a new store name when its form changes, and the old one is deleted. It also forbids a history read here.
- S-020 AC47: the same records give the same list on a kept device and a fresh one.
- AC1: never a guess, so the kept device shows no event wherever the held history cannot settle the answer.

### 3. What I verified
- `npm --prefix src test` with `S018_CLONES` set: 1988 tests, 1988 pass, 0 fail. The first run, before I updated the four store-name tests, had 6 failures, all lookups by the bare name.
- Build: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp` src/lib against src/public/lib for scheduler.js and store.js: identical.
- Each change reverted on a copy:
  - Version back to 1 with the bare name: only the finding 1 test fails.
  - `histFirst` not restored: only the finding 2 test fails.
  - Old drop on change: the finding 4 kept-and-fresh test fails.
- Locked runners at 335b8832 against my head, compared by test name and by failure message:
  - S-020: 518 tests, 333 pass, 106 fail, 79 skipped on both sides; no changes.
  - S-023: 525 tests, 347/98/80 on both sides; no changes.
  - S-024: 533 tests, 356/97/80 on both sides; no changes.
- S-025 at my head, in a job of its own: 576 tests, 394 pass, 102 fail, 80 skipped. That is the same as the Reviewer's head run, and the same 102 failing test names after normalising names.
- Surface guard:
  - 37d55e66..HEAD: OK.
  - 335b8832..HEAD: FAIL, 10 violations. All 10 are orchestrator commits brought in by the item/P-005 merge, and each is on origin/item/P-005 (checked with `git merge-base --is-ancestor`).
- Outputs are in /tmp/claude-0/s/249873984055/scratchpad/bm3-out/ (the .tap files, run.sh and cmp.py). The unit logs are /tmp/claude-0/s/249873984055/scratchpad/bm3-unit1.log and /tmp/claude-0/s/249873984055/scratchpad/bm3-unit2.log. The base worktree is removed and bm3-tmp is empty.

### 4. Undone
- **The S-025 AC1 test (s025-reads.test.mjs:63) still fails after the merge.**
  - The cause has changed. The helper correction now accepts the 13 events, but it fails each of them on `writer`.
  - Message: `row :151, writer "GitHub", but its main-line commit bf1f6c63 gives "not recorded" by S-020 J1's record writer`, and likewise for the other 12, which are L-0102's 13 events.
  - My change did not cause it. I ran this test alone at 37d55e66 (the merge, without my commit) and got the same 13 messages.
  - Where the two sides disagree: the code's merge line (src/lib/recordevents.js:371) gives writer 'GitHub' for a merge with no `Merged-By:` trailer and no agent author. The locked helper's `commitWriters` (tests/acceptance/S-025/s025-lib.mjs:419-440) says 'not recorded'.
  - It relates to the Reviewer's finding 7, which is about `who` on these rows.
  - I left it alone: the brief allowed three changes only, and the helper is locked.
- **A case finding 4's fix cannot settle without a history read** (which AC4 forbids). A push whose commits fall on or before the spec's freeze day, or that itself names the freeze commit, gives no event on a kept device, while a fresh device may show one.
- Findings 3, 5, 6 and 7 are left as they were, as the brief says.

### 5. Needed outside my lane
- Triage or the Chief of Staff: decide whether the writer on a merge row with no trailer should be 'GitHub' (the code) or 'not recorded' (the locked S-025 helper). That decides whether the AC1 test can pass.
- A possible line for S-025's Known limits on the finding 4 case above.

### 6. Open questions
- Which writer rule wins for the 13 merge-dated rows? (The same question as above.)
- Is a versioned key in the same IndexedDB object store acceptable as AC4's "new store name"? I read it as the analogue of the blob cache's versioned keys.

Nothing came from memory; the index held no notes. Nothing new to save.
