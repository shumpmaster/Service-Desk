## Outcome

The Critic and the Check author were right about the gap, but their list is too long in one place and too short in four others.

- **Too long.** S-023's three merge copies (merge-by-hand, merge-conflict, merge-merged) are not short. Each read holds the governance run on its head, and that run concluded success before the case's `now`. So the hold card is not on the list and needs no due record.
- **Too short.** The audit finds four gaps nobody listed:
  - The from-d3 twins of -11-13 and -11-17-answered.
  - The handover sample: `handover:session_01QBwHGLXS412hMNmKSFwwvb` has no record of the commit holding it.
  - Three d2 view cases read P-004 as a missing card without the status file's history.
  - d3-ac40b's `projectAt` hands every moment it tries with `commits` marked not got.

Every record needed exists on Service-Desk's main first-parent line and is dated before its case's `now`. The fix is a further spec in the S-023 pattern: 21 case files completed, plus one test-library change for d3-ac40b. No criterion changes. No meaning choice is forced on the owner. One reading should be named on the freeze card (Q4).

I wrote, committed and pushed nothing. My scratch audit script is at /tmp/claude-0/s/314175813734/scratchpad/audit/audit.py, with its output beside it as out.txt.

## 1. The audit

**How I searched, so the list can be checked as complete:**
- **The script.** It reads every JSON file under tests/acceptance/**/cases: 224 files, 154 project reads, all kinds, not only those with `expect_waiting`. For each read it applies S-020 J4's listing rules (S-020:708, with S-023 AC1 to AC3, S-023:41-59) to the read's own files. A path the case does not list counts as not on main (S-018/README.md:30). For each entry the rules list, it checks that the read holds the record AC1 or AC2 names. Those records are:
  - an adding commit with status `added` in `commits`;
  - a dispatch-log `card` line, plus the notes file's adding commit where notes exist;
  - `file_history` and `files_at` for a missing card;
  - the pull object and its events;
  - deployments and their statuses.
- **Cases built from other cases.** I grepped for every case built at test time: `records_from` (13 cases), `reads_from` and `fifth_from` (AC62), and `projectAt` (d3-ac40b:184).
- **Records on GitHub.** I read the real governance run on every head with `gh api .../actions/workflows/governance.yml/runs?head_sha=`. I found each adding commit with `git log --first-parent --diff-filter=A origin/main -- <path>` in /home/user/Service-Desk.
- **What I left out.** The S-019 cases: S-023's runner loads only S-018, S-020 and S-023 test files (S-023/run.cjs). The AC40 wait-count cases: AC40 keeps its own starts.
- **Limits.**
  - S-009's show rule is approximated: a card counts as open when it has no decisions file.
  - A merge card's openness is taken from its case's `expect_waiting`.
  - I did not run the suite.

**One fact the earlier lists missed.** By the locked reading in S020-AC62-five.json, a case with empty `runs` lists its newest hold card: "the case hands no run (`runs` is empty), so none has". With that reading, these are all the short entries:

| Case(s) | Entry | Record it needs | Exists? |
|---|---|---|---|
| d3-j4 sd-2026-11-12-failure and its twin (both S-023 copies) | ci-hold-36132341d06c | 3a78b9a1, adds queue/ci-hold-36132341d06c.md, 2026-11-11T21:44:33Z | yes, first-parent |
| same two | question:P-003-baseline-proof (its answer lands at 52d1a9f0, 16:08:55Z, after `now` 15:00Z) | 3c9acc2a, the merge commit adding questions/P-003-baseline-proof.md, 2026-11-12T03:46:03Z | yes, first-parent |
| d3-j4 sd-2026-11-17 and its twin (S-023 copies) | ci-hold-36132341d06c | 3a78b9a1 | yes |
| d3-j4 sd-2026-11-13, -17-answered, -18-answered; from-d3 -13, -17-answered | ci-hold-36132341d06c | 3a78b9a1 | yes |
| ffbefc49: sd-main, sd-main-pulls (and its twin), sd-handover-real, -sample, -taken, sd-pr473-back-at-ready, sd-session-at-work, -done (9 files) | the newest hold card, ci-hold-821406df0efa, due 2026-12-02T09:15:39Z; it can be told only when all three adding commits are read (S-023:59) | 3a78b9a1; 884ce48d (adds ci-hold-5c01bb4f4ce3, 2026-12-01T11:23:02Z); 50e6892c (adds ci-hold-821406df0efa, 2026-12-02T09:15:39Z) | yes, all first-parent |
| sd-handover-sample | handover:session_01QBwHGLXS412hMNmKSFwwvb (its lines are a sample) | 339f2c98, which adds the session file and handoff part 21, 2026-11-29T18:49:50Z (S-023 AC1, the handover rule, :51) | yes, first-parent |
| d2 S018-D2-levels, -first-record-altered, -levels-plan-order-altered (ffbefc49; queue/ is not in the read, so status/P-004.toml waits on a card that is not there) | status:P-004 (missing card) | status/P-004.toml's history on main (2a09981a, 7f62d93c, 51633938; no change from 821406df to ffbefc49, checked) and its version at a6c41854 (S-023 AC2, :54-58) | yes |
| d3-ac40b-wait-count.test.mjs:184, every moment tried (`projectAt` gives `commits: []`, `not_got: ['commits…']`) | every card, gate, hold and question open at that moment | their adding commits, from the full clone | yes, in the clone |

**Cases that pick up these gaps through redirects.** They are fixed once the source cases are fixed:
- AC62 reads Service-Desk from sd-2026-11-13 and builds the fifth project from sd-2026-11-17; its `expect_sent` requires ci-hold-36132341d06c.
- d3-ac57 and d3-j6 cases built with `records_from`.
- AC42, J10, J13 and AC63, which read these files.

**Not short (no entry, so no record needed):**
- **S-023 merge copies.** The hold is not listed:
  - 2730c0ce: run 43376089426 succeeded at 06:08:33Z, before `now` 06:20Z.
  - 6d7bc3d9: run 43438653612 succeeded at 14:03:57Z, before `now` 14:10Z.
  - merge-merged's Q-028 merge card is merged.
- **deploy-no-reviewer:** no required reviewer, so no waiting step (S-020:708).
- **J6 approve-past-30-days:** the run has failed by GitHub's 30-day rule.
- **pr:473 and pr:498:** never drafts (checked their timelines); `created_at` is held.

## 2. Which is right, per entry

- **ci-hold-36132341d06c at 9811f81d (-11-12):** (a), true even to GitHub. Run 43242825939 was still in progress at `now` (it succeeded at 15:04:28Z), so the hold was open.
- **ci-hold-36132341d06c at 8180f406, 02e5c964, db65bf82, 5a29e1ec:** (a), by the cases' own records and AC62's locked reading.
  - On GitHub the head's run had already succeeded: 15:00:15Z, 11-16 03:00:49Z, 13:42:40Z and 13:32:39Z, all before each `now`. With those runs handed in, the hold would be (b), not listed (S-020:708: "open until the latest governance run on the default branch's head concluded success").
  - Handing them in would remove the hold that AC62's locked `expect_sent` requires. That is a locked expectation changing, which is a stop (S-023:145).
  - So: (a), plus an `altered` note in each case that it hands no run.
- **The ffbefc49 holds:** (a), true to GitHub too. Run 47012580532 on ffbefc49 failed. The older two cards are not entries (S-023:59, last sentence).
- **P-003-baseline-proof:** (a). The question is unanswered at `now`.
- **The handover sample:** (a). Due at 339f2c98 by AC1's handover rule; the commit is real and the lines are a sample.
- **The three d2 cases:** (c). The reads are trimmed (no queue/), and S-018/README.md:30 then makes P-004 a missing card.
  - Recommended: add the history and earlier version, as S-023 item 2 did, keeping them out of `commits` so that event counts don't move. Add an `altered` note.
  - Not recommended: adding queue/ and the dispatch log would be more faithful to GitHub, but it would add log events, and AC47's numbers would move.
- **d3-ac40b's moments:** (c). The test library hands commits as not got by design. Under AC3 ("that project's read is not finished", S-023:59) and S-020:553 ("Until every part a place needs has been read, that place shows … being-read"), Service-Desk's list at those moments is not finished. So whether pr entries still appear is undefined in the adapter contract.
  - Recommended: the next spec's d3-lib copy hands the adding commits from the clone in its `projectAt`.

## 3. The route

A new spec (S-024, or the next free number) that extends S-020, S-022 and S-023 and supersedes none. It adds no criteria beyond an "Unchanged" clause like S-023's AC4. The changes to locked checks, under tests/acceptance/S-024/ only:

1. **Copies adding 3a78b9a1:** d3-j4 sd-2026-11-13, -17-answered and -18-answered, plus from-d3 -13 and -17-answered (5 files).
2. **New copies superseding S-023's copies:**
   - sd-2026-11-12-failure and its twin, adding 3a78b9a1 and 3c9acc2a;
   - sd-2026-11-17 and its twin, adding 3a78b9a1 (4 files).
3. **Copies of the 9 ffbefc49 cases**, adding 3a78b9a1, 884ce48d and 50e6892c. sd-handover-sample also gets 339f2c98. In sd-main, add one expected entry: ci-hold-821406df0efa due 2026-12-02T09:15:39Z, with the other two holds absent, so the case can tell which card is newest.
4. **Copies of the three d2 cases**, with `file_history` and `files_at` for status/P-004.toml.
5. **Every case keeps empty `runs`,** with an `altered` note that the head's real run had succeeded where it had. No other `expect_waiting` changes.
6. **A d3-lib copy whose `projectAt` gives each moment its records from the clone:** the adding commit of every queue/ and questions/ file, and status-file history. The contract also needs a form for a project whose read is not finished, fixed in the README.
7. **A supersede table, hooks and a runner** that run everything S-023's runner runs, with S-024's copies in place of both the locked S-018 files and S-023's four copies. The runner becomes the run the Build gate reads.
8. **A ledger test that does this audit statically on every case the runner runs.** This is the guard against another count-based list.

- **Cost:** about S-023's size: around $15 for the plan round and freeze, one Check author session (21 copies, a lib copy, a table and the audit test), and no new spend.
- **Risks:**
  - Adding commit objects to `commits` could change event lists in d2 tests that read from-d3 cases. S-023 did the same in two cases without trouble. Run the suite before and after on the current build.
  - A third layer of redirects (S-018 → S-023 → S-024).
  - The `projectAt` change only runs where S018_CLONES is set, and the gate requires it.

## 4. Owner choices

None needs making for the fix itself.

One reading should be named on the freeze card, as S-023 named item 7: the cases keep empty `runs`, so the hold stays listed as AC62 reads it. The other option is to hand in the real governance runs, which removes the hold from four cases and changes AC62's locked expectation. I recommend keeping empty runs.

If the Chief of Staff reads AC3 as "only the undated entry waits" rather than "the project's read is not finished", that becomes an owner question. I recommend the per-project reading, because it is AC3's own text. Item 6 follows from it.

## Definer only: defect or extension?

Extension. S-023's criteria (AC1 to AC3, AC14a, AC4) are right and none changes, so this is neither a fix spec (there is no criterion to copy under `fixes:`) nor a "criteria were wrong" ruling.

The fault is in S-023's locked checks:
- Its item list came from a failing-test count (S-023:137).
- Two of its own copies (four files) are short.
- Its README sentence (item 9, S-023:88) is not true of every case its runner runs.

Since a frozen spec is never edited, the new spec supersedes those four S-023 copy files and S-023's runner as the Build gate's run, through rows in its supersede table. It does not supersede S-023 itself.

## Open questions
- Who confirms that the AC62 `why` ("`runs` is empty, so none has") is the accepted reading for every J4 case? I recommend the freeze card does.
- Whether the current build fails d3-ac40b:184 today is unverified: I did not run it.
