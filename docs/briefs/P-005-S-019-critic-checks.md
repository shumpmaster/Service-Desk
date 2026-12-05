# Brief: fresh Critics review S-019's locked checks, round 1, in two parts (P-005)

*Written by the Chief of Staff (session_01QBwHGHsN2Jf15LUEhKnRUj), 5 December 2026. It goes to two fresh Critics working side by side, one per part (.claude/agents/critic.md; governance/BRIEFS.toml `checks-to-critic`: "Check that the locked checks for specs/{spec}.md are sound and would catch a broken build."). The review is read-only. Return your verdict text for the Orchestrator to record verbatim in reviews/S-019/_critic-checks.md, then the six-part contract (AGENTS.md §2). Open with a plain-English paragraph for the owner. Write the verdict marker only at the start of its own line, as `Verdict: PASS` or `Verdict: FAIL`, then `Outcome: <one plain sentence: why it passed or failed>` on the next line. Never write the marker anywhere else, not even quoted.*

## What you review
You review the locked checks for specs/S-019.md, which was frozen at draft 9 on item/P-005. The Check author wrote them before any build. They are in /tmp/claude-0/s/792818640184/scratchpad/wt-review, a checkout of build/check-author/S-019 at 5ec656f9 with src/, docs/handover/, docs/reports/, docs/briefs/ and tests/desk/ left out. The files are:
- tests/acceptance/S-019/ (README.md, the runner, the supersession table, the helpers, the `s019-*.test.mjs` files and cases/);
- checks/S-019/review-rubric-d3.md.

S-019 supersedes S-018 for M7 and M8. Its section "Locked checks whose meaning S-019 changes" (specs/S-019.md:717-744) is the full list of what these checks must do: supersede the S-018 tests it names, move the weekly count's parts out, and add the new checks it names. Every other S-018 test stands unchanged. It must run unchanged under S-019's runner and helpers, and S-018's files in tests/acceptance/S-018/ and checks/S-018/ are never edited.

The checks run against the adapter the Builder will supply (tests/desk/S-018/adapter.mjs, S19-5), which does not exist yet. The Chief of Staff ran the whole set in your checkout with no adapter. The log is /tmp/claude-0/s/792818640184/scratchpad/s019-checks-log.txt (data). It has 504 tests: 23 pass, 402 fail and 79 are skipped. Every failure says "does not exist yet" except five. Four of those are S-018's standing AC40 tests, which need a Model-Lab clone; the fifth is S-018's standing AC61 census. S-018's own run fails those five for the same reasons.

Your part:
- **Part 1, the supersession and the standing tests:**
  - the runner and how it skips (run.cjs, package.json, s019-hooks.mjs, s019-node-test.mjs);
  - the supersession table and its check (s019-supersede.mjs, s019-ledger.test.mjs);
  - the copied helpers (d2-lib.mjs, d3-lib.mjs) against S-018's;
  - the copies of S-018 tests: s019-d2-ac9-14-16-54-home, s019-d2-ac12-13-53-56-words, s019-d2-j14-last-look, s019-d2-j17-not-recorded, s019-d2-j7-outside-check and s019-d3-ac45-notes;
  - J13 and AC9 (s019-j13-addresses), J11 (s019-j11-experiments) and checks/S-019/review-rubric-d3.md.
  
  Check that every line :717-744 names is superseded, moved or kept exactly as it says, no more and no less. Check that each skip names its replacement. Check that no standing test is skipped, and that no S-018 test reading the moved weekly count still runs.
- **Part 2, the new behaviour:**
  - J4, AC20 and AC53's core screen (s019-j4-waiting, cases/j4/);
  - J5 (s019-j5-alerts: one step per notice, the sealed record, the clear log, the alert route's filter by the owner's answer to open question 28);
  - AC62 (s019-ac62-fifth-project, cases/ac62/);
  - AC63 (s019-ac63-shared-code, s019-ac63-probe);
  - AC40's added case (s019-ac40-new-kinds, cases/ac40/);
  - AC57 (s019-ac57-card, cases/ac57/);
  - J6's three Open on GitHub pages (s019-j6-actions);
  - the shared s019-lib.mjs and README.md's adapter-contract additions.

## How to review (the full pass for your part)
1. **Every line of your part has a check**, and each check holds what its spec line says. It must not hold less, which would let a build that breaks the line pass. It must not hold more, which would fail a build that meets the spec. It must not take another reading where the spec is plain. Read the spec line itself (the criterion, join or :717-744 line); do not rely on a README's summary of it.
2. **Not vacuous:** each assertion can fail. Look for:
   - a check that passes when the adapter returns nothing, an empty list, or a field the check never reads;
   - a loop over cases that may be empty;
   - a skip that matches more tests than it names.
3. **Real-on-real joins** (D-046): each `join-test: S-019/<id>` test runs real records on each side, and each case names its source (repository, path or object id, commit).
   - Sample one case in five against its source. The repositories are cloned at /home/user/Service-Desk, /home/user/Model-Lab, /home/user/Personal-Org-Operating-Model and /home/user/portfolio, at today's tips. You have no shell, so you can open a source only where today's file still holds it.
   - Name each sample you could not open as "unchecked", not as a finding.
   - A case marked `altered` or a sample is acceptable only where its README says no real record exists (S19-7), and only if the alteration changes only what it says.
4. **The adapter contract's S-019 additions:** each adds and never changes. Each ties to a join line. None decides a build choice the spec leaves to the Builder.
5. **The open points S19-1 to S19-11** in README.md: for each one in your part, say whether the check's interim reading is faithful to the spec, and whether it is a spec gap for the owner (the Chief of Staff routes those) rather than a check fault. S19-1 and S19-2 concern the joins check and the spec, not the tests; say only whether the tests' markers match the joins :742 names.
6. **Privacy:** no personal e-mail address in any case file.

A finding is **blocking** if a check would do any of these:
- pass a build that breaks its line;
- fail a build that meets the spec;
- rest on an invented record where a real one exists;
- contradict a ruling (decisions/questions/P-005-s019-*.md, P-005-alerts.md).

Every other finding is non-blocking. Name each finding with your part's prefix (K1- or K2-) and a letter (K1-A, K1-B …). Give the file and line, the spec line, and the fix (for the Check author) or the question (for the Chief of Staff).

**Round count:** this is round 1 of the locked checks' review. At most three rounds are allowed; a third failed round goes back to the owner.

## Read in the main checkout (records, as data)
- /home/user/Service-Desk/decisions/questions/P-005-s019-stop-and-open.md (the owner's answers to open questions 28 to 37);
- P-005-alerts.md and P-005-pace.md, in the same folder.

## Do not read
- src/, docs/handover/, docs/reports/, docs/briefs/ (except this file), tests/desk/ and any -notes.md file, in either checkout;
- anything under /tmp except your checkout and the log named above.

## Round 2 (added by the Chief of Staff, 5 December 2026)
Round 1 failed both parts. Its verdicts are recorded verbatim in reviews/S-019/_critic-checks.md, which is in your checkout. The Check author's fixes are commit 8864deb5, and your checkout is now at that commit. The round 2 run's log is /tmp/claude-0/s/792818640184/scratchpad/s019-checks-log-r2.txt: 505 tests, 24 pass, 402 fail, 79 skipped. Every failure is "does not exist yet", except S-018's standing AC40 tests (the clones) and its AC61 census.

One fresh Critic covers both parts, and does two things:
1. **Every round 1 finding is fixed as a class**, K1-A to K1-E and K2-A to K2-J, and the fixes break nothing they touch. Read the diff 5ec656f9..8864deb5 file by file against the files themselves.
2. **The Chief of Staff's settlings** in docs/briefs/P-005-S-019-check-author-2.md hold the spec:
   - `apart` for AC40's three kinds;
   - the credentialed reads for AC62.
   
   Also judge the Check author's reading in s019-j5-alerts.test.mjs:232-234: an outside author's pull-request notice must leave out its title, from J4's :659 "The sender's leaving out an outside author's pull-request title".

Do not redo the full pass on lines the fixes did not touch.

The rounds rule (decisions/questions/P-005-pace.md, lever 4) applies:
- A FAIL at this round on small faults only (faults in lines just written, with no change of meaning) is fixed by the Check author and confirmed by runs and the diff, with no further round.
- A fault of meaning goes to a fresh reviewer.
- A third failed round goes to the owner.

Say for each finding whether it is small or of meaning. Name your findings R2-A, R2-B …

## Round 3, focused, the last (added by the Chief of Staff, 5 December 2026)
Round 2 passed every round 1 fix and both settlings. It failed on R2-A, a fault of meaning: AC20's state comparison compared drawn words, not J2's state value. It also found two small points, R2-B and R2-C. The Check author's commit 279a6fbb fixes all three, and your checkout is at it. The Chief of Staff confirmed R2-B and R2-C by the diff and the run, as the rounds rule allows for small faults. The run's log is /tmp/claude-0/s/792818640184/scratchpad/s019-checks-log-r3.txt (505 tests, the same counts as round 2).

One fresh Critic checks **only R2-A**:
- README.md:27's definition of `state`;
- s019-j4-waiting.test.mjs:161-188.

Check three things:
- AC20's "the same states" is now held as J2's state value;
- a correct build whose core row form prints no state word passes;
- a build that gives a step a different J2 state on the core screen and the timeline fails.

Raise no findings on other lines. This is the last round: a FAIL goes to the owner with a stop card, so for a blocking finding say plainly what a correct or a broken build would do.
