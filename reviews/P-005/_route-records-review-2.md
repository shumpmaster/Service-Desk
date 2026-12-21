*Recorded verbatim by the Orchestrator from the Reviewer's return, round 2 of the route-into-main records (orch/P-005-route at f1877a54), brief docs/briefs/P-005-route-records-review.md. Kept apart (underscore) as a records round, not a verdict on a pull request.*

Verdict: PASS
Outcome: Both blocking findings from round 1 are cleared: on orch/P-005-route the joins check now warns for exactly the eight later joins L-0108 names, every new marker sits on a test that really runs its join, and what is left is minor or belongs to the merge itself, not these records.

**What I ran**
- Fetched origin and diffed 4811066c against origin/orch/P-005-route (f1877a54): 14 files, six commits (ef3f9de5, 12668046, 5b75de95, e238ef13, bd865f45, f1877a54).
- Read every join the new markers claim: S-020 J1, J2, J3, J7 (both lines, 710 and 711), J14 to J17; S-022 J1 and J2, plus S-022:131 "Covered by cases/ac8 and its six new cases". Read each test carrying a marker. Only after that did I read the Builder's return. It matches what I found on its own.
- Ran `node --test` on the nine test files the commits touch: 164 of 164 pass.
- Ran `GOV_BRANCH=item/P-005 bash governance/checks/check_all.sh . origin/main` on a detached worktree at f1877a54. The log is /tmp/claude-0/s/249873984055/scratchpad/route2-vs-main.txt, written into the scratchpad by shell redirection, not into the repository. I then removed the worktree (remove, then prune).
- Checked through the REST API that no pull request has orch/P-005-route as its head. I also checked which branches hold the answer records the new entries cite.

**What check_all.sh reports at f1877a54**
- Pass: surface_guard map and range (751e0690 exempt under L-0104), review_check lint, v3_checks scope, freeze, milestones and gates, all record checks, and charters.
- Warn only:
  - spec_check frozen: 1 finding (S-019), under L-0105.
  - spec_check facts: 21 findings (S-021 to S-024), under L-0105.
  - v3_checks joins: 8 findings, under L-0106. They are S-020 J8 (:712), J9 (:713), J10 (:714) and J12 (:716); S-021 J1, J2 and J3 (:48-50); and S-026 J1 (:45). That is exactly the list in L-0108.
- Fail, real: v3_checks trace, S-022:45 and S-023:62. These are the lettered-criteria fault the owner sent to the operating model (group 2). No record here can clear them, so the merge waits for that fix.
- Fail, artefacts I named before, because I ran the branch tip rather than the merge:
  - ledger_check append-only fails because main's later entries are not on the branch.
  - v3_checks sessions fails on 5 session files that exist only on main.
  - The main-first merge branch would clear both, and it still needs to be built.

**Round 1's blocking findings**
1. Cleared: the joins warn line hid built joins. Markers now cover the 11 built joins, and the joins check names only the 8 later ones (log lines 613-621).
2. Cleared: the joins line would have been removed too early.
   - governance/enforcement.toml:15-16 now says the frozen and facts lines go by the Orchestrator's own pull request after the merge.
   - It says the joins line stays until the later milestones' joins are built. Line 20 cites L-0106.
   - L-0106 (docs/LEDGER.md, the entry after L-0105) says the same, rules out removing the lines in the merge's own push, and matches the owner's "until they are built".

**The markers, one join at a time.** All are sound. The checker searches whole files, so each judgement is about the test the marker sits beside.
- **S-020/J1** (tests/desk/s020-joins.test.mjs, the "J1, J16" test). The real `readTimeline` runs on the locked session case plus made-up records, including a run the read did not get.
  - It checks J1's 27 fields in order, the kind set, the id form, J2's states and the JSON round trip.
  - It checks "no longer kept" with state `unknown`, and that the same records give the same list.
  - This matches S-020:551-553.
- **S-020/J2** (s018-states.test.mjs, "J2 runs"). It maps GitHub's values to the closed set, as the join's mapping says. The model-step states are covered under S-022/J2.
- **S-020/J3** (s020-joins "J3" and s020-page "J3"). It covers each field the screens draw, every mark, the order rules for an event with no time, ending at Now, and an icon by kind. All of the join's awkward cases are covered except "none of these: placed at the end of its piece of work". Not blocking.
- **S-020/J7** (s020-home "AC14, AC15"). It hands `{feed, state, since}` in the stopped, unknown, late and no-check cases; the up case is at :154 in the same file. It checks the banner's Chicago time and the minutes since. This matches "covers each state".
- **S-020/J14** (the file-head marker in s020-bell.test.mjs, beside the existing S-018/J14 marker). This is the whole last-look test file.
- **S-020/J15** (s020-page "AC49, J15" and s020-page-2 "J15"). It checks the exact object handed to At work now, and the read itself under the 30-request cap.
- **S-020/J16** (s020-joins and s020-sheets-2). It checks J16's field list, the role, the handover, the helpers and batch 1's keys.
- **S-020/J17** (s020-sheets-2 :105 and :120, and s020-sheets "AC13, J17"). It checks present, unreadable and missing, but only for the session records and T3, not every AC55 row. Not blocking: the full walk is the locked S-018/J17 acceptance test.
- **S-022/J1** (s020-joins "S-022 J1"). Real commits go through the real numbering and the real list.
  - It checks the numbers 3.1.x, then 5 and 6.
  - It checks that a phase gets a row only when an event is numbered in it, and that project-level rows come after the phases.
  - It checks that a later record with an earlier time moves the numbers after it.
  - Two awkward cases are left out: a gap among 1 to 4, and a host with rolled-up events. Not blocking.
- **S-022/J2** (s023-s022-round, the stall section, which runs the locked ac8 cases). It covers the restart, a session time that differs and the checks step. "Waiting on the owner is never stalled" and "an earlier-timed record is ignored" are not covered. The six cases S-022:131 names do not cover them either, so this is a gap in the plan, not the marker. Not blocking.

**L-0108.** Sound, with one wording fault.
- S-021's header says `milestones: M11` (specs/S-021.md:7), and nothing in src/ builds it at M7. Counting its joins as a later milestone's falls within the owner's "Merge at M7 (Recommended)", whose option text says some joins belong to later milestones.
  - Not blocking: the owner's question listed M8, the weekly count and the widget, and did not name M11.
- Line 710 is the action-button join. Taking the action from GitHub's own page is M8's done-when (docs/projects/P-005.md:74), so line 711 is the M7 join.
  - The checker matches a marker by id alone (v3_checks.py:1756), so one marker clears both J7s. Tracking M8's J7 by hand and having M8's plan number its joins apart is the only route open without editing the frozen plan.
- Not blocking: L-0108 calls line 711 "the built outside check". No outside check is built or chosen.
  - The live desk always hands `feed: null` (src/public/timeline.js:431), and src/notify has no heartbeat.
  - What is built is the desk's side of J7, including its "no check approved → unknown" case.
  - So the marker is honest, but the entry's words overstate.

**Other findings (none blocking)**
1. L-0107 cites decisions/questions/P-005-merge-rolls.md "on main", but that file is not on origin/main (57dd9aac). Of the branches on origin, only claude/chief-of-staff-p005-szu0n7 has it. It needs to reach main or the merge branch before item/P-005 merges.
   - P-005-route-to-main.md and P-005-s025-adding-commit.md are on main, so round 1's finding 8 is cleared for those two.
2. The joins warn now stays on main until M11 or later, and it covers the whole check. Until then, it would also hide missing join tests in any plan frozen later, M8's included. Joins need checking by hand on each merge meanwhile.
   - L-0106 names "a setting that excuses single joins" in the operating model as the way out. That fits naturally into the group 2 model change.
3. reviews/P-005/_route-records-review-1.md keeps round 1 verbatim under a header line saying who recorded it. Review lint passes.
4. Round 1's finding 9 (`spec: S-020`) is explained in L-0106. Cleared.
5. Checklist item on the pull request body: there is still no pull request for orch/P-005-route, so there is no "What this means for you" paragraph to check, and I record no finding for it. The records pull request (R3, with the owner's verdict) still needs to open with that paragraph.

**Open questions**
1. Should the operating model change for the two checker faults (group 2) also add a per-join excuse? Then the joins warn on main could go before M11.
2. Should L-0108's wording be corrected to "the desk's side of the outside check" in a later entry, so that M8's or the Build gate's case does not read an outside check as built?
3. Who carries P-005-merge-rolls.md onto main before the merge?
4. Who builds the main-first merge branch? The ledger and sessions failures above stay until it exists, and the trace failure until the model fix lands.

**Files**
- /home/user/Service-Desk/docs/briefs/P-005-route-records-review.md
- /tmp/claude-0/s/249873984055/scratchpad/route2-vs-main.txt
- /tmp/claude-0/s/249873984055/scratchpad/returns/builder-joins.md
- /home/user/Service-Desk/governance/enforcement.toml (on orch/P-005-route)
- /home/user/Service-Desk/docs/LEDGER.md (on orch/P-005-route, L-0106 to L-0108)
- /home/user/Service-Desk/tests/desk/s020-joins.test.mjs (on orch/P-005-route)
- /home/user/Service-Desk/specs/S-020.md (lines 551-553, 706-721)
- /home/user/Service-Desk/specs/S-022.md (lines 113-131)
- /home/user/Service-Desk/src/public/timeline.js (line 431)

I changed no repository file. The worktree /tmp/claude-0/s/249873984055/scratchpad/rv-route2 was created, used and removed. Nothing here came from memory, and there is nothing new to save.
