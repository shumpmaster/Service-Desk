Verdict: FAIL
Outcome: Round 2 fixes most of round 1: the S-009 regression is gone, a failed draw or read no longer empties home, and no due time is guessed any more. It still fails because `changed_at` now reads "not recorded" wherever the read lacks a file's commit, where J4 says it equals `due_at`, and that alone fails seven locked J4 cases that passed in round 1.

Tip reviewed: 28d99334 (df180409, b8565727, 28d99334 on top of 7b1e21ce). I did not read the Builder's return. I read the rulings (rec/rulings-home-r2.md) and the Design round 1 findings (rec/design-home-r1.md).

## What I ran
- **Locked tree:** `S018_CLONES=/home/user node --test --test-reporter=tap tests/acceptance/` at the tip: 700 tests, 322 pass, 376 fail, 2 skipped.
  - Against my b92d9822 git-clone base run (303 pass): 0 tests fail that passed before, 19 new passes, no new skips.
  - Against round 1's tip 7b1e21ce (338 pass): 25 tests that passed in round 1 fail now. Most of the 25 are the J4 tests on the S-019 and S-020 cases (sd-hold-closed, sd-hold-open, the three sd-merge cases, sd-missing-card-found, sd-missing-card, and the leave and rank tests), plus S018 deploy-waiting, S018 po-q033-open and the two copies of AC14 "Checking". Findings 1 to 3 give the causes.
- **Desk suite:** `npm --prefix src test`: 1695 tests, 1695 pass, 0 fail.
- **Build:** `npm --prefix src run build`: "build: PASS (3 connected projects; 53 page modules in step)".
- **Copies:** `cmp` of every src/lib/*.js with its src/public/lib copy: all identical.
- **Surface guard:** `surface_guard.py diff --range b92d9822..build/builder/S-020-home --branch build/builder/S-020-home`: "OK: 6 commit(s) … checked", exit 0.
- **Clean and in scope:** `git status` is clean. No file changed under tests/acceptance, checks, specs, governance, src/notify, src/functions, src/config or src/package.json. sandbox.js still differs from base by the same one line.
- **Probes:** scratchpad probe/p1.mjs, p4.mjs and p5.mjs run the page path (deskWorld) and the J1 path.

## Round 1 findings, rechecked
- **R1-1 (the S-009 hash): fixed.** tests/desk/sandbox-helpers.mjs is byte-identical to base, the reload fake is in tests/desk/opened-helpers.mjs, and `S-009 line 23 locked check` passes.
- **R1-2 ("Nothing needs you" after a failed draw): fixed.**
  - p4: with a failed draw, home is not calm and the badge label is "Needs you, not known yet". Home says "Service-Desk can't be shown right now, so it may hold more." and draws a "Can't show this project" block.
  - p5: entries from the last good read survive a failed draw and a failing read, with their as-of mark (timeline.js:86-103, the `lastGood` WeakMap). This also fixes Design finding 1.
  - view.mjs no longer swallows a throw, and projectWaiting no longer catches a buildModel error (tl-waiting.js:372); waitingRead reports such a project as cantShow.
- **R1-3 (guessed J4 fields): due times fixed; `changed_at` overcorrected (finding 1).**
  - p1: due times taken from the head commit or the read moment are gone. Every probe case now reads "not recorded".
  - The portfolio name reads "not recorded" (tl-waiting.js:336).
  - On the page, an unknown deploy attempt reads `deploy:777/not recorded` (finding 5).
  - Page entries get their holds-up from the parsed spec records (tl-waiting.js:137-142).
  - A pull request's holds-up comes from its `Spec:` trailer.
- **R1-4 (deploy with no review asked): fixed on the J1 path only.** S018-D3-J4-deploy-no-reviewer passes. For the page see finding 4.
- **R1-5 ("Can't read since"): fixed.** It uses the last good read, or `failure.since` when there is none (p5 case 4: 5:51 am, the failure time).
- **R1-6 (badge while unknown): done as ruled.** No badge, label "Needs you, not known yet". The look is for the Design reviewer.
- **R1-7 (Late banner with no read): done, with new words.** It now shows from the desk's opening (p5 case 4), in words AC14 does not give (finding 6).
- **R1-8 (swallowed model error): fixed.**

## Blocking findings

**1. `changed_at` reads "not recorded" where J4's own rule gives `due_at`.**
- J4 (specs/S-020.md:708) says `changed_at` "equals `due_at` when none has", meaning when no record changed the title or S-009's flags.
- changedAt (src/lib/tl-waiting.js:188-197) returns "not recorded" whenever the read holds no commit for the card file.
- On the locked S-020 cases sd-hold-closed, sd-hold-open, sd-merge-by-hand, sd-merge-conflict and sd-merge-merged, P-004-dor-fail-1 gets `changed_at` "not recorded" although its `due_at` is known. The form check at tests/acceptance/S-020/d3-lib.mjs:118 then fails each case. In sd-hold-open and sd-hold-closed this is the only failure.
- These cases passed in round 1. The page reads no history for card files, so on the live desk every decision card's `changed_at` is "not recorded". That breaks J5's (`id`, `changed_at`) pair.
- This is the build's fault, not the case's. Using J4's own default is not a guess, and ruling 3 does not ask for this.

## Non-blocking findings

**2. Point (a): the locked check is at fault.**
- s020-d2-ac9-14-16-54-home.test.mjs:53 (and the S-019 copy) reads the quiet line with `/Nothing waits on you in ([^\n.]*)/` on `flat()` text. `flat()` (d2-lib.mjs:174) turns every whitespace run, newlines included, into one space and "…" into "...".
- So the capture can only end at a period. Without the period it runs on into "Checking portfolio" and fails, whatever the layout. The failing text: "Nothing waits on you in Service-Desk, Model-Lab, Personal-Org-Operating-Model Checking portfolio".
- AC54's own words have no period ("Nothing waits on you in operating model, Model-Lab", with "Checking portfolio…" under it), and neither does v56. The check needs a period the spec does not give.
- This is a fault in the case, to be reported to the test author under the stop rule. The build meets AC54: the unread project is not in the quiet group.

**3. Point (b): the check is right where the read holds the record, and conflicts with AC1 only where it does not.**
- d3-lib.mjs:117-118 follows J4's form literally (`"due_at": "<RFC 3339>"`).
- **The check is right** for every `changed_at` failure (finding 1).
- **It conflicts with AC1** where the case's read holds no record for the due time:
  - **P-005-dor-2** (the merge cases): its gate case's commit is not in the read. AC40 times a gate from that commit (28d99334). Round 1 passed only by using the card entry's time.
  - **Two deploys** (S018 deploy-waiting): the read has no `deployments` and no `wait_timer_started_at`.
  - **Q-033** (S018 po-q033-open): added by a direct commit, with no pull request in the read. J4 gives no due rule for a question at all, and AC40's is the pull request's `created_at`.
  - **The older hold card** in sd-missing-card and sd-missing-card-found: its adding commit is not in the read, so the newest of two cannot be told and both are listed untimed (tl-waiting.js:102).
- **Judgment needed: status:P-004 in sd-missing-card.** The case expects due 2026-11-04T20:54:17Z (2a09981a, which modifies status/P-004.toml). The build asks for an adding commit with no later touch (tl-waiting.js:239-241) and gives "not recorded". The read shows when the file reached its present lines, not when it first showed the item waiting, so this is a judgment, not a plain build fault.
- **For these, J4's form and AC1 conflict.** That is a spec question for the Chief of Staff or the owner. One fix is to add the needed commits to the cases (test author). The other is to let J4's form take "not recorded". The build should not pass by guessing.
- One record-based option worth ruling on: a question with no pull request could be due at the main-line commit holding its file, as J4 already does for hold, merge and portfolio cards.

**4. Ruling 4 is met only on the J1 path.**
- On the page, deploys come from the core model (model.js:578-588), which flags every `waiting` run in a `deploysNeedOwner` project without reading `pending_deployments`. Service-Desk carries that flag (src/config/projects.json:9).
- So the live home can still list a deploy that awaits no review. Meeting the ruling on the page needs a new GitHub read. Open question for the Chief of Staff.

**5. A deploy id with an unknown attempt reads `deploy:<id>/not recorded`** (tl-waiting.js:246-247). No guess is made, but the id no longer follows J4's id rule, and J5's joins on it would break. This only happens when the page's run list lacks `run_attempt`.

**6. New Late words.** With no read in this opening, the Late banner says "Late: no read has worked in the N minutes since the desk opened. The desk reads every 2 minutes, so nothing here is known yet." (tl-home.js:153-156). AC14's banner text needs a last-read time that does not exist here, so these words are new. They are the Design reviewer's to rule on.

**7. On the live page a sole hold card, a merge card and a missing card are always untimed.** The page reads no history for them, so they show "waiting since: not recorded" and rank last by due. This is consistent with ruling 3 ("fetches no extra history"); the owner should know it.

**8. Locked home cases still failing on later pieces:** AC14 "Read 1 min ago" (project page), both AC16 tests, and both AC54 tests (Needs you and the project page), and J7 "stopped, with something waiting" at `#/t/needs`. These are pieces 10 onward, not this one.

## Open questions
1. Point (b): ask the test author to add the missing commits to the J4 cases, or rule that J4's `due_at` may read "not recorded" (AC1)? And should a question with no pull request be due at the main-line commit holding its file?
2. Finding 4: should the page fetch `pending_deployments` in this piece, or should it be named as left for M8?
3. Point (a): the period in the quiet-line check goes to the test author as a fault in the case. Until it is fixed, the two AC14 "Checking" tests that passed in round 1 will keep failing.

Files: /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/src/lib/tl-waiting.js, /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/src/lib/tl-home.js, /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/src/public/timeline.js, /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/tests/acceptance/S-020/d3-lib.mjs, /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/tests/acceptance/S-020/s020-d2-ac9-14-16-54-home.test.mjs, /tmp/claude-0/s/954784658202/scratchpad/locked-head2.tap, /tmp/claude-0/s/954784658202/scratchpad/locked-base-git.tap, /tmp/claude-0/s/954784658202/scratchpad/desk2.txt, /tmp/claude-0/s/954784658202/scratchpad/probe/p5.mjs
