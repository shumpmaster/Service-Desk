# S-018 — the Critics' review of the locked checks

*Recorded by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ) as `orchestrator`. The owner's start prompt for this session: "S-018 is frozen: brief the Check author to write its locked checks, the join tests included, from the frozen spec before any building; have them reviewed". Brief: docs/briefs/P-005-S-018-critic-checks.md (on main by pull request). The checks were written in three parts by three Check author sessions and reviewed in three parts by three fresh Critics side by side, each read-only, with no access to src/, docs/handover/, docs/reports/, docs/briefs/ or tests/desk/. Each Critic's return verbatim under its heading; the latest round first. At most three rounds; a third failed round goes back to the owner. A round passes only when all three parts pass.*

## Round 2 — FAIL in all three parts (2026-12-03)

*Recorder's note: three verdicts follow, each the Critic's text unchanged. Parts 1 and 2 were reviewed at 00b4abea (their answers to round 1 merged); part 3 at c08ef29d (its answers merged). The round's verdict is the first line below.*

Verdict: FAIL
Outcome: All three parts failed round 2 (C1-K to C1-M, C2-Q to C2-T, C3-V to C3-Z blocking); each went back to its Check author before the last round.

### Part 1 — at 00b4abea, dispatched 2026-12-03T03:13Z

**For the owner, in plain words.** Part 1 of the locked checks covers the event record (what each event on the timeline shows, who wrote it, when it happened, its state and colour), the census check, and the check of E2's coverage table for M6. Round 1 found ten problems. Seven are now fully fixed, and the E2 coverage check now reads all seven fields. Three gaps are left, and each one would let a broken build pass:
- **A run GitHub has deleted.** The new check of a run GitHub no longer keeps has two flaws. It could fail a correct build, because two commit statuses in the same case point at that run. It also never checks that the deleted run isn't shown as failed.
- **"Who decided" after the model update.** No check covers a decision record whose second line is blank once the desk has taken up model 3.9. A build that shows every such record as "done at your request" would pass.
- **Two awkward cases in session tracking have no check anywhere**: a session that hands on part of its work and keeps going, and a session with no helper lines. The README says other checks cover them; they don't.

All three can be fixed with a case or a few lines of test, and none needs your decision. I also have three questions for the Chief of Staff, including one about your approval of the job that copies GitHub's run results. This is round 2. If round 3 also fails, it comes back to you.

Verdict: FAIL
Outcome: Three checks would still pass a broken build: (C1-K) the deleted-run check never tests that the run isn't shown as failed, and it would also fail a correct build; (C1-L) no decision record with a blank second line is tested after the model 3.9 uptake; (C1-M) two of J16's awkward cases have no check, and the README points to a rubric line that doesn't cover them.

**Round 1's findings, checked one by one**
- **C1-A: partly fixed.**
  - The `-00:00` time (S018-J1-offset-unknown: `offset_known` false, moment kept) and the doubled `card` line (S018-J1-two-card-lines: the earliest kept, the later one makes no event) hold.
  - The deleted-run cases exist (S018-J1-not-kept, -not-kept-unnamed), but their check has the faults in C1-K.
- **C1-B: fixed.**
  - S018-J2-model-step: P-004's open card is `waits_on_owner` true and `waiting on you`; P-003's answered card is `done`. P-004's card is still open on main (queue/P-004-dor-fail-1.md, with no ruling under decisions/P-004/).
  - S018-J2-run-unlisted: `expired` gives `other`.
  - The AC8 test (s018-ac1-8-event-record.test.mjs:173-181) fails if no case has an event waiting on the owner, and requires each such event to be `waiting on you`.
- **C1-C: fixed.** s018-ac46-e2-coverage.test.mjs:28-46 reads all seven columns. `RULED` matches rows A to E of the AC46 table line by line: A covers the milestones of :35, :41, :42, :44, :45 and :47; B covers :43; C covers :50's seven cells; D covers its 20 cells; E covers :34's kind and the milestones of :35, :36 and :41. The check log shows all four tests passing on the real result.
- **C1-D: partly fixed.**
  - The form of the uptake record is named (README open point 12), and it matches what L-0062 itself says ("S-017's 'Who decided' rule (b) applies from this entry").
  - `Proxy:` after the uptake shows By proxy, with `who` the chief-of-staff author of f50a5b50 and `on_behalf_of` the owner.
  - The no-uptake case shows Yours, and a gate's ruling with `Proxy:` after the uptake shows Yours.
  - The blank-line-2 cells are still missing (C1-L).
- **C1-E: fixed in substance.** S018-J1-verdict-shapes holds the real shapes. I sampled them against Personal-Org-Operating-Model: reviews/7/_plan-review-s012-round2-verbatim.md:5, reviews/26/reviewer.md:12 and reviews/21/reviewer.md:5 and :9, plus the design ids orchestrator-rules-v3 and session-runner-v2. All match. One caveat is in C1-N.
- **C1-F: fixed for the session case.** README open point 11 is written, and S018-J16-start-end now checks `handover`, `started_from` and `handover_needed`. I confirmed the source: p002-27.md:3 names session_01QBwHGN37HCacjWVWzYVhq5. J16's awkward cases are still unchecked (C1-M).
- **C1-G: fixed** (README:49).
- **C1-H: fixed** (cases/ac8, `altered`).
- **C1-I: fixed** (s018-j1-rows.test.mjs:55-56, :73-74).
- **C1-J: fixed** (README:31-36).

**Blocking findings**

- **C1-K. The deleted-run check could fail a correct build, and it never tests that the run isn't shown as failed.**
  - Where: s018-ac1-8-event-record.test.mjs:158-164; cases/j1/S018-J1-not-kept.json:111-179 and :193-201.
  - First fault: the test treats any event whose `source` or `id` contains the run id 47012751568 as an event of the deleted run, and requires `no longer kept`.
    - The case's two real commit statuses carry that run's URL as their `target_url` (:120, :153).
    - The only github.com address a status holds is that `target_url`; its `url` is api.github.com.
    - So a build that names each status event by its `target_url` fails, though the read got both statuses and they are rightly `kept`. README open point 2 leaves the choice of URL to the build, so this fails a build that meets the spec.
  - Second fault: the case's expectation checks only `kind: check` and `kept`.
    - Spec: AC7 (line 148) says such an event never shows "as missing work, a failure or 'not recorded'".
    - So a build that gives the deleted run the state `failed` passes. Round 1's C1-A named this failure mode.
  - Fix for the Check author:
    - Decide which event belongs to the deleted run from the case's own expectation, or from the source-id part of the event `id`, not from a substring of `source`.
    - Add a state check to S018-J1-not-kept: at least "not `failed`". J2 says a record with no value is `unknown`, which suggests `state: "unknown"`.

- **C1-L. "Who decided" (b) is untested for a blank line 2.**
  - Where: cases/j1/S018-J1-who-decided-b.json:3467-3498 and S018-J1-who-decided-b-after.json:2377-2440.
    - The real case checks stop-8 (`Proxy:` at the uptake), census-round3 (`Recorded:` after) and dor-fail-1 (`Proxy:` before).
    - The altered case adds copying-job (`Proxy:` after) and two gate rulings (dor-4 with a blank line 2, P-003-launch-gate with `Proxy:`). Rule (c) already makes every gate ruling Yours, so neither tests rule (b).
  - Spec: J1 line 418 asks for "each line 2 (empty, the `Proxy:` mark, the `Recorded:` mark) before and after a recorded uptake". Line 134 says "Any other line 2 (empty, …) shows Yours".
  - Why it blocks: a build that, after the uptake, shows every non-gate record without `Recorded:` as By proxy passes every check.
  - Fix:
    - Add a non-gate decision record with a blank line 2 to the altered merge 5e79492d, expecting Yours, `who` the owner and `on_behalf_of` null. decisions/questions/P-005-model-3.9.md fits: its line 2 is blank, and it was filed in #490.
    - In S018-J1-who-decided-b, which hands the reader the uptake record, add a real record from before d4b8f1bd with a blank line 2. failure-5 (owner's commit d7b3f96c, spec line 405) fits.
    - For `Recorded:` before the uptake: search for a real record, and alter one if none exists, as open point 4 does for others.

- **C1-M. Two of J16's awkward cases have no check, and the README points to the wrong place.**
  - Where: README.md:96 says J16's awkward cases "are judged on the screens (rubric R8 and AC49/AC51's checks in parts 2 and 3)".
    - Rubric R8 (checks/S-018/review-rubric.md:21) is AC8's line about waiting and stalled steps.
    - Part 2 checks only "no projects recorded" (d2-j3-screens.test.mjs:134, :148).
    - No test or rubric line in any part covers a session that "handed on part of its work and carried on", or "helper lines missing → What it took says so". I searched every `*.mjs`, every README and checks/S-018/; d2's `SESSION_PLACES` has no "What it took".
  - Spec: J16 (line 433) lists both awkward cases, and "A test marked `join-test: S-018/J16` covers it".
  - Why it blocks: a build that hides the handover of a session still at work, or shows nothing when there are no helper lines, passes every check.
  - Fix:
    - Add a J16 case (altered if no real record exists, saying so): a session that writes a handover file and carries on, expecting a handover event, `handover` set and `ended_at` null, with its at-work row in part 2's view.
    - Add a rubric line, or a part-2 view test, for "What it took" on S018-J16-start-end, which has no helper lines.
    - Correct README:96.

**Non-blocking findings**

- **C1-N. Two (xi) shapes can't be observed through the event record.** `## Round 1: FAIL at <sha>` and `Round <k> at <sha>:` exist on the four main branches only in pull-request verdict files (searched: Personal-Org-Operating-Model reviews/26/reviewer.md:12, reviews/21/reviewer.md:5, :9). In those files rule (i) makes one event from line 1, and the rounds sit only in that event's Records, which J1's event form has no field for. So S018-J1-verdict-shapes:1068-1095 also passes a reader that ignores those lines. Question for the Chief of Staff below.
- **C1-O. The J8 skip reason misstates a fact.** README open point 6 and s018-j8-copies.test.mjs:29 say "the owner has approved no records change that writes lasting copies". But decisions/questions/P-005-copying-job.md (Ruling A, 13 November 2026) approves the daily copying job, to be adopted through the operating model. Skipping is still right in effect: no copy exists and its path is unset. The reason should say that. Whether that ruling counts as J8's approval goes to the Chief of Staff (question 2).
- **C1-P. AC46's ruling test checks the column, not the kind of mark.**
  - s018-ac46-e2-coverage.test.mjs:147-153 accepts any non-carried mark in a ruled cell.
  - But rows A to C accept `not recorded`, and rows D and E accept `reconstructed`. A `reconstructed` mark in :43's milestones would pass under row B.
  - Fix: hold each ruled cell to its row's mark. It passes on the real file today.
- **C1-Q. Rubric R7 still lets the reviewer write "not seen".** The code side is now covered by S018-J1-not-kept. Pointing the Design reviewer at that case (or at preview data built from it) would cover the grey "no longer kept" tag on screen.

**Open points (step 6)**
- Faithful to the spec and correctly no fault of the checks:
  - 1, 2, 8, 9, 10 and 13.
  - 12 (the uptake record's form: J1 line 418 asks the test to name it, and L-0062:813 agrees).
  - 11 (reading `p002` as P-002 is a reasonable interim reading; it stays the Chief of Staff's question 3 from round 1).
- 3: faithful, except the J16 pointer (C1-M) and the blank-line-2 cells (C1-L). The remaining unwritten (xi), (iv) and (viii)(d) items list their searches.
- 4: deployment `waiting` is still a spec gap (round 1's question 2, unanswered as far as these files show). The new searches (stop card routes, bold verdict lines, template lines) are stated.
- 5: still the Chief of Staff's fact to route (round 1's question 1).
- 6: see C1-O.
- 7: faithful (C1-C fixed); C1-P is a refinement.

**Real-on-real sampling and privacy** (6 of the round's new or changed cases, plus spot checks)
- offset-unknown: commit 1e177576's form, altered only in its two dates.
- not-kept: the statuses' `target_url` (the GitHub objects themselves could not be re-read).
- model-step: queue/P-004-dor-fail-1.md is open on main; decisions/P-003/dor-fail-2.md:2 is `Proxy:`.
- who-decided-b-after: copying-job.md:2 is `Proxy:`; f50a5b50's author is chief-of-staff; L-0062:805-813.
- verdict-shapes: four Personal-Org-Operating-Model files and two spec design ids.
- J16 start-end: the session lines (:1-2) and the handover (:3).
- Every case matches what the spec makes of its record.
- Privacy: no personal e-mail address in cases/j1, j2, j16 or ac8. Only `redacted@invalid`, `<id>@agents.invalid`, noreply@github.com and noreply@anthropic.com appear.

---

**Six-part contract**
1. **Changed:** nothing; I hold no write tool.
2. **Why:** round 2 of the locked-checks review of S-018, part 1 (governance/BRIEFS.toml `checks-to-critic`; brief /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/critic-brief-r2.md, "Round 2").
3. **Verified:**
   - In /home/user/wt-review-S018-r2 (00b4abea) I read:
     - specs/S-018.md: "Words used throughout" and "Who decided", AC1 to AC8, AC46 and AC61; J1 :265-267 and :396-418; J2, J8, J11 and J16.
     - tests/acceptance/S-018/README.md, s018-lib.mjs and every `s018-*.test.mjs`.
     - checks/S-018/review-rubric.md and reviews/S-018/_critic-checks.md (round 1).
     - experiments/P-005-E2.md:19.
     - These cases: not-kept, not-kept-unnamed, offset-unknown, two-card-lines, who-decided-b, -b-after, -b-no-uptake, verdict-shapes, J2-model-step and the run-unlisted, requested, skipped and stale cases, the ac8 cases and the j16 cases.
   - Searched the d2 and d3 tests, READMEs and rubrics for J16's awkward cases.
   - Check log merged-run-5.txt: AC46 (4), AC61 (2), J11 (9), J1-rows (2), the J2 coverage test and the J8 field list pass; J8's copy test is skipped.
   - Sources checked by read and search in the working trees of /home/user/Service-Desk and /home/user/Personal-Org-Operating-Model.
4. **Undone:**
   - No `git show` at the pinned commits (I had no shell), and no GitHub object re-read.
   - The other 35 J1 cases were not re-sampled this round.
   - Parts 2 and 3 were not reviewed.
5. **Needed outside my surface:** the Check author fixes C1-K, C1-L and C1-M (and C1-N to C1-Q at will). The Chief of Staff routes the questions below.
6. **Open questions (for the Chief of Staff):**
   1. J1 line 418 asks that `## Round 1: FAIL at <sha>` and `Round <k> at <sha>:` be "each read". Their only real examples are in pull-request verdict files, where J1's event form can't show them being read. Is that a spec gap? Or should the check place an altered copy of one under (ix)(h)? (C1-N)
   2. Does decisions/questions/P-005-copying-job.md (Ruling A, 13 November 2026) count as the approval of "the records change that writes copies" in AC7 and J8? If it does, the J8 test is due once the copy path is set. (C1-O)
   3. From round 1, still open: question 1 (preview run 41310057067's approval record), question 2 (deployment `waiting` needs protection rules J1 does not list), and question 3 (does `p002` in a handover path name P-002?).

### Part 2 — at 00b4abea, dispatched 2026-12-03T03:13Z

**For the owner, in plain words.** I checked part 2 of the tests that were written before any building starts: the timeline, home, addresses, "new since you looked", At work now and the "not recorded" places. Round 1 failed this part on seven points, and most of the work since is sound.
- **Fixed:** the levels check now walks phases, milestones and sprints. The made-up waiting question is gone. A failed read is now tested with something waiting. Milestones are looked for on their own rows. Sessions are checked for being placed correctly. Every case I sampled matches its real record, and no case holds a personal e-mail address.

Part 2 still fails, for four reasons:
- **"Not recorded" places:** many of the places the spec lists are still never checked. Examples: "No estimate yet", the empty gauge, "It took" and a failed check never reading "Passed". A desk that invents values there would still pass.
- **A waiting handover:** its name is never compared across screens, although part 2's own sample records now hold a handover that waits.
- **Order:** the numbering check never looks at whether milestones and sprints are in the order they started.
- **Too strict:** the numbering check fails a desk that numbers a stray event inside its milestone, which the spec seems to allow.

None of these needs your decision. Two spec gaps go to the Chief of Staff.

Verdict: FAIL
Outcome: Three checks would still pass a build that breaks its criterion (AC55's places, AC53's handover kind, AC47's order), and one would fail a build that meets AC47, so the Check author must fix them in round 3.

## Round 1's findings for part 2
- **C2-A** (levels): mostly fixed. The new test at d2-ac47-numbers.test.mjs:102 runs on real plans, sprints and specs. It requires a number on every phase, milestone, sprint and event row, nesting inside the row above, and 1, 2, 3 counted without gaps. What is left over is in C2-S (order is never checked) and C2-T (too strict).
- **C2-B** (Q-035): fixed. The case is removed. Its replacement, Q-033 at 2981b9d, says in its own `note` that it is a side-branch tree. d2-README misdescribes it (C2-X).
- **C2-C** (AC53 against J4): partly fixed. d2-ac12-13-53-56-words.test.mjs:136 now compares J4's kind and name at home, Needs you, the project page, the bell, the wait sheet, the own sheet and the Words sheet. But the handover kind, which round 1 named, is still missing even though a sample exists (C2-R).
- **C2-D** (AC16 and AC15 with something waiting): fixed. See d2-ac9-14-16-54-home.test.mjs:111 and d2-j7-outside-check.test.mjs:38.
- **C2-E** (AC55 and J17 "missing"): partly fixed. Places are now compared exactly through `places`. Most of AC55's places are still absent (C2-Q).
- **C2-F** (AC12): fixed (words test :16, the milestone row's `code`; :41, the Holds up line). Its weak spot is C2-U.
- **C2-G** (AC51): fixed (d2-j3-screens.test.mjs:134 and :148).
- **Non-blocking:**
  - C2-H, C2-I, C2-J, C2-N and C2-O are fixed.
  - C2-L: the AC54 part is fixed.
  - C2-M and C2-P: accepted as open points D2-13 and D2-14.
  - C2-K: the typed words and AC10's "across each read" are fixed. What remains is in C2-Y.

## Blocking findings

**C2-Q. AC55's place list is still mostly unchecked, and some places are checked where they cannot exist** (C2-E as a class).
- **Where:**
  - d2-README.md:60, where the `places` names leave these places out.
  - d2-j17-not-recorded.test.mjs:48-65, where the plan and sprint places are checked only on S018-D2-four-projects. That case has `"files": {}` for all four projects, so it holds no plan, milestone or sprint.
- **Spec:** line 177, "checks every place above for its words", over lines 170-176. Nothing checks these places:
  - the outcome line on the row, ShortCard and the bell's entries (T11);
  - SessionItem's "It took", SessionList's "What it took", SessionLink's bubble and More's Usage (T9, S2);
  - "No estimate yet" (T31);
  - "not recorded" for what a milestone delivers and what it needs;
  - Done when in the plan's own words;
  - Not milestones yet;
  - the Gauge's dashed empty ring on a real milestone. `gauge number` null on a project with no plan is vacuous.
  - CheckList's rules row never "Passed" for a failed run (T19);
  - T26's cost, T10's run tokens, T22, and a T28 step's fields.
- **Why it blocks:** a build that shows an invented estimate, a gauge number or "It took 2 h" passes. In the other direction, `sprint branch` must read "not recorded" on projects that have no sprint at all. The contract says null where "the place draws nothing", so a correct build that reports null fails.
- **Fix:** name these places in d2-README's `places`. Check them on records that hold the things they describe:
  - S018-D2-levels, which has plans P-003 and P-005, sprint files and specs: the gauge, "No estimate yet", delivers and needs, Done when, Not milestones yet (intake/later-work.md or "not recorded"), the sprint's branch;
  - S018-D2-at-work and part 1's S018-J1-check: runs and tokens, and the CheckList row of a failed check.

  Move `sprint branch` and `gauge number` off the four-projects case. Where no real record exists for a place (T19's rules-PR row, say), say so in an open point.

**C2-R. AC53 has no handover sample, although part 2's own case holds one that waits.**
- **Where:**
  - d2-ac12-13-53-56-words.test.mjs:129-135 and :169, which require only card, question, gate and deploy;
  - d2-README open point D2-7.
- **Spec:**
  - line 167: "for one sample of each waiting kind";
  - AC59, line 193: a session that ended with work open and wrote its handover, which no later session names as where it started, is listed as `handover` "Start the next session".
- **Evidence:** cases/d2/S018-D2-session-batch1.json:49. Its end line holds `handover_required` with a reason, `handover`: docs/handoff/2026-12-03-chief-of-staff-p005-35.md and `handed_on`: "all", in the batch 1 form that v3_checks.py:2638-2651 fixes. No other session in the case names that handover in `from_handover`. So by AC59 it waits.
- **Why it blocks:** a build that calls a handover "Handover" on home and "Start the next session" in Needs you passes.
- **Fix:** add S018-D2-session-batch1, run as `waiting-list`, to `J4_CASES`, and require `handover` among the kinds. Pull requests stay open (C2-AD).

**C2-S. AC47's "in the order things started" is never checked for phases, milestones or sprints.**
- **Where:**
  - d2-ac47-numbers.test.mjs:143-145, which checks only that numbers rise in row order;
  - d2-j3-screens.test.mjs:73-83, which resets its oldest-first check at every phase, milestone and sprint row, so the order of the rows themselves is never compared.
- **Spec:** line 161 orders:
  - a phase by the model's order of phases;
  - a milestone by its first record, else its planned begin, else its plan's section 3 order;
  - a sprint by its first record.
- **Why it blocks:** a build that orders and numbers milestones or sprints by their ids (M1, M4 …) or by file name passes.
- **Fix:** on S018-D2-levels' whole list:
  - for sibling milestone or sprint rows, take each row's earliest event time from the event rows under it, and assert that the times do not decrease in row and number order where both are recorded;
  - for a milestone with no event, assert its plan's section 3 order;
  - assert that phases follow Discovery, Design, Build, Launch.

**C2-T. Four-part event numbers fail a build that numbers an unsprinted event inside its milestone or phase** (open point D2-17).
- **Where:** d2-ac47-numbers.test.mjs:120 and :122. `parts.length !== d` requires every event to have four parts, under a sprint row.
- **Spec:** line 161 says "each level counted inside the one above". For an event with no sprint, a number counted inside its milestone (2.2.5) or phase is a faithful reading. The spec does not say that such an event sits in a sprint of its own.
- **Why it blocks:** a build that meets that reading fails on real records, since most of the 60 commits name no spec.
- **Fix:** number an event row as its enclosing row's number plus `.k`, at whatever depth that row is, so both readings pass. Keep D2-17 as a spec gap for the Chief of Staff.

## Non-blocking findings
- **C2-U. AC12's "Holds up" line is only as good as J4.**
  - d2-ac12-13-53-56-words.test.mjs:41-61 compares the screen with J4's `holds_up`. If J4 gives "not recorded" everywhere, the test passes, although the case carries `holds_up_three` (P-005-stop-6: M6, M7, M8) at from-d3/S018-D3-J4-sd-2026-11-17.json:1216.
  - :51-55 also expects "not recorded" for a gate, whose `holds_up` is a phase. That bug is latent here, but would bite on sd-2026-11-13 (P-005-dor-3).
  - Fix: assert the stop card's line once part 3's d3-4 and C3-F settle it. Treat a phase separately.
- **C2-V. The AC16 home sentence is pinned to particular words.** d2-ac9-14-16-54-home.test.mjs:129-131 requires "can't be read" or "cannot be read", the project's short name, and "more", all in one sentence. The spec only says that the sentence "says that the project cannot be read and may hold more". Accept "can't read" too, or drop the name requirement.
- **C2-W. Contract precision.**
  - `project line` in d2-README:60 could mean T12's line or ProjectSummary and ProjectLine. AC52 gives ProjectSummary its own words, "Design · 1 thing waits on you".
  - The exact `ahead` value "No plan on record yet" fails a build whose place words include "Ask for its plan to be shown here".
  - The exact `session project` value 'P-005' (d2-j17-not-recorded.test.mjs:155) fails a build that draws the plan's name.
  - Fix: define each place's value as its status words only, or compare with includes.
- **C2-X.** d2-README.md:77 says Q-033 is "taken from a past main". The case's own note (from-d3/S018-D3-J4-po-q033-open.json:261) and d3-5 say 2981b9d was never a main tree. Say so in d2-README and at d2-lib.mjs:116.
- **C2-Y. J13 coverage.**
  - The awkward case "a step no longer waiting → its sheet as done (AC24)" is never opened through `view`.
  - The `milestone`, `about` and `sessions` sheet addresses are used but never asserted as places.
  - Fix: use part 3's answered cases (d3-j4 sd-2026-11-17-answered) and assert the address and sheet for each kind.
- **C2-Z.** J15's awkward case, a waiting deploy run that is also a J4 `deploy` entry, is not checked (D2-4). from-d3/S018-D3-J4-deploy-waiting allows it: assert the run both in `at_work.runs` and in `waiting`.
- **C2-AA.** In AC11's first test (d2-ac11-paging.test.mjs:21-31), "not all at once" can pass by folding. Open the folds first, as the second test does.
- **C2-AB.** Rubric D2-1 fails "anything comes above the priority list". But AC14's Late banner and AC15's Stopped banner must be drawn there. Say "anything but HomeHeader's band and the AC14 to AC16 banners".
- **C2-AC.** Two small gaps in the J17 tests:
  - d2-j17-not-recorded.test.mjs:199 checks the handover card only `if (card)`. Require the card.
  - The "present" test never checks that the HandoverFlag is shown as recorded.
- **C2-AD (question for the Chief of Staff).** AC53's pull-request sample waits on part 3's d3-7 (the listing rule lives in src/). Rubric D2-16 holds it meanwhile.

## Open points (step 6)
- **D2-1:** faithful. Batch 1 forms are now checked present and unreadable. Still a spec gap for the owner on the pipeline fields, T19 and batch 2. The "missing" side is incomplete (C2-Q).
- **D2-2:** faithful; a minor spec gap on encoding.
- **D2-3, D2-4, D2-5, D2-6, D2-8, D2-9, D2-11, D2-12, D2-13, D2-14, D2-18:** faithful. D2-4's alteration is acceptable.
- **D2-7:** not resolved for handovers (C2-R). For pull requests it is a spec gap (d3-7).
- **D2-10:** the interim "touches a piece of work" reading is faithful; a minor spec gap.
- **D2-15:** acceptable for the "present" samples, but not a reason to leave the "missing" words unchecked (C2-Q).
- **D2-16:** faithful interim; a spec gap.
- **D2-17:** a spec gap, and the check is too strict (C2-T).

## Sampling and privacy
- **S018-D2-session-batch1:** the real lines match sessions/chief-of-staff/session_01QBwHGKTEFs33uZUc51nZ5x.jsonl on Service-Desk, apart from the declared `sample` keys and the checkin line.
- **S018-D2-at-work:** session_01QBwHGJtoNqbcm5CHZ4r84S has one start and no end on main. f4800c27's message carries its trailer and adds questions/P-002-plan-place.md.
- **S018-D2-J3-times:** reviews/89/reviewer.md:1 is "Verdict: PASS", which matches state passed.
- **S018-D2-levels:** docs/projects/P-003.md section 3 holds M4, matching the case.
- **from-d3:** the copies match cases/d3-j4 by `about` line.
- **Check log** (merged-run-5.txt):
  - 356 tests: 21 pass, 333 fail, 2 skipped;
  - all 333 failures say "does not exist yet";
  - the J17 skip is D2-1's.
- **Privacy:** the only addresses in cases/d2 are agents.invalid, noreply@anthropic.com, noreply@github.com and redacted@invalid.

---

**Six-part contract**
1. **Changed:** nothing; I am read-only.
2. **Why:** round 2 of the locked-checks review of S-018, part 2 (brief critic-brief-r2.md, governance/BRIEFS.toml `checks-to-critic`).
3. **Verified:**
   - Read specs/S-018.md lines 151-178 and 420-434.
   - Read every d2- test, d2-lib.mjs, d2-README.md and checks/S-018/review-rubric-d2.md.
   - Read cases/d2 (session-batch1 in full; the others by field), the from-d3 copies' expectations, d3-README.md for the `waiting-list` contract, and round 1's verdicts in reviews/S-018/_critic-checks.md.
   - Checked v3_checks.py:2633-2726, the sampled sources in /home/user/Service-Desk and the check log.
   - No shell, so no `git show` at pinned commits.
4. **Undone:**
   - GitHub-object and commit-level sampling (no network, no git);
   - part 3's own checks, by the brief.
5. **Needed outside my surface:**
   - The Check author fixes C2-Q to C2-T, and C2-U to C2-AC at will.
   - The Chief of Staff routes D2-1, D2-16 and D2-17 (C2-T) as spec gaps, and C2-AD with part 3's d3-7.
6. **Open questions:**
   - Should an event outside any sprint carry a four-part number, or be counted inside its milestone or phase (D2-17)?
   - May part 2 lean on part 3's AC59 reading to list S018-D2-session-batch1's handover as waiting (C2-R)?

Files:
- /home/user/wt-review-S018-r2/tests/acceptance/S-018/d2-README.md
- /home/user/wt-review-S018-r2/tests/acceptance/S-018/d2-j17-not-recorded.test.mjs
- /home/user/wt-review-S018-r2/tests/acceptance/S-018/d2-ac47-numbers.test.mjs
- /home/user/wt-review-S018-r2/tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs
- /home/user/wt-review-S018-r2/tests/acceptance/S-018/d2-ac9-14-16-54-home.test.mjs
- /home/user/wt-review-S018-r2/tests/acceptance/S-018/cases/d2/S018-D2-session-batch1.json
- /home/user/wt-review-S018-r2/checks/S-018/review-rubric-d2.md

### Part 3 — at c08ef29d, dispatched 2026-12-03T03:35Z

**For the owner, in plain words.** I checked part 3 of the tests written before any building: what waits on you, the phone alerts, the action buttons, the device log, the wait and missed-alert counts, the value view, the widget's copy and the limits. Round 1 failed this part on eleven points. Most are now properly fixed:
- the alert sample now puts each step in the right project;
- gate buttons and the review line for a gate's Hold are right;
- the weekly log link's contents are checked;
- "what it holds up" is checked;
- handovers are checked on sample records.

Every sample I checked against the real records matches, and no case file holds a personal e-mail address. Part 3 still fails, for five reasons:
- **The proxy wait.** It is tested by a switch the test hands in, not by the records. A desk that reads the records correctly would fail.
- **Pull requests in the wait count.** None is required to be counted, so a desk that counts none still passes.
- **A pull request back from draft.** No sample record has one, so a desk that keeps the old time passes.
- **A waiting handover in the wait count.** It is still never tested, although part 3 now has sample handover records.
- **The existing Waiting screen.** It is not required to show deploys and handovers, although the spec keeps every existing screen until a later milestone.

The Check author can fix all five without you. A few spec gaps are still open, and the Chief of Staff routes them.

Verdict: FAIL
Outcome: Five checks would pass a broken build or fail a correct one: (C3-V) the uptake is a case switch, not a record; (C3-W) no pull request has to be counted by AC40; (C3-X) J4's draft-return case is missing; (C3-Y) AC40's waiting handover is missing; (C3-Z) AC20 passes with no core screen.

## Round 1's findings, checked one by one
- **C3-A: fixed.** cases/d3-steps/S018-D3-steps.json:187-189 gives H Service-Desk, and it sits in Service-Desk's lists (d3-j5-alerts.test.mjs:30-39). I worked the ten-run chain through by hand, and every expectation follows J5's rule.
- **C3-B: fixed.** r4b cannot read Service-Desk after r4 read it, and r5's `from_run` is r4 (:33, :116-117).
- **C3-C: partly fixed.** The proxy branch and the `-00:00` time are now samples in a scratch repository, and `unknown_offset` is in the contract. But the two runs differ only by the case's `uptake` field, not by their records (C3-V).
- **C3-D: partly fixed.**
  - J4 now requires pr:473.
  - AC40 asks the desk's own list (d3-ac40b-wait-count.test.mjs:144-181).
  - Still, nothing makes any AC40 pull-request wait required (C3-W), and J4's draft-return case has no record (C3-X).
- **C3-E: fixed.** Gates are timed from docs/gates/P-005/design-gate-1-case.md and design-gate-2-case.md, both on Service-Desk's main.
- **C3-F: fixed.**
  - The phase, M4, and M6 to M8 are now required.
  - "not recorded" is required on the sample handover.
  - A small gap remains (C3-AB).
- **C3-G: fixed for J4, AC59, AC20's comparison and AC57's handover card.** Not fixed as a class: AC40's "one handover waiting" is still unchecked (C3-Y).
- **C3-H: fixed** (d3-j9-device-log.test.mjs:81-107; I checked the Chicago week edges by hand).
- **C3-I: fixed.**
  - Rubric D3-R4 now says "Not yet, or Hold on a deploy", and a gate's Hold fills in `Decision: hold`.
  - The gate's Hold, Recycle and Kill cases exist, and so do the readiness and failure answers.
- **C3-J: fixed.** `Ruling: A`, the form of decisions/questions/P-005-s012-pr-return.md:1.
- **C3-K: fixed** (recordErrors; AC42's entry form and record). A refinement is in C3-AC.
- **C3-L, C3-M, C3-N, C3-Q, C3-R, C3-S, C3-T, C3-U: fixed.**
- **C3-O:** now open point d3-19, a spec gap.
- **C3-P:** left as it was (d3-20). It is now blocking on new evidence (C3-Z).

## Blocking findings

**C3-V. "Who decided" (b) in AC40 is driven by a case switch, not by the records. A desk that reads the records fails.**
- Where:
  - d3-README.md:29 (`uptake`: "with it, (b) applies … and without it (a) applies");
  - cases/d3-ac40b/S018-D3-AC40B-sd-samples.json:46-48;
  - S018-D3-AC40B-sd-samples-uptake.json:453-463;
  - d3-ac40b-wait-count.test.mjs:213-230.
- What happens: the first-run sample's scratch repository already holds the commit "sample: the desk takes model 3.9", with governance/OPERATING_MODEL_VERSION at 3.9.0. That is the very form part 3 names as the uptake record. The first run still expects the `Proxy:` answer to P-005-s018-open to be the owner's. The two runs differ only in the `uptake` key.
- Part 1 names a different form (README.md open point 12: a docs/LEDGER.md entry naming S-042 together with the version file, added by one commit). Neither sample has a ledger entry.
- So:
  - a build that finds the uptake in the records by part 3's form fails the first run;
  - a build that uses part 1's form fails the second run;
  - only a build that obeys the hint passes.
- Spec:
  - AC40 line 236: "in a second run whose records hold a record of the recorded mark's uptake … in a form the test names";
  - line 224: the count reads "the records on GitHub and the main branches";
  - line 234: the proxy is "the rule J1 uses", so there is one form across parts.
- Fix:
  - In sd-samples, leave the version at 3.7.3 and drop the uptake commit.
  - In the -uptake twin, add the uptake in part 1's named form (a LEDGER entry naming S-042 and the version file at 3.9.0, in one first-parent commit).
  - Make `uptake` descriptive only, so the adapter must find the uptake in the clone.
  - The real pair, sd-16nov-3dec at ffbefc49, holds d4b8f1bd in both runs. Recast it as one real run under (b), with the same actors.

**C3-W. No pull-request wait is required by AC40 (C3-D as a class).**
- Where:
  - d3-ac40b-wait-count.test.mjs:117-131 (`expect_if_listed`: pr:480, pr:483, pr:51);
  - :144-181, which passes with zero pull-request waits whenever the desk's own list holds none of them at the moments tried.
- Spec line 236 requires:
  - one wait of each of the five kinds;
  - "one pull request merged before the window's end that the code listed while it was open (counted)";
  - "one pull request that goes back to draft and returns to ready (two waits with the same `id`)";
  - "one pull request whose wait ends with an agent's merge … (the owner's)".
- Why it blocks: a build whose list holds no historical pull request, and whose count lists none, passes every pull-request scenario.
- Fix:
  - #473 is handed in sd-16nov-3dec (window end 3 December 02:00Z, main ffbefc49), and J4 requires pr:473 on the same main. Require `listedAt` to be non-empty for its spell, and require the count to hold pr:473 as "still open".
  - For the two-spell and agent-merge scenarios: give the J4 reason why #51 or #480 waits on the owner and require it, or use an `altered` copy of #473 (a draft round trip; merged before the window's end with `Merged-By: orchestrator`), saying what was changed.

**C3-X. J4's "pull request back at ready after a draft" has no case.**
- Where:
  - d3-j4-waiting.test.mjs:102-117;
  - no file in cases/d3-j4 holds a `convert_to_draft` or `ready_for_review` event (searched).
- So the check reduces to `changed_at >= created_at`, and a build that never moves `changed_at` passes.
- Spec: J4 line 421: "checks that a pull request back at ready after a draft has its new spell's start as its `changed_at`".
- Fix: add an `altered` copy of S018-D3-J4-sd-main-pulls in which #473's `pull_events` hold a `convert_to_draft` and a later `ready_for_review`. Require pr:473 to be present, with `changed_at` equal to that `ready_for_review` time.

**C3-Y. AC40's "one handover waiting (listed apart, untimed)" is still unchecked (C3-G as a class).**
- Where:
  - d3-ac40-wait-count.test.mjs:94-98, which passes when no handover is listed;
  - d3-README open point d3-2 ("would need the scratch repository to carry a whole session history").
- Spec lines 232 and 236.
- The premise no longer holds. The scratch mechanism exists (d3-ac40b:25-62), and a session history is one sessions/chief-of-staff/<id>.jsonl file, already written in batch 1's form in cases/d3-j4/S018-D3-J4-sd-handover-sample.json.
- Why it blocks: a build that times a handover, puts it in a median, or drops it passes.
- Fix:
  - Add that session file and docs/handoff/2026-11-29-chief-of-staff-p005-21.md to the sd-samples scratch.
  - Expect `handover:session_01QBwHGLXS412hMNmKSFwwvb`, kind `handover`, `timed` false, a reason naming batch 1's records, and no effect on either median.

**C3-Z. AC20 passes with no core screen at all.**
- Where:
  - d3-j4-waiting.test.mjs:149-167, which passes on `views.core = {}`;
  - open point d3-20, which calls the list of unreplaced screens "the Builder's reading".
- Spec:
  - line 13: the timeline is built "beside the desk's core screens, which stay until M10 retires them";
  - line 486: the unreplaced core screens' listing is in this spec's areas;
  - AC20 line 184: "each unreplaced core screen that lists waiting steps starts listing them too … A test … compares them".
  - Service-Desk docs/PROJECT.md:116 (M3G): Waiting lists "every card waiting on the owner" in the published order.
- So in this spec Waiting is a core screen that is not replaced and lists waiting steps. The reading is not open.
- Why it blocks: a build that adds deploys and handovers to no core screen passes.
- Fix: name Waiting in the contract's `core` and require it. Hold it to J4's `order`, with the deploy cases and the sample handover among its rows.

## Non-blocking findings
- **C3-AA.** The handover-taken case misdescribes the real successor.
  - The README (:51) and S018-D3-J4-sd-handover-taken.json:345 call session_01QBwHGMfdSfBcgWxEqp5vaC "the next real session".
  - But the handover p005-21 (written by session_01QBwHGLXS412hMNmKSFwwvb, its line 3) is followed by part 22, written by session_01QBwHGJBs25ZroWPVSoXVyx (docs/handoff/2026-11-29-chief-of-staff-p005-22.md:3).
  - Use JBs25's start line, or drop "the next real".
- **C3-AB.** d3-j4-waiting.test.mjs:36 (`holds_up_phase`) accepts any phase. P-005-dor-3 holds up Design: assert `phase` equal to "Design".
- **C3-AC.** AC42's exported steps are checked for form and record only (d3-ac42-hand-check.test.mjs:52-66), not their values. Compare each one with its entry on the J4 lists (sd-2026-11-17 for the s012 questions; the base case for the cards).
- **C3-AD.** AC59 has no code case for two situations:
  - "a session still at work is flagged but not listed" (a batch 1 start line with no end line);
  - a session that ended with no work open.

  Rubric D3-R8's sample records hold neither. Add both to the handover samples.
- **C3-AE.** Small fixes:
  - d3-j6b-actions.test.mjs:7-8 still says d3-15 has no case; it has one now (S018-D3-J6-approve-past-30-days).
  - d3-trap.mjs:49 refuses a local `git remote -v`. That is harmless but stricter than "no network".
- **C3-AF.** J4's awkward case "a read that did not get a project's records keeps that project's entries as last read" is held only by part 2 (d2-ac9-14-16-54-home). Point to it from d3-README's J4 row.

## Open points (step 6)
- **Faithful, and no fault of the checks:** d3-1, d3-5, d3-8, d3-10, d3-11, d3-13, d3-15 (altered, and it says so), d3-18 (dropped rightly).
- **Faithful interim reading; a spec gap for the Chief of Staff:**
  - d3-3: due time versus AC40's start;
  - d3-4's remainder: a card's own `Milestone:` line versus its piece's spec;
  - d3-6: a deploy's protection rules;
  - d3-7: the listing rule lives in src/;
  - d3-9: which pull request is "its file's";
  - d3-14: a card answered before the rule shows it;
  - d3-16: what Run opens;
  - d3-17: where an untimed question is placed;
  - d3-19: the "record showed up late" cause.
- **Check faults:**
  - d3-2's AC40 part (C3-Y);
  - d3-12's uptake form (C3-V);
  - d3-20 (C3-Z);
  - d3-7 does not excuse leaving #473 unrequired in AC40 (C3-W).

## Sampling and privacy
- **The handover sample.** session_01QBwHGLXS412hMNmKSFwwvb ends 2026-11-29T17:38:37Z (its line 9), and p005-21.md:3 names it as the writer. session_01QBwHGMfdSfBcgWxEqp5vaC starts 2026-12-01T01:20:00Z. Both match their cases, apart from C3-AA.
- **Card times.** In dispatch-log/2026-11.jsonl:
  - P-004 dor-fail-1 at 2026-11-04T20:53:44Z (:126), plus 24 hours, matches J4's due_at;
  - P-005 dor-fail-1 at 03:50:45Z (:437) matches sd-gates;
  - P-005 stop-6 at 2026-11-16T02:54:43Z (:507), plus 24 hours, matches the d3-steps S6 entry and J9's line.
- **Gate cases and answer forms.**
  - docs/gates/P-005/design-gate-1-case.md and -2-case.md exist.
  - decisions/P-005/dor-3.md:1 reads `Decision: proceed`, the form J6's gate cases fill in.
- **Personal-Org-Operating-Model.** reviews/S-041/_owner-answer-q033.md and S-042/_owner-answer-q035.md exist, as po-main and AC40's po case expect.
- **Privacy:** every address in cases/d3* is `@agents.invalid`, noreply@github.com or `redacted@invalid`. None is personal.
- **Check log** merged-run-6.txt: 374 tests; 22 pass, 350 fail, 2 skipped. All 350 errors say "does not exist". J10 passes, and so does AC57's coverage test.

---

**Six-part contract**
1. **Changed:** nothing. I hold no write tool.
2. **Why:** round 2 of the locked-checks review of S-018, part 3 (brief critic-brief-r2.md, "Round 2"; governance/BRIEFS.toml `checks-to-critic`).
3. **Verified:**
   - In /home/user/wt-review-S018-r2p3 (c08ef29d) I read:
     - specs/S-018.md lines 13, 180-262 and 421-432 (with 486 by search);
     - d3-README.md, d3-lib.mjs, d3-trap.mjs and every d3-*.test.mjs;
     - checks/S-018/review-rubric-d3.md;
     - part 1's README open point 12;
     - round 1's part 3 verdict;
     - the d3-j4 expectations and the d3-ac40 and d3-ac40b expectations and scratch commits;
     - the d3-j6, d3-ac22, d3-ac57 and d3-j12 expectations;
     - the d3-steps ids.
   - Searched the cases for draft events, uptake forms and e-mail addresses.
   - Checked sources by reading the Service-Desk and Personal-Org-Operating-Model working trees (session lines, handoffs, gate cases, decision files, dispatch log, docs/PROJECT.md:116).
   - Read the check log's totals and error lines.
4. **Undone:**
   - I had no shell, so no `git show` at pinned commits and no commit-time checks (ba691710, f50d7eea, 8e459fd, the PR times).
   - No GitHub objects were re-read.
   - I did not rework the AC41 case by hand this round (round 1 did).
   - I did not open the batch 1 overlay values of the AC57b sample cards.
5. **Needed outside my surface:**
   - The Check author fixes C3-V to C3-Z, and C3-AA to C3-AF at will.
   - The Chief of Staff routes the spec gaps above.
   - Part 1's Check author should note C3-V: one uptake form across parts.
6. **Open questions (for the Chief of Staff):**
   1. Still open from round 1 (d3-7): may the Check author be given the desk's current pull-request listing rule? That would settle whether #51 and #480 wait (C3-W).
   2. Should the uptake record's form be the single form part 1 named (ledger entry plus version file), which this verdict assumes for C3-V?
   3. Still open: d3-3, d3-4's remainder, d3-9, d3-14, d3-16, d3-17 and d3-19.

Files:
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/d3-README.md
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/d3-ac40b-wait-count.test.mjs
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/cases/d3-ac40b/S018-D3-AC40B-sd-samples.json
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/cases/d3-ac40b/S018-D3-AC40B-sd-samples-uptake.json
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/d3-ac40-wait-count.test.mjs
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/d3-j4-waiting.test.mjs
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/cases/d3-j4/S018-D3-J4-sd-main-pulls.json
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/cases/d3-j4/S018-D3-J4-sd-handover-taken.json
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/README.md
- /home/user/Service-Desk/docs/PROJECT.md
- /home/user/Service-Desk/docs/handoff/2026-11-29-chief-of-staff-p005-22.md

## Round 1 — FAIL in all three parts (2026-12-03)

*Recorder's note: three verdicts follow, one per part, each the Critic's text unchanged; the round's verdict is the first line below.*

Verdict: FAIL
Outcome: All three parts failed round 1 (C1-A to C1-E, C2-A to C2-G, C3-A to C3-K blocking); each went back to its Check author.

### Part 1 (the event record and M6) — at d026d00d, dispatched 2026-12-03T02:48Z

**For the owner, in plain words.** Part 1 of the locked checks covers the event record: what each event shows, who wrote it, its time, its state and its colour. It also covers the census check and E2's coverage table for M6. Most of it is careful work. Every case I sampled matches its real record, and no case file holds a personal e-mail address. The census check (AC61), the registrations check (J11) and the card-map row check (J1-rows) are sound, and they pass on the real records. But five gaps mean a broken build could still pass. Four of them are behaviours that no check ever exercises:
- an object GitHub has deleted under its retention setting, which must show "no longer kept";
- a step waiting on you, which must never show as failed or stalled;
- the "By proxy" branch of the rule on who decided;
- several real verdict-line shapes in Personal-Org-Operating-Model.

The fifth is E2's coverage check, which reads only four of the fields the criterion covers. Each gap can be fixed with a case or a few lines of test. None needs your decision. Two questions go to the Chief of Staff (end of this report).

Verdict: FAIL
Outcome: Five checks would pass a build, or an E2 result, that breaks its line: AC7 and J1's retention, offset and two-card awkward cases are never exercised; AC8 and J2's "waiting on you" are vacuous; AC46 checks four of seven fields; "Who decided" (b) is untested; and real (xi) verdict shapes on Personal-Org-Operating-Model's main were left out.

**Blocking findings**

- **C1-A. AC7 and J1's awkward cases at lines 412 to 414 are never run.**
  - Where: s018-ac1-8-event-record.test.mjs:155-163 requires every event to be `kept`. No case in cases/j1, j2, j16 or ac8 has a `not_got` entry.
  - Spec: AC7 (line 148) says a record GitHub no longer keeps shows "no longer kept". J1 line 413 says `no longer kept` applies when another record shows the object existed, and otherwise there is no event. Line 412: a time written `-00:00` has `offset_known` false. Line 414: a card with two `card` entries takes the earliest. J1's test must cover "each awkward case" (line 418).
  - Why it blocks: a build that drops `not_got`, shows a run past retention as failed, treats `-00:00` as a known offset, or takes the later card line passes every part-1 check. Rubric R7 lets the reviewer record "not seen".
  - Fix for the Check author: add `altered` cases, as README open point 4 already allows for J2. Use real records with:
    - a real run id in `not_got` (status 404 or 410), once with a commit status or dispatch-log line naming the run (expect `kept: "no longer kept"`) and once with none (expect no event);
    - one real commit whose date is rewritten to `-00:00` (expect `offset_known: false`);
    - one real `card` line duplicated with a later time (expect the earliest pick).

- **C1-B. AC8's first sentence and J2's model-step and unlisted-value mappings are vacuous.**
  - Where: s018-ac1-8-event-record.test.mjs:166-170 loops over part 1's cases. None of them yields a `waits_on_owner: true` event; the only expectation that names the field (S018-J1-cold-readings.json:1984) says false. s018-j2-states.test.mjs:13-24 covers only GitHub's run and status values.
  - Spec: AC8 (line 149) says a step waiting on the owner is never failed, stalled or late, and reads "Yours · waiting". J2 (line 419) maps a model step: waiting on the owner → `waiting on you`; ended by its answer or ruling → `done`; a value not listed → `other` with its word. J2's test "covers every listed value".
  - Why it blocks: a reader that marks open cards `failed`, or never sets `waits_on_owner`, passes. A reader that maps an unlisted run value to `failed` passes too.
  - Fix: add a real case with an open card or question at `now`. A dispatch-log `card` line with no decision line before `now` works, or reuse cases/d2/S018-D2-waiting. Assert at least one event with `waits_on_owner: true` and `state: "waiting on you"`. Assert its answered counterpart is `done`. Add one altered run with an unlisted conclusion, expecting `other` with that word.

- **C1-C. AC46 checks only kind, state, who and time.**
  - Where: s018-ac46-e2-coverage.test.mjs:22-25 (`RULED`, `FOUR`) and :116-131; README open point 7 ("piece of work, milestones, project … not checked").
  - Spec: AC46 (line 197) says "Every field marked reconstructed or not recorded … has, beside it, either the owner's approval … or the owner's acceptance". AC46's own rows A, B, D and E rule on piece of work and milestones cells (lines 201-205). So "every field" means every J1 field in E2's table, not four.
  - Why it blocks: an E2 result with an unruled `not recorded` piece-of-work or milestones cell would pass. The check rules on whether M6 can be offered.
  - Fix: find the piece-of-work, milestones and project columns the same way as the other four. Extend `RULED` from rows A, B, D and E: row A covers milestones at :41, :42, :44, :45 and :35; row B :43; row D the piece of work and milestones cells it lists; row E :35, :36 and :41's milestones. Fail any non-carried part with no ruling row.

- **C1-D. "Who decided" (b) is untested both ways.**
  - Where: cases/j1/S018-J1-who-decided-b.json:5 and :3464-3500. The case is built to "hold either way", and no form for the uptake record is named. README open points 3 and 4.
  - Spec: J1 line 418 asks for "the rule 'Who decided' on a decision record with each line 2 (empty, the `Proxy:` mark, the `Recorded:` mark) before and after a recorded uptake … (a record of the uptake in a form the test names …), and on a gate's ruling with the `Proxy:` mark after it". The line asks the test itself to name the form. Rule (b) is at line 132; rule (c) at line 133.
  - Why it blocks: a build that ignores (b) passes. So does a build that shows a gate's ruling By proxy after uptake, since every gate case sits before any uptake. That is (c) in name only.
  - Fix: name the form. For example: the ledger entry naming model S-042, with governance/OPERATING_MODEL_VERSION at 3.9.0 or later, added by a first-parent commit; this is d4b8f1bd for L-0062. Then add altered samples built on real records:
    - a real `Proxy:` record given a main-line commit after the uptake, expecting By proxy, `who` the adding commit's author and `on_behalf_of` the owner;
    - the same record with no uptake record, expecting Yours;
    - a real gate ruling with `Proxy:` after the uptake, expecting Yours.

    If the Check author judges the form is not theirs to name, it goes to the Chief of Staff as a spec gap.

- **C1-E. Real (xi) shapes were left out as "not searched out in this pass".**
  - Where: README open point 3.
  - Spec: J1 line 418 (xi) lists "a `VERDICT: PASS`, a `ROUND 2 VERDICT: FAIL`, a bold … verdict, a heading `## Round 1: FAIL at <sha>` and a label line `Round 1 at <sha>: FAIL.` (each read)".
  - Evidence: real records on Personal-Org-Operating-Model's main:
    - reviews/7/_plan-review-s012-round2-verbatim.md:5 (`ROUND 2 VERDICT` FAIL), with s012-round3, s014-round2 and s014-round3 alike;
    - reviews/26/reviewer.md:12 (`## Round 1: FAIL at f7044c7`);
    - reviews/21/reviewer.md:5 and :9 (`Round 1 at 6159677: FAIL.`, `Round 2 at 988bd3a: PASS …`).
  - None is in a case (searched across cases/j1).
  - Why it blocks: the J1 test is less than its spec line where real records exist. A reader that misses these lines passes.
  - Fix: add them to S018-J1-project-rounds, or a new case, with their events and states. Search the mains for the other shapes open point 3 lists (the template line, the pasted `surface_guard` line, the bold verdict, S1's `## Plan review` line, a brief's `## Outcome` line, a stop card whose route is not `triage-return`, the (iv) layouts) before declaring them absent.

**Non-blocking findings**

- **C1-F. J16 and the J1 session case.**
  - What I found: S018-J1-session.json and S018-J16-start-end.json pair session_01QBwHGNazv3PGnrNErBEZfX's lines with docs/handoff/2026-11-09-chief-of-staff-p002-27.md. That handover was written by session_01QBwHGN37HCacjWVWzYVhq5 (its line 3; that session has its own lines on main). NazV3's own handover is p002-26.md (its line 3). Neither case says so.
  - Why it matters: the expected handover event therefore rests on J16's awkward case, "a handover file no session's lines name → a handover event … only where its path names the item". That holds only if `p002` in the path is read as P-002, and the case does not state that reading.
  - What is missing: s018-j16-sessions.test.mjs never checks `handover`, `started_from`, `projects` or `handover_needed`. It also has no case for J16's awkward cases (no projects recorded; part handed on; helper lines missing).
  - Fix: correct the `about`, add `piece` and a `why` citing J16's awkward case, and add J16 expectations for those fields.

- **C1-G. The writer is compared exactly; who is compared loosely.** checkValue (s018-lib.mjs:213) and AC3's test (:81, :95) require exactly `agent chief-of-staff`. Spec lines 128, 399 and 405 use that literal, so this is defensible. But the README contract (line 45) compares roles loosely only for `who`. Fix: say in the README that `writer` takes the spec's role ids exactly, or compare it with `norm`.

- **C1-H. The AC8 cases are a counterfactual not marked `altered`.** cases/ac8: main is frozen at 47620865 while `now` is 2 h later. In reality, main then held the outcome line at 20:06:36Z. That is acceptable, but mark it `altered` as the README's own rule asks.

- **C1-I. J1-rows could pass vacuously.** s018-j1-rows.test.mjs:51-65 passes if both tables parse to zero rows. Fix: assert `rows.length > 0`.

- **C1-J. The adapter contract does not promise the first-parent commits.** README.md:31-32 promises "the commit that added it and the last that changed it". "Who decided" (b) and the main-line commit (line 225) need the main branch's first-parent line. For a file merged from a branch, that is the merge commit, not the adding commit. Fix: state that `commits` holds the first-parent commits needed to place each file's main-line commit.

**Open points (step 6)**
- Faithful to the spec and correctly no spec fault: 1 (entry points), 2 (source naming), 6 (J8 skipped), 8 (AC61 needs full clones), 9 (interpretations: verdict time is `recorded_at`; a branch's `who` comes from `build/<id>/`; blank usage gives `not recorded`; `plain_title` and `outcome` are `not recorded`), and 10.
- 3, 4 and 7: partly check faults (C1-A to C1-E).
- 5: the spec's fact at line 404 that preview run 41310057067 has no approval record reads otherwise on GitHub. The substitute deployment 8243809984 is faithful. The fact itself is the Chief of Staff's to route (question 1).
- 4, J2's `waiting` deployment: telling it needs protection rules J1 does not list. That is a spec gap (question 2).

**Sampled against source** (7 of 34 J1 cases, plus j16 and ac8):
- review-pr: reviews/469/reviewer.md:3 and reviews/63/reviewer.md:101 hold their verdicts on those lines.
- decision-dor-fail: decisions/P-001/dor-fail-1.md:2 is the `Proxy:` line.
- ledger-rulings: Personal-Org-Operating-Model docs/LEDGER.md has L-0001 `decided_by: owner` and L-0004 `delegate:orchestrator`, and that repository has no decisions/.
- research-no-request: there is no intake request for Service-Desk Q-014 or Model-Lab Q-008.
- ml-gate-question, gate-view and the merge cases match the spec's rules.
- session: the mismatch in C1-F.

---

**Six-part contract**
1. **Changed:** nothing; I hold no write tool.
2. **Why:** round 1 of the locked-checks review of S-018, part 1 (governance/BRIEFS.toml `checks-to-critic`).
3. **Verified:** read /home/user/wt-review-S018-p1/specs/S-018.md (AC1 to AC8, AC46, AC61, J1, J2, J8, J11, J16, the census check), tests/acceptance/S-018/README.md, s018-lib.mjs, all of part 1's `s018-*.test.mjs`, checks/S-018/review-rubric.md, experiments/P-005-E1.md and P-005-E2.md, and the case files named above. Read the check log /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/merged-run-3.txt: AC46 (4), AC61 (2), J11 (9), J1-rows (2), the J2 coverage test and the J8 field list pass; the rest fail "does not exist yet". Checked case sources in the working trees under /home/user/Service-Desk, /home/user/Model-Lab and /home/user/Personal-Org-Operating-Model with read and search only; I had no shell, so no `git show` at the pinned commits. Privacy search over cases/: no personal e-mail addresses.
4. **Undone:** no case sampled against GitHub objects at their pinned commits; parts 2 and 3 not reviewed.
5. **Needed outside my surface:** the Check author fixes C1-A to C1-E (and C1-F to C1-J at will). The Chief of Staff routes the questions below.
6. **Open questions (for the Chief of Staff):**
   1. J1 line 404 cites preview run 41310057067 as a deploy with no approval record. GitHub returns one approval for it. Should the spec's fact and example be revised?
   2. J2 tells a deployment's `waiting` (`waiting on you` only when the owner is a required reviewer) by the environment's protection rules, which J1 does not list among the records. Is that a spec gap?
   3. Does a handover path's `p002` "name the item" P-002 under J16's awkward case (C1-F)?
   4. If the Check author declines to name the uptake record's form (C1-D), is that a spec gap?

### Part 2 (the timeline) — at d150eccc, dispatched 2026-12-03T02:47Z

**For the owner, in plain words.** I checked part 2 of the tests that were written before any building started: the timeline, home, addresses, "new since you looked", At work now and the "not recorded" places. Many of the checks are sound: the ones for addresses, the last look, the outside-check banner, paging and the run status. Part 2 still fails this round, for seven reasons:
- **Numbers:** the numbering check would pass a desk that numbers events 1, 2, 3 and ignores phases, milestones and sprints.
- **A sample record:** one sample is a real question that has in fact been answered. The sample left the answer out and did not say so.
- **Names:** the check that a waiting thing has one name everywhere tests only one kind of waiting thing.
- **Failed reads:** the checks for a project that cannot be read run only on records where nothing waits, so nobody checks that waiting steps survive the failed read.
- **"Not recorded":** the check passes if the words "not recorded" appear anywhere on the page.
- **Milestones:** the check looks for the milestone on a screen the spec doesn't name. It never looks on the rows the spec does name.
- **Sessions:** nothing checks that a session is placed in a project's list where it should be.

None of these needs you except one spec gap, which goes to the Chief of Staff.

Verdict: FAIL
Outcome: Seven checks in part 2 would pass a build that breaks its criterion, or rest on a record changed without saying so, so the Check author must fix them before the checks can stand.

## Blocking findings

**C2-A. AC47's levels are never checked.**
- Where: tests/acceptance/S-018/d2-ac47-numbers.test.mjs:12, :14, :17-28, and d2-j3-screens.test.mjs:68.
- Spec line 161: "each level counted inside the one above in the order things started … phase 2, milestone 2.2, sprint 2.2.2, event 2.2.2.10".
- `FORM` accepts any number with one to four parts. No check ties an event's number to its sprint row's number, a sprint's to its milestone's, or a milestone's to its phase's. Phase, milestone and sprint rows are never checked for a number.
- `numbered()` drops null numbers, so the per-case test passes if the reader numbers nothing. J3:68 catches null numbers on event rows only.
- A build that numbers every event flat ("1", "2", … in time order) passes every AC47 test.
- None of the cases holds a plan, milestones or sprints, so the milestone order (first record, or else the plan's section 3 order) is untested.
- Fix: add a real case with a plan's section 3, specs with `milestones:` lines and sprints (Service-Desk main has them). Walk `rows` top down and assert:
  - each event's number is its enclosing sprint row's number plus `.k`, with k counting from 1 in time order;
  - the same holds for sprint within milestone and milestone within phase;
  - every phase, milestone, sprint and event row carries a number.

**C2-B. S018-D2-waiting presents an answered question as unanswered, and is not marked `altered`.**
- Where: cases/d2/S018-D2-waiting.json:5 and d2-README.md:60.
- The case puts Personal-Org-Operating-Model's questions/Q-035-approve-s042.md at ee166218 forward as "an owner question … with no answer".
- At that same commit, main holds reviews/S-042/_owner-answer-q035.md ("Answer: option A, approve and build … Recorded as L-0168"). The project has no decisions/ folder. I checked this in /home/user/Personal-Org-Operating-Model, where HEAD = main = ee166218.
- Spec J4 (line 421) names this very file as not listed: "Q-035-approve-s042.md … not listed (… S-042/_owner-answer-q035.md …)", and "no owner question waits on the four main branches today".
- The case leaves the answer file out and has no `altered` entry. Four tests rest on it: AC53 (two tests), AC54 and AC56.
- Fix, either way:
  - copy the records at a main commit where Q-035 exists and its answer does not, if there is one; or
  - mark the case `altered` (answer file left out), and say in d2-README that, by J4, no real waiting question exists on any main.

**C2-C. AC53's test covers one waiting kind and never compares with J4.**
- Where: d2-ac12-13-53-56-words.test.mjs:92-110; open point D2-7.
- Spec line 167: "A test reads J4's names, the Words sheet's entries and the names each screen draws for one sample of each waiting kind, and checks that they are the same."
- The test has:
  - one kind only (a question, and from the case in C2-B at that);
  - no comparison with J4's `kind`/`name`;
  - no check of the bell's sheet, the pill or the Words sheet;
  - `seen` only compares when the same id shows up twice.
- A build that calls a stop card "Stop" on home and "Stop card" in Needs you passes.
- Real records hold nothing waiting, so rubric D2-16 falls back to this test (rubric preamble). Part 3's d3-lib.mjs:93 checks J4's own names only, never the screens'.
- Fix: run part 3's J4 cases (a stop card, readiness, failure, a gate, a pull request, a deploy, a handover) through `view`. For each entry, assert that `waiting[].kind`/`name` on #/, #/needs, the project page, #/bell and `s/wait/<id>` equal J4's `kind`/`name`, and that the Words sheet carries that name.

**C2-D. AC16, and AC15's "above what waits", are checked only on records where nothing waits.**
- Where: d2-ac9-14-16-54-home.test.mjs:60-75 and d2-j7-outside-check.test.mjs:35-36.
- Spec lines 158-159 require:
  - "Its waiting steps stay on the waiting list as last read, with that mark";
  - "home's sentence … says that the project cannot be read and may hold more";
  - "on home it leaves the quiet group";
  - the stopped banner "above what waits on the owner".
- The four-projects case holds nothing waiting, so none of these is asserted, and J7's `if (firstWait >= 0)` never runs.
- A build that drops a failed project's waiting steps, or draws the banner below the list, passes. The rubric falls back to the tests for states that need records which do not exist.
- Fix: use a case with a waiting step (C2-B's, corrected) and fail that project's read. Assert:
  - the entry stays in `waiting` with its as-of mark;
  - home's count sentence names the project as unreadable;
  - the "Nothing waits on you in …" line does not name it;
  - for J7 stopped, the banner's index is below the first waiting name's.

**C2-E. The "missing" half of AC55/J17 is nearly vacuous.**
- Where: d2-j17-not-recorded.test.mjs:28, :37, :47.
- `has(r, NR)` passes if "not recorded" appears anywhere on the place.
- Spec line 177 says the test "checks every place above for its words". Most of the places listed at lines 170-176 are not checked:
  - the outcome line on the row and in ShortCard;
  - SessionItem's Started from, Got done, You ruled, Still open, Next starts with and It took;
  - no context meter drawn; no HandoverFlag on the at-work row or home's line;
  - the Gauge's dashed empty ring with no number; "No estimate yet";
  - CheckList's T19 row never "Passed" for a failed run;
  - T26's cost; T29's milestone "not recorded"; a sprint's branch "not recorded";
  - no Needs or Why tags; no outlook mark.
- A build that shows an invented value in, say, It took passes, unless that value is one of AC56's 17 strings.
- Fix: give the `view` result a per-place map (for example `"places": { "<AC55 place>": "<words drawn>" }`, added to d2-README as an extension). Assert each place's words exactly, and that no context meter, flag, outlook mark or tag is drawn.

**C2-F. AC12 is checked at a place it does not name, and not at the places it does.**
- Where: d2-ac12-13-53-56-words.test.mjs:22-23.
- Spec line 155 names two places: the milestone's row (LevelRails, "the milestone's own id after its name in grey") and, on home and in Needs you, the "Holds up …" line.
- The test asserts "M4" on the event's sheet, which AC12 does not require. A build that meets the spec but leaves milestones off the sheet would fail.
- Neither named place is checked, nor is "not recorded" on screen for 1e177576.
- Fix: on the project's list, assert that the commit's event row sits under a milestone row whose codes include "M4". Assert "not recorded" for the owner's commit wherever it is drawn. Drop the sheet assertion, or tie it to a line of the spec that requires it.

**C2-G. AC51's positive placement is untested.**
- Where: d2-j3-screens.test.mjs:130-136; open point D2-10. Part 1's s018-j16-sessions.test.mjs has no "reconstructed" assertion.
- The test only asserts that no session item lacks the "reconstructed" mark. A build that never places any session in any list passes. So does one that places a session marked "reconstructed" whose commits do not touch the piece of work.
- Spec line 165 wants placement "only where its own commits (by their `Agent-Session:` trailer) touch that project's piece of work, marked 'reconstructed' with those commits as its support".
- Fix: use a real session whose trailer-bearing commits touch a piece of work. S018-D2-at-work holds f4800c27 and 885dd9e3, both carrying session_01QBwHGJtoNqbcm5CHZ4r84S. Assert:
  - its start is a row in that project's list, marked reconstructed;
  - its Records/`supported_by` name those commits;
  - a session whose commits touch no piece of work is absent.

## Non-blocking findings

- **C2-H. Contract ambiguity on rows' `writer`, `kind` and `state_word`** (d2-README.md:39-41, d2-j3-screens.test.mjs:18-20).
  - J1's `writer` is "the Orchestrator", but AC3 and AC53 have the desk draw "the scheduler", and the AC53 test bans "Orchestrator" on screen.
  - If an adapter reports the drawn word in `rows[].writer`, J3 fails a correct build.
  - Fix: say in the README that these three are the J1 values each row was drawn from.
- **C2-I. S018-D2-J3-times field values are not as J1/J2 give them** (cases/d2/S018-D2-J3-times.json:123, :154, :185, :104-105 and so on).
  - `writer` "agent orchestrator", where J1 gives `the Orchestrator` for an agent's verdict.
  - `state` "done"/"Done" for a PASS verdict, where J2 gives passed/Passed.
  - Yet `events_from` claims "as J1 gives it". Fix the values, or list them under `altered`.
- **C2-J. Folds versus "drawn once"** (d2-j3-screens.test.mjs:31-32, :56).
  - AC11 has phases folded unless opened, but `do` has no tap that opens a fold.
  - Say whether `load earlier` opens folds, or whether `rows` lists the events inside a fold. Otherwise a correct build could fail J3.
- **C2-K. J13 coverage** (d2-j13-addresses.test.mjs).
  - Only sheet kind `event` is opened through `view`. Part 3's notice-open covers waiting kinds; `milestone` and `wait` forms are not covered.
  - "Another device" does not check that typed words stay behind.
  - AC10's "across each read" is not exercised.
- **C2-L. AC54 and J7 assert less than their titles say.**
  - The AC54 test's title says "no count anywhere", but there is no badge, pill or phase-heading assertion (d2-ac9-14-16-54-home.test.mjs:77-86).
  - J7 unknown checks the as-of time but not the age (d2-j7-outside-check.test.mjs:46-49).
- **C2-M. AC56's string list is a sample of 17** (d2-ac12-13-53-56-words.test.mjs:115-123).
  - Spec line 178 says "none of the mockup's example strings". Derive the list from the mockup's example marks instead.
  - The lower-case "an example" is fragile: it appears in real records (for example cases/j1/S018-J1-ledger-rulings.json:57).
  - I spot-checked the line numbers given (3584, 7894, 8971, 10412); they are right.
- **C2-N. AC49 gaps** (d2-j15-at-work.test.mjs).
  - "names which session was last there" is not asserted (:53-67).
  - "Nothing is stored" (:78-83) passes trivially in a fresh process. Pass in device storage as if from an earlier read to make it bite.
- **C2-O. Stale spec line numbers in comments:** d2-ac11-paging.test.mjs:1 (145, should be 154); d2-ac12-13-53-56-words.test.mjs:1 (146 and 147, should be 155 and 156); d2-j13-addresses.test.mjs:3 (144, should be 153).
- **C2-P. AC14's "age unknown" and newest-record age on home's rows** are rubric-only (D2-6). They are data, so a test would be better; the rubric can see them on real records.

## Open points

- **D2-1:** The interim "missing" reading is faithful, but see C2-E. This is a spec gap for the Chief of Staff. J17 says the test uses records "in the form the test names", yet also "No field name is assumed before the batch is in force". A locked test that names a form could fail a build that follows the batch. Meanwhile AC55's "then sample records holding each" is unchecked, and the gate case should carry that as a known gap.
- **D2-2:** Faithful enough. A minor spec gap: J13 does not say whether `<repo>` is owner/repo or percent-encoded, and defines no id for the `about` and `sessions` sheets.
- **D2-3:** Faithful.
- **D2-4:** The alteration is acceptable. The README says no run was at work, and the `altered` entries change `status` only.
- **D2-5:** A faithful reading.
- **D2-6:** Faithful. A minor spec gap.
- **D2-7:** Not acceptable as a deferral; see C2-C.
- **D2-8:** A faithful reading of AC53 beside AC55, and the rubric says so.
- **D2-9:** Faithful ("never all at once").
- **D2-10:** Accurate as far as it goes; see C2-G.
- **D2-11:** AC17 as rubric-only is right, since it needs a browser. AC52's summary line could take a case from a real status file; non-blocking.

## Real-on-real sampling and privacy

- Case `S018-D2-milestones`: c67094e4 carries `Spec: S-014`, and Service-Desk specs/S-014.md:7 reads `milestones: M4`. Matches.
- Case `S018-D2-at-work`: the session file matches sessions/chief-of-staff/session_01QBwHGJtoNqbcm5CHZ4r84S.jsonl byte for byte.
- Case `S018-D2-waiting`: fails the sample (C2-B).
- AC56's mockup lines match docs/design/mockups/timeline-v56-craft.html.
- v56 B7 ("Nothing on screen says search", build-v56/README.md:19) supports the ban on the word "search".
- I could not check `feed_since`, or the run objects against GitHub (no network).
- No personal e-mail address appears in cases/d2: only agents.invalid, noreply addresses and `redacted@invalid`.
- The check log is consistent: every d2 failure says "does not exist yet", and J17's test is the one skipped.

---

**Six-part contract**
1. **Changed:** nothing. I am read-only.
2. **Why:** round 1 Critic review of S-018's locked checks, part 2 (brief docs/briefs/P-005-S-018-critic-checks.md).
3. **Verified:** I read specs/S-018.md lines 141-178 and 264-434; all d2- tests, d2-lib.mjs, d2-README.md and checks/S-018/review-rubric-d2.md; the cases in /home/user/wt-review-S018/tests/acceptance/S-018/cases/d2/; and the check log /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/merged-run-2.txt. I compared sample cases against /home/user/Personal-Org-Operating-Model (HEAD = main = ee166218, reviews/S-042/_owner-answer-q035.md present) and /home/user/Service-Desk (specs/S-014.md:7, the session file, the v56 mockup and build-v56/README.md:19). No command was run (I have no shell).
4. **Undone:** the GitHub-object samples (run objects, `feed_since`, and the history case's commit bodies) could not be checked without network or git.
5. **Needed outside my surface:** the Check author fixes C2-A to C2-G, plus the non-blocking findings at their choice. The Chief of Staff routes the D2-1 spec gap (J17's "form the test names" against "no field name assumed"), and optionally D2-2's address-encoding gap.
6. **Open questions:** Does Personal-Org-Operating-Model's main history hold a commit with Q-035 and without its answer, so C2-B can be fixed with real records? Does part 3 intend to extend AC53's screen comparison (D2-7)? If so, it needs to be locked there, not left as "a later check".

### Part 3 (what needs the owner, the widget, limits, after graduation) — at d150eccc, dispatched 2026-12-03T02:47Z

For the owner: I checked the tests and review lines written for part 3 of the timeline spec: what waits on you, the phone alerts, the action buttons, the device log, the counts that measure V7 and V8, the value view, the widget's copy and the limits. Much of it is careful and correct. I worked through the big alert-count sample by hand and it gives exactly what the spec says. But some checks would pass a desk that is wrong, and a few would fail a desk that is right. Examples: a test sample puts a Service-Desk step inside another project's list. The wait count is never shown a proxy wait, so a desk that always says "yours" would pass. Pull requests are only checked "if listed". A gate's start is timed from the wrong file. The handover kind is checked only as "never listed", although its record forms are now on Service-Desk's main branch. And one review line would fail a gate's Hold that works correctly. The Check author can fix all of these. A few points are real gaps in the spec, and the Chief of Staff should put them to you.

Verdict: FAIL
Outcome: Eleven blocking findings: some checks would pass a broken build (no proxy wait, pull requests only "if listed", empty log link, holds_up never asserted, handovers only as "none listed"), and some would fail a correct one (the J5 sample's misplaced handover, the gate-case reading, the Hold line in rubric D3-R4).

## Blocking findings

**C3-A. J5's sample puts a Service-Desk entry in Personal-Org-Operating-Model's list.** tests/acceptance/S-018/d3-j5-alerts.test.mjs:28-35 puts `S.H` in `[PO]`'s list in r3 to r9, but cases/d3-steps/S018-D3-steps.json:188-189 gives H `"project": "shumpmaster/Service-Desk"`. J5 (spec line 422) hands on each entry "with `id`, `project`, …" and joins every line on `project`. So a build that writes the notice line from the entry's own `project` fails the first test at r3 for both projects (SD sends [G3, Q1b, H] where the test expects [G3, Q1b]; PO is missing H). Only a build that labels the line with the list's key passes. Fix: put H in Service-Desk's lists, or give the sample handover a Personal-Org-Operating-Model session.

**C3-B. J5's "could not read, then could" path is never tested on a project that already has a notified set.** Personal-Org-Operating-Model's only `read: false` run is r1, its first run ever, so r2's send is the fallback (from_run null), not a carried set. A build that treats an earlier `read: false` line as an empty set (and resends everything) passes. Spec J5 test list: "a run that could not read one project followed by one that could (the carried step is sent once)". Fix: add a `read: false` run for Service-Desk between two of its successful runs, and expect from_run to name the run before it.

**C3-C. AC40's proxy branch and its unknown-offset rule are never tested.** In tests/acceptance/S-018/d3-ac40b-wait-count.test.mjs:129-142 and d3-ac40-wait-count.test.mjs:80-91, every expected actor is "owner" and the proxy's median is always null. A build that hard-codes `actor: "owner"` passes everything. Spec AC40 test (line 236) requires "the proxy's" in the second run, and "one time with an unknown offset (`-00:00`)" listed but left out of the medians, with a count. d3-12 shows no real record exists. But the brief allows a sample on real ids where the README says so, and AC40 reads clones, so a scratch full-history repository can be built in the test. The contract also has no field for the unknown-offset count (d3-README.md:26). Fix: add both as samples and add the count field to `wait-count`'s result.

**C3-D. Pull requests are checked only "if listed", in both directions.** In d3-ac40b-wait-count.test.mjs:80-93 (`expect_if_listed`) and d3-j4-waiting.test.mjs:82-97 (`continue` when not listed), a build that never lists or counts any pull request passes AC40's "would not have listed (not counted)" and "merged before the window's end … (counted)" scenarios, J4's spell `changed_at` check, and J4's "one entry's id and name of each of the six kinds" for `pull request`. Check fix: AC40 defines the rule by the card-making code itself ("would have put on its waiting list (J4) at any moment while it was open"). So the test can run the adapter's own `waiting-list` kind at the tried moments (for example Model-Lab #51 at 5 November 06:00, and Service-Desk #455) and require AC40's pull-request waits to be exactly the listed spells. Question for the Chief of Staff (d3-7): J4's "as the desk lists them today" sits in src/, which the Check author may not read. Should the rule be stated, or handed to the Check author?

**C3-E. A gate's start is timed from the card file, not its gate case (open point d3-18).** cases/d3-ac40b/S018-D3-AC40B-sd-gates.json:39-63 starts P-005-dor-2 and P-005-dor-3 at queue/P-005-dor-*.md's commits. AC40 (line 228) says "from the main-line commit holding its gate case". specs/S-009.md:229 on main defines that record as `docs/gates/<item>/<phase>-gate-<n>-case.md`, and /home/user/Service-Desk/docs/gates/P-005/design-gate-1-case.md and design-gate-2-case.md exist. Cases whose `sources` cite S-009 rely on the same definition. This reading contradicts plain spec words where a real record exists. A correct build fails wherever the case reached main before the card (the dispatch log shows `case-ready` about 7 to 9 minutes before each `gate-view` card). Fix: time from the case file's main-line commit, re-derive both starts and the `utc_start` mark from the clone, and drop d3-18.

**C3-F. J4's `holds_up` and its rank keys are never asserted.** d3-j4-waiting.test.mjs:59-64 checks `holds_up_three` only "if the list names some", and the rank test (:46-69) holds rank to whatever `holds_up` the list gives. So a build giving every entry "not recorded" passes. J4 (line 421) requires a test checking "`rank` on entries that hold up a phase, three milestones, one milestone and nothing recorded". d3-4's premise ("a card's piece's spec … is not on main") holds only for P-005. specs/S-009.md:7 is `milestones: M4` on main, and the 8180f406 case (S018-D3-J4-sd-2026-11-13.json) holds two waiting P-003-S-009 questions whose own Milestone lines read "M4, Design-5, Design-6" and "M4". Fix: assert the one-milestone entry from S-009, and P-005-stop-6's M6 to M8 unconditionally. Put the remaining doubt (a question's tie to "its piece's spec") to the Chief of Staff.

**C3-G. Batch 1's forms are in force, but handovers are checked only as "none listed" (open point d3-2).** d3-README.md:85 itself says the desk took 3.8's forms at d4b8f1bd. /home/user/Service-Desk/governance/checks/v3_checks.py:2638-2726 on main fixes the session-line fields (`from_handover`, `handover_required`, `handover`, `snapshot` with idea/established/left_open/next/heading/outlook/marks). So "the spec does not know their field names" no longer holds, and J17's "the Builder takes them from the batch's records when it lands" now applies. Because no real line carries them yet, a sample in the in-force form is allowed. As things stand, a build that never lists a handover passes: AC59, J4's sixth kind (`handover:<session id>`, "Start the next session"), AC20's "holding … one handover", AC57's handover card and AC57's second half ("then with them and checks each part's value"). AC57's second half has no check and no open point at all. Fix: add sample session lines in v3_checks.py's form for these cases, or record an open point with the search. Cross-part note: part 2's D2-1 skips J17 on the same premise.

**C3-H. The weekly log link's contents are never checked.** d3-j9-device-log.test.mjs:67-83 hands `lines: []` and checks only the path. A build whose link holds no log, or the week in progress's lines, passes. AC26 and J9 (lines 190, 426) say the link "commits the log of the last complete week" and is "the same … on every day". Fix: hand lines spanning two weeks. Require the link's value to hold exactly the last complete week's lines, and require the URLs for 2026-11-25 and 2026-11-29 to be equal.

**C3-I. Rubric D3-R4 fails a correct gate Hold, and no code case covers it.** checks/S-018/review-rubric-d3.md:13 fails the build when "Not yet or Hold records anything or opens a page". But AC21 (line 185) has a gate's Hold open GitHub's new-file page with the ruling filled in. Only a deploy's Hold closes and records nothing. A reviewer following the line fails a build that meets the spec. In code, cases/d3-j6 holds only the deploy Hold and Proceed, so a build that maps every Hold to "no page" passes. The readiness and failure card answers (AC21) also have no case, though real records exist (P-004-dor-fail-1, P-003-failure-15). Fix: change the line to "Not yet, or Hold on a deploy, …", and add J6 cases for a gate's Hold (and Recycle and Kill) and for a readiness and a failure answer.

**C3-J. J6's choice answer passes with the wrong choice.** cases/d3-j6/S018-D3-J6-question-choice.json:26-28 sets `holds: ["A"]`. Almost any filled answer contains a capital A ("Answer"), so a build that fills choice B passes. Fix: hold the choice in the answer record's own form, as decisions/questions/P-005-s012-pr-return.md on main writes it.

**C3-K. Fields the spec says the tests check are left unchecked.** AC40 (line 236) says it "checks every field", but neither AC40 test compares `start.record` or `end.record` (d3-ac40-wait-count.test.mjs:66-70; d3-ac40b:77-78), so a build that names the wrong record passes. AC42 (line 259) says each step is exported "with every field it showed and the record it names", but d3-ac42-hand-check.test.mjs:39-42 checks only step ids, so ids alone pass. Fix: compare the record paths from each `why`, and run `entryFormErrors` plus a record check on each exported step.

## Non-blocking findings
- **C3-L.** d3-j4-waiting.test.mjs:65's "second run on the same records" hits runD3's cache (same body, same key) and never reruns the adapter. Pass a distinct key, or compare against an uncached run.
- **C3-M.** d3-ac45-notes.test.mjs:17-29: 'late', 'ended' and 'export' match inside other words ("later", "recommended"). Use word boundaries.
- **C3-N.** cases/d3-ac41/S018-D3-AC41-three-weeks.json:216-218 gives P-001-dor-4 `kind: "card"`. A `dor` is a gate (J4).
- **C3-O.** AC41 (line 256) says such misses are "listed with that cause", but no case checks the "answered before any run read it" cause (pr:66). Question for the Chief of Staff: how does the count tell "whose record showed up more than 5 minutes after its due time" from the only three inputs AC41 allows?
- **C3-P.** AC20's check (d3-j4-waiting.test.mjs:129-142) passes on `views.core = {}`. Today's Waiting screen (docs/PROJECT.md:116, M3G) lists waiting cards in the published order. Have the Reviewer confirm the Builder's list of unreplaced screens (rubric D3-R3).
- **C3-Q.** In cases/d3-j12 sample-record, the newer V8 line comes last, so "latest `window_end`" and "last line" give the same answer. Put the newer line first.
- **C3-R.** d3-trap.mjs blocks sockets in-process only. A child process (`gh`, `curl` through the preconfigured proxy) is not refused.
- **C3-S.** Rubric D3-R11 leaves out AC60's "the spend ceiling and its 80% alert described as coming once a spend record exists".
- **C3-T.** J6's "run past 30 days unapproved" (d3-15) could take an altered case, as d3-6 does.
- **C3-U.** d3-ac42-hand-check.test.mjs:34 compares JSON with key order mattering. A correct build that orders keys differently fails. Compare canonical forms.

## Open points (step 6)
- **Faithful, not spec gaps:** d3-1, d3-5, d3-6, d3-8, d3-10, d3-11, d3-13.
- **Check faults:** d3-2 (C3-G), d3-12's proxy and offset parts (C3-C), d3-18 (C3-E).
- **Interim reading fair, but a spec gap for the Chief of Staff to route:**
  - d3-3: J4's due_at versus AC41's "wait's start is the step's due time".
  - d3-4: which milestone source counts (C3-F).
  - d3-7: the pull-request rule lives in src/ (C3-D).
  - d3-9: which pull request is "its file's".
  - d3-14: a card answered before it is shown.
  - d3-16: what Run opens.
  - d3-17: where an untimed question is placed.
  - The AC40 handover "listed apart" cannot arise before handovers exist.

## What I verified
- Coverage table against spec lines 182-262 and 421-429.
- Every d3 test and helper, the trap and the rubric.
- AC41's case worked through by hand: misses, banner, covered, missing weeks and all nine repeat causes match the spec.
- J5's chain worked through by hand: correct apart from C3-A and C3-B.
- Cases sampled against their sources:
  - dispatch-log/2026-11.jsonl card times for P-004-dor-fail-1, P-005-stop-6, P-003-failure-15 and Q-026-stop-1: match.
  - queue/P-005-stop-6.md choices: match.
  - AC40 sd-16-18nov (#452 created 00:33:58Z; stop-6 so far 21.088 h): matches.
  - Model-Lab #51 spells: match d3-7.
  - Card map glossary :58-62: matches AC57's closing words.
- No personal e-mail address in any d3 case (only noreply@github.com and @agents.invalid).
- Check log: 300 of 301 failures say "does not exist"; the other one is AC46. J10 passes.

## Six-part contract
- **Changed:** nothing (read-only).
- **Why:** round 1 of the locked checks' review for part 3 of S-018.
- **Verified:** read-only inspection with Read, Grep and Glob. No shell was available, so no git commands were run. Real-on-real sampling was limited to records on current main checkouts, dispatch-log entries and case-internal GitHub objects. Commit times quoted in cases (for example 984f4bc7, 04b722ec, db65bf82) were not checked against git. Check-log counts: `# tests 323 / # pass 20 / # fail 301`; 300 of 301 error lines say "does not exist".
- **Undone:** commit-level sampling with `git show` (e.g. the gate-case vs card commit times for C3-E). The Check author should run it.
- **Needed outside its surface:**
  - The Check author fixes C3-A to C3-K.
  - The Chief of Staff routes the spec gaps above (C3-D, C3-F, C3-O, and open points d3-3, d3-9, d3-14, d3-16, d3-17), and the cross-part D2-1 premise (C3-G) to part 2's Critic or Check author.
- **Open questions:**
  - May the Check author be given the desk's current pull-request listing rule (C3-D)?
  - Does J4's `holds_up` read a card's or question's own `Milestone:` line, or only its piece's spec (C3-F)?
  - Is AC41's "record showed up late" cause meant to be derivable from its three inputs (C3-O)?

Files: /home/user/wt-review-S018/tests/acceptance/S-018/d3-README.md, /home/user/wt-review-S018/tests/acceptance/S-018/d3-j5-alerts.test.mjs, /home/user/wt-review-S018/tests/acceptance/S-018/cases/d3-steps/S018-D3-steps.json, /home/user/wt-review-S018/tests/acceptance/S-018/cases/d3-ac40b/S018-D3-AC40B-sd-gates.json, /home/user/wt-review-S018/checks/S-018/review-rubric-d3.md, /home/user/Service-Desk/specs/S-009.md, /home/user/Service-Desk/governance/checks/v3_checks.py
