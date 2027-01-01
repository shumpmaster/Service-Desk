*Recorded verbatim by the Orchestrator from the helper's return (check-author-fix), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

## Check author report: three locked-test corrections for the Build gate (P-005, M7)

**1. Result.** Two of the three corrected checks now pass against the build on item/P-005. The third gets past its corrected parts but still fails, at a fourth mismatch that the brief does not cover (see 5).
- The commit is c7e3b779 on build/check-author/S-018-fix, made from 2188963d and pushed to origin. It has one trailer paragraph (Outcome, Agent-Session `session_01QBwHGKhdwRfXMZn4KWkxwf/check-author-1`, Spec S-020).
- The surface guard says OK for 2188963d..build/check-author/S-018-fix.

**2. What changed.** All in /tmp/claude-0/s/249873984055/scratchpad/wt-ca. No file gained or lost a line, so every line number cited in the supersede tables stays correct.

*Correction 1, the plan-order case.*
- **Why I changed the case's data, not the pair the test compares:** no pair can be swapped otherwise. With S-022 the list draws only Design, and Design holds one milestone, M6. So no drawn phase has two not-begun milestones to compare.
- **What I changed:** in `tests/acceptance/S-018/cases/d2/S018-D2-levels-plan-order-altered.json`, real commit a5bf98b8 gets an added trailer line `Spec: S-014`. specs/S-014.md, unchanged, says `milestones: M4`, P-003's Build milestone. So Build now has an event and is drawn, holding M4 (begun) and M7, M8, M10, M9 (not begun).
- **What stays:** the test still compares the pair M10 and M9 by plan order, and its comparison is untouched.
- The case's `about` and `altered` notes say what was added and name the owner's answer.
- S-024's copy, `tests/acceptance/S-024/cases/S-018/d2/S018-D2-levels-plan-order-altered.json`, got the identical change, because S-024's runner reads that copy in place of the original.
- I also edited the comment at `d2-ac47-numbers.test.mjs:195` and `tests/acceptance/S-018/d2-README.md` (row 32 and the case's description).

*Correction 2, "under M4"* (`tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs:26-31`):
- `enclosing()` now finds an event's milestone from the event's own number: the milestone row whose number is the first two parts of the event's number.
- A one- or two-part number is in no milestone. It falls back to the old "nearest row above" reading only when a row has no number.
- No other copy of this check exists.

*Correction 3, the Words sheet* (S-018 :129-141, S-019 and S-020 :118-130, plus the Orchestrator line at S-018 :122 and S-019/S-020 :112):
- **Order:** I checked against v56 itself (`timeline-v56-craft.html`, PWGL at :8664-8693, as reworded at :11919-11934 and :12019-12048). The order is Who does the work, then the Words section: **Stop card, Strike**, Tests, Automatic checks. This differs from the brief's "Strike, Stop card", because in v56 Stop card comes before Strike. I followed v56, as the brief asks.
- **Words:** the test now requires "The workers are AI" and "an AI assistant (a Claude session)", in place of "AI sessions".
- **Orchestrator:** the check now removes "Scheduler (the Orchestrator)" only at a Words sheet address and still fails "Orchestrator" everywhere else.
- **One thing to know about the Orchestrator change:** the list of screens this test visits does not include the Words sheet, so today the allowance changes nothing. I did not add the sheet to that list, because the brief says to change nothing else.
- I kept the test titles unchanged.
- The three copies stay line for line alike, so `HAND` needs no new lines and s020-supersede.mjs needs no change.
- I also corrected the rubric line in `checks/S-018/review-rubric-d2.md:37` (D2-16) to match.

*Every copy found:*
- The words tests in S-018, S-019 and S-020.
- The plan-order case in S-018 and its S-024 copy.
- The d2 rubric line.
- No copy in checks/S-019 or S-020, or in S-023.

**3. Runs.** S018_CLONES was set to the clones folder; each run's TMPDIR was emptied afterwards (ca-tmp is now empty), and no process of mine is left running. Results are in `/tmp/claude-0/s/249873984055/scratchpad/ca-out/*.tap`.

| Run | Tests | Change from 2188963d to my head |
|---|---|---|
| s020-ledger | 9 of 9 pass | none |
| s019-ledger | 7 of 7 pass | none |
| S-018 runner (run alone) | 404 tests, 193 fail | none; same failure messages |
| S-020 runner | 518 tests | 2 fail → pass; nothing pass → fail |
| S-024 runner (the Build gate's run) | 533 tests, failures 100 → 98 | same two fail → pass; nothing pass → fail; its audit and ledger unchanged |

- The two that now pass are AC12 ("under M4") and AC47 (order).
- In the S-018 runner alone, the three checks stay red because that run uses the old core addresses (for example `'home' !== 'words'`), not because of the build.
- The individual file runs before and after show only the Words-sheet message change.

**4. Broken versions are caught:**
- **Plan order:** with the plan put back in id order in a scratch copy of the case, run under S-020's hooks, the test fails with "M10 is numbered 3.5 and M9 3.4; by plan order M10 comes first".
- **"Under M4":** I fed the new placement logic made-up rows. It fails when the owner's commit is numbered 3.1.2 (inside M4). It passes when the commit is at project level (5), directly in a phase (3.2) or in M7.
- **Words sheet:** on made-up text, it fails for the card map's order, for Strike before Stop card, and for "AI sessions" without v56's words.

**5. Still red: the Words sheet test.** It was red before and is red now, with a new message: `'Who does the work does not name the Chief of Staff'`.
- The roles check that follows it, which I did not change, wants "the Chief of Staff", "the scheduler", "the Researcher", "the Source checker" and "the user stand-in", with "the" in front.
- v56's entry titles have no "the": "Chief of Staff", "Scheduler (the Orchestrator)", "Researcher", "Source checker", "User stand-in".
- This is the same kind of mismatch as the owner's ruling covers ("v56's order and words"), but the brief lists only three points and says to change nothing else, so I stopped there.
- **Decision for you:** whether the roles check may also follow v56's names, for example matching without the leading "the". If yes, it is a one-line change in each of the three copies.

**6. Files and anything to remember.**
- Changed files, under /tmp/claude-0/s/249873984055/scratchpad/wt-ca:
  - tests/acceptance/S-018/cases/d2/S018-D2-levels-plan-order-altered.json
  - tests/acceptance/S-024/cases/S-018/d2/S018-D2-levels-plan-order-altered.json
  - tests/acceptance/S-018/d2-ac47-numbers.test.mjs
  - tests/acceptance/S-018/d2-README.md
  - tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs
  - tests/acceptance/S-019/s019-d2-ac12-13-53-56-words.test.mjs
  - tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs
  - checks/S-018/review-rubric-d2.md
- I removed the scratch base worktree (ca-base) and the scratch copy (ca-mut).
- Memory: nothing used and nothing new. One fact worth keeping, learned from this round's runs: S-018 files run alone use the old core addresses, so judge them by the S-020 or S-024 runner.

---- next return ----

## Check author, round 2: the Words sheet test now passes

**1. Result.** All three corrected checks now pass against the build on item/P-005, under both the S-020 runner and the S-024 runner. No test that passed at 2188963d fails at my head.
- The commit is 4e2a94a9 on build/check-author/S-018-fix, on top of round 1's c7e3b779, and it is pushed.
- It has one trailer paragraph: Outcome, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/check-author-2`, `Spec: S-020`.
- The surface guard says OK for the 2 commits in 2188963d..build/check-author/S-018-fix.

**2. What changed.** One line in each words-test copy: the roles check's assert line (S-018 :139, S-019 and S-020 :128).
- It now looks for each role with any leading "the" removed: `role.replace(/^the /i, '')`, then a case-blind match. So each role is found as v56's "Who does the work" entry writes it.
- I checked v56 itself (timeline-v56-craft.html :8664-8675 and :12025-12031). Its entries are: Chief of Staff, Scheduler (the Orchestrator), Spec writer, Test writer, Builder, The reviewer, The Critic, Triage, Researcher, Source checker, User stand-in.
- A missing role still fails. The failure message now says the role is matched as v56 writes it, with or without "the", and a comment on the line cites L-0100.
- The three copies stay line for line alike and no line moved, so `HAND` and s020-supersede.mjs are unchanged. Nothing else changed.

**3. Runs.** Each is compared per test name with the 2188963d runs from round 1; the S-019 words file had a fresh run at 2188963d.

| Run | Tests | Before → after |
|---|---|---|
| S-020 words file | 8 | the Words sheet test fail → pass; nothing else changed |
| S-019 words file | 8 | the Words sheet test fail → pass; nothing else changed |
| S-018 words file, run alone | 8 | no change: it still fails at `'home' !== 'words'` because it uses the old core address, not the build |
| s020-ledger | 9 of 9 pass | none |
| s019-ledger | 7 of 7 pass | none |
| S-020 runner | 518 | failures 109 → 106; three fail → pass, none pass → fail |
| S-024 runner (the Build gate's run) | 533 | failures 100 → 97; the same three fail → pass, none pass → fail |

The three that now pass are AC12 ("under M4"), AC47 (order) and AC53 (the Words sheet). The other failing tests are the same on both sides, with the same messages.

**4. Broken versions.** The roles check still fails when a role's name is absent from the sheet: the match is a plain search for each role's name. Round 1's checks of broken versions still stand, unchanged.

**5. Open points.** None left from these three checks.

**6. Files and clean-up.** The three files below are under /tmp/claude-0/s/249873984055/scratchpad/wt-ca.
- Changed:
  - tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs
  - tests/acceptance/S-019/s019-d2-ac12-13-53-56-words.test.mjs
  - tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs
- The run outputs are in `/tmp/claude-0/s/249873984055/scratchpad/ca-out/r2-*.tap`.
- I emptied ca-tmp and removed the temporary base worktree. All my runs have ended. The ten `node --test` processes still running on the machine are not mine, and I left them alone.
- Memory: nothing used and nothing new.
