# S-018 — the Critics' review of the locked checks

*Recorded by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ) as `orchestrator`. The owner's start prompt for this session: "S-018 is frozen: brief the Check author to write its locked checks, the join tests included, from the frozen spec before any building; have them reviewed". Brief: docs/briefs/P-005-S-018-critic-checks.md (on main by pull request). The checks were written in three parts by three Check author sessions and reviewed in three parts by three fresh Critics side by side, each read-only, with no access to src/, docs/handover/, docs/reports/, docs/briefs/ or tests/desk/. Each Critic's return verbatim under its heading; the latest round first. At most three rounds; a third failed round goes back to the owner. A round passes only when all three parts pass.*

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
