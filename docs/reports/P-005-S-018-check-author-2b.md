# The Check author's return on round 1's findings, part 2 (brief 2b), verbatim

*Recorded by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ) as `orchestrator`. Brief: docs/briefs/P-005-S-018-check-author-2b.md, with the Chief of Staff's added note on finding C3-G. Commit 14596921 on build/check-author/S-018-d2 (local). The return follows unchanged.*

## Part 2, round 2 (brief 2b): done

The fixes are committed as **14596921** on build/check-author/S-018-d2, in the worktree /home/user/wt-check-S018-d2. The parent commit is e9917535. Nothing was pushed or merged. The commit is authored as `check-author <check-author@agents.invalid>`, with the trailers `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-2b`, `Spec: S-018` and `Outcome:`.

**Result:** every blocking finding (C2-A to C2-G) is fixed. A good fake adapter passes all part 2 checks, and each of 29 deliberately broken fakes fails at least one check. All test paths below are under tests/acceptance/S-018/.

### 1. Changed

Each finding, with its fix by file:line:

- **C2-A (AC47's levels never checked).**
  - New test at d2-ac47-numbers.test.mjs:102. On a project's whole list (folds opened, every earlier page loaded), each phase, milestone, sprint and event row must:
    - carry a number of 1 to 4 parts that sits inside the row above it;
    - be counted 1..n with no gaps, rolled-up events included;
    - be counted in row order;
    - and every level must appear at least once.
  - It runs on a new real case, cases/d2/S018-D2-levels.json: 60 main commits with the plans, sprint files, status files and specs.
  - d2-ac47-numbers.test.mjs:19 now fails an event that has no number.
  - Swept the other number checks for the same fault: :26 now scopes "never reused" to one project's list. The spec says "in a project's list"; the old check compared numbers across projects.
- **C2-B (answered question presented as waiting).**
  - Deleted cases/d2/S018-D2-waiting.json: Q-035 and its answer arrived in the same commit, f04aec9.
  - Its uses are replaced by part 3's real waiting question, Q-033 at 2981b9d. d2-lib.mjs:119 (`waitingWorld`) builds a case on it.
  - d2-README.md (case list, "Removed in round 2") says why, citing J4 line 421.
- **C2-C (AC53 checked one kind, never against J4).**
  - d2-ac12-13-53-56-words.test.mjs:136: for each J4 entry in six of part 3's cases, the kind and name must equal J4's, exactly once, on home, in Needs you, on its project page, on the bell (where the bell draws an entry), on the wait sheet, on its own-kind sheet and on the Words sheet.
  - The test requires the kinds card, question, gate and deploy to appear.
  - J4 comes from part 3's `waiting-list` kind (d2-lib.mjs:107, `j4Of`).
  - The six cases are copied byte for byte into cases/d2/from-d3/ (taken at d026d00d, still identical at fd20da60). Part 3's own files are untouched.
  - The role-name sweep at :100 now runs on `waitingWorld`.
- **C2-D (AC16 and AC15 checked only where nothing waits).**
  - d2-ac9-14-16-54-home.test.mjs:111 fails the read of Q-033's project and checks:
    - each J4 entry stays on #/ and #/needs, with `as_of` equal to the last good read;
    - "Nothing needs you" is not shown;
    - home has a sentence saying the project can't be read and may hold more;
    - a "Can't read since" line is shown.
  - d2-j7-outside-check.test.mjs:38 requires the stopped banner above the first waiting name, on home and in Needs you.
  - Swept: d2-ac9-14-16-54-home.test.mjs:99 (AC54 negative) now uses the waiting world.
- **C2-E (J17's "missing" half nearly vacuous).**
  - d2-j17-not-recorded.test.mjs is rewritten. Every place is read by name from the new result field `places`, with an exact-value assertion. `place()` at d2-lib.mjs:128 fails a place that is missing from the map.
  - Tests at :32, :48, :67, :82 and :105 cover the sheet, the project page, About, home, More, the sessions sheet and the handover card.
- **C2-F (AC12 checked at the wrong place).**
  - d2-ac12-13-53-56-words.test.mjs:16: commit c67094e4 must sit under a milestone row whose new `code` field is M4, and the code must be drawn in grey; owner commit 1e177576 must not sit under M4.
  - :41: a waiting row's Holds-up line on #/ and #/needs must read "Holds up 3 milestones (M6, M7, M8)" or "not recorded", following J4, on part 3's sd-2026-11-17 case.
- **C2-G (AC51's positive placement untested).**
  - d2-j3-screens.test.mjs:134: session_01QBwHGJtoNqbcm5CHZ4r84S's own commit f4800c27 adds questions/P-002-plan-place.md, so its start must be a row marked "reconstructed", with `supported_by` holding that commit.
  - :148: part 1's j16 session, whose only commit touches its own session lines, must have no row in any project.
- **C2-H (rows' `writer`, `kind`, `state_word` ambiguous).** d2-README.md, "Extended in round 2", last bullet: these are the J1 values each row was drawn from.
- **C2-I (J3-times values not J1's).** cases/d2/S018-D2-J3-times.json now holds the writer "the Orchestrator" and the state passed/Passed.
- **C2-J (no tap opens folds).** New `"open folds"` tap. The whole-list checks use it: d2-j3-screens.test.mjs (wholeList), d2-ac11-paging.test.mjs:33 and d2-ac47-numbers.test.mjs:102. README open point D2-12.
- **C2-K (J13 coverage).**
  - d2-j13-addresses.test.mjs:98: typed words stay on the first device.
  - :110: the wait sheet and own-kind sheet open on J4 entries.
  - :121: AC10 across two reads, with the new `"read"` tap and `next_reads`.
  - The milestone sheet is left uncovered: J13 gives no id form for it.
- **C2-L (AC54 and J7 assert less than their titles).**
  - d2-ac9-14-16-54-home.test.mjs:78 adds: empty `waiting`, "Waiting on you … 0", no digit badge in tab labels, and no per-project count.
  - d2-j7-outside-check.test.mjs:56 now requires the age ("1 min ago") as well as the as-of time.
- **C2-M (AC56's list is a sample).** Added 8 mockup strings (24 in all) and took out the lower-case "an example" (d2-ac12-13-53-56-words.test.mjs:175-187, test at :192). The list stays a sample, because the mockup carries no machine-readable mark on its examples (open point D2-13).
- **C2-N (AC49 gaps).**
  - d2-j15-at-work.test.mjs:53 asserts the last session is named: "Chief of Staff" and its Chicago start day.
  - :86 opens with three runs, then a `"read"` where GitHub reports none (expects 0), and the reverse.
- **C2-O (stale spec line numbers).** Comment headers fixed: d2-ac11-paging.test.mjs:1 (154), d2-ac12-13-53-56-words.test.mjs:1 (155, 156), d2-j13-addresses.test.mjs:3 (153).
- **C2-P (AC14's age rubric-only).** Left in the rubric: AC14 gives no form for the age, so a test would have to assume one. Reason in open point D2-14.
- **C3-G (batch 1's session forms are now fixed).**
  - New case cases/d2/S018-D2-session-batch1.json: real session_01QBwHGKTEFs33uZUc51nZ5x lines with SAMPLE values for batch 1's keys:
    - start: name, project, from_handover;
    - a checkin line;
    - end: context_used, handover_required, handover, handed_on, snapshot.
  - Every sample value is listed in the case's `sample` field, and the lines pass v3_checks `session_line_problems` with none. The real handoffs …-p005-34.md and …-35.md sit beside them.
  - d2-j17-not-recorded.test.mjs:131 ("present") checks J16's fields and every session-sheet and handover-card place, against the fixed headings and the snapshot.
  - :179 ("unreadable") checks that a backtick name, an empty from_handover, context 1.7, an empty handover_required and outlook "Fine" all show "not recorded", with no meter or flag.
  - D2-1 is narrowed (below).

Supporting changes:
- d2-lib.mjs: new form checks (in `viewFormErrors`, :60-105) and the helpers `j4Of`, `waitingWorld`, `place` and `runRead`.
- d2-README.md: a new section, "Extended in round 2", extends the contract. It adds:
  - the `places` map, with every place name;
  - `waiting[].holds_up` and `.as_of`;
  - `rows[].code`;
  - `typed`, `device.typed` and `next_reads`;
  - the taps `"open folds"` and `"read"`;
  - use of part 3's `waiting-list` kind.

  Also in d2-README.md: a new case list, a new criterion/join table, D2-1 narrowed, D2-7 resolved, D2-10 updated, and new open points D2-12 to D2-18. Every round-1 contract line is kept.
- checks/S-018/review-rubric-d2.md:
  - D2-16 now compares against J4, and leaves the pill and the pull request and handover kinds to the rubric;
  - D2-18 now names which forms are fixed, and that an unparseable value shows "not recorded".

### 2. Why
Brief 2b: fix C2-A to C2-G as classes, and C2-H to C2-P where that can be done without changing a criterion's reading. Plus the coordinator's C3-G addition.

### 3. Verified
- **Good fake:** a scratch fake adapter that meets the round-2 contract passes all part 2 checks: 111 pass, 0 fail, 1 skipped (D2-1).
- **Broken fakes:** each of 29 breaks fails at least one check. Each new break and the check that catches it:

  | Break | Finding | Check(s) failing |
  |---|---|---|
  | flat-numbers | C2-A | ac47:102 |
  | numbers-by-input-order | — | 4 checks |
  | needs-kind-differs | C2-C | ac12…words:136 |
  | drop-failed-waiting, no-as-of, no-cant-read-sentence | C2-D | home:111 |
  | banner-below | C2-D | j7:38 |
  | invented-took | C2-E | j17:105, :179 |
  | milestone-no-code | C2-F | words:16 |
  | wrong-holds | C2-F | words:41 |
  | never-place-session | C2-G | j3:134, j17:131 |
  | typed-lost | C2-K | j13:98, :121 |
  | typed-shared | C2-K | j13:98 |
  | badge-zero | C2-L | home:78 |
  | no-last-session | C2-N | j15:53 |
  | runs-stored | C2-N | j15:86 |
  | batch-ignored | C3-G | j17:131 |
  | unreadable-partial | C3-G | j17:179 |

  The old breaks still fail: row-writer 26, order 21, notfound-silent 3, no-stopped-banner 3, count-waiting 1, no-runs 2, plain-title-example 1, orchestrator-name 1, nothing-on-failed 2, search 1, all-at-once 1.
- **Full suite** (`node --test tests/acceptance/S-018/` in the worktree): 195 tests, 17 pass, 2 skipped. All 176 failures are "does not exist yet": 173 for the adapter, 3 for part 1's docs/handover file.
- **`v3_checks.py joins`:** J3, J7, J13, J14, J15 and J17 each have a test. The joins it lists as missing (J4, J5, J6, J9, J10, J12) belong to other parts.
- **Surface guard** on 0d468c5c..HEAD: OK.
- **E-mail addresses in cases/d2 (from-d3 included):** only agents.invalid, noreply@anthropic.com and noreply@github.com.

The fakes are in scratch only and not committed: /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/d2/fakes/adapter2.mjs, with each break's run in /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/d2/breaks/.

### 4. Undone
- J17 "present" and "unreadable" for the forms fixed nowhere: still a skipped test at d2-j17-not-recorded.test.mjs:203.
- J13's milestone sheet form.
- AC14's age (rubric only).
- Plan and question "present" samples (open point D2-15).

### 5. Needed outside my surface
- **D2-1 stays an open point for the Chief of Staff to take to the owner.** It is now narrowed to the forms fixed nowhere:
  - the dispatch log's `outcome`, `state_line` and `started_by` (T3);
  - the card's block for a card stub, a gate case's ask and a stop card (T21, T13, T23, T24 for non-question cards);
  - T19's `waits-on-owner`;
  - all of batch 2.

  The search was `git grep -n -E "state_line|started_by|waits-on-owner" main` in all four clones. It finds them only in Personal-Org-Operating-Model:
  - OPERATING_MODEL.md:379
  - CHANGELOG.md:17
  - docs/LEDGER.md:2358
  - docs/proposals/3.8-batch-1.md:23, :34, :56, :67
  - specs/S-040-batch1-forms.md:84 (out of scope there: "their own spec")
- I made no change to shared files (s018-lib.mjs, the shared README).

### 6. Open questions
These are new open points in d2-README.md:
- **D2-10:** "touches a piece of work" is read as a commit changing a file named for a P-, S- or Q- id.
- **D2-16:** for a handover card, which line under each heading and which snapshot entry are shown.
- **D2-17:** an event outside any sprint still needs a four-part number. The check may be too strict.
- **D2-18:** AC50 has the bell send the owner to Needs you, while AC53 lists the bell among the places a waiting name is drawn. The bell is compared with J4 only where it draws an entry.
- **Pull request and handover kinds:** no real waiting samples exist (part 3's d3-7 and d3-2).

### Criterion/join → check table
In d2-README.md, "Every criterion and join of part 2, and its check":

| Criterion or join (spec line) | Check (file:line) or rubric line |
|---|---|
| AC9 (152) | home:23; j3:98, :103 |
| AC10 (153) | j13:63, :98, :121 |
| AC11 (154) | ac11:21, :33 |
| AC12 (155) | words:16, :41 |
| AC13 (156) | words:64, :80; j17:67 |
| AC14 (157) | home:28, :36, :48 |
| AC15 (158) | j7:23, :38, :56, :70, :79 |
| AC16 (159) | home:61, :111; j15:77 |
| AC17 (160) | rubric D2-9 only |
| AC47 (161) | ac47:26, :42, :61, :81, :102; j3:98 |
| AC48 (162) | j13:38, :63, :72, :78, :89 |
| AC49 (163) | j15:17, :35, :53, :86 |
| AC50 (164) | j14:33, :54, :65, :77 |
| AC51 (165) | j3:134, :148; j17:105, :131 |
| AC52 (166) | j17:48; home:61 |
| AC53 (167) | words:100, :113, :136 |
| AC54 (168) | home:36, :78, :99 |
| AC55 (169-177) | j17:32, :48, :67, :82, :105, :131, :179, :203 (skipped) |
| AC56 (178) | words:192 |
| J3 (420) | j3:98, :103, :106, :134, :148 |
| J7 (424) | j7:23, :38, :56, :70, :79 |
| J13 (430) | j13:24 to :121 (13 tests) |
| J14 (431) | j14:33, :54, :65, :77, :86 |
| J15 (432) | j15:17, :35, :44, :53, :77, :86 |
| J17 (434) | j17:32, :48, :67, :82, :105, :131, :179, :203 (skipped) |

Short names stand for these files: home = d2-ac9-14-16-54-home.test.mjs, words = d2-ac12-13-53-56-words.test.mjs, ac11 = d2-ac11-paging.test.mjs, ac47 = d2-ac47-numbers.test.mjs, j3/j7/j13/j14/j15/j17 = d2-j3-screens, d2-j7-outside-check, d2-j13-addresses, d2-j14-last-look, d2-j15-at-work and d2-j17-not-recorded (.test.mjs).

### Files
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-README.md
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-lib.mjs
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-*.test.mjs
- /home/user/wt-check-S018-d2/tests/acceptance/S-018/cases/d2/ (including from-d3/)
- /home/user/wt-check-S018-d2/checks/S-018/review-rubric-d2.md
