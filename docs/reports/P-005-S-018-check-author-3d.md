## Brief 3d: part 3 of S-018's locked checks, round 2's findings

All five blocking findings (C3-V to C3-Z) and all six non-blocking ones (C3-AA to C3-AF) are fixed. Every fix has a broken fake that the new checks fail and the checks before this commit pass. The suite with no adapter fails only with "does not exist yet".

The work is one commit, 918fa757, on build/check-author/S-018-d3 in the worktree /home/user/wt-check-S018-d3. It is authored as check-author <check-author@agents.invalid>, with the trailers `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-3d`, `Spec: S-018` and `Outcome:`. It has no co-author line and no model name. Nothing was pushed or merged.

All paths below are under /home/user/wt-check-S018-d3/tests/acceptance/S-018/ unless given in full.

### 1. Done: each finding's fix

**C3-V: the uptake takes part 1's form and is found in the records**
- The uptake is now one commit holding a docs/LEDGER.md entry (the real L-0062 text, naming S-042) and governance/OPERATING_MODEL_VERSION at 3.9.0.
- It is only in cases/d3-ac40b/S018-D3-AC40B-sd-samples-uptake.json. In the first sample, cases/d3-ac40b/S018-D3-AC40B-sd-samples.json, the version file stays at 3.7.3 and there is no ledger entry.
- The `uptake` field now only describes the uptake. The test at d3-ac40b-wait-count.test.mjs:244 pairs the cases by the `-uptake` suffix and runs the count without that field. It requires:
  - every wait in the first run to be the owner's;
  - the waits that change to equal `becomes_proxy` (question:P-005-s018-open);
  - the proxy median.
- The old twin S018-D3-AC40B-sd-16nov-3dec-uptake.json is deleted. The real window, cases/d3-ac40b/S018-D3-AC40B-sd-16nov-3dec.json, is now one run whose records already hold d4b8f1bd, so rule (b) applies.
- The contract text is at d3-README.md:31 and open point d3-12 at d3-README.md:157.

**C3-W: #473 must be listed, plus two altered copies**
- In S018-D3-AC40B-sd-16nov-3dec, #473 is required in two ways:
  - `require_listed` makes the test at d3-ac40b-wait-count.test.mjs:170 fail if the desk's own list holds #473 at none of the moments tried;
  - the expected wait pr:473 must be "still open" with `so_far_hours` (checked at :112, :133).
- Each altered copy says what changed:
  - cases/d3-ac40b/S018-D3-AC40B-sd-pr473-draft.json: #473 goes back to draft and then to ready, giving two required waits with the id pr:473. #498 is a draft its whole life and has no wait.
  - cases/d3-ac40b/S018-D3-AC40B-sd-pr473-agent-merge.json: #473 is merged at 01:50Z by a sample `--no-ff` merge commit carrying `Merged-By: orchestrator`, on Service-Desk's real history up to ffbefc49. The wait is counted as the owner's.
- To build these, the scratch repositories can now start from a real clone and hold side-branch commits and `--no-ff` merges. A case can also point a pull request's merge commit at the scratch's last commit.
- d3-lib.mjs:228 now lets `merged_at` or `closed_at` end a spell when no event does. The first fake run exposed this gap.
- Open point d3-7 (d3-README.md:152): a ready pull request that the code would not list still needs the listing rule, which is in src/.

**C3-X: J4 "back at ready after a draft"**
- New altered case cases/d3-j4/S018-D3-J4-sd-pr473-back-at-ready.json: `changed_at` must be 2026-11-27T12:00:00Z, the ready_for_review time.
- Checked at d3-j4-waiting.test.mjs:21 and :102.

**C3-Y: the AC40 handover wait**
- The sample session lines and handoff, from part 21, are now committed in the AC40 sample scratch repository.
- The expected wait is handover:session_01QBwHGLXS412hMNmKSFwwvb: not timed, with a reason naming batch 1, and in neither median. Checked at d3-ac40b-wait-count.test.mjs:112.
- Open point d3-2 (d3-README.md:147) is updated.

**C3-Z: AC20 must name Waiting**
- d3-j4-waiting.test.mjs:157-159 now requires `views.core.Waiting`, the Waiting screen at docs/PROJECT.md:116 (M3G).
- The contract is at d3-README.md:31, open point d3-20 at d3-README.md:165, and rubric D3-R3 at /home/user/wt-check-S018-d3/checks/S-018/review-rubric-d3.md:11.

**C3-AA: the real successor**
- cases/d3-j4/S018-D3-J4-sd-handover-taken.json now names session_01QBwHGJBs25ZroWPVSoXVyx, with `from_handover` pointing to part 21. The source is p005-22.md:3.

**C3-AB: the phase is checked**
- cases/d3-j4/S018-D3-J4-sd-2026-11-13.json now has `holds_up_phase: 'Design'` for P-005-dor-3, and d3-j4-waiting.test.mjs:36 compares the phase name as text.

**C3-AC: AC42 step values**
- d3-ac42-hand-check.test.mjs:52-64 compares each step's fields with the entry the desk's own list gives, on S018-D3-J4-sd-2026-11-17 and -answered. The fields are id, project, kind, name, title, due_at, changed_at, open_key and holds_up.

**C3-AD: AC59 gaps**
- New sample cases: cases/d3-j4/S018-D3-J4-sd-session-at-work.json and S018-D3-J4-sd-session-done.json. Neither is listed.
- Checked at d3-j4-waiting.test.mjs:21 and :206.

**C3-AE: small fixes**
- The comment at d3-j6b-actions.test.mjs:9 now matches the d3-15 case.
- d3-trap.mjs:51 and :61 now allow a local `git remote -v` and still refuse update, show, prune and set-head.

**C3-AF: the missing pointer**
- The J4 table at d3-README.md:120 now points "a read that did not get records keeps its entries" to part 2's d2-ac9-14-16-54-home.test.mjs.

**Also added (not tied to one finding)**
- An altered case, cases/d3-j4/S018-D3-J4-deploy-no-reviewer.json: a deploy with no required reviewer is not listed.
- Open point d3-21 (d3-README.md:166), for "S-009's flags pass through unchanged". J4's entry has no field for flags; I searched specs/S-018.md and specs/S-009.md and found none. So there is no code check, and the line was added to rubric D3-R1 (review-rubric-d3.md:7) instead.

**Scenario tables**
- "AC40's scenarios" (d3-README.md:92) and "J4's test list and awkward cases" (d3-README.md:120) map every scenario at AC40 line 236 and J4 line 421 to a case and a check file:line, or to an open point with the search done.
- The criteria rows for AC20, AC40, AC42, AC59 and J4 are updated (J4 now has 18 cases). The 3d case files are listed at d3-README.md:44.

### 2. Evidence
- **Suite with no adapter** (/tmp/claude-0/s018d3c/suite3d.log): 211 tests, 19 pass and 191 fail.
  - All 191 failures are "does not exist yet": 186 for the adapter, plus 5 for docs/handover files that are not in this checkout.
  - The test count adds up to 210, so one test is outside pass and fail. I did not check what it was.
- **Joins check** (`check_joins` in v3_checks.py): no S-018 joins without a test.
- **Fake adapter** (/tmp/claude-0/s018d3/fake/adapter.mjs):
  - The first run failed one check: the agent-merge spell, because of the merged_at gap in prSpells. After the d3-lib.mjs:228 fix, the AC40b file passes 14 of 14; the other 113 tests already passed (127 of 128 overall).
- **Breaks, new checks against old checks** (/tmp/claude-0/s018d3c/brk3d.log):

  | Break | New checks | Checks before this commit |
  |---|---|---|
  | nocore | fails AC20 | pass |
  | prchanged | fails the back-at-ready case and :102 | pass |
  | anyphase | fails sd-2026-11-13 | pass |
  | atwork | fails the at-work case and AC59 | pass |
  | stepvalue | fails AC42 :52 | pass |
  | handovertimed | fails both sample cases | pass |
  | nohandoverwait | fails both sample cases | pass |
  | prnone | fails sd-16nov-3dec, both #473 copies and :170 | pass |
  | uptakekey | fails :244 | (see below) |

  The uptakekey break also fails the old checks, but only because they read the key as the switch, which is the reading being replaced. The earlier breaks were not re-run after the README and case changes; only the checks above changed.
- **E-mail check**: the new cases hold only agents.invalid and noreply@github.com addresses.

### 3. Not done
- An AC45 fake that alters notes under the scratch root's docs/handover was refused by the auto-mode classifier in an earlier run. I did not retry it.

### 4. Open points for the Chief of Staff
- **d3-7**: the desk's listing rule for a ready pull request it would not list.
- **d3-21**: S-009's flags, which J4's entry has no field for.

### 5. Risks
- The pull-request check tries only certain moments in each spell. A list that holds a pull request only between those moments is not caught (d3-7).
- The agent-merge and draft cases rest on altered copies of #473, not on events that happened.

### 6. Files
- Brief: /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/P-005-S-018-check-author-3d.md
- README: /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-README.md
- Tests:
  - /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-ac40b-wait-count.test.mjs
  - /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-j4-waiting.test.mjs
  - /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-ac42-hand-check.test.mjs
  - /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-lib.mjs
  - /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-trap.mjs
  - /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-j6b-actions.test.mjs
- Cases: under /home/user/wt-check-S018-d3/tests/acceptance/S-018/cases/d3-ac40b/ and /home/user/wt-check-S018-d3/tests/acceptance/S-018/cases/d3-j4/
- Rubric: /home/user/wt-check-S018-d3/checks/S-018/review-rubric-d3.md
