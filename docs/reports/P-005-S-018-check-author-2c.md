# The Check author's return on round 2's findings, part 2 (brief 2c), verbatim

*Recorded by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ) as `orchestrator`. Brief: docs/briefs/P-005-S-018-check-author-2c.md. Commit 75ae41d7 on build/check-author/S-018-d2 (local). The return follows unchanged.*

## Part 2, round 3 (brief 2c): done

The fixes are committed as **75ae41d7** on build/check-author/S-018-d2, in the worktree /home/user/wt-check-S018-d2. The parent is 14596921. Nothing was pushed or merged. The commit is authored as `check-author`, with the trailers `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-2c`, `Spec: S-018` and `Outcome:`.

**Result:** every blocking finding (C2-Q to C2-T) is fixed. A good fake adapter passes all part 2 checks, a second fake that numbers events the other faithful way also passes, and each of 48 deliberately broken fakes fails at least one check.

One cross-part conflict needs routing to part 1's author (D2-23 below). It is in part 1's file, which I did not change.

All paths below are under tests/acceptance/S-018/. Short names: j17 = d2-j17-not-recorded.test.mjs, words = d2-ac12-13-53-56-words.test.mjs, ac47 = d2-ac47-numbers.test.mjs, home = d2-ac9-14-16-54-home.test.mjs, j13 = d2-j13-addresses.test.mjs, j15 = d2-j15-at-work.test.mjs.

### 1. Changed

Each finding, with its fix by file:line:

- **C2-Q (most of AC55's places never checked).**
  - d2-README.md has a new table, "AC55's places" (77 rows). It has one row for every place spec lines 170 to 176 name: the `places` name, the view it is read on, the case it is checked on, the exact words while the record is missing, and the words once present where the record's form is fixed. Places with no record or fixed form point to an open point (D2-1, D2-15, D2-19 to D2-22), each with its reason; D2-1 also gives the search.
  - The `places` contract bullet now defines:
    - names that end in an id (`row outcome <J1 id>`, `bell title|outcome <J1 id>`, `sprint line|branch <n>`, `checklist <workflow>`, `choice …`);
    - that on an event's address the places describe the event at the pointer;
    - the gauge's words, `"empty ring"`;
    - that null means the place draws nothing, never "not recorded".
  - j17 is rewritten so every row that has a case is checked:
    - :80 (rows 1-9, T11): the row, ShortCard, sheet and bell entries, and J1's fields, on S018-D2-history. 55 of its 60 real commits carry the `Outcome:` trailer and 5 do not.
    - :129 (rows 10-24): project line, name and summary (also with Q-033 waiting), About, the phase pill, Ahead (now checked with includes), PhaseSeries, Not milestones yet, meters, flags, ActionPlan, the tags, and More's spend, ceiling and usage.
    - :176 (rows 25-36): on S018-D2-levels' real plans, each milestone sheet's delivers, finish, needs, Done when (the plan's own words) and gauge; Not milestones yet from intake/later-work.md; steps planned next; the gate gauge. Sprint places are checked on the new sprint case.
    - :220 (rows 37-39): a run's session, its tokens, and its CheckList row, which must never read "Passed" for a failed run.
    - :239 (row 36): the pull request's branch.
    - :266 (rows 42-56): on every card, gate and question in part 3's cases, the decoded card's parts, each choice's words as the record gives them, and brings, asks, cost, sure, would-change, your-answer-brings, wording failed, challenged and step cost.
    - :313 (rows 57-75, missing) and :356 (present): SessionList, SessionItem, At work, SessionLink's bubble, the handover card and Read the handover.
  - The `sprint branch` and gauge checks are moved off the four-projects case.
  - Case changes:
    - new cases/d2/S018-D2-sprint.json: M4's real sprint, PR #465, as P-003's plan names it, with its 14 commits;
    - S018-D2-levels.json gains intake/later-work.md;
    - new cases/d2/from-d3/S018-D3-J4-sd-2026-11-17-answered.json, copied unchanged from part 3.
- **C2-R (no handover sample).**
  - words:150-158: S018-D2-session-batch1 is added to `J4_CASES`.
  - words:162-166: J4 must list exactly one `handover` entry named "Start the next session". This rests on AC59, spec line 193.
  - words:192: `handover` is required among the kinds.
  - README D2-7 is rewritten.
- **C2-S (order of levels never checked).** New test at ac47:171, run on S018-D2-levels and S018-D2-sprint:
  - phases follow Discovery, Design, Build, Launch;
  - sibling milestones and sprints are in the order of their earliest event time;
  - milestones with no record yet are in their plan's section 3 order.
- **C2-T (four-part event numbers too strict).**
  - ac47:118: an event row's number must be the number of a phase, milestone or sprint row holding it, plus one part.
  - Its children are counted 1..n with no gaps, in order.
  - A sprint row is required only on S018-D2-sprint: levels' sprint files are the template's, unfilled.
  - D2-17 stays a spec gap for the owner.
- **C2-U (AC12's Holds-up line only as good as J4).**
  - words:41-77 now runs on sd-2026-11-17 and -11-13.
  - P-005-stop-6 must read "Holds up 3 milestones (M6, M7, M8)", taken from the case's own `holds_up_three` whatever J4 gives, and J4 must not contradict it.
  - A gate's line must name its phase.
- **C2-V (AC16 sentence pinned to set words).** home:127-132 accepts the short or full name, and "can't / cannot / couldn't / unable to (be) read".
- **C2-W (contract precision).**
  - `project line` is defined as T12's line, separate from `project summary`.
  - `ahead` is checked with includes.
  - `session project` accepts "P-005" or the plan's name.
- **C2-X (Q-033 misdescribed).** d2-README case list and d2-lib.mjs:116-118 now say 2981b9d is a side-branch tree that was never a main (part 3's d3-5).
- **C2-Y (J13 coverage).**
  - j13:134: the about, sessions, milestone and handover sheets are each asserted as places.
  - j13:150: a step that is no longer waiting opens its own sheet, says it is done or no longer waiting, shows its answer record, and is not drawn as waiting.
- **C2-Z (waiting deploy run).** j15:99: a run waiting on the owner's deploy review is in At work now with status waiting, and its J4 `deploy` entry is drawn once on the same page (part 3's deploy-waiting case).
- **C2-AA (folding passes "not all at once").** d2-ac11-paging.test.mjs:21-25 opens the folds first.
- **C2-AB (rubric D2-1 too strict).** checks/S-018/review-rubric-d2.md D2-1 now allows HomeHeader's band and the AC14 to AC16 banners above the priority list. Rubric D2-18 now points at the AC55 table.
- **C2-AC (two J17 gaps).**
  - j17:413: the unreadable test now requires the handover card.
  - j17:356: the present test requires the HandoverFlag and the handover card's outlook mark to be drawn.
- **C2-AD (pull request sample).** Left with part 3's d3-7, as the brief says (README D2-7).

**A correction found while doing C2-Q.** T11's form is fixed:
- the model's 3.8 text, and Service-Desk AGENTS.md since cb03ee60, make the commit subject the plain title and add an `Outcome:` trailer;
- round 2's D2-1 wrongly listed it as unfixed;
- it is now checked present on real records (row 9), and D2-1 is rewritten.

### 2. Why
Brief P-005-S-018-check-author-2c.md: fix C2-Q to C2-T completely, fix C2-U to C2-AC where possible, and leave C2-AD with d3-7. The next review is the last round.

### 3. Verified
- **Good fake:** 118 pass, 0 fail, 1 skipped (D2-1 and D2-15).
- **Second faithful fake** (`ALT=1`, an event outside any sprint numbered inside its milestone): also 118 pass, 0 fail. This shows C2-T's other reading passes.
- **Broken fakes:** each of 48 fails at least one check. The 19 new ones, each failing the check(s) shown:

  | Break | Finding | Check(s) failing |
  |---|---|---|
  | outcome-ignored, outcome-invented, bell-outcome-example, shortcard-outcome-example | T11 | j17:80 |
  | usage-invented, summary-count | — | j17:129 |
  | estimate-invented, gauge-number, sprint-branch-guess | — | j17:176 |
  | checklist-passed | — | j17:220 |
  | card-outlook-guess, choice-cost-guess | — | j17:266 |
  | outlook-mark-drawn, invented-took | — | j17:313, :413 |
  | no-handover-flag | C2-AC | j17:356 |
  | handover-named-differently | C2-R | words:155 |
  | milestones-by-id | C2-S | ac47:171 |
  | holds-nr | C2-U | words:41 |
  | answered-silent | C2-Y | j13:150 |
  | deploy-not-at-work | C2-Z | j15:99, plus two other J15 checks |
  | all-at-once-folds | C2-AA | d2-ac11-paging.test.mjs:21 |

  The 29 older breaks still fail.
- **Full suite in the worktree:** 202 tests, 17 pass, 2 skipped. All 183 failures are "does not exist yet": 180 for the adapter, 3 for part 1's handover file.
- **`v3_checks.py joins`:** none of part 2's joins is listed as missing.
- **Surface guard:** OK.
- **E-mail addresses in cases/d2:** only agents.invalid, noreply@anthropic.com and noreply@github.com.

The fakes are in scratch only and not committed: /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/d2/fakes/adapter2.mjs, with each break's run in /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/d2/breaks/.

### 4. Undone
These are covered by the rubric, each with its reason in an open point:
- the "present" samples for the plan and question forms (D2-15);
- Service-Desk's own phase pill, Ahead and PhaseSeries (D2-19);
- a step's sessions, rounds and time, and More's usage once recorded (D2-20);
- records on working branches (T27, D2-21);
- steps with no record of their own (T28, D2-22).

### 5. Needed outside my surface
- **D2-23, for part 1's author.** s018-ac1-8-event-record.test.mjs:37 says `plain_title` and `outcome` are "not recorded" in every case. But part 1's own S018-J1-check and its J2 run cases hold agent commits with the `Outcome:` trailer, which is T11's record in the model's 3.8 text. Part 2 expects the trailer as the event's `outcome`, so the two checks cannot both pass. Please route this to part 1's author.
- **For the Chief of Staff to take to the owner as spec gaps:** D2-1 (forms fixed nowhere), D2-16, D2-17, and C2-AD (with part 3's d3-7).

### 6. Open questions
- D2-17: should an event outside any sprint carry a four-part number, or be counted inside its milestone or phase? Both readings pass now.
- D2-19: is Service-Desk's status/*.toml "the shared form" T18 names?
- D2-20: what rule counts a step's sessions, rounds and time?

### Criterion/join → check table
The table in d2-README.md, "Every criterion and join of part 2, and its check", is updated:

| Criterion or join | Check(s) |
|---|---|
| AC9 | home:23; j3:98, :103 |
| AC10 | j13:63, :98, :121 |
| AC11 | ac11:21, :34 |
| AC12 | words:16, :41 |
| AC13 | words:80, :96; j17:220 |
| AC14 | home:28, :36, :48 |
| AC15 | j7:23, :38, :56, :70, :79 |
| AC16 | home:61, :111; j15:77 |
| AC17 | rubric D2-9 only |
| AC47 | ac47:27, :43, :62, :82, :118, :171; j3:98 |
| AC48 | j13:38, :63, :72, :78, :89 |
| AC49 | j15:17, :35, :53, :86, :99 |
| AC50 | j14:33, :54, :65, :77; j17:80 |
| AC51 | j3:134, :148; j17:313, :356 |
| AC52 | j17:129, :176; home:61 |
| AC53 | words:116, :129, :155 |
| AC54 | home:36, :78, :99 |
| AC55 | the AC55 table; j17:80, :129, :176, :220, :239, :249, :266, :313, :356, :413, :440 (skipped); ac47:171 |
| AC56 | words:216 |
| J3 | j3:98, :103, :106, :134, :148 |
| J7 | j7:23, :38, :56, :70, :79 |
| J13 | j13:24 to :150 (15 tests) |
| J14 | j14:33, :54, :65, :77, :86 |
| J15 | j15:17, :35, :44, :53, :77, :86, :99 |
| J17 | j17:80 to :440 |

### Files
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-README.md
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-j17-not-recorded.test.mjs
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-ac47-numbers.test.mjs
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-ac9-14-16-54-home.test.mjs
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-ac11-paging.test.mjs
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-j13-addresses.test.mjs
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-j15-at-work.test.mjs
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-lib.mjs
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/cases/d2/S018-D2-sprint.json
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/cases/d2/S018-D2-levels.json
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/cases/d2/from-d3/S018-D3-J4-sd-2026-11-17-answered.json
- /home/user/wt-check-S018-d2/checks/S-018/review-rubric-d2.md
