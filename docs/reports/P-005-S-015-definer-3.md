# The Definer's return: S-015 revised for what E2 found, verbatim

*Recorded by the Orchestrator (session_01QBwHGLg3UL2FrFUkyGxtgH), 30 November 2026, word for word as returned. Brief: docs/briefs/P-005-S-015-definer-3.md. The commit, 2c6d9289 on build/definer/S-015-e2, was merged into item/P-005 at 78aa4b2b.*

Definer, S-015 revised for what E2 found. I made one commit, **2c6d9289**, on `build/definer/S-015-e2`. The branch was cut from item/P-005 at 3a9431d1, in the worktree /home/user/wt-definer-S015-e2. The commit is by `definer <definer@agents.invalid>`, with committer Claude <noreply@anthropic.com>, and has the trailers `Agent-Session: session_01QBwHGLg3UL2FrFUkyGxtgH/definer-S015-3` and `Spec: S-015`. Nothing was pushed or merged, and no model name was used. One file changed: /home/user/wt-definer-S015-e2/specs/S-015.md (32 insertions, 10 deletions).

Two things need you. First, the E2 result branch still fails the scope check if it is merged as it is (details under "Needed outside my surface"). Second, open question 12 sets no `who` for four kinds until the owner answers it.

## 1. Changed (one line per brief item)
1. **Review source.** J1's review source is now the verdict files, reviews/<PR>/<reviewer-id>.md. Each field comes from where E2's review row found it:
   - the verdict from the `Verdict:` line, which was the first line in every file E2 read;
   - `who` from the reviewer id in the file name, or for owner.md from its adding commit's author;
   - for an agent's verdict, the time is `recorded_at`, quoting E2: "when it was recorded … not when it was given";
   - for owner.md, the time is `occurred_at`;
   - `writer` is the Orchestrator for an agent's verdict, and `not recorded` for owner.md;
   - the piece of work comes from the PR number in the path, marked reconstructed.
   
   GitHub's pull-request reviews stay a second source, and each claim is cited. "The records" under Words used throughout now names reviews/ among the files, and GitHub's reviews "where any exist". J1's join test now samples a verdict file. AC13 reads no review object, so it is unchanged. The Facts list never cited F-rec-pr-review-fields-01; only J1 did, and that citation is kept for the second source.
2. **Who did the work.** J1 gains a "Who acted, and who wrote it" block. A GitHub who field (`user`, `actor`/`triggering_actor`, `merged_by`, the merge commit's author, a review's author) is never `who` where a record names an agent. The block sets `who`, `on_behalf_of` and `writer` per kind, quoting E2:
   - **Branch:** from commit authors with trailers.
   - **Commit:** from the author.
   - **Merge:** from the `Merged-By:` line. Proxy merges get `on_behalf_of` the owner, drawn "By proxy" (EventWeight README:10).
   - **Deploy:** the approver from the run's approvals.
   - **Proxy decisions:** `proxy: true` with the `Proxy:` line.
   - **Research:** the dispatch-log `role`.
   
   The record writer now covers a merge's `Merged-By:` line. The run re-run awkward case now defers to this rule. Four cases have only a GitHub who field: a pull request, a check, a merge with no `Merged-By:` line, and a deploy's dispatcher. These go to **open question 12**, with the design's place (EventWeight README:11, "by you") and the ruling's words (decisions/P-005/stop-4.md:10). It offers choices (a), (b) and (c), and none is taken.
3. **Owner answers.** Added open question 13 (E2 open question 6, steps before their spec had milestones: accepted once as a class, or put per event?). Added 14 (E2 open question 3, the 45 answers asked only in a session) and 15 (E2 open question 4, P-001-graduation filed under another name). Each names AC46's ruling record as where the answer goes.
4. **J11.** It now says E2 has run, gives its result path at 82711713 and the owner's "Accept with the note fixed (Recommended)" (decisions/questions/P-005-e2-run2.md:9), and says "E1 has not run." No rule of J11 changed. The "Experiments registered" line says the same.
5. **Areas touched.** Added docs/handover/experiments/P-005-E1-result.json and docs/handover/experiments/P-005-E2-result.md, with a note that these are the outputs J11 names.
6. **Anything else E2 makes wrong.** Corrected, each shown wrong by a record:
   - J1's commit "both dates with offset". GitHub's commit read gives UTC only (result :35, :66).
   - The join-up review row that said the E2 result "does not exist yet". It is now rated "Blocking until M6 is accepted (AC46)".
   - Known limit "not known until E2". It now quotes the "Counts: 119 cells; 83 carried, 20 reconstructed, 11 not recorded (7 of them the handover row, under ruling 4A), and 5 whose events have different marks" line and "none meets the stop rule".
   - Known limit "whether the read key gives every such move is E2's to show". It now says the timeline was read only by the Reviewer's plain reads, and that the key is still to be tried (result :83). This is not settled.
   - Added three facts from E2.
   
   No spec line is wrong because of disagreements 3 and 4, or the rest of the per-repository table (see Open questions).
7. **Plan review.** Added a line: revised after E2's result, citing docs/briefs/P-005-S-015-definer-3.md and naming each change. On meaning:
   - **AC3 changes:** the writer can now be the agent a `Merged-By:` line names, and a proxy's step shows the agent as who acted, with the owner as `on_behalf_of`.
   - **AC1** keeps its wording, but its "who" never takes a GitHub who field where a record names an agent.
   - No other criterion's meaning changed.

## 2. Why
These changes follow brief P-005-S-015-definer-3. E2 found that J1's review source was wrong (result :72) and that GitHub's who fields name the owner for the agents' work (:73). J11 makes a wrong source a revision of this spec.

## 3. Verified
- `v3_checks.py scope --base 3a9431d1` on my branch: "OK: every spec-scoped commit stays inside its spec's Areas touched".
- `surface_guard.py diff --range 3a9431d1..build/definer/S-015-e2 --branch build/definer/S-015-e2`: "OK: 1 commit(s) … checked".
- `v3_checks.py trace`, `joins` and `milestones`, and `spec_check.py status` and `facts --base 3a9431d1`: all OK.
- Scope simulation, done in a scratch worktree that I have since removed:
  - Before my change, E2's branch failed with "FAIL: 4 violation(s)".
  - Merging E2's branch as it is after my commit still fails with "FAIL: 4 violation(s)", because scope reads the spec as it stands at each E2 commit.
  - Rebasing E2's 4 commits onto 2c6d9289 gives "OK".
- Every E2 quote was checked against the result at 82711713, lines 34-84.

## 4. Undone
- I chose no answer to open questions 12 to 15.
- J1 sets no `who` for the open-question-12 cases.
- E2's step 3 key question was left open, as briefed.

## 5. Needed outside my surface
- **Landing E2's result.** Widening Areas touched does not clear the scope flag for E2's existing commits f7c112b3, 78431689, 6d274917 and 82711713. To land it on item/P-005 inside scope, either re-make or rebase those commits on top of this revision, or add a ledger entry with `extends_scope:` in the same range. That is the Orchestrator's or Builder's call.
- **Reviewer records.** The reviewer records I cite (reviewer-run2.md, reviewer-correction2.md) are still only on orch/P-005-E2-brief, and the spec says so.
- **Next steps.** A Critic plan review of this revision, then the open questions go to the owner.

## 6. Open questions
1. **Disagreement 3 (shallow clone hides times).** The desk reads GitHub's API, so no spec line is wrong. But AC40's "main-line commit" rule needs full history if the count script reads a clone. Should it become a Known limit?
2. **Disagreement 4.** status/P-001.toml says `closed`, `outcome = "re-scope"`, although P-001 graduated. The spec takes a project's phase from its status file (ProjectSummary, AC52 area), so the desk would show P-001 as closed. That is a records fix, not a spec fix. Does it go to the owner?
3. **Per-repository table.** These rows make no line wrong: retention not read, oldest runs kept, portfolio has no runs, statuses carry what runs miss. Whether the key reads statuses on the operating-model repository stays open, as briefed.
4. **Verdict line.** Two verdict files on main do not start with their verdict (reviews/469/reviewer.md has it on line 3; reviews/63/reviewer.md starts with prose). So J1 reads the verdict as the CI does, from the first line starting `Verdict:` (governance/checks/review_check.py:67-87), and not strictly from "the file's first line" as the brief worded it. Please confirm.
5. **Deploy's `who`.** J1 takes the approver from the run's approvals as the owner's own act (desk-deploy.yml:5-6). The dispatcher goes to open question 12. Should the Critic check that splitting the deploy's `who` this way is not itself an unsettled choice?
