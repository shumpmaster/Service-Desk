# Brief: the Definer writes S-017 draft 3, from round 2's findings AA to AE

*Written by the Chief of Staff for the Orchestrator's dispatch (session_01QBwHGJTEVEMPRRr7Q4zaEP), 1 December 2026. The record of what the Definer was told (docs/briefs/README.md). Follows docs/briefs/P-005-S-017-definer-2.md.*

spec: specs/S-017.md (draft 3)   surface owner: definer   budget: one session
Branch: `build/definer/S-017-d3`, from `orch/P-005-S017-d2` (tip aea4f95b, which holds draft 2 and its round 2 review; local, not pushed), in a worktree of your own (`git worktree add /home/user/wt-definer-S017-d3 -b build/definer/S-017-d3 orch/P-005-S017-d2`). Commit as `definer <definer@agents.invalid>` (`GIT_COMMITTER_NAME=Claude GIT_COMMITTER_EMAIL=noreply@anthropic.com git -c user.name=definer -c user.email=definer@agents.invalid commit`), with the trailer paragraph `Agent-Session: session_01QBwHGJTEVEMPRRr7Q4zaEP/definer-S017-3`, `Spec: S-017` and `Outcome:`. No model names anywhere. Do not push, merge or touch another branch.
Locked checks (read-only): none yet.   In scope: specs/S-017.md only.   Out of scope: everything else.
Return: the six-part contract, then one line for each of AA to AE saying what you did and where (S-017 line numbers), then the counts of item 2.

## Why
Draft 2 failed plan review round 2 on one blocking finding (AA) with four more (AB to AE): reviews/S-017/plan.md in your worktree (round 1 is _plan-review-round1.md). Read the findings in full there; where this brief and the review differ, the review's words govern. **S-017 now has two failed rounds. A third stops it** and goes to the owner as a stop card (AGENTS.md, plan stop rule). Every failure so far, in S-016 and S-017, has been the same fault: a record the design draws that J1 reads too narrowly or drops. So this draft must look for the whole class, not only the files the review named.

## What draft 3 must do
1. **AA, and its class.** Decide, as AA's fix offers, whether each headed part with its own column-0 verdict line is a round (as J1 already splits `## Round <k>` for (iv), (ix)(a) and (ix)(b)), or whether a file whose parts carry different rounds goes to open question 24 with the reason. If the design or a ruling settles it, follow that; if not, choose the reading that drops no verdict the design draws, and say why. Add a several-part file holding PASS then FAIL to (ix)(h)'s test.
2. **The sweep (the whole class).** Before you return, count the column-0 verdict lines in every file any J1 source reads, on main (/home/user/Service-Desk) and on your branch, not only under (ix)(h). List every file with more than one, and say for each how draft 3 places every verdict in it. Recount :117, :118, :119, :131, :132, questions 23 and 24, and "Review rounds J1 (ix)(h) places".
3. **AB.** Correct :118 and :119's "Main:" text and counts (17 and 9, with the nine `third-fail` pairs the review lists), and (iv)'s sentence on "2026-10.jsonl:180, :184, :188".
4. **AC.** In open question 24, give both causes for the 14 rounds: the 6 whose verdict line carries words after the verdict, and the 8 whose clean verdict line is spoiled only by a later line quoting the marker mid-line. Say what each choice does to each, and where the 6 failed spec rounds among the 8 sit with respect to question 23.
5. **AD.** State that a headed round naming neither class is (vii)'s, so (ix)(h) and What-changed line :43 agree; keep one test heading per excluding word.
6. **AE.** In open question 24, say plainly why AC1 does not already draw the 88 rounds (the spec itself is unknown, not only its piece of work), so (i) and (iii) differ visibly.
7. **"What changed from draft 2"**, one line per change, each saying whether a criterion's meaning changed. **Plan review section**: "Round 1 FAIL (R, S, T); round 2 FAIL (AA); draft 3 answers AA to AE."

## Must not
Choose for the owner where a ruling or the design does not settle a point; add recommendations (the Chief of Staff adds those). Change any file but specs/S-017.md. Read a record's free prose to decide who acted.

## Paths
S-017, its reviews and the registrations: your worktree. The design, dispatch log, reviews and decisions on main: /home/user/Service-Desk.

## Addition, sent after the Definer's first return (cd3d7017), before any review
*Added by the Chief of Staff, 1 December 2026, about 04:10.* The Definer's return listed, as an open question, files holding more than one verdict line in two other connected projects (Personal-Org-Operating-Model 11, Model-Lab 33, with two Model-Lab source checks quoting the marker mid-line). J1 reads every connected project's records (S-017's "The records", :91), so these are in scope: a third failed round on them would stop S-017. Extend item 2's sweep to every connected project (/home/user/Model-Lab, /home/user/Personal-Org-Operating-Model, /home/user/portfolio, each at its origin/main), place every verdict in each such file by draft 3's rules, and say where a rule meets a form it was not written for (for example a plan.md holding several rounds under (ii), or a joint review of two specs in one file). Where neither the design nor a ruling settles a case, put it in an open question without choosing. Commit on the same branch; give the new counts per project.
