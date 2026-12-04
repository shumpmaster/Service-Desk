# The Check author's return on round 1's findings, part 1 (brief 1e), verbatim

*Recorded by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ) as `orchestrator`. Brief: docs/briefs/P-005-S-018-check-author-1e.md. Commit 5f36c2cb on build/check-author/S-018 (local). The return follows unchanged.*

## Check author, S-018 part 1, brief 1e: answer to round 1

**1. What was done.** All five blocking findings, C1-A to C1-E, are fixed, each as a class across part 1. Non-blocking C1-F to C1-J are fixed too, and no criterion's reading changed.
- Commit **5f36c2cb** on build/check-author/S-018 (/home/user/wt-check-S018).
- Author `check-author <check-author@agents.invalid>`.
- Trailer: `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-1e`, `Spec: S-018`, `Outcome:`.
- Nothing was pushed or merged. I touched no d2-/d3- file and opened nothing in docs/handover/**.

**2. Each finding's fix** (all paths are under /home/user/wt-check-S018/tests/acceptance/S-018/):
- **C1-A (kept / offset)**
  - AC7, at s018-ac1-8-event-record.test.mjs:155:
    - An event whose source or id names an object in `not_got` must be `no longer kept`; every other event must be `kept`.
    - Some case must produce a `no longer kept` event.
  - s018-lib.mjs:175: `matches` now reads a `kept` key.
  - New altered cases:
    - cases/j1/S018-J1-not-kept.json: run 47012751568 is gone (410) and named by a commit status. Expected: `no longer kept`.
    - cases/j1/S018-J1-not-kept-unnamed.json: nothing names the gone run, so no event.
    - cases/j1/S018-J1-offset-unknown.json: commit 1e177576 is written with `-00:00`, so offset_known is false.
- **C1-B (waiting steps)**
  - AC8, at s018-ac1-8-event-record.test.mjs:173: waiting events must exist, and each must be `waiting on you`. The per-case loop is now at :184.
  - New cases:
    - cases/j2/S018-J2-model-step.json (real): the P-004 dor-fail card is open, so it is waiting on you. P-003's decision is done.
    - cases/j2/S018-J2-run-unlisted.json (altered): the conclusion `expired` gives `other` with the record's word.
    - cases/j1/S018-J1-two-card-lines.json (altered): P-004's card line is told twice, and the earliest time is the one kept.
- **C1-C (AC46, every field column)**
  - s018-ac46-e2-coverage.test.mjs:28: SEVEN = kind, state, who, time, piece, milestones, project.
  - :29: RULED is extended to the piece, milestones and project rulings of rows 34 to 50.
  - :140: the test requires all seven columns and checks every cell, using the column reading from 1c/1d.
- **C1-D (uptake form)**
  - The form is named: a docs/LEDGER.md entry naming model S-042, plus governance/OPERATING_MODEL_VERSION at 3.9.0 or later, both added by one first-parent commit on main. In Service-Desk that is L-0062 at d4b8f1bd. A record counts from the first first-parent commit whose tree holds it.
  - It is stated in README open point 12.
  - cases/j1/S018-J1-who-decided-b-after.json (altered): a `Proxy:` record after the uptake is By proxy (who: chief-of-staff, on_behalf_of: owner). Gates stay Yours, and so do `Recorded:` records and earlier `Proxy:` records.
  - cases/j1/S018-J1-who-decided-b-no-uptake.json (altered): with no uptake (version 3.7.3), the same records are all Yours.
  - The 1b case S018-J1-who-decided-b.json now points to both new cases.
- **C1-E (verdict shapes)**
  - cases/j1/S018-J1-verdict-shapes.json (real, Personal-Org-Operating-Model and Model-Lab) covers:
    - `ROUND k VERDICT` lines (reviews/7 s012/s014).
    - `## Round 1: FAIL at <sha>` (reviews/26), and the label-line verdicts in reviews/21.
    - The reviewer-brief template line, which gives no event.
    - S-031's S1 `## Plan review` lines, matched to their kept round files (not reconstructed).
    - Model-Lab's `## Outcome` lines in docs/briefs, which give no event.
  - README open point 4 records the searches of the mains for each other shape, with their results:
    - Stop-card routes: all 28 are triage-return.
    - Bold verdicts: only in `_` files.
    - Pasted surface_guard lines: SD reviews/63 and PO reviews/27.
    - No unmatched S1 line is known.
- **C1-F (the p002 reading)**
  - cases/j1/S018-J1-session.json and cases/j16/S018-J16-start-end.json: the `about` field is corrected. p002-27 was written by session_01QBwHGN37HCacjWVWzYVhq5, not session_01QBwHGNazv3PGnrNErBEZfX.
  - My reading, stated in the `why`: the handover expectation takes piece `P-002`.
  - J16 now expects handover null, with started_from and handover_needed `not recorded`.
  - This stays open as README open point 11.
- **C1-G:** the README contract says `writer` is compared exactly.
- **C1-H:** cases/ac8/S018-AC8-step-running.json and -stalled.json now carry `altered`.
- **C1-I:** s018-j1-rows.test.mjs:51 and :70 both assert that the Coverage table and the spec's card-map table each read at least one row.
- **C1-J:** the README contract says the commits include the first-parent commits.
- README open point 13 lists every change to a locked check.

**3. Results.**
- **Real worktree:** `node --test tests/acceptance/S-018/` gives 103 tests: 17 pass, 85 fail, 1 skipped. Every failure is "does not exist yet":
  - 82 because tests/desk/S-018/adapter.mjs does not exist yet.
  - 3 because the E2 result is not in this checkout.
- **Joins check:** `v3_checks.py joins` reports the same 12 missing joins as before, all owned by parts 2 and 3.
- **Oracle fake, unbroken:** 102 pass, 0 fail, 1 skip.
- **Breaks:** all 58 breaks were run (scratchpad/fake-runs-1e.txt), and every one fails at least one check. The new ones fail:

  | Break | Fails |
  |---|---|
  | kept-all | AC7 and J1-not-kept |
  | offset-ignore | AC6 and J1-offset-unknown |
  | wait-failed / never-waits | AC8, J2-model-step and J1-two-card-lines |
  | unlisted-failed | J2-run-unlisted |
  | late-card | J1-two-card-lines |
  | proxy-yours | J1-who-decided-b-after and J1-ledger-rulings |
  | proxy-ignores-uptake | J1-who-decided-b-no-uptake |
  | gate-proxy | J1-who-decided-b-after |
  | shape-miss / s1-reconstructed | J1-verdict-shapes |
  | deleted-event | J1-not-kept-unnamed |

- **AC46 fakes** (scratchpad/ac46fakes7):
  - piece-, project- and milestones-unruled cells, and a missing project column: all pass at 01430f51 and now fail, e.g. ":41 (gate) piece is marked not recorded, and no row of AC46's table rules on it" and "no column for project".
  - The base table and a cell with a note still pass. The 1c/1d fakes still fail.
- **C1-I fake** (scratchpad/fakeroot2, both tables emptied): both tests pass at 01430f51 and now fail with "no row read from the Coverage table". On the real files both pass.

**4. Open questions for the Chief of Staff or the owner.**
- The p002 reading: does `p002` name P-002 under J16's awkward case? (open point 11)
- The uptake form I named (open point 12). The Critic's example is one reading, and J1 line 418 leaves the form to the test.
- The preview-run fact (open point 5) and J2's deployment `waiting` under protection rules both stay open, as the brief says.
- J16's awkward cases remain partly vacuous until batch 1 records exist.

**5. Not done.**
- I ran AC46 on my synthetic E2 only. The real E2 result is for the Chief of Staff to re-run, as the brief says.
- I did not re-run the earlier J11, J8 and AC61 record fakes, because those tests did not change in 1e.

**6. Files.**
- /home/user/wt-check-S018/tests/acceptance/S-018/: README.md, s018-lib.mjs, s018-ac1-8-event-record.test.mjs, s018-ac46-e2-coverage.test.mjs, s018-j1-rows.test.mjs.
- Cases changed or added under cases/:
  - j1/: not-kept, not-kept-unnamed, offset-unknown, two-card-lines, verdict-shapes, who-decided-b-after, who-decided-b-no-uptake, who-decided-b, session.
  - j2/: model-step, run-unlisted.
  - j16/: start-end.
  - ac8/: step-running, step-stalled.
- Scratch only, never committed:
  - /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/fakes/oracle-adapter.mjs
  - /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/fake-runs-1e.txt
  - /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/ac46fakes7/
  - /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/fakeroot2/
  - /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/gen/cases_part1e.py
