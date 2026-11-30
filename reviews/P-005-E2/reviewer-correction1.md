# Experiment P-005-E2, the owner's correction, pass 1 (6d274917): the Reviewer's check, verbatim

*Recorded by the Orchestrator (session session_01QBwHGMCJ91mJezvW6zAsTf), 30 November 2026. The error it finds came from the Chief of Staff's brief (docs/briefs/P-005-E2-builder-correction.md, step 1), which put the 10 proxy merges inside the asks-merge sentence; the Builder followed it. A second pass fixes the same note, which the owner's ruling ("Accept with the note fixed") still covers, since the note is not yet fixed.*

Verdict: FAIL

The correction stays in scope. No mark and no count changed, and the main fix is right: asks-merge merges show `github-actions[bot]`. But both corrected sentences have a parenthetical that lists the 10 `Merged-By: chief-of-staff` merges (#402, #409 and others) as if they were asks-merge workflow merges. They are not. They are the Chief of Staff's proxy merges, done under the owner's login with delegations L-0047 and L-0049. The asks-merge code only ever writes `Merged-By: orchestrator` and only ever commits as the bot. So the corrected text says asks-merge merges show the bot, then gives 10 examples that show `shumpmaster`. It misdescribes those 10, which is exactly what the brief said it must not do. The research row's citation is fixed, but line 24 still says "lines 2-4" for the same fact.

Scope of review: only `git -C /home/user/Service-Desk diff 78431689 6d274917`, which touches /home/user/Service-Desk/docs/handover/experiments/P-005-E2-result.md. Read only; no suites run.

**Check 1: what changed. Met, with one note.**
- The diff is one commit, 6d274917, by `builder`, with trailers `Agent-Session: session_01QBwHGMCJ91mJezvW6zAsTf/builder-E2-correction` and `Spec: S-015`. It changes 5 lines and removes 3.
- The four changes are:
  - one added provenance paragraph (new line 18);
  - the merge row's Who cell (the mark is still `carried`, and the #259 value `merged_by` `shumpmaster` is unchanged);
  - the research row's "lines 2-4" changed to "lines 3-4";
  - disagreement 2.
- The Counts line and every mark are untouched.
- Note: the ruling's reading (decisions/questions/P-005-e2-run2.md on claude/chief-of-staff-p005-yykvsd, "Read by the Chief of Staff as") says "…and nothing else". The research-citation fix (run 2's note 3) and the provenance line go a little beyond that wording, though this check's brief lists them as expected. See open question 1.

**Check 2: do the corrected statements match the records? Not fully. BLOCKING.**
- The corrected merge-row text says: "a merge by the asks-merge workflow shows `github-actions[bot]` as `merged_by` and as the merge commit's author, its real merger only in the message's `Merged-By:` line (109 with `Merged-By: orchestrator`; 10 by the owner's login with `Merged-By: chief-of-staff`, for example #402, #409)". Disagreement 2 repeats the same parenthetical under "Merges by the asks-merge workflow show `github-actions[bot]`…".
- What the records show:
  - **Counts.** `git log 789a3fa6 --grep='Merged-By:'` gives 109 merges by `github-actions[bot]`, all `Merged-By: orchestrator`, and 10 by `shumpmaster`, all `Merged-By: chief-of-staff`. On today's origin/main the bot count is 110, because #483 (1ff7837f) merged after 789a3fa6. The text's 109 is right for the main it says it read.
  - **#402 and #409 via `gh api -X GET repos/shumpmaster/Service-Desk/pulls/{n}`.** #402 has `merged_by=shumpmaster` (merge commit 5f11d92f) and #409 has `merged_by=shumpmaster` (a879a489). For comparison, #483 shows `merged_by=github-actions[bot]`.
  - **The 10 commits.** Their author is `shumpmaster`, committer `GitHub`. Their messages read "Merged by the Chief of Staff as the owner's proxy: done at the owner's request…" with `Delegation: L-0047` or `L-0049`. Examples: 5a2631d0 (#366), b83dc0b4 (#367), 1b2b2e7a (#372), 2e68a77e (#373), 529e400e (#374), f2a48fc9 (#399), 5f11d92f (#402), 815ae58b (#405).
  - **The asks-merge code.** governance/checks/asks_merge.py:48 writes only `Merged-By: orchestrator`. Its `merged_by_problems` (lines 372-381) flags any `Merged-By:` merge whose author is not the bot ("only the asks-merge workflow merges under the delegation") or whose trailer is not `orchestrator`. .github/workflows/asks-merge.yml:49 runs with `${{ github.token }}`.
- So the 10 are not asks-merge merges. Putting them in the asks-merge sentence contradicts its own claim that such merges show the bot.
- What the 10 actually show supports the original point of disagreement 2. On those merges, GitHub's `merged_by` names the owner's login for an agent's merge, and the agent appears only in `Merged-By:`.
- The source of the error: run 2's finding 1 said "Across all time it is 109 by github-actions[bot] … and 10 by shumpmaster with `Merged-By: chief-of-staff`". It did not call the 10 asks-merge merges. The correction placed that figure inside the asks-merge sentence.
- Suggested fix, for the owner or Orchestrator to direct; the wording is the Builder's:
  - Limit the asks-merge sentence to the 109 `Merged-By: orchestrator` merges.
  - Describe the 10 separately, as the Chief of Staff's proxy merges (`Merged-By: chief-of-staff`, `Delegation: L-0047`/`L-0049`). For those, `merged_by` and the commit author are `shumpmaster`, as for #259.
  - The corrected sentence also drops `merged_by` from the list of who-fields that name the owner's login. With the proxy merges as the example, `merged_by` belongs back in that list.

**Check 3: should line 24's other "lines 2-4" match? Yes. Minor.**
- intake/requests/P-001.toml on origin/main:
  - line 1 is `kind = "project"`;
  - line 2 is a comment describing the desk, with no Q-ids;
  - lines 3-4 name "Q-001, Q-002, Q-004 and Q-005".
- In 6d274917, line 24 ("How the rule picked it", step 4) still says "named in intake/requests/P-001.toml lines 2-4", while line 43 (the research row) now says "lines 3-4". The document cites the same fact two ways, and the provenance line says only the research row was changed. Line 24 should say "lines 3-4" too. On its own this would be a note, but it can be fixed in the same pass as check 2's finding.

**Other notes (not blocking)**
- The metadata line "checked by: … run 2 not yet" (line 6) is now stale, since run 2 was checked (FAIL) and then accepted with a correction. It is outside this correction's scope, so it is left for the Orchestrator.
- PR-body rule: no pull request exists for build/builder/P-005-E2 (`gh api -X GET 'repos/shumpmaster/Service-Desk/pulls?state=all&head=shumpmaster:build/builder/P-005-E2'` returns none), so there is no PR body to check. The result file itself opens with "What this means for you" (line 9).

**Open questions**
1. Does the ruling's "and nothing else" allow the research-citation fix and the provenance line? I did not count them against the correction: they are trivial and accurate, and the brief expected them. If they are allowed, should line 24's matching citation be included too?
2. The ruling allows no further re-run. Is a second correction pass on this one parenthetical, plus line 24, covered by the existing ruling ("Accept with the note fixed"), or does it need the owner?
3. My launch instructions again cite docs/archive/OPERATING_MODEL_v2.5.1.md §12 and L-0112. /home/user/Service-Desk/docs/archive does not exist, so I followed /home/user/Service-Desk/AGENTS.md, .claude/agents/reviewer.md and the brief. This is the same issue as runs 1 and 2.
