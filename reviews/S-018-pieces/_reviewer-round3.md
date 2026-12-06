# S-018 piece 3 (before the Build gate), round 3: the Reviewer's confirming review, verbatim

*Recorded by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. A fresh Reviewer, read-only, about 01:43 to 01:49 UTC, on 13bd248b (build/builder/S-018-github-kinds, range 1988e329..13bd248b), focused on round 2's one blocking finding. The Design reviewer's round 2 PASS stands; this fix applies the rule it and round 2 named (`other` with GitHub's word) and changes no colour or drawing. Piece 3 is merged into item/P-005 after it (ecd01e60). Its return follows unchanged.*

---

Verdict: PASS

Outcome: Commit 13bd248b fixes round 2's finding 1. A branch whose pull request is open or a draft now reads `other` "open", the same as its pull request, and nothing else changed.

Findings
1. Fixed, round 2 finding 1 (it was BLOCKING). The two places are src/lib/events.js:281 and :300.
   - :281 now reads `pr ? (pr.merged_at ? 'done' : 'other') : 'unknown'`. :300 reads `pr.merged_at ? 'done' : 'other'`.
   - Open and draft both fall to `other`. The word comes from the existing `stateWord(st, first(pr.state, NR))`, so it is GitHub's own word, matching the pull request at :253-254.
   - Merged is unchanged (`done`). Closed unmerged is unchanged (`other`, "closed"). A branch with no pull request still reads `unknown`.
   - The diff for 1988e329..13bd248b touches only those two lines in each events.js copy, plus the test file. The only `running` left in events.js is at :353 and :399, both checks, which this fix does not touch.
2. Confirmed: src/public/lib/events.js is byte-identical to src/lib/events.js. `cmp` passed on the working tree and on the committed blobs at 13bd248b.
3. Confirmed: the new test checks what it claims (tests/desk/s018-events.test.mjs:168-181).
   - It builds one open pull request and one draft (`state: 'open', draft: true`).
   - It reads them two ways: seen only through the pull request (:300), and with branch refs listed (:281).
   - For each, it asserts the branch is `['other','open']`, equals its pull request's state and word, and that no event is `running`.
   - I copied the test into a worktree of 1988e329 and it fails there (`not ok 17`, 18 pass, 1 fail), so it does pin the fix.
4. Non-blocking, unrelated to this fix. The failure counts in the acceptance run are the same as at 1988e329: 321 fail, and the set of passing cases is identical. Those failures were not looked into in this confirming review.
5. AC61 (#312): the Builder's report is true, and the failure has nothing to do with this fix.
   - #312 fails at both 1988e329 and 13bd248b with the same output.
   - The census check runs against origin/main and reports "no group" for six review files: reviews/S-018-pieces/_design-reviewer-round2.md, _design-reviewer.md, _reviewer-round2.md and _reviewer.md, plus reviews/S-019/_plan-review-round1-critic.md and _plan-review-round2-critic.md.
   - Those files reached origin/main in orchestrator commits 18f83eca (2026-12-04 23:47), bc1731f1 (23:56:04) and 10731bfe (23:56:17), after round 2.
   - Commit 13bd248b touches no review file, and 1988e329 is not in origin/main. The census groups need updating to place those files.

Commands (run in /tmp/claude-0/s/639346606870/scratchpad/wt-builder at HEAD 13bd248b, working tree clean)
- `node --test tests/desk/s018-events.test.mjs`
  # tests 19 / # pass 19 / # fail 0 / # skipped 0
- `npm --prefix src test`
  # tests 1613 / # pass 1613 / # fail 0 / # cancelled 0 / # skipped 0
- `node --test tests/acceptance/S-018/`
  - At 13bd248b: # tests 398 / # pass 75 / # fail 321 / # skipped 2
  - At 1988e329 (temporary worktree /tmp/claude-0/s/639346606870/scratchpad/rv-1988, since removed): # tests 398 / # pass 75 / # fail 321 / # skipped 2
  - The set of passing cases is the same at both: `diff` of the sorted ok-lines (75 pass + 2 skip each) was empty.
- `python3 governance/checks/surface_guard.py diff --range a311606b..13bd248b --branch build/builder/S-018-github-kinds`
  OK: 3 commit(s) in a311606b..13bd248b checked (0 merge(s) skipped, 0 exempt, 0 human)

Open questions
1. My launch instructions name docs/archive/OPERATING_MODEL_v2.5.1.md §12 and L-0112, plus a "What this means for you" opening for PR bodies.
   - docs/archive/ does not exist in /home/user/Service-Desk, and governance/OPERATING_MODEL_VERSION reads 3.9.0. Round 2 reported the same.
   - This review is of one commit, not a PR body, so the PR-body rule had nothing to check. I followed AGENTS.md and the brief.
2. Who updates the census groups so the six review files are placed and AC61 #312 passes again? That is outside this fix.
3. The 321 acceptance failures are the same before and after this fix and were not looked into here. Whether they are expected at this stage of S-018 is for the Orchestrator to confirm.
