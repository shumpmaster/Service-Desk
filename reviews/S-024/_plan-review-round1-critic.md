Verdict: FAIL
Outcome: S-024 draft 1 carries the owner's "real runs" choice and layers safely on S-023's and S-020's runners, but it needs a draft 2 first: it tells the owner AC62 is the only locked expectation that changes when it is not, its missing-card history contradicts the form it cites, and one instruction to the Check author cannot be carried out as written.

**Brief checks, in summary**
1. **Completeness.** There are 25 files across items 1 to 7 (7+1+2+9+3+1+2), which matches the mechanism line. Each item I sampled matches what the locked cases hold:
   - sd-2026-11-13 holds `runs: []` and queue/ci-hold-36132341d06c.md (lines 421 and 1078). It already holds the adding commits of its other listed entries (:195, :268, :390, :394).
   - sd-handover-sample's entry has no `due_at` (:1100-1110).
   - session-batch1's handover is required at s020-d2-ac12-13-53-56-words.test.mjs:152-156.

   The guard against another list made from a count is item 10's ledger. It audits every `projects[]` read the runner hands any test, so short cases outside the list (the j1/j2 `read` cases, d3-ac57/57b through `records_from`) are caught as a stop, not passed. Accepted.
2. **The owner's choice.** It is carried: the four November cases are listed (11-13, 11-17, 11-17-answered, 11-18-answered), and AC62 moves `ci-hold-36132341d06c` from `expect_sent` to `expect_sent_not` with the other five entries kept (S020-AC62-five.json:60-103). One problem is in finding B1 below.
3. **The Definer's rulings.** Run 43242825939 altered to its state at `now`, the deployments of the runs past 30 days, AC3 per project and `reading` all keep S-020:708, :553, :710, :719 and S-023:59 as written. Problems with the d3-lib copy and with `reading` are in B3 and N1.
4. **Layering.** It holds.
   - s023-ledger.test.mjs reads its copies through paths under S-023/cases, which S-024 never maps. It reads the locked files through `readLocked`, which uses the `fs.readFileSync` captured when s023-supersede.mjs loads (:106-107).
   - Its loaders probe runs in a child process with S-023's redirect only (:190-207).
   - S-024 changes nothing under S-020/, so S-020's runner is untouched.
   - The run the Build gate reads is named (item 11).
5. **Meaning.** No criterion, screen, word or colour changes. The one exception concerns what the owner is told about expectations (B1).

**Blocking findings**

- **B1. "The one locked expectation S-024 changes" is not true.** Route: Definer.
  - Item 4 changes an existing locked entry: sd-handover-sample's `handover:session_01QBwHGLXS412hMNmKSFwwvb` gets `due_at` 2026-11-29T18:49:50Z added to its `fields` (locked at S018-D3-J4-sd-handover-sample.json:1100-1110). That is neither an added nor a moved entry.
  - So it breaks the preamble ("keeps `expect_waiting` … except where an item below adds or moves one entry", :41). It also contradicts item 2's "this is the one locked expectation S-024 changes" (:64), which the freeze card is to repeat to the owner.
  - The tightening itself follows S-023 AC1's handover rule (:51) and needs no new ruling. But the preamble and the freeze-card wording must name every kind of change: entries added (items 1, 3, 4), one entry tightened (item 4) and one moved (item 2). Otherwise the owner approves on a false summary.
- **B2. Item 5's `file_history` contradicts the form it cites and S-023's own facts.** Route: Definer.
  - Item 5 says it follows "the form S-023 item 2 fixed (S-023 README, 'The read case's additions')". That form is GitHub's `GET /repos/{o}/{r}/commits?sha=<main>&path=<path>`, every page, newest first (S-023/README.md:39).
  - Item 5 instead defines the content as `git log --first-parent`, and says 2a09981a, 7f62d93c and 51633938 "are every first-parent commit to change it". But S-023's facts give the same command's output as "2a09981a …, 7f62d93c …, 51633938 …, and so on" (S-023:133). GitHub's path list is also not limited to first-parent commits.
  - Draft 2 must settle which list the copies hold and check it with `gh api`. Either cut it to the three commits AC2 needs and say so, or hold GitHub's full list as the form says.
  - The earlier checks Critic made the same point as non-blocking for S-023's copy (reviews/S-023/_critic-checks.md:22). Here it is a stated fact that conflicts with another stated fact.
- **B3. Item 8's status/ bullet cannot be carried out as written.** Route: Definer.
  - `projectAt` builds a moment's `files` only from `DIRS = ['queue','questions','decisions','dispatch-log','specs','docs/projects','docs/gates','sessions']` (S-020/d3-lib.mjs:263, :276). status/ is not among them, so no status/*.toml is ever in a moment's tree, and "each status/*.toml waiting on a card whose file is not in the moment's tree" never applies.
  - Either drop the bullet and say missing cards are not listed at moments (today's behaviour), or say the copy adds status/ to `DIRS`. The second changes the moment's read beyond `commits` and must be named and its effect on d3-ac40b weighed.
  - Related: "differs from S-020's copy only there" should name exactly which lines change, as the S-020 and S-023 ledgers do for their copies.

**Non-blocking findings** (fix in draft 2 or carry to the Check author)

- **N1. Item 9: what a test does with `reading`.** Route: Definer. Item 9 adds an optional `reading` field but never says what a test does when a result carries it. Since every case is complete, say that any non-empty `reading` under S-024's runner fails the case. Otherwise a build could silently withhold a project's entries that no `expect_waiting` names.
- **N2. Item 11's loader list.** Route: Definer, then Check author.
  - The catch-all covers "the S-018 tests that read cases/d3-j6 and cases/d2" but not S-020's own tests that read cases/d2, such as s020-d2-ac9-14-16-54-home and s020-d2-j14-last-look, if they do.
  - d2-j13-addresses and s020-j13-addresses are listed as readers of "items 5 to 7's files", but they read from-d3 sd-2026-11-17-answered (item 1): d2-j13-addresses.test.mjs:151 and s020-j13-addresses.test.mjs:163.
  - The fs redirect covers every reader anyway; this is about the table and the ledger's search matching.
- **N3. Who gets the d3-lib copy.** Route: Definer. s020-lib.mjs, which is not a test file, imports `./d3-lib.mjs` (:82), so under item 8's hook scope it keeps S-020's copy while tests get S-024's: two module instances. This is harmless today (only `caseByName`), but item 8 should name it, or include s020-lib.mjs in the hook scope.
- **N4. Evidence for items 4 and 6.** Route: Definer.
  - The preamble requires GitHub's own object.
  - For 3c9acc2a the Facts cite `gh api` listing the file `added`.
  - For the merges ffbefc49 and 339f2c98 they cite only `git log`. Add the `gh api …/commits/<sha>` evidence that GitHub lists those files as `added`. A large merge's `files` may also be paged.
- **N5. New `altered` fields.** Route: Check author. sd-handover-sample, S018-D2-session-batch1, S018-D2-levels and sd-2026-11-12-failure have no `altered` field today, so items 3 to 6 create one. S-023's ledger treated "altered added to a case that had none" as an error (s023-ledger.test.mjs:46). S-024's ledger must allow it for these items only.
- **N6. Added runs and commits add events.** Route: Check author. A governance run added to the seven item 1 files and to item 3 is also a check event in J1's read (d2-j17-not-recorded.test.mjs:265-281 reads check events). The tests I read compare the reader with itself, but the "Risks" stop ("a test whose result changes for a reason other than a J4 due time or a hold card's listing") could fire on an event-count change. The Check author's before-and-after run should list event-list differences explicitly.
- **N7. Open point S23-3 does not exist yet.** Route: Chief of Staff. Item 11 closes "open point S23-3", but S-023/README.md:66-69 holds only S23-1 and S23-2; the earlier Critic's ask to add it was not carried out. S-024's README should say it is stating the point (from CA) and closing it, not closing an existing one.
- **N8. The record the brief named is missing.** Route: Chief of Staff. reviews/S-023/plan.md does not exist on main; only _plan-review-round1-critic.md and _plan-review-round2-critic.md are there. S-023:9 and :26 cite plan.md. This is not S-024's fault but should be fixed where S-023 is cited.

**Self-implication flag (D-050):** S-024 answers finding 1 of reviews/S-023/_critic-checks.md, which itself flagged the Critic's own S-023 plan review (round 2 PASS) for accepting a list made from a count. This review does not judge that earlier check; it relies on item 10's ledger as the guard.

**Limits:** I had Read, Grep and Glob only, so I checked no git or GitHub fact (shas, times, run conclusions, first-parent positions) and ran no test.

**Files read**
- /home/user/Service-Desk/docs/briefs/P-005-S-024-critic.md
- /home/user/Service-Desk/questions/P-005-s024-short-cases.md
- /home/user/Service-Desk/reviews/S-023/_critic-checks.md
- /home/user/Service-Desk/reviews/S-023/plan.md (not on main)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-024.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-023.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/_TEMPLATE.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-020.md (lines 553, 708, 710, 719 by search)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/docs/projects/P-005.md (:70-74, :139-141)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/tests/acceptance/S-023/{README.md, run.cjs, s023-supersede.mjs, s023-hooks.mjs, s023-ledger.test.mjs}
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/tests/acceptance/S-020/{d3-lib.mjs, s020-hooks.mjs, s020-lib.mjs, s020-d2-ac12-13-53-56-words.test.mjs, cases/ac62/S020-AC62-five.json, cases/ac40/S020-AC40-new-kinds.json}
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/tests/acceptance/S-018/{d3-ac42-hand-check.test.mjs, d2-j17-not-recorded.test.mjs (:250-330), cases/d3-j4/S018-D3-J4-sd-2026-11-13.json (parts), cases/d3-j4/S018-D3-J4-sd-2026-11-18-answered.json (parts), cases/d3-j4/S018-D3-J4-sd-handover-sample.json (parts), cases/d3-j6/S018-D3-J6-gate-hold.json, cases/j1/S018-J1-gate-card.json, cases/j2/S018-J2-model-step.json (parts)}
