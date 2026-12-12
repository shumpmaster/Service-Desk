## Outcome

S-023's fault is real, but it is smaller in one place and different in another from how the Critic and my earlier report described it.

- **Not short after all.** S-023's three merge copies are fine. Each copy's read holds a governance run on its head that concluded success, so the hold card is not on the list at all (S-020:708).
- **Truly short: two entries in one case, and one entry in nine files.**
  - In sd-2026-11-12-failure, the hold card ci-hold-36132341d06c and the question P-003-baseline-proof each lack their adding commit.
  - In the eight ffbefc49 cases (and the from-d3 copy of sd-main-pulls), the newest hold card ci-hold-821406df0efa lacks its adding commit. The two older hold cards are not entries, but their adding commits are still needed to show which card is newest (S-023 AC3).
- **Wrong in a different way: four November cases.** In sd-2026-11-13, -11-17, -11-17-answered and -11-18-answered, the hold card should not be listed at all: the head's governance run had concluded success before each case's `now`. The cases leave that run out, so a build reads "no run", lists the hold card and cannot date it.

Every missing record exists and can be fetched now. The fix is a further spec in the S-023 pattern. The owner has one question to answer: whether those four cases get their real runs or keep the run-less read.

I edited, committed and pushed nothing, and read no src/ or tests/desk/. My scratch files, not committed: the audit script /tmp/claude-0/s/314175813734/scratchpad/p005/audit.py and its output /tmp/claude-0/s/314175813734/scratchpad/p005/audit.txt.

### 1. The audit

**How I searched:**
- **Every case with a read.** I parsed every JSON file under tests/acceptance/ in /tmp/claude-0/s/314175813734/scratchpad/wt-item (item/P-005 at a6b0fbf4) and kept every case whose `projects[]` holds `files`. That is 127 files: S-018 j1, j2, j16, ac8, d2, d2/from-d3, d3-j4, d3-j12 and d3-j6; S-019 j4; S-020 j4; and S-023's 11 copies.
- **The J4 rules, run on each read.** The script applies them kind by kind:
  - every queue/ card, with answered cards dropped (decisions/<item>/<card>.md present);
  - for decision cards, the `card` entries from every dispatch-log file the case holds, and their notes;
  - hold cards (all of them, then the newest), merge and portfolio cards;
  - questions with no answer record, or no owner-answer file where the project keeps no decisions/;
  - status files waiting on a missing card, open pull requests with their events, and waiting runs with their deployments.

  For each entry it checks that the read holds the record S-023 AC1/AC2 names. The record must be a commit object in `commits` whose `files` add the path, or the dispatch-log line, history, events or deployment status.
- **Nothing hidden in the excerpts.** For every J4 case I compared queue/, questions/, answer records and notes against `git ls-tree <main>` in /home/user/Service-Desk, Personal-Org-Operating-Model and Model-Lab. The only differences are the cases' own marked alterations, so no listed entry hides behind a file left out.
  - Every dispatch-log month on main is in each case (2026-10 and -11, plus -12 at ffbefc49 and 821406df).
- **Hold cards checked against GitHub.** I read each head's governance runs with `gh api …/workflows/governance.yml/runs?head_sha=`.
- **Out of scope, and why:**
  - Read-kind cases (j1, j2, j16, ac8) run the event reader, not J4.
  - Wait-count cases (AC40) keep their own starts.
- **Cases that borrow a J4 read.** These run on another case's records, so the J4 cases' fixes reach them through the redirect: ac62 (Service-Desk read from sd-2026-11-13; the fifth project from sd-2026-11-17); d3-ac22 (-11-17, -11-17-answered); d3-ac57/57b (-11-12-failure, -11-13, -11-17, sd-main-pulls, handover-sample); AC24's notice-open (-11-17, -11-18-answered); d3-ac38, d3-ac42 and d3-j10 (d3-j4); and the d2 tests on from-d3.

**Entries the read cannot date (complete):**

| Case (file) | Entry | Record it needs | Exists? |
|---|---|---|---|
| sd-2026-11-12-failure (d3-j4 and from-d3, read through S-023's copies; now 15:00Z) | ci-hold-36132341d06c. It is open at `now`: head 9811f81d's only governance run, 43242825939, started 14:58:50Z and concluded success at 15:04:28Z, after `now`. | 3a78b9a1, 2026-11-11T21:44:33Z | Yes, first-parent |
| same | question:P-003-baseline-proof. No answer record was on main then. | 3c9acc2a, the merge of #362, 2026-11-12T03:46:03Z; GitHub lists the file as added | Yes, first-parent |
| sd-main, sd-main-pulls (and its from-d3 copy), sd-handover-real, -sample and -taken, sd-pr473-back-at-ready, sd-session-at-work, sd-session-done (ffbefc49; now 2026-12-03T18:00Z) | ci-hold-821406df0efa, the newest. It is open: run 47012580532 concluded failure at 01:37:43Z. | 50e6892c, 2026-12-02T09:15:39Z; plus 3a78b9a1 and 884ce48d, 2026-12-01T11:23:02Z, to tell it is newest (AC3) | All yes, first-parent |
| same 9 files | ci-hold-36132341d06c and ci-hold-5c01bb4f4ce3, both older | Their adding commits (above), only so the newest can be told | Yes |
| sd-2026-11-13 (+ from-d3; now 15:30Z) | ci-hold-36132341d06c, listed only because the read holds no run | Run 43447486559, success at 15:00:15Z | Yes |
| sd-2026-11-17 (+ from-d3, S-023 copies; now 06:00Z) | same | Run 43795053025 (workflow_dispatch), success at 2026-11-16T03:00:49Z | Yes |
| sd-2026-11-17-answered (+ from-d3; now 14:00Z) | same | Run 44094522111, success at 13:42:40Z | Yes |
| sd-2026-11-18-answered (now 14:00Z) | same | Run 44314129475, success at 13:32:39Z | Yes |

**Checked and complete:**
- S-023's merge-by-hand, -conflict and -merged copies: their reads hold runs 43376089426 and 43438653612, both success on the head, so the hold card is no entry. The Critic's finding 1 is wrong on these.
- S-023's missing-card copies, deploy-waiting copies, and the sd-2026-11-12-failure decision cards.
- S-020's hold-open, hold-closed and pf-card cases.
- po-q033-open, po-main and ml-pf-main.
- sd-2026-11-13's gate and questions (04b722ec, bc3aa8b0); sd-2026-11-17's questions (99560d9e).
- P-004-dor-fail-1 and P-005-stop-6: dated from the dispatch log, with no notes on main.
- pr:473 and pr:498: both have `pull_events`.
- deploy-no-reviewer: not a waiting step.

**Watch items that no test checks (case c):**
- **S018-D2-levels, -levels-plan-order-altered and -first-record-altered** hold status/P-004.toml waiting on dor-fail-1 with no queue/ in the excerpt. By part 1's rule that a path not listed is not on main, J4 would list `status:P-004` and need S-023 AC2's history (2a09981a, a6c41854; these exist).
- **S018-D2-at-work** holds an altered waiting run, 41310057067, in `runs_active`. It has no `pending_deployments`; deployments for its sha exist (7473470006 preview, 7473552170 production).
- No test reads a waiting place on these cases. They need no change unless the build turns places those tests read into "Checking Service-Desk…".
- **S-019's j4 cases** have the same gaps as S-020's locked originals. They are superseded and not run by S-020's or S-023's runner. run-all.cjs still imports them raw.

### 2. Which is right, for each entry
- **sd-2026-11-12-failure, both entries: (a), the case is short.**
  - The hold card is open at `now` and is the only one: "the newest hold card … open until the latest governance run on the default branch's head concluded success" (S-020:708).
  - It is dated by "the main-line commit holding its card file" (S-023:49).
  - The question is listed by the question rule (S-020:708) and dated by the commit bringing its file to main (S-023:46).
- **ffbefc49 cases, ci-hold-821406df0efa: (a).** The older two are **(b)**, not entries: "the newest is told only once every one's adding commit is read … the older ones are then not entries" (S-023:59). So the read still needs all three adding commits.
- **The four November cases: (b).** The hold card was not open at `now` (S-020:708), so it is not an entry.
  - The case is short of the run, not of the adding commit. Its `runs: []` says GitHub returned no run (README.md:39), which is not true of these heads.
  - This becomes (a) only if the owner chooses to keep these reads run-less as a marked alteration (question 4).
- **S-023's merge copies: (b), already right.** No change.
- **The d2 view cases: (c).** They are excerpts, not J4 cases. Leave them, and name them in an open point.

### 3. The route
A further spec that extends S-023 and supersedes nothing, like S-023 itself. Amending S-023 would mean editing its locked copies.

**What would change, item by item, under its own tests/acceptance/S-024/:**
1. **sd-2026-11-12-failure**, d3-j4 and from-d3, copied from S-023's copies:
   - Add 3a78b9a1 and 3c9acc2a.
   - Add `expect_waiting` entries: ci-hold-36132341d06c due 2026-11-11T21:44:33Z, and question:P-003-baseline-proof due 2026-11-12T03:46:03Z, each `present: true`.
   - The Definer should rule on whether also to add run 43242825939, marked altered to `in_progress` as at `now`. Either way the hold card stays open.
2. **The four November cases** (sd-2026-11-13 and -11-17-answered from the locked files; -11-17 from S-023's copies; each with its from-d3 twin where one exists; -11-18-answered d3-j4 only):
   - Under option A, add each head's run and expect `{kind: hold}` with `present: false`.
   - Under option B, add 3a78b9a1, an `altered` note that the read leaves out the head's successful run, and expect the hold card due 2026-11-11T21:44:33Z.
3. **The eight ffbefc49 d3-j4 cases and from-d3 sd-main-pulls:**
   - Add 3a78b9a1, 884ce48d, 50e6892c and run 47012580532 (real, concluded before `now`).
   - Expect ci-hold-821406df0efa due 2026-12-02T09:15:39Z, and the other two holds absent.
4. **Under option A only:** supersede cases/ac62/S020-AC62-five.json. Its fifth project, built from sd-2026-11-17, would then hold the successful run, so ci-hold-36132341d06c moves from `expect_sent` to `expect_sent_not`.
5. **A supersede table, runner and ledger layered on S-023's.**
   - The new redirect must map the locked paths to its copies and never map S-023's own copy paths.
   - That is because s023-ledger.test.mjs reads S-023's copies with plain `fs.readFileSync` (:21, :38) and would fail if it were handed the new copies.
   - Each d3-j4/from-d3 pair must stay identical.
   - The new README states the J4-case sentence of S-023 README.md:21 as now true, and names the d2 watch items.

**Size:** 18 case files, 4 of them re-copied from S-023, plus ac62 under A. Six to ten GitHub objects, all fetched and checked below. About the size of S-023's check work, or less, plus a plan review.

**Risk:**
- Low for meaning.
- Medium for the runner layering (the ledger point above).
- Under A, one locked expectation changes (ac62). Nothing else locked expects these hold cards: only ac62's `expect_sent` names ci-hold-36132341d06c outside S-020's own hold cases.

### 4. Owner's choice
**Question:** "Four timeline test cases (13, 17 and 18 November) leave out a check run that really passed, so the desk shows a hold card that was already closed. Should the cases get the real run?"
- **A. Add the real runs (Recommended).** The hold card then correctly leaves those four cases. The fifth-project alert test (ac62) no longer expects it.
- **B. Keep the cases without the run.** Mark them altered and add the card's commit, so the card stays listed with a time.

I recommend A. It keeps the cases real-on-real, and it gives four more real checks that a hold card leaves once its run succeeds. B keeps a read GitHub never gave.

Nothing else needs the owner. The run for 11 November is the Definer's call.

### Check author only
**Can everything be fetched now?** Yes, all of it, read today with `gh api` on shumpmaster/Service-Desk:
- **Commits:** 3a78b9a1, 884ce48d, 50e6892c (each with one parent, adding its hold card) and 3c9acc2a (a merge whose `files` list questions/P-003-baseline-proof.md as added). All four are on origin/main's first-parent line.
- **Runs:** 43242825939, 43447486559, 43795053025, 44094522111, 44314129475 and 47012580532. Each is attempt 1, its `head_sha` is the case's `main`, and each was `updated_at` before its case's `now`, except 43242825939, which concluded after `now`.
- **For the watch items:** the deployments for at-work's sha.

**README open point S23-3.** S-023's checks are locked at a6b0fbf4 and the README holds only S23-1 and S23-2. I cannot add it there. It can stand in the further spec's README, or the Orchestrator can rule that README open points may be added. Its words:

> - **S23-3.** Some listed entries are still not dated by a record these cases hold (the Critic's finding 1, reviews/S-023/_critic-checks.md). Items 1 to 6 were made exactly as listed (:71), and their list came from a count of failing tests, not an audit, so the sentence above ("A J4 case's read holds the record behind every listed entry's `due_at`") is not yet true of every case this runner runs.
>
>   By S-020:708 and AC1 to AC3, a build that does not guess cannot pass J4 on:
>   - S018-D3-J4-sd-2026-11-12-failure: it lacks 3a78b9a1 for ci-hold-36132341d06c and 3c9acc2a for question:P-003-baseline-proof.
>   - The eight ffbefc49 cases (sd-main, sd-main-pulls, sd-handover-real, -sample and -taken, sd-pr473-back-at-ready, sd-session-at-work, sd-session-done): they lack 50e6892c for ci-hold-821406df0efa, and 3a78b9a1 and 884ce48d, needed to tell it is newest.
>   - sd-2026-11-13, -11-17, -11-17-answered and -11-18-answered: their reads leave out the head's governance run, which had concluded success, so they list a hold card that was not open.
>
>   S-023's merge copies are not affected: their reads hold a successful head run, so the hold card is no entry. Completing these is a further spec's work (the stop rule, :145). Until then the Build gate reads J4's failures on these cases, and on the cases that take their records (ac62, d3-ac22, d3-ac57, d3-ac57b, AC24), as this known gap, not the build's fault.

## Open questions
1. Owner: A or B above.
2. Definer: for 11 November, add run 43242825939 marked altered to `in_progress`, or leave the run out with a note. The hold card stays listed either way.
3. Orchestrator: where S23-3 lives, given S-023's README is locked.
4. Definer: whether the new spec names the d2 excerpt cases (status/P-004 with no queue/; at-work's waiting run) as an open point or completes them. I recommend an open point only.
