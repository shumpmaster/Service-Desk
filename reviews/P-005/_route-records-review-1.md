*Recorded verbatim by the Orchestrator from the Reviewer's return, round 1 of the route-into-main records (orch/P-005-route at 4811066c), brief docs/briefs/P-005-route-records-review.md. Kept apart (underscore) as a records round, not a verdict on a pull request.*

Verdict: FAIL
Outcome: The widening, the exemption and the rename do what the owner ruled, but the joins warn line hides 13 missing join tests the ruling did not excuse, and removing it right after the merge would turn main red again.

**What I ran**
- I fetched origin and diffed origin/item/P-005 (3e1d743d) against origin/orch/P-005-route (4811066c) with rename detection. The diff touches six files: docs/LEDGER.md, docs/DIGEST.md, digest/p-005.md, governance/SURFACES.md, governance/enforcement.toml and the census rename.
- I read the owner's record, decisions/questions/P-005-route-to-main.md on origin/claude/chief-of-staff-p005-szu0n7. In it, group 4 reads "the later milestones' joins marked as theirs so the joins check warns for them until they are built".
- I made a detached worktree at orch/P-005-route and ran `GOV_BRANCH=item/P-005 bash governance/checks/check_all.sh . origin/main` there. The log is at /tmp/claude-0/s/249873984055/scratchpad/route-vs-main.txt, which I wrote by shell redirection into the scratchpad, not the repository. I then removed the worktree (`git worktree remove`, then `prune`).
- I read the code that decides warn mode and the three checks: governance/checks/govlib.py:1295-1372, spec_check.py:144-174 and 405-420, v3_checks.py:1742-1760, check_all.sh:157.

**What check_all.sh reports now**
- Passing now: surface_guard diff --range (751e0690 skipped as exempt under L-0104), review_check lint, v3_checks scope (extended by L-0103), and record_checks merges.
- Warning only, under L-0105:
  - spec_check frozen: 1 finding, S-019.
  - spec_check facts: 21 findings (S-021:58-66, S-022:141, 164, 167, 168, S-023:118, 119, 128, 137, S-024:303, 317, 322, 323).
  - v3_checks joins: 19 findings.
- Still failing, and real: v3_checks trace, S-022:45 and S-023:62. This is the lettered-criteria fault. The owner's group 2 answer sends it to a fix in the operating model, so no record here clears it. The merge into main cannot pass until that fix reaches the desk.
- Still failing, but an artefact (from the way I ran it, not real):
  - ledger_check append-only. This is the same artefact I named before: the branch tip lacks main's later entries. A real merge needs main's ledger first, and `git merge-tree` still conflicts in docs/LEDGER.md, docs/DIGEST.md and digest/project.md. No main-first merge branch exists yet.
  - v3_checks sessions, 5 findings. This one is new, and it comes from running the branch tip instead of a merge. The five sessions/chief-of-staff/*.jsonl files were added on main after the fork, so the tip reads as having "removed" them. A real merge carries them, so this would not appear.

**Findings**
1. **Blocking.** governance/enforcement.toml:19 (`"v3_checks.joins" = { mode = "warn", ledger = "L-0105" }`) hides more than the ruling allows.
   - The ruling excuses only later milestones' joins. L-0105 (docs/LEDGER.md:1408) names them: S-020 J8, J9, J10, J12, M8's J7, and S-026 J1.
   - The warn covers the whole check, because govlib.py:1295-1356 has no per-join setting. On the branch it hides 13 joins that are already built and have no marked test: S-020 J1, J2, J3, the other J7 (S-020:710/711), J14, J15, J16 and J17; S-021 J1, J2 and J3; S-022 J1 and J2.
   - L-0105 itself says those joins get their markers before the merge, "the Reviewer checks that on the merge branch". They have not: all 19 still show as WARN.
2. **Blocking.** "Removed by the first change on main after that merge" (enforcement.toml:15, LEDGER.md:1408) is unsound for the joins line, and contradicts the ruling.
   - The joins check runs with no base: it reads every frozen spec in the whole tree (check_all.sh:157; v3_checks.py:1742-1760).
   - So the change that removes the line would itself fail, on at least the 6 unbuilt joins. Main would go red, and the loop starts no sessions while main is red.
   - The ruling says the warn lasts "until they are built". The joins line needs that end condition instead, kept apart from the other two lines. L-0105's `expires: never` (LEDGER.md:1406) also does not match a temporary setting, though no check reads `expires` for warn mode.
3. **Not blocking.** For the frozen and facts lines, the plan to remove them after the merge is sound, and is the best reading available within the checks as they stand.
   - Both checks look only at the range since the base: frozen compares HEAD with the base's version (spec_check.py:155-159), and facts checks only specs frozen since the base (:405-420).
   - Warn mode is read from the checked tree's own enforcement.toml. Nothing else can scope a warn to one range, and the checks ignore a ledger `expires`.
   - One condition: the removal must land as its own push or pull request after the merge. If it shares a push with the merge, the push run's range still holds every item commit.
   - Nothing assigns who removes the lines. L-0105's licenses_next names the change but no role.
4. **Not blocking.** The facts and frozen warns hide only what the ruling covers.
   - Frozen hides only S-019.
   - Facts hides exactly the 21 findings in S-021 to S-024, five of which have nothing to cite.
   - Both match group 3 and L-0105's naming of S-019 and S-021 to S-024. No other finding is hidden in this range.
5. **Not blocking.** L-0103's extends_scope (docs/LEDGER.md:1380) is exactly the nine src/lib files from my merge-readiness return, plus their nine src/public/lib copies. All 18 files exist. The copies are licensed by L-0101 (1) and group 1. The scope check now passes and lists L-0103.
6. **Not blocking.** The exempt line (governance/SURFACES.md:330) names only 751e0690238b334add2ddadf9efeb52d371f4276 with L-0104.
   - That full hash is a real commit on the branch. It touches only docs/LEDGER.md, docs/DIGEST.md and digest/p-005.md, under the chief-of-staff identity.
   - L-0104 exists. The guard reads the line ("751e0690238b: exempt (L-0104) — skipped").
7. **Not blocking.** The rename reviews/S-018/census.md → _census-round5.md has 100% similarity, so no content changed.
   - Leftover: specs/_S-018-census.md:6 still names reviews/S-018/census.md. The commit message gives this to the Definer.
8. **Not blocking.** The owner's records that the new entries cite are not on this branch or on item/P-005.
   - decisions/questions/P-005-route-to-main.md (cited by L-0103 to L-0105) is only on claude/chief-of-staff-p005-szu0n7.
   - decisions/questions/P-005-s025-adding-commit.md (cited by L-0102, which predates this branch) is also absent.
   - Both should reach item/P-005 before the merge.
9. **Not blocking.** L-0104 and L-0105 carry `spec: S-020`. L-0105 concerns S-019, S-021 to S-024 and S-026. The checks accept it, but it misfiles the entry.

**§12 checklist items**
- Changes stay inside each author's surface: yes (range guard OK).
- Trailers and identity: Agent-Session is present on all three commits.
- Frozen specs untouched: the diff changes no spec.
- Ledger only appended to: yes, L-0103 to L-0105 are added at the end of docs/LEDGER.md.
- Digest regenerated: the digest check is OK.
- PR body: no pull request exists for orch/P-005-route. I listed the repository's pulls through the REST API and none has this branch as its head. So there is no "What this means for you" paragraph to check, and I record no finding for it. The records pull request the owner's record calls for, R3 with the owner's verdict links, has not been opened.

**Open questions**
1. Should L-0105 be split, so the joins line keeps its own end condition (the later joins built, or the operating model gaining a setting that excuses single joins)? Or should the 13 built joins get their markers first and the joins line then stay until M8? Either way, the owner's word "until they are built" has to be what the record says.
2. Who marks the 13 built joins? tests/desk/** belongs to the Builder and tests/acceptance/** to the Check author. Has that been dispatched?
3. The merge waits on the trace fault's fix in the operating model (group 2). Does the owner know "Merge at M7" depends on that model change landing first?
4. Who prepares the main-first merge branch, so the ledger and digest conflicts are resolved before the owner merges by hand?

**Files**
- /home/user/Service-Desk/docs/briefs/P-005-route-records-review.md
- /tmp/claude-0/s/249873984055/scratchpad/route-vs-main.txt
- /home/user/Service-Desk/governance/enforcement.toml (on orch/P-005-route, lines 15-19)
- /home/user/Service-Desk/docs/LEDGER.md (on orch/P-005-route, lines 1371-1412)
- /home/user/Service-Desk/governance/SURFACES.md (on orch/P-005-route, line 330)
- /home/user/Service-Desk/governance/checks/govlib.py
- /home/user/Service-Desk/governance/checks/v3_checks.py
- /home/user/Service-Desk/governance/checks/spec_check.py
- /home/user/Service-Desk/governance/checks/check_all.sh

I changed no repository file. My worktree at /tmp/claude-0/s/249873984055/scratchpad/rv-route was removed, and the untracked docs/briefs files in /home/user/Service-Desk were there before me. Nothing here came from memory, and there is nothing new to save.
