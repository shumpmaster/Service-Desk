# Experiment P-005-E2, run 2 (build/builder/P-005-E2 at 78431689): the Reviewer's check, verbatim

*Recorded by the Orchestrator (session session_01QBwHGMCJ91mJezvW6zAsTf), 30 November 2026. A fresh Reviewer. Run 1's check is reviews/P-005-E2/reviewer-run1.md. The registration re-runs a failed result once; this was that run's check.*

Verdict: FAIL

Run 1's failed cell is fixed. The gate row's Milestones now marks the Launch gate `reconstructed` and keeps dor-4 `not recorded`, and both match the records. Every `not recorded` cell I checked matches. Of the five rows I drew, four match in every cell: stop, research, branch and deploy (waiting). The merge row's Who cell does not. Its mark (`carried`) and its value for #259 (`merged_by` shumpmaster) are right. But the cell also says a merge done by the asks-merge workflow "shows the same login", meaning shumpmaster, and disagreement 2 says "`merged_by` on asks-merge merges are all `shumpmaster`". The records show the opposite. In P-001's period, every merge with a `Merged-By:` line shows `github-actions[bot]`, both as `merged_by` and as the commit author. The registration says any difference fails the result. So I am failing it on this cell, even though the mark itself is right. Since the run is re-run only once, you or the owner may want to rule on how much this one wrong sentence should count (open question 1).

**How I picked the five.** I left out the handover row, because all its cells are `not recorded` and I check every one of those anyway. I shuffled the other 16 rows in table order with Python `random.Random(20261201).shuffle(rows)`. That seed differs from run 1's 20261130. The first five were deploy (waiting), stop, merge, branch and research. Records came from the local clones (Service-Desk origin/main at 789a3fa6, not shallow) and `gh api -X GET` only. Nothing was written. I did not read the builder's commit messages.

**Checked cells**

*Stop*
- Kind: matches. queue/P-001-stop-3.md and -stop-6.md both have `gate: stop`.
- State: matches. The dispatch log has `resubmit` for stop-3 and `re-scope` with result `closed/3/critic-triage` for stop-6.
- Who: matches. Both have `proxy:false`, and decisions/P-001/stop-6.md was added by 50b73d79, author shumpmaster.
- Time: matches. stop-6 was raised at 2026-10-06T18:51:54Z and decided at 21:31:02Z.
- Piece of work: matches (`item: P-001`).
- Milestones `not recorded`: matches.
  - stop-3 was decided on 2026-10-05. The first file of S-001 is fa5a9708, 2026-10-06T16:23Z.
  - The drafts fa5a9708, 6ec2ac63 and 3e45d6b8 contain no "milestone" at all. The word first appears in 3eaf6074 at 22:20:37Z, after stop-6 was decided at 21:31:02Z.

*Research (Q-001)*
- Kind: matches (`kind = "research"`).
- State: matches. The dispatch log has `done` at 12:24:12Z, the source check's verdict is PASS, and status/Q-001.toml has `state = "done"`.
- Who: matches. The dispatch log names the roles researcher and source-checker; the request commit 63506f97 is by chief-of-staff.
- Time: matches (created 01:17:50Z, done 12:24:12Z).
- Piece of work: matches. intake/requests/P-001.toml names Q-001 to Q-005 in its comment lines 3-4. The result says lines 2-4; that is close enough.
- Milestones `not recorded`: matches.
  - None of the request, memo, source check, research/Q-001.md, status, the six _control files or the dispatch-log lines has a milestone. The only hit in the _control files is the path "m1.1-first-sprint".
  - Q-016 does have `milestone = "Discovery-3"`.

*Merge*
- Kind: matches. #259 is `merged:true` with merge commit 8806dbab.
- State: matches.
- Time: matches. `merged_at` is 17:37:09Z, and the commit carries -05:00.
- Project: matches.
- Piece of work: matches. The builder commits in the merged range carry `Spec: S-001`.
- Milestones: matches (`Milestone: M3C` at body line 4).
- Who: **differs** (finding 1).

*Branch*
- Kind: matches.
  - PR #44's `head.ref` is `build/builder/m2-answering`; that ref is now deleted (404).
  - b9d4b26d's subject is "Land LA2", its second parent is 2d5ee345, and `branches/build/builder/la2` returns 404.
- State: matches.
- Who: matches. PR #44's commits b20eb560..6206ebd9 are by builder with `Agent-Session:` trailers, and `user` is shumpmaster.
- Time: matches. The first commit is at 12:14:42Z, and `created_at` is 12:36:38Z.
- Project: matches.
- Piece of work: matches. The commits carry `Spec: S-001`, and specs/S-001.md:4 has `design_id: P-001`.
- Milestones: matches. #44's title is "M2: ...". b9d4b26d is an ancestor of ac1af445 (#259's head), and #259's body has `Milestone: M3C`.

*Deploy (waiting)*
- Kind: matches. Run 41310651859 has job `production`, and desk-deploy.yml:99 has `environment: production`.
- State: matches. The job was created at 13:18:52Z and started at 13:26:59Z.
- Who: matches. The approvals record shows shumpmaster, `approved`, environment production, and desk-deploy.yml:5-6 has the comment the cell quotes.
- Time: matches (13:18:52Z and 13:26:59Z).
- Project: matches.
- Piece of work: matches. The run name contains "#259's merge".
- Milestones: matches (M3C via #259).

*Run 1's failed cell (gate, Milestones)*: now right.
- The Launch gate part is `reconstructed`: launch-gate-1-case.md:56 has "M3C, the go-live, comes with this ruling", and :61 says the milestones block is empty.
- P-001-m3c-launch-gate-2.md:4 and -3.md:4 have `Milestone: M3C`.
- The dor-4 part is `not recorded`: the card names only "stage 2", and it was decided on 2026-10-05T17:14:13Z, before S-001 existed.

**All `not recorded` cells and parts**
- Commit row, Milestones, 286532e4: matches. It is "Create dor-4.md", committer GitHub (made in the web editor). `commits/286532e4/pulls` returns no pull request, and it predates S-001.
- Commit row, Who, and gate row, Who ("writer `not recorded`"): matches. 286532e4's whole message is "Create dor-4.md", with no trailer.
- Gate row (dor-4) and gate (waiting), Milestones: matches. The card has only "stage 2", it was decided 10-05, and decisions/P-001/dor-4.md names no milestone.
- Decision row, dor-fail-1, Milestones: matches. The card has no milestone, and it was decided at 2026-10-04T01:12:58Z.
- Decision row, failure-5, Milestones: matches. The card has "spec: S-001" but no milestone. It was raised at 02:41:35Z and decided at 16:16:12Z, before fa5a9708 (16:23:16Z), and no ref holds an earlier specs/S-001.md.
- Research row and stop row, Milestones: matches (above).
- Card (waiting), Milestones: matches. The dor-fail-1 card has only stage 2. It was raised at 10-01T17:22:21Z (queue commit 91a1ea0f, 17:23:00Z) and decided on 10-04.
- Handover, all 7 cells: matches.
  - The first docs/handoff/ file is a53ccf28, 2026-11-02T12:06:41Z, after the graduation ruling of 2026-11-01.
  - P-005-s015-rulings.md:10, item (4), says a handover counts as "not recorded" until batch 1, and P-005-sort.md:1 says the same.
  - Both files are on origin/main and not on item/P-005; the result says so.

**Findings**
1. BLOCKING. The merge row's Who cell, and disagreement 2 (which relies on it), do not match the records.
   - The cell says: "a merge by the asks-merge workflow shows the same login, its real merger only in the message's `Merged-By:` line". Disagreement 2 says "`merged_by` on asks-merge merges are all `shumpmaster`".
   - The records: every merge commit on origin/main with a `Merged-By:` line made before 2026-11-01T14:00 is authored by `github-actions[bot]` (86 of 86, as `git log --grep='Merged-By:' --until=2026-11-01T14:00` shows). Across all time it is 109 by github-actions[bot] with `Merged-By: orchestrator` and 10 by shumpmaster with `Merged-By: chief-of-staff` (for example #402, #409).
   - GitHub's `merged_by` for #232, #233, #234, #467, #470 and #480 is `github-actions[bot]`.
   - asks-merge.yml:49 merges with `${{ github.token }}`.
   - The half about the real merger appearing only in `Merged-By:` holds. The login is wrong: these merges show the bot, not the owner. That matters to J1's who source.
   - The cell's mark and its #259 value are correct.
2. Note. The result opens with "What this means for you" right after its metadata header. There is no PR body in this check, so the PR-body rule in my launch instructions has nothing to apply to.
3. Note. In the research row, the cell cites intake/requests/P-001.toml "lines 2-4". The Q-ids are in comment lines 3-4. This is trivial.

**Open questions**
1. Finding 1 is a false side-claim inside a cell whose mark is right, and the run cannot be re-run again. Does it fail E2 as the registration's "a difference fails" reads, or does the owner accept a correction to disagreement 2? I applied the rule as written.
2. My launch instructions again cite docs/archive/OPERATING_MODEL_v2.5.1.md §12 and L-0112. docs/archive/ does not exist in /home/user/Service-Desk. I followed /home/user/Service-Desk/.claude/agents/reviewer.md and the registration instead. This is the same as run 1's open question 1.
