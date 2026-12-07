Verdict: PASS
Outcome: Round 2's one blocking finding is fixed: `changed_at` now follows J4 and reads "not recorded" only when `due_at` does. The fix broke nothing, and every locked failure left is one that ruling 5 leaves by decision or that belongs to a later piece.

Tip reviewed: df745c0b (one commit on 28d99334). I read rulings-home-r3.md and design-home-r2.md. I did not read the Builder's return.

## What I ran
- **Locked tree:** `S018_CLONES=/home/user node --test --test-reporter=tap tests/acceptance/` at df745c0b: 700 tests, 328 pass, 370 fail, 2 skipped. Compared by test name:
  - **Against b92d9822:** none that passed before fails now, 25 new passes, no new skips. The S-009 baseline check passes, and tests/desk/sandbox-helpers.mjs is still identical to base.
  - **Against round 1 (7b1e21ce):** 19 tests that passed then still fail. Every one fails only on the J4 form check at d3-lib.mjs:117-118, and only for entries whose `due_at` is "not recorded" because the case's read lacks the record. Each such entry's `changed_at` is "not recorded" too, as ruling 1 says it must be. The entries are:
    - deploy:45202613953/1 and deploy:37686411421/2: the read has no deployment.
    - P-005-dor-2: its gate case's commit is not in the read.
    - The hold cards in the merge and missing-card cases: not every hold card's adding commit is in the read.
    - status:P-004: the read has no adding commit for its status file.
    - question:Q-033: no pull request in the read.
    These are ruling 5's third item, left to the Definer and Check author. The only other failures in those files are S-018's six-kind form rejecting `hold` (superseded) and the not-built handovers and `views`.
  - **Against round 2 (28d99334):** none that passed fails now, 6 new passes.
- **Desk suite:** `npm --prefix src test`: 1698 tests, 1698 pass, 0 fail.
- **Build:** `npm --prefix src run build`: "build: PASS (3 connected projects; 53 page modules in step)".
- **Copies:** `cmp` of every src/lib/*.js with its src/public/lib copy: all identical.
- **Surface guard:** `surface_guard.py diff --range b92d9822..build/builder/S-020-home --branch build/builder/S-020-home`: "OK: 7 commit(s) … checked".
- **Clean and in scope:** `git status` is clean. No file changed under tests/acceptance, checks, specs, governance, src/notify, src/functions, src/config or src/package.json. sandbox.js still differs from base by one line.
- **Probes:** scratchpad probe/p1.mjs and p6.mjs.

## Findings
1. **Round 2 finding 1 (`changed_at`) is fixed.** changedAt (src/lib/tl-waiting.js:183-195) now gives `due_at` unless a later commit in the read touched the entry's file or a decision card's notes. It reads "not recorded" only when `due_at` does.
   - p6: a hold card due 2026-12-01T10:00Z, last touched 2026-12-03T10:00Z, gets `changed_at` 2026-12-03T10:00Z.
   - sd-hold-open and sd-hold-closed now pass under S-019 and S-020; in round 2 they failed only on `changed_at`.
2. **Ruling 2 (the period) is in, and the locked check passes again.** The period is back at tl-home.js:448, and both copies of AC14 "Checking <project>…" pass.
3. **Ruling 3 (the dark badge) is in.** timeline.css:230 sets `.tl-tbadge { color: #1c1c1e; background: #e5e5ea; box-shadow: 0 0 0 2px #2c2c2e }` in the dark scheme. That matches bundle.css:846 `[data-theme="dark"] .dk-nybadge` exactly. The three hex values were added to the AC17 test's LIBRARY_LITERALS (s020-shell.test.mjs:251), which is justified on the same grounds as the round 1 list. The selector stays under `.tl…`, so no core screen changes.
4. **Ruling 4 (kept rows on a project the desk can't show) is in.** deskWorld sets `keptAt` from the read the kept entries came from (timeline.js:124, :142). homeModel uses it for the row's as-of time and gives a can't-show reason (tl-home.js:250-253). The row and the block both say "can't show" (tl-home.js:335, :418-421).
   - p6: entries kept from the 9:59 am read, then a newer read at 10:04 am whose draw fails. The row reads "As last read, at 9:59 am: the desk can't show Service-Desk now". The block reads "Can't show this project … So nothing from Service-Desk after 9:59 am shows". The kept read's time is used, not the newer read's.
   - This adds one more change to timeline.js, within the budget ruling 4 raised.
5. **The fix made nothing worse.**
   - p1: every case that read "not recorded" in round 2 still does. No due time is filled from another moment.
   - Ruling 5's items (the page does not read `pending_deployments`; `deploy:<id>/not recorded`; due times the reads lack) are unchanged.
6. **Locked home and J7 failures are the same later-piece ones as before.**
   - Failing: AC14 "Read 1 min ago" (project page); both AC16 tests and both AC54 tests (project page, About, Needs you); J7 "stopped, with something waiting" at `#/t/needs`.
   - Passing: AC9, AC14 "Checking", AC14 Late, and J7 stopped, unknown, up, late and handed-record.

## Open questions
- Ruling 5's third item is still with the Definer and Check author: J4's form `"due_at": "<RFC 3339>"` conflicts with AC1 for reads that lack the record. 19 tests that passed in round 1 will keep failing until either the cases add the missing commits or the spec lets J4's due times read "not recorded".

Files: /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/src/lib/tl-waiting.js, /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/src/lib/tl-home.js, /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/src/public/timeline.js, /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/src/public/timeline.css, /tmp/claude-0/s/954784658202/scratchpad/locked-head3.tap, /tmp/claude-0/s/954784658202/scratchpad/locked-base-git.tap, /tmp/claude-0/s/954784658202/scratchpad/locked-head.tap, /tmp/claude-0/s/954784658202/scratchpad/desk3.txt, /tmp/claude-0/s/954784658202/scratchpad/probe/p6.mjs
