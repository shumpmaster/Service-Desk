# Experiment P-005-E2, run 1 (build/builder/P-005-E2 at f7c112b3): the Reviewer's check, verbatim

*Recorded by the Orchestrator (session session_01QBwHGMCJ91mJezvW6zAsTf), 30 November 2026, as the registration's "Checks on the run" asks. A difference fails the result, which is re-run once.*

Verdict: FAIL

The Builder picked the right item, and its review-source claim is correct. Every `carried` and `reconstructed` cell I checked in the five rows I drew matched the records. One `not recorded` cell does not: the gate row's Milestones. That row covers P-001's Launch gate as well as its dor-4 card, and the Launch gate's records do name its milestone, M3C. The registration says any difference fails the result, so E2 has to be re-run once. That one cell needs correcting (to `reconstructed`), and it then drops off the list of fields put to the owner. I also used plain GitHub API reads to get at records the Builder said no read method could reach (deploy approvals, deployments, pull-request timelines, commit-status creators). That changes none of the cells I checked, but it does weaken the Builder's "not read here" caveats.

**How I picked the five.** I excluded the handover row, because all its cells are `not recorded` and I check every one of those anyway. I shuffled the other 16 rows in table order with Python `random.Random(20261130).shuffle(rows)` and took the first five: gate, check, decision, deploy, pull request (waiting). GitHub records were read with `gh api -X GET` only; nothing was written anywhere.

**Item selection: confirmed.**
- The project-kind status files on origin/main (99631370) are P-001, P-003, P-004 and P-005.
- P-003 finished most recently (Launch ruling A, 2026-11-23). It has no research item: research/P-003-sizing-findings.md is its only research file, there is no Q-* request for it, and docs/projects/P-003.md says "not outside research".
- P-001 (graduation ruling "proceed") has all five kinds.

**Review-source claim: confirmed.**
- S-015 line 156 gives the review source as "the pull request's reviews".
- GitHub returns 0 reviews for #259 and #44, and 0 for 8 more PRs drawn from the 111 numbered reviews/ folders (seed 7): #211, #444, #246, #320, #5, #222, #205, #204.
- reviews/259/reviewer.md, design-reviewer.md and owner.md each open with `Verdict: PASS`.

**Gate row**
- Kind, carried: matches. queue/P-001-dor-4.md (commit f14c7931) has `gate: dor`, and docs/gates/P-001/launch-gate-1-case.md exists.
- State, carried: matches. The dispatch log has the card entry at 17:10:32Z, then a decision with word `build` and result `ready/3/definer`.
- Who, carried: matches. The decision entry has `proxy:false`; 286532e4 was written by shumpmaster.
- Time, carried: matches (17:10:32Z, 17:14:13Z).
- Project, carried: matches.
- Piece of work, carried: matches (`item: P-001`).
- Milestones, `not recorded`: **differs.** The cell's reason only covers the dor card. The Launch gate case, line 56, says "M3C, the go-live, comes with this ruling". The launch-gate questions carry `Milestone: M3C` (P-001-m3c-launch-gate-2 line 4, -3 line 4).

**Check row**
- Run 41225396434 (governance) and 41225396375 (desk-build): head ac1af445, conclusion success, actor and triggering actor shumpmaster, created 17:37:02Z.
- Statuses on ac1af445: owner-verdict `error` at 17:41:09Z, owner-questions `pending` at 17:41:10Z.
- Piece of work: PR #259's commits carry `Spec: S-001`. Milestones: the #259 body has `Milestone: M3C`.
- All cells match.

**Decision row**
- dor-fail-1: `gate: dor-fail`; the dispatch log has `resubmit`, `proxy:true`, from 2026-10-01T17:22:21Z to 2026-10-04T01:12:58Z; f63fee20 is by chief-of-staff with a `Proxy:` line.
- failure-5: `gate: failure`; `retry`; d7b3f96c is by shumpmaster.
- The question: 026e607c, then answer b9427ce5 at 16:53:39+00:00 with `Ruling: A` and `Milestone: M3C`.
- All cells match the records.

**Deploy row**
- Run 41310651859: workflow_dispatch, actor shumpmaster, run name has "#259's merge".
- Job production: success, created 13:18:52Z, started 13:26:59Z, completed 13:27:51Z.
- desk-deploy.yml: line 99 has `environment: production`, and lines 5-6 carry the comment quoted.
- All cells match.

**Pull request (waiting) row**
- #259: created 17:19:33Z, draft false, merged and closed 17:37:09Z.
- The body asks for "your verdict file now". Commits carry `Spec: S-001`; the body has `Milestone: M3C`.
- The timeline has no ready_for_review or convert_to_draft event, so `created_at` is the right start of the wait.
- All cells match.

**The other `not recorded` cells**
- Research, Milestones: confirmed. No Q-001 file (request, memo, source check, status, control files) and no dispatch-log line has a milestone. Q-016 does have `milestone = "Discovery-3"`.
- Card (waiting), Milestones: confirmed. The dor-fail-1 card only says stage 2, and it was decided on 2026-10-04, before specs/S-001.md was added (3eaf6074, 2026-10-06).
- Gate (waiting), Milestones (dor-4 only): confirmed. The card only says stage 2, and it was decided on 2026-10-05, before S-001 was added.
- Handover, all 7 cells: confirmed. The first docs/handoff/ file is a53ccf28 on 2026-11-02, after the graduation (2026-11-01). Ruling 4A and P-005-sort say "not recorded" until batch 1.

**Findings**
1. BLOCKING. The gate row's Milestones cell is marked `not recorded`, but the records support `reconstructed`:
   - docs/gates/P-001/launch-gate-1-case.md:56 on origin/main names M3C.
   - decisions/questions/P-001-m3c-launch-gate-2.md:4 and -3.md:4 have `Milestone: M3C`.
   - Line 61 of the same case file says its milestones block is empty; that is what the record change would fix.
   - The cell's justification ("a `dor` card names no milestone") skips the Launch gate the row itself cites.
2. Note. The decision row's Milestones cell is marked `reconstructed`, yet its own text says dor-fail-1 has none at all. And S-001:15 lists all twelve milestones without saying which one failure-5 held up. For dor-fail-1 the summary mark does not fit; the not-recorded case reaches the owner only through the card (waiting) row.
3. Note. The "not read here" caveats hold only for the Builder's tools; plain GET reads reach these records:
   - `actions/runs/41310651859/approvals` returns shumpmaster, `approved`, environment production.
   - `deployments?sha=8806dbab` returns 7473552170 (environment production, 13:18:53Z).
   - `issues/259/timeline` reads.
   - `commits/ac1af445/statuses` gives the creator `github-actions[bot]`. This is why the check row's "creator not in the combined-status read" is literally true but incomplete.
   - So the deploy (waiting) row's Who (not in my sample) could be `carried` from the approvals record rather than reconstructed from a comment in the workflow file.
4. Note. The result cites decisions/questions/P-005-s015-rulings.md and P-005-sort.md, but they are on origin/main, not on item/P-005 or the build branch.
5. Note. The result opens with "What this means for you" right after its metadata header. Not a finding.
6. Note. The commit message is the Builder's summary of its own work, which my role file says I must not see. It appeared in `git show --stat`, and I judged nothing from it.

**Open questions**
1. My launch instructions point to docs/archive/OPERATING_MODEL_v2.5.1.md §12 and L-0112. Neither exists in Service-Desk; reviews/474/reviewer.md:115 raised the same thing. I followed /home/user/Service-Desk/.claude/agents/reviewer.md and the registration instead. Should the brief stop citing them?
2. Should the re-run also mark the deploy (waiting) Who from the approvals record, and drop the "no read method" caveats? Or are those meant to wait for the desk's key, as the registration says?
3. Should a row that covers several events (decision, gate) get one mark per event when the events differ?
