# The Check author's return on round 1's findings, part 3 (brief 3c), verbatim

*Recorded by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ) as `orchestrator`. Brief: docs/briefs/P-005-S-018-check-author-3c.md. Commit 5d5c9dc7 on build/check-author/S-018-d3 (local). The return follows unchanged.*

## 1. Outcome
Round 1's findings on part 3 are fixed, except C3-O and C3-P, which are left as open points with the reasons given. The commit is **5d5c9dc7** on build/check-author/S-018-d3 (/home/user/wt-check-S018-d3). It is authored as check-author <check-author@agents.invalid>, with trailers `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-3c`, `Spec: S-018` and an `Outcome:` line. Nothing was pushed or merged.

Each fix, by file:line (paths under tests/acceptance/S-018/ unless noted):

- **C3-A (J5's sample put the Service-Desk handover in the wrong project).** The handover H is now in Service-Desk's lists. Fix: d3-j5-alerts.test.mjs:22-33.
- **C3-B (an unreadable run between two good runs was never tested).** Run r4b cannot read Service-Desk after r4 read it. The checks now require r5 to carry r4's notified set and send P-005-stop-6 once. Fix: d3-j5-alerts.test.mjs:32-33, :115 (ten runs in all).
- **C3-C (no proxy wait, no `-00:00` time, no count).**
  - Two new sample cases, cases/d3-ac40b/S018-D3-AC40B-sd-samples.json and its -uptake twin, describe a scratch repository with full history. The test builds it in d3-ac40b-wait-count.test.mjs:26-50 (`scratchRepo`, `withClones`).
  - Stop card P-005-stop-9's `card` entry is written `2026-11-30T07:00:00-00:00`. It must be listed with `offset_known: false`, left out of the medians, and counted in `unknown_offset: 1`.
  - Question P-005-s018-open is answered with a `Proxy:` line committed after the uptake. It starts at the real #495's `created_at`, and becomes the proxy's in the second run.
  - Gate P-005-criteria-10 has a `Proxy:` ruling after the uptake and stays the owner's by rule (c).
  - Checks: the result must carry `unknown_offset` (:66); `offset_known` and the count are compared (:112-116); the medians exclude unknown offsets (:183).
  - The uptake test is rewritten so that naming the uptake changes exactly the case's `becomes_proxy` ids, and the proxy median must match (:213).
- **C3-D (pull requests checked only "if listed").**
  - New helpers in d3-lib.mjs: `prSpells` :225, `prMoments` :240, `projectAt` :247.
  - New test, d3-ac40b-wait-count.test.mjs:144. For each pull request handed, it runs the adapter's own `waiting-list` on the records as they stood at each spell's start, each of its events, its midpoint and one second before its end. The count's waits for that pull request must be exactly the spells the list held it in.
  - #473 is handed in the wide window. J4's six-kinds test requires `pr:473` (d3-j4-waiting.test.mjs:77; case S018-D3-J4-sd-main-pulls).
  - The limit (only these moments are tried) and the owner question are in d3-README.md:101 (d3-7).
- **C3-E (gate start taken from the queue card).**
  - I checked the commit times with `git log --first-parent --diff-filter=A`:
    - P-005-dor-2 starts at ba691710 (docs/gates/P-005/design-gate-1-case.md, 05:22:15Z).
    - P-005-dor-3 starts at f50d7eea (design-gate-2-case.md, 14:36:52Z).
    - Both commits are -06:00, so the "time read in UTC" mark (renamed `utc`) moved to the s012 question's end commit db65bf82 (+00:00).
  - Where: cases/d3-ac40b/S018-D3-AC40B-sd-gates.json, d3-ac40b-wait-count.test.mjs:196. d3-18 is dropped (d3-README.md:112).
- **C3-F (`holds_up` never asserted).**
  - `holds_up` is compared as a value (d3-lib.mjs:153 `holdsUpEqual`; d3-j4-waiting.test.mjs:29).
  - The pre-freeze question must hold up one milestone, M4, from specs/S-009.md:7.
  - P-005-stop-6 must hold up M6 to M8; this is now unconditional (d3-j4-waiting.test.mjs:58-64).
  - The sample handover's `holds_up` is `not recorded`.
  - The own-`Milestone:`-line question is open point d3-4 (d3-README.md:98).
- **C3-G (handovers checked only as "none listed").** Sample session lines in v3_checks.py's batch 1 form, on the real session session_01QBwHGLXS412hMNmKSFwwvb and its handoff file:
  - Three J4 cases: sd-handover-real (not listed), sd-handover-sample (listed as "Start the next session") and sd-handover-taken (the next real session's `from_handover` names it, so not listed).
  - AC59 test: d3-j4-waiting.test.mjs:203. J4's sixth kind: :77. AC20 now requires that a deploy and a handover were among the lists compared: :149.
  - New d3-ac57b-card.test.mjs:28, :52, with cases/d3-ac57b/: a question, a stop card and a gate case carrying the batch 1 block, plus the handover card. Each part's value is checked.
  - The samples are listed in the README's new "Samples" section (d3-README.md:47-53).
- **C3-H (J9 link contents never checked).** The device log now spans weeks 46 to 49. The link's `value` must hold exactly the last complete week's lines, and the 25 and 29 November links must be equal. Fix: d3-j9-device-log.test.mjs:70-106.
- **C3-I (rubric D3-R4 failed a correct gate Hold).**
  - checks/S-018/review-rubric-d3.md:13 now reads "Not yet, or Hold on a deploy, …", and says a gate's Hold opens the ruling page.
  - New J6 cases: gate-hold, gate-recycle, gate-kill, readiness-answer (P-004-dor-fail-1, resubmit) and failure-answer (P-003-failure-15, re-specify).
- **C3-J (question choice passed with the wrong choice).** It now holds `Ruling: A` and lacks `Ruling: B` (cases/d3-j6/S018-D3-J6-question-choice.json).
- **C3-K (records unchecked).**
  - `recordErrors` in d3-lib.mjs:143. Every AC40 wait in both tests now names its start and end records (paths and short shas, `#n`, deployment ids), each checked against the clones. Used at d3-ac40-wait-count.test.mjs:72 and d3-ac40b-wait-count.test.mjs (per-case loop and pull requests).
  - AC42's steps must pass `entryFormErrors` and carry a `record` naming queue/<id>.md or questions/<name>.md (d3-ac42-hand-check.test.mjs:52).
- **C3-L (J4's rerun hit the cache).** The second run is now fresh (`fresh: true`, d3-j4-waiting.test.mjs:66). A fresh run is never cached (d3-lib.mjs:57).
- **C3-M (AC45 matched inside words).** Words now match whole (d3-ac45-notes.test.mjs:25).
- **C3-N (AC41 gave P-001-dor-4 kind card).** It is now kind `gate` in cases/d3-ac41.
- **C3-O.** Open point d3-19 for the owner (d3-README.md:113).
- **C3-P.** Left as is, with the reason in d3-20 (d3-README.md:114).
- **C3-Q (J12's newer V8 line came last).** It is now first (cases/d3-j12/S018-D3-J12-sample-record.json).
- **C3-R (trap missed child processes).** The trap blocks child processes that reach the network (curl, wget, gh, ssh and the like; git fetch, pull, push, clone, ls-remote, remote, submodule) via spawn, exec, execFile, fork and their sync forms (d3-trap.mjs:48-66). The runner also gives the child a dead proxy.
- **C3-S (rubric D3-R11 missed the spend ceiling).** Rubric line 27 now covers the spend ceiling and its 80% alert, described as coming once a spend record exists.
- **C3-T (no 30-day case).** New altered case S018-D3-J6-approve-past-30-days.json: Approve 31 days later must say "failed" with the 30-day reason (`says_has`, d3-j6-actions.test.mjs:68). d3-15 is updated.
- **C3-U (AC42 compare depended on key order).** Comparison is canonical (d3-ac42-hand-check.test.mjs:17-18, :38).

The contract is extended, not changed (d3-README.md:30, "Additions of brief 3c"):
- wait-count: `offset_known`, `unknown_offset`, record naming, and `scratch` cases;
- waiting-list: run on `projectAt` records;
- decoded-card: `would_change` and a choice's `recommended`;
- hand-check: a step's `record`;
- action-page: case `projects` and `says`;
- device-log-link: `value`.

The criterion and join table is updated (d3-README.md, "Every criterion and join").

## 2. Evidence
- **Suite, no adapter.** `node --test tests/acceptance/S-018/` gives 206 tests, 19 passing and 186 failing, all "does not exist yet": 181 for the adapter, 3 for part 1's E2 result file, 2 for the AC45 notes.
- **Joins check.** `python3 governance/checks/v3_checks.py joins` finds J4, J5, J6, J9, J10 and J12 marked. The remaining J3, J7, J13, J14, J15 and J17 are part 2's.
- **Fake.** The scratch fake (/tmp/claude-0/s018d3/fake/adapter.mjs) passes all 123 of 123 d3 checks. Each new break fails the new checks, and the round-1 checks (HEAD before this commit) passed it:

  | Break | New checks failing | Round-1 checks failing |
  |---|---|---|
  | holdsup-nr | 2 | 0 |
  | nohandover | 4 | 0 |
  | corenohandover | 1 | 0 |
  | rerun | 1 | 0 |
  | gatecard | 3 | 0 |
  | record | 12 | 0 |
  | offset | 2 | 0 |
  | owneronly | 2 | 0 |
  | prnone | 1 | 0 |
  | gatehold | 1 | 0 |
  | choiceB ("Answer: B") | 1 | 0 |
  | thirty | 1 | 0 |
  | linkvalue / novalue / linkday | 1 each | 0 |
  | last | 1 | 0 |
  | idsonly | 1 | 0 |
  | plain | 4 | 0 |
  | resetset | 2 | 0 |
  | child (curl from the adapter) | 22 | 0 |

  - keyorder: the new checks pass it and the round-1 checks failed it (C3-U, a false fail removed).
  - The 3b breaks still fail on the new checks: untimed, notes, deploy, agent, proxyb, side, clock, tryagain, headless, notes-due, undo, question-rule, rank, needs, core, net, gate-proxy, long.
- **C3-A** is a data fix. A cross-project break is caught by both the old and new checks.
- **No personal e-mail address** in any case: only @agents.invalid, noreply@ and redacted@invalid.

## 3. Not done
- **AC45 fake not run.** I did not run the fake with notes that hold "later" but not "late": the folder sits at docs/handover/, and that action was blocked. The whole-word matcher was checked directly in node instead: "later" does not match `late`, "late." does, and "recommended" does not match `ended`.
- **AC40's handover listed apart stays open (d3-2).** Faking it would need a whole session history in the scratch repository.
- **No readiness, failure, pull-request or deploy card is sampled with the batch 1 block.** The reasons are in the README's Samples section.

## 4. Open points for the owner
- **d3-4:** does `holds_up` read a card's or question's own `Milestone:` line?
- **d3-7:** may the Check author be given the desk's pull-request listing rule?
- **d3-19 (C3-O):** AC41's "record showed up late" cause.
- **Unchanged:** d3-3, d3-9, d3-14, d3-16 and d3-17.

## 5. Notes
- The J5 alert-run cases stay samples (d3-8).
- The handover, AC57b and AC40 sample cases are marked `batch1_sample`, `sample` or `note` in the cases.
- Part 2's D2-1 rests on the premise C3-G corrected. That is the Critic's cross-part note, not acted on here.

## 6. Files
- /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-README.md
- /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-lib.mjs
- /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-trap.mjs
- /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-j4-waiting.test.mjs
- /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-j5-alerts.test.mjs
- /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-j6-actions.test.mjs
- /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-j9-device-log.test.mjs
- /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-ac40-wait-count.test.mjs
- /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-ac40b-wait-count.test.mjs
- /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-ac42-hand-check.test.mjs
- /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-ac45-notes.test.mjs
- /home/user/wt-check-S018-d3/tests/acceptance/S-018/d3-ac57b-card.test.mjs (new)
- /home/user/wt-check-S018-d3/tests/acceptance/S-018/cases/ (d3-j4, d3-ac40, d3-ac40b, d3-ac41, d3-ac57b, d3-j6, d3-j12)
- /home/user/wt-check-S018-d3/checks/S-018/review-rubric-d3.md

Scratch (not committed):
- generators: /tmp/claude-0/s018d3c/gen_3c_a.py, gen_3c_b.py, gen_3c_c.py, gen_3c_d.py
- fake: /tmp/claude-0/s018d3/fake/adapter.mjs
- runners: /tmp/claude-0/s018d3c/runfake.sh, /tmp/claude-0/s018d3c/brk.sh
