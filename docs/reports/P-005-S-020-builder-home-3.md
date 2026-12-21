## Outcome
All four round 3 rulings are in and pushed. The tip is **df745c0b** on build/builder/S-020-home, one commit on top of 28d99334.

- **Locked tree** (`S018_CLONES=/home/user node --test tests/acceptance/`): 700 tests, **328 pass**, 370 fail, 2 skipped.
  - Against b92d9822 (303 pass): no test that passed there fails now, and 17 more pass.
  - Against 7b1e21ce, round 1 (338 pass): 16 tests that passed in round 1 still fail. In the cases I checked, the cause is a due time the case's read lacks, which stays "not recorded" under ruling 5.
- **Desk suite** (`npm --prefix src test`): 1698 tests, 1698 pass, 0 fail.
- **Build** (`npm --prefix src run build`): "build: PASS (3 connected projects; 53 page modules in step)".
- **`cmp` of the copies:** all 53 src/public/lib files are identical to src/lib.
- **surface_guard** on b92d9822..build/builder/S-020-home: "OK: 7 commit(s) … checked".
- **`git status`:** clean.

Lines added since b92d9822: 1,187 lines of code, not counting the generated copies, and 571 lines of tests.

## Changes per finding

**Ruling 1, changed_at (Reviewer round 2, finding 1).**
- In src/lib/tl-waiting.js, `changedAt` now returns `due_at` unless a later commit in the read touched the entry's file, or a decision card's notes. In that case it returns that commit's time.
- It reads "not recorded" only when `due_at` is "not recorded".
- These pass again, as in round 1:
  - S019-J4-sd-hold-closed and S019-J4-sd-hold-open;
  - S020-J4-sd-hold-closed and S020-J4-sd-hold-open;
  - the S-019 and S-020 copies of AC14 "Checking <project>…".
- The 16 still failing against round 1:
  - **The three sd-merge cases, both copies:** each fails only on P-005-dor-2. Its gate case's commit, which AC40 dates a gate from, is not in the read.
  - **sd-missing-card-found and sd-missing-card, both copies:** the older hold card's adding commit is not in the read. sd-missing-card also has status:P-004, whose commit that first showed the item waiting the read cannot show.
  - **S018 deploy-waiting:** there are no deployments in the read.
  - **S018 po-q033-open:** the question was added by a direct commit, so the read has no pull request for it.
  - **Four summary tests** (the leave rules, J4/AC18 rank, AC44 and the deploy-attempt test): they fail on those same entries.
- The desk now also passes on the page, where card files have no history: `changed_at` equals `due_at`, so J5's (`id`, `changed_at`) pair is stable.

**Ruling 2, the quiet line's period.**
- In src/lib/tl-home.js the line reads "Nothing waits on you in A, B." again.

**Ruling 3, the dark badge (Design round 2, finding 2).**
- src/public/timeline.css: the dark block now has `.tl-tbadge { color: #1c1c1e; background: #e5e5ea; box-shadow: 0 0 0 2px #2c2c2e; }`, from bundle.css:846.
- I added the three values to the AC17 test's list of allowed library colours (tests/desk/s020-shell.test.mjs). That is the third change to that file.

**Ruling 4, rows kept on a project the desk can't show (Design round 2, finding 1).**
- In src/public/timeline.js (the one extra change allowed), `deskWorld` records the time of the read the kept entries came from, as `keptAt` on the project.
- In src/lib/tl-home.js:
  - such a row's as-of time is `keptAt`;
  - its mark reads "As last read, at <time>: the desk can't show <project> now";
  - the block reads "So nothing from <project> after <time> shows, even something that waits on you. What waits on you there: Unknown while the desk can't show it."
  - With nothing kept, it reads "So nothing from <project> shows, …".
- Rows kept after a failed read are unchanged ("can't read", as of the last good read).

**Tests.** tests/desk/s020-home.test.mjs:
- three new tests: the kept rows on a project the desk can't show; `changed_at` (equal to `due_at`, a later commit, "not recorded" only when `due_at` is); the dark badge;
- three existing tests updated for the period and the new block sentence.

**Ruling 5.** Not touched, as asked:
- the page still does not read `pending_deployments`;
- a deploy whose attempt is unknown reads `deploy:<id>/not recorded`;
- due times missing from the cases' reads still read "not recorded".

## Open questions
1. **For the Definer and Check author, under ruling 5:**
   - These due times are "not recorded" because the cases' reads lack the records they come from:
     - P-005-dor-2 (no gate-case commit);
     - the older hold cards;
     - the S018 deploy-waiting runs (no deployments);
     - Q-033 (no pull request);
     - status:P-004;
     - failure-15 and Q-026-stop-1 (their notes commits).
   - The checks' form test, tests/acceptance/S-020/d3-lib.mjs:117-118, requires an RFC 3339 time, so it cannot accept "not recorded".
   - Should the cases add those records, or should the form test accept "not recorded" (AC1)?
2. The words for a kept row on a project the desk can't show, and for its block, are mine, modelled on the can't-read block. They are for the Design reviewer to confirm.
3. Shared-file use in this piece:
   - src/public/timeline.js: 4 changes (the raised budget);
   - src/public/timeline.css: 3;
   - tests/desk/s020-shell.test.mjs: 3.

   None of them can take another change without your approval.
