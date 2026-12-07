Verdict: FAIL
Outcome: Home's core read states and banners work and 43 locked tests now pass, but the build breaks one locked check that passed before, shows "Nothing needs you." when a project can't be drawn, and fills J4 due times and other fields with values no record of that step holds.

Range b92d9822..7b1e21ce (tip 7b1e21ce). I read the brief, specs/S-020.md (AC1, AC9, AC14, AC15, AC16, AC18, AC40, AC54, J4 :708, J7 :711, and the portfolio rule in "Words used throughout" :409) and the code. I did not read the Builder's summary.

## Blocking findings

**1. A locked test that passed before now fails.**
- `S-009 line 23 locked check` fails at tests/acceptance/S-009/s009-j7-baseline.test.mjs:63 with "hash of tests/desk/sandbox-helpers.mjs differs from the record" (expected 7da656ac…, actual 709cbaba…).
- reviews/S-009/baseline/record.json hashes 18 files. I recomputed all of them and this is the only one that differs.
- The cause is the `navigation`/`performance` edit at tests/desk/sandbox-helpers.mjs:134, :136 and :172-173.
- This is the build's fault, not the case's. The reload fake could have gone in a new helper file under tests/desk/.
- What I ran: `S018_CLONES=/home/user node --test --test-reporter=tap tests/acceptance/` at head, and at b92d9822 twice (once in a `git archive` export, once in a `git clone --shared` checkout), then compared results by test name.
  - Both base runs: 700 tests, 303 pass, 395 fail, 2 skipped.
  - Head: 700 tests, 338 pass, 354 fail, 8 skipped.
  - Regressions: 1 (this one). New passes: 43. No test moved into skipped.

**2. Home says "Nothing needs you." and drops the badge when a project's draw has failed.** (AC16, AC54, AC9)
- When `buildProject` throws, sandbox.js:5474-5479 hands the timeline `{ project, box, error }`, with no `model` and no `snap`.
- deskWorld (src/public/timeline.js:84-102) then gives that project no entries. It also marks the project read, because `lastSuccessAt` is set and `failure` is null.
- homeModel (src/lib/tl-home.js:241-247) therefore puts it in the quiet group and sets `calm`.
- Probe (scratchpad probe/p4.mjs), a built entry shaped as at sandbox.js:5474 with lastSuccessAt one minute ago:
  - Result: `calm: true`, badge `{"count":0,"label":"Needs you, nothing waiting"}`.
  - Home text: "Nothing needs you. Your one project is quiet. … Nothing waits on you in Service-Desk."
- The core screens say "Can't show this project" for the same project.
- Separately, tests/desk/S-018/view.mjs:69-73 catches any throw from `waitingList` and treats it as an empty list. A J4 crash would therefore draw as nothing waiting, and the locked home cases would not catch it.

**3. J4 fields filled with values no record of that step holds.** (AC1, J4 :708)
- **The head commit's time or the read moment used as a due time.** `firstAt` (src/lib/tl-waiting.js:154-157) and the question and portfolio due times (:224, :243) fall back to `headAt`. projectWaiting (:279) sets `headAt` to the read moment `now` when the head commit is not in the read.
  - On the locked case S018-D3-J4-sd-2026-11-13, hold card ci-hold-36132341d06c gets `due_at` 2026-11-13T15:30:00Z, which is the read moment. The case itself says the card was added 11 November 21:44:33Z.
  - On S018-D3-J4-sd-main, three hold cards are listed, each with `due_at` 2026-12-03T01:33:41Z, which is the head commit's time. J4 lists only the newest hold card.
  - Scratch probe p1: a question whose adding commit is not in the read is due at the head commit's time (case A), or at `now` when no commits were read (case B).
  - Scratch probe p3 ran on the locked case files; it is how I got the sd-2026-11-13 and sd-main figures above.
- **The same on the live page.** deskWorld passes `snap.headAt` (timeline.js:101). The page reads no history for merge cards, status files or a sole hold card (model.js:317, :345, :351, :435). So those rows' due times, waiting ages and ranks come from the head commit.
- **Deploys on the page.** `deploy:<id>/1` hard-codes attempt 1 and is due at the head commit's time (tl-waiting.js:185-187; probe F: `deploy:777/1` due 11:59, the head's time). Deploys built from the J1 runs are due at the run's `created_at` (:210), not at the review request that AC40 names.
- **Portfolio card name.** A portfolio card whose file name is not in S-009's form is named "Card", or its raw gate string (tl-waiting.js:246; probe D: `["some-idea","Card","card",…]`). The spec (:409) says its `name` reads "not recorded".
- **What a step holds up, on the page.** Page entries get no `files` (timeline.js:101-102), so every decision, merge and missing card shows "What it holds up: not recorded" even where its spec's `milestones:` line holds the answer. Rank and the "Holds up" line then differ from J4.
- **What a pull request holds up.** It is always `not recorded` (:191), although J4 takes it from the `Spec:` trailer.
- **Rules not in the spec:**
  - A decision card whose notes commit is not in the read is shown at its raise time (:146-147).
  - A question's piece of work is guessed from an `S-nnn` in its name (:227-228).
  - A question's due time is the oldest commit in the read that touches it, which can be a later edit (probe C), not AC40's pull-request `created_at`.
  - Hold cards added before the read get a 1970 sentinel in history (:85).
  - `changed_at` is always set equal to `due_at`, with no title or flag changes read.

**4. A deploy that awaits no review is put on the list.**
- The locked case S018-D3-J4-deploy-no-reviewer (tests/acceptance/S-018/d3-j4-waiting.test.mjs:21) fails with "deploy:45202613953/1 is on the list but must not be".
- deployEntries (tl-waiting.js:201-215) lists every run with `status === 'waiting'` and ignores the read's `pending_deployments`. That field is `[]` in this case and names the production environment in deploy-waiting.
- The case can be met from the read, so this is the build's fault. Home counts and draws a step that does not wait.

## Non-blocking findings

**5. "Can't read since <time>" can show the current time.**
- deskWorld sets `failed` to `nowMs` on every draw (timeline.js:93; portfolio :97) instead of the scheduler's `failure.since` (scheduler.js:878, :441).
- For a project never read in this opening, cantNode (tl-home.js:376) shows the current time, and it moves forward on each redraw. Probe E: failure since 08:00Z, home says "Can't read since 6:00 am", which is 12:00Z, the time of the draw.

**6. While a project is unread or unreadable and nothing is known to wait, the Needs you tab shows no badge** (badgeOf, tl-home.js:262-266). Only its screen-reader label differs from AC54's "nothing waiting". AC54 removes the badge only when the list is empty and every project is read. The spec draws no badge for "unknown". Open question for the Design reviewer and the Chief of Staff.

**7. The Late banner never shows if no project has been read in this opening**, because `late` needs `newestOk` (tl-home.js:121). AC14's "no project has been read successfully for more than 4 minutes" arguably covers that case. The page also passes `feed: null` (timeline.js:105), so the live desk shows only AC15's fallback line. That is consistent with J7, since no outside check is approved.

**8. The J1-read path hides a model failure.** projectWaiting (tl-waiting.js:282-286) swallows a `buildModel` throw and leaves that project's cards off the list. Only the checks' adapter uses this path.

**9. Edits to the existing desk tests:**
- s018-adapter.test.mjs: justified; `waiting-list` is now built.
- s020-shell.test.mjs:
  - The `navigation: 'reload'` runs follow the brief's fresh-open ruling.
  - The links assertion was loosened to the last three links, and it still checks one core-home link at the foot.
  - The `@keyframes` exclusion is fine.
  - `LIBRARY_LITERALS` allows 14 hex colours outside the tokens. I confirmed each one appears in docs/design/library/components/bundle.css. Whether that is right is the Design reviewer's call.
- sandbox-helpers.mjs: see finding 1.

**10. Locked cases still failing, and why:**
- **Home file** (tests/acceptance/S-020/s020-d2-ac9-14-16-54-home.test.mjs, and the S-019 copy):
  - Passing: AC9; AC14 "Checking…"; AC14 Late.
  - :37 AC14 fails on the project page's "Read 1 min ago".
  - :70 AC16 fails on the project page's "Unknown while…".
  - :87 AC54 fails on Needs you's "Nothing waits on you.".
  - :108 and :120 fail at `#/t/needs`; their `#/t/` assertions run first and pass.
  - Each failure is on Needs you or the project page, which are later pieces.
- **J7 outside-check file:** 5 of 6 pass. "stopped, with something waiting" (s020-d2-j7-outside-check.test.mjs:47) fails at `#/t/needs` (a later piece).
- **J4 file** (s020-j4-waiting.test.mjs):
  - :57 fails on the handover entry (AC59, not built).
  - :128 fails on `views` (AC20, not built), and so does :163.
- **S-018 d3-j4 cases:** 12 fail on the `hold` kind, which S-018's six-kind form rejects. These are superseded by S-020's nine kinds and are not the build's fault. deploy-no-reviewer is the build's (finding 4).

**11. Things that check out:**
- No core screen or address changes: sandbox.js changes one line in the `tl` branch, and the CSS selectors stay under `.tl` / `html.tl-page` (desk test).
- `npm --prefix src test`: 1686 tests, 1686 pass, 0 fail.
- `npm --prefix src run build`: "build: PASS (3 connected projects; 53 page modules in step)".
- `cmp` of src/lib vs src/public/lib: tl-home.js, tl-waiting.js and tl-shell.js are identical, and so is every other shared file.
- `surface_guard.py diff --range b92d9822..build/builder/S-020-home --branch build/builder/S-020-home`: "OK: 3 commit(s) … checked", exit 0.
- `git status` is clean.

## Open questions
- Finding 6: what should the Needs you tab show while what waits is unknown?
- Finding 3: should a due time with no adding commit in the read read "not recorded", or should the read fetch each waiting file's history? AC1 points to "not recorded".

Files: /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/src/lib/tl-waiting.js, /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/src/lib/tl-home.js, /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/src/public/timeline.js, /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/tests/desk/sandbox-helpers.mjs, /tmp/claude-0/s/954784658202/scratchpad/locked-base-git.tap, /tmp/claude-0/s/954784658202/scratchpad/locked-head.tap, /tmp/claude-0/s/954784658202/scratchpad/cmp.py, /tmp/claude-0/s/954784658202/scratchpad/probe/p1.mjs, /tmp/claude-0/s/954784658202/scratchpad/probe/p3.mjs, /tmp/claude-0/s/954784658202/scratchpad/probe/p4.mjs
