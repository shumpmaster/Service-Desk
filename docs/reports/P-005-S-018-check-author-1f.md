# The Check author's return on round 2's findings, part 1 (brief 1f), verbatim

*Recorded by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ) as `orchestrator`. Brief: docs/briefs/P-005-S-018-check-author-1f.md. Commit 9fce0d3f on build/check-author/S-018 (local). The return follows unchanged.*

## Check author, S-018 part 1, brief 1f: answer to round 2

**1. What was done.** I fixed C1-K, C1-L and C1-M, each as a class. Of the non-blocking findings, C1-O, C1-P and C1-Q are fixed. C1-N is left as an open point, because no altered copy could hold it faithfully. The README now has a table that maps every J1 and J16 awkward case and every line-2 form to its check.
- Commit **9fce0d3f** on build/check-author/S-018 (/home/user/wt-check-S018).
- Author `check-author <check-author@agents.invalid>`.
- Trailer: `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-1f`, `Spec: S-018`, `Outcome:`.
- Nothing was pushed or merged. I touched no d2-/d3- file and opened nothing in docs/handover/**.

**2. Each finding's fix.** Paths are under /home/user/wt-check-S018/tests/acceptance/S-018/ unless given in full.

- **C1-K (the deleted run)**
  - AC7 test, s018-ac1-8-event-record.test.mjs:155-181:
    - Which events belong to a gone object now comes from the case's own expectations (a `match` with `kept: "no longer kept"`), never from a substring of an event's source or id.
    - Each case's count of `no longer kept` events must equal what its expectations name. A case whose read got every object it asked for must have none.
    - A `no longer kept` event's state must not be failed, stalled or waiting on you. Its word must not hold "fail", "not recorded" or "missing" (AC7).
  - s018-lib.mjs:192-193 adds the forms `{not_in}` and `{lacks_ci}`.
  - cases/j1/S018-J1-not-kept.json now has two expectations:
    - The gone run must meet the state and word rule above.
    - The two commit statuses on 5b65a23c must each be a `check` event, `kept`, state `passed`.
- **C1-L (empty line 2 around the uptake)**
  - cases/j1/S018-J1-who-decided-b.json (real) gains two records:
    - failure-5: empty line 2, before the uptake (d7b3f96c) → Yours.
    - decisions/questions/P-005-model-3.9.md: empty line 2, brought in by d4b8f1bd → Yours.
  - The dor-fail-1 match there is narrowed with `source_has`.
  - New cases/j1/S018-J1-who-decided-b-empty-after.json (altered: census-round5.md's line 2 emptied) → Yours, beside census-round4's real `Recorded:` line.
  - New cases/j1/S018-J1-who-decided-b-recorded-before.json (altered: dor-fail-1's line 2 set to `Recorded:`) → Yours.
  - README "Searches behind the altered rows": no `Recorded:` record before d4b8f1bd exists on any main, and no non-gate empty line 2 after it.
- **C1-M (J16's awkward cases)**
  - New cases/j16/S018-J16-handover-at-work.json (real). Session session_01QBwHGLTq16QWmY6X4bJYoG has five helper lines and no end line. It wrote docs/handoff/2026-11-02-chief-of-staff-p002-2.md, whose line 3 names it.
  - s018-j16-sessions.test.mjs:
    - :13 also checks each case's events.
    - :42: the handover and `ended_at` null at once, plus one handover event.
    - :54: a session with no helper lines hands on `helpers` [], never a guessed helper.
  - /home/user/wt-check-S018/checks/S-018/review-rubric.md R9 (new) covers both on screen: handover card plus at-work row; "It took" says no helper lines are recorded.
  - README:96's wrong pointer is replaced. README open point 14 states the reading that joins a handover to its session: the session id the handover names.
- **C1-N (two verdict shapes only inside pull-request verdict files):** left as README open point 15, with the search. A moved copy of reviews/26/reviewer.md is headed with two specs, so its expected events would rest on my reading of (ix)(h) rather than on the record.
- **C1-O (the J8 skip reason)**
  - s018-j8-copies.test.mjs:29 now gives the facts: Ruling A of P-005-copying-job.md (13 November 2026) approved the daily job; no copy exists and its path is unset; the test stays skipped until then.
  - The same is in README open point 6.
- **C1-P (AC46 mark kind):** s018-ac46-e2-coverage.test.mjs:29-49 holds each ruled cell to its row's mark, and :144 checks it.
  - Rows A, B and C accept `not recorded`.
  - Rows D and E accept `reconstructed`.
  - The cells two rows rule on (the milestones of :35 and :41) accept either.
- **C1-Q (rubric R7):** /home/user/wt-check-S018/checks/S-018/review-rubric.md R7 points at S018-J1-not-kept for preview data and drops "not seen" as a verdict.
- **The brief's table:** README "J1's and J16's awkward cases and line-2 forms" has one row per awkward case (J1 410-417, J16 433) and per line-2 form, each mapped to a case and file:line. Only two rows have no case here:
  - The unknown GitHub object (open point 4).
  - J16's "no projects recorded", which is part 2's: d2-j3-screens.test.mjs:134 and :148, as the Critic reads them. I did not open those files.
- README open point 16 lists every 1f change to a locked check, and the criterion table's line numbers are updated.

**3. Results.**
- **Real worktree:** 108 tests: 17 pass, 90 fail, 1 skipped. Every failure is "does not exist yet":
  - 87 because the adapter does not exist yet.
  - 3 because the E2 result is not in this checkout.
- **Joins check:** the same 12 joins are missing, all owned by parts 2 and 3.
- **Oracle fake, unbroken:** 107 pass, 0 fail, 1 skipped.
- **Breaks:** 70 run (/tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/fake-runs-1f.txt).
  - 69 are breaks, and every one fails at least one check.
  - The 70th, `status-target-url`, is a correct build that names the statuses by their `target_url`, so it should pass: it passes the new check and fails the old one ("check/2: kept kept, though the read did not get its object").

  | New break | Fails |
  |---|---|
  | gone-failed, gone-not-recorded, statuses-gone | AC7 and J1-not-kept |
  | empty-after-proxy | J1-who-decided-b-empty-after |
  | empty-before-proxy | J1-who-decided-b |
  | recorded-before-proxy | J1-who-decided-b-recorded-before |
  | handover-dropped, handover-ends, handover-hidden | J16 handover-at-work and :42 |
  | helpers-guess | J16 start-end and :54 |

- **AC46 fake** (scratchpad/ac46fakes7/p-wrong-mark.md): passes the old check and fails the new one with:
  - ":37 (check) piece is marked not recorded, but AC46's row D accepts it reconstructed only"
  - ":43 … milestones is marked reconstructed, but AC46's row B accepts it not recorded only"
  - The base table and the note fake still pass.

**4. Open questions for the Chief of Staff.**
- C1-N: is it a spec gap that the two round-at-sha shapes appear only inside pull-request verdict files (open point 15)?
- Does Ruling A count as J8's and AC7's approval (open point 6)?
- Still open from earlier rounds: the preview run's approval record (open point 5), the deployment `waiting` state (open point 4), and whether `p002` names P-002 (open point 11).
- The join between a handover and its session (open point 14) is my reading. The session lines hold no handover field.

**5. Not done.**
- I did not run AC46 on the real E2 result; that re-run is the Chief of Staff's.
- I did not open part 2's tests for the "no projects recorded" row.

**6. Files.**
- Under /home/user/wt-check-S018/tests/acceptance/S-018/:
  - README.md, s018-lib.mjs, s018-ac1-8-event-record.test.mjs, s018-ac46-e2-coverage.test.mjs, s018-j16-sessions.test.mjs, s018-j8-copies.test.mjs
  - cases/j1/S018-J1-not-kept.json, S018-J1-who-decided-b.json, S018-J1-who-decided-b-empty-after.json, S018-J1-who-decided-b-recorded-before.json
  - cases/j16/S018-J16-handover-at-work.json
- /home/user/wt-check-S018/checks/S-018/review-rubric.md
- Scratch only, never committed:
  - /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/gen/cases_part1f.py
  - /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/gen/j16f.py
  - /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/fakes/oracle-adapter.mjs
  - /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/run-breaks.sh
  - /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/fake-runs-1f.txt
