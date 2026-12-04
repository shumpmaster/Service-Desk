# The Check author's return on S-018's locked checks, part 3, verbatim

*Recorded by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ) as `orchestrator`. Brief: docs/briefs/P-005-S-018-check-author.md, part 3. Commits fe38a200, 43bb9c4b and c236c42e on build/check-author/S-018-d3 (local). The return follows unchanged.*

S-018 part 3 is done. Every criterion and join in part 3 now has a locked check, a rubric line, or both, committed on build/check-author/S-018-d3 (worktree /home/user/wt-check-S018-d3). The branch has three commits after part 1's 0d468c5c: fe38a200, 43bb9c4b and c236c42e. Nothing was pushed or merged.

Run with the adapter missing, the full suite fails only with "does not exist yet". Run against a scratch fake, every part 3 check passes, and each deliberately broken version fails the check it targets. The joins checker still exits 1, but only for J3, J7, J13, J14, J15 and J17, which are not in part 3.

## 1. Changed (by file)
All under /home/user/wt-check-S018-d3/. 57 files, all additions. No file outside part 3's own files was touched (checked with `git diff --name-only 0d468c5c..HEAD`).

**Helpers**
- tests/acceptance/S-018/d3-trap.mjs: refuses all network access (sockets, http, https, tls, dns, fetch) and logs any attempt. It can also shift the clock.
- tests/acceptance/S-018/d3-lib.mjs: `runD3`, which runs the adapter under the trap. Also the J4 entry form and id rule, the rank keys, J5's line form, the Chicago ISO week, and `unseen()`.

**Join tests**
- d3-j4-waiting.test.mjs (J4; also AC18, AC20, AC22, AC44, AC58, AC59)
- d3-j5-alerts.test.mjs (J5; AC23, AC24, AC25)
- d3-j6-actions.test.mjs (J6; AC21, AC22, AC24)
- d3-j9-device-log.test.mjs (J9; AC26, AC60)
- d3-j10-widget.test.mjs (J10; AC37)
- d3-j12-value.test.mjs (J12; AC43)

**Criterion checks**
- d3-ac38-limits.test.mjs
- d3-ac40-wait-count.test.mjs
- d3-ac41-unseen-count.test.mjs
- d3-ac42-hand-check.test.mjs
- d3-ac45-notes.test.mjs
- d3-ac57-card.test.mjs

**Cases** (tests/acceptance/S-018/cases/)
- d3-j4: Service-Desk's main at five moments, Personal-Org-Operating-Model at 2981b9d and at main, Model-Lab's and portfolio's main, and two deploy runs given a waiting state and marked `altered`.
- d3-steps, d3-j6, d3-ac22, d3-ac40, d3-ac41, d3-j12, d3-ac57.
- Each case names its sources and commits. Personal e-mails are redacted to redacted@invalid.

**Rubric and contract**
- checks/S-018/review-rubric-d3.md: lines D3-R1 to D3-R19.
- tests/acceptance/S-018/d3-README.md: extends part 1's adapter contract without changing it.
  - New rule: every part 3 case runs with the network refused, and may run at a shifted clock.
  - New optional project fields: `pending_deployments` and `pull_events`.
  - Eleven new kinds: waiting-list, widget-list, alert-run, action-page, notice-open, action-lanes, decoded-card, wait-count, unseen-count, device-log and device-log-link, value-targets, hand-check.
  - Also holds the criterion/join table and the open points.

## 2. Why
Brief P-005-S-018-check-author.md, Part 3: AC18–AC26, AC57–AC60, AC37, AC38, AC39–AC45, and the joins J4, J5, J6, J9, J10 and J12. Each check cites its spec line. Each join test carries `join-test: S-018/J<n>` and names the source of every case.

## 3. Verified
**Full suite with no adapter:** `node --test tests/acceptance/S-018/` from the worktree.
- Result: 170 tests, 18 pass, 151 fail, 1 skipped.
- All 151 failures say "does not exist yet". A search of the failure errors found 0 that do not.
- Of the passing tests, the J10 check passes because src/widget/ holds no copy, as AC37 allows.

**Joins checker:** `python3 governance/checks/v3_checks.py joins --root .` exits 1.
- It reports only J3, J7, J13, J14, J15 and J17 as having no test. None of these is in part 3.
- J4, J5, J6, J9, J10 and J12 each have a test.

**Against an unbroken fake:** the scratch fake is /tmp/claude-0/s018d3/fake/adapter.mjs, never committed. Run in /tmp/claude-0/s018d3/root with `node --test tests/acceptance/S-018/d3-*.test.mjs`: 87 tests, 87 pass.

**Against deliberately broken fakes** (`BREAK=` switch), each fails on what it breaks:

| Check | Broken version | Failing line |
|---|---|---|
| J4 | rank | "first by rank is P-004-dor-fail-1, not P-005-dor-3" |
| J4 | question-rule | "question:P-005-s012-pr-return is on the list … must not be" |
| J4 | core | core screen order |
| J4 | needs | AC18/AC58 views |
| J4 | who | "who chief-of-staff, not the owner" |
| J5 | notified | "notified … is not every entry now waiting" |
| J5 | level | "r1 (allowed): level "active", not time-sensitive" |
| J6 | gate-proxy | "the filled answer holds "Proxy:"" |
| J6 | long | "an answer too long for a link is filled into the link" |
| J6 | whole | start-next-heading |
| J6 | cannot | "it does not say it cannot be recorded yet" |
| J6 | notice | AC24 fails |
| J6 | lanes | "Kicked back [], not [question:P-005-s012-pr-return]" |
| AC40 | side | "ends … 13:32:02, not at 13:37:02Z" |
| AC40 | clock | the `ran_at` values differ |
| AC41 | cause | "P-003-stop-11\|unexplained" |
| AC41 | spells | the second spell of pr:65 is counted as covered |
| AC41 | empty-week | '2026-W49' listed as missing |
| J9 | dup | shown is written again |
| J9 | lastlook | form test fails |
| J9 | week | "path value/P-005/2026-W47-iphone.jsonl, not …W46" |
| J12 | oldest | "V8: state "met", not "missed"" |
| AC42 | events | "1 events, not 2" |
| AC42 | steps | "question:P-005-s012-pr-counted is not in the export" |
| AC57 | undo | "Can't be undone" check fails on the stop card |
| AC57 | heading | "heading is "Where the project is going", not "not recorded"" |
| AC38 | net | "the adapter reached for the network" |
| J10 | widget | fail 1 |
| AC45 | "Kicked back" removed from the fake notes | "words the operating notes never mention … 'kicked back'" |

## 4. Undone
- **AC40:** the scenarios listed in open point d3-12 have no case: PR spells, a deploy wait, the S-042 uptake second run (with `Recorded:` and a gate's `Proxy:` line), an agent's merge, a question with no question file, `-00:00` and `Z` times, and a card shown by its notes.
- **AC57:** no failure, pull-request or handover card, and nothing built on batch 1 records.
- **J6:** no checks for Try again, headless Run, or a run left unapproved for 30 days.
- **AC25:** checked on the sending side only, not on the phone.
- **No real handover entry anywhere** (open point d3-2).
- **The J4 cases are large,** about 4 MB in all. AC40 needs full clones under `S018_CLONES` (default /home/user).

## 5. Needed outside my files
- A pointer from part 1's tests/acceptance/S-018/README.md to d3-README.md (open point d3-13). That is the Orchestrator's change to make.
- Before both parts are locked, check part 3's kind names against part 2's for collisions (open point d3-1).

## 6. Open questions (details in d3-README.md)
- **d3-1:** the entry points and kind names are mine, since the spec fixes none.
- **d3-2:** no batch 1 S3, T32 or T31 records exist, so handovers, Record the order, and Ask for something to become a milestone are checked only as "none" or "cannot be recorded yet".
- **d3-3:** a question's `due_at` could be its pull request's `created_at` or its main-line commit; J4's check accepts either.
- **d3-4:** `holds_up` and the rank are ambiguous for entries whose `holds_up` is "not recorded" and for a card's or question's own `Milestone:` line.
- **d3-5:** Personal-Org-Operating-Model never had a question without its answer on main, so the side-branch commit 2981b9d is used in its place.
- **d3-6:** no deploy was really waiting, so the two deploy runs are altered.
- **d3-7:** the rule for listing pull requests lives in src/, which I may not read, and no pull request was ever turned back to draft.
- **d3-8:** the logs and frames for J5, J9 and AC41 are samples built on real ids.
- **d3-9:** Q-033's pull request is #65 or #66; AC40's check accepts either.
- **d3-10:** the J12 record is a sample.
- **d3-11:** AC19 is checked by the rubric only.
- **d3-12:** AC40's untested scenarios (listed under Undone).
- **d3-13:** the pointer from part 1's README.

## Criterion / join → check

| Criterion or join (spec line) | Check |
|---|---|
| AC18 (182) | d3-j4-waiting.test.mjs:21, :46, :101; rubric D3-R1 |
| AC19 (183) | rubric D3-R2 only |
| AC20 (184) | d3-j4-waiting.test.mjs:129; rubric D3-R3 |
| AC21 (185) | d3-j6-actions.test.mjs:45, :97; d3-ac38-limits.test.mjs:20; rubric D3-R4 |
| AC22 (186) | d3-j4-waiting.test.mjs:21, :146; d3-j6-actions.test.mjs:127; rubric D3-R5 |
| AC23 (187) | d3-j5-alerts.test.mjs:75, :100, :121; rubric D3-R13 |
| AC24 (188) | d3-j6-actions.test.mjs:108; d3-j5-alerts.test.mjs:137; rubric D3-R14 |
| AC25 (189) | d3-j5-alerts.test.mjs:149; rubric D3-R13 |
| AC26 (190) | d3-j9-device-log.test.mjs:35, :46, :55, :67; rubric D3-R15, D3-R11 |
| AC57 (191) | d3-ac57-card.test.mjs:25, :40; rubric D3-R6 |
| AC58 (192) | d3-j4-waiting.test.mjs:101; rubric D3-R7 |
| AC59 (193) | d3-j4-waiting.test.mjs:176; d3-j6-actions.test.mjs:45; rubric D3-R8 |
| AC60 (194) | d3-j9-device-log.test.mjs:67; rubric D3-R11 |
| AC37 (216) | d3-j10-widget.test.mjs:17; rubric D3-R16 |
| AC38 (219) | d3-ac38-limits.test.mjs:20, plus the network trap on every part 3 case; rubric D3-R9 |
| AC39 (223) | rubric D3-R10 only |
| AC40 (224-236) | d3-ac40-wait-count.test.mjs:57, :80, :93, :99 |
| AC41 (237-258) | d3-ac41-unseen-count.test.mjs:22, :36, :42, :51, :56, :60, :68 |
| AC42 (259) | d3-ac42-hand-check.test.mjs:23, :39; rubric D3-R17 |
| AC43 (260) | d3-j12-value.test.mjs:14; rubric D3-R18 |
| AC44 (261) | d3-j4-waiting.test.mjs:166; rubric D3-R19 |
| AC45 (262) | d3-ac45-notes.test.mjs:22, :27; rubric D3-R12 |
| J4 (421) | d3-j4-waiting.test.mjs:21, :46, :72, :82, :183 |
| J5 (422) | d3-j5-alerts.test.mjs:75, :100, :121, :137 |
| J6 (423) | d3-j6-actions.test.mjs:45, :97 |
| J9 (426) | d3-j9-device-log.test.mjs:35, :46, :55, :67, :86, :91, :96, :99 |
| J10 (427) | d3-j10-widget.test.mjs:17 |
| J12 (429) | d3-j12-value.test.mjs:14 |

The trailers follow the brief (Agent-Session, Spec, Outcome). As the project CLAUDE.md requires, the commits carry no co-author or model lines.
