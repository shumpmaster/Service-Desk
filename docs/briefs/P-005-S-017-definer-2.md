# Brief: the Definer writes S-017 draft 2, from round 1's findings R to Z

*Written by the Chief of Staff for the Orchestrator's dispatch (session_01QBwHGJTEVEMPRRr7Q4zaEP), 1 December 2026. The record of what the Definer was told (docs/briefs/README.md). Follows docs/briefs/P-005-S-017-definer.md.*

spec: specs/S-017.md (draft 2)   surface owner: definer   budget: one session
Branch: `build/definer/S-017-d2`, from `origin/item/P-005` (tip 084f8ff1, which holds S-017 draft 1 and its round 1 review), in a worktree of your own (`git worktree add /home/user/wt-definer-S017-d2 -b build/definer/S-017-d2 origin/item/P-005`). Commit as `definer <definer@agents.invalid>` (`GIT_COMMITTER_NAME=Claude GIT_COMMITTER_EMAIL=noreply@anthropic.com git -c user.name=definer -c user.email=definer@agents.invalid commit`), with the trailer paragraph `Agent-Session: session_01QBwHGJTEVEMPRRr7Q4zaEP/definer-S017-2` and `Spec: S-017`. No model names anywhere. Do not push, merge or touch another branch.
Locked checks (read-only): none yet; S-017 is a draft for plan review.   In scope: specs/S-017.md; experiments/P-005-E2.md line 3 only (finding Z).   Out of scope: everything else.
Return: the six-part contract, then one line for each of round 1's R to Z saying what you did and where (S-017 line numbers), then the counts of item 4 below.

## Why
S-017 draft 1 failed its first plan review on three blocking findings (R, S, T) with six more (U to Z): reviews/S-017/plan.md in your worktree. Read the findings in full there; this brief does not restate them, and where it and the review differ, the review's words govern. S-017 has one failed round; a third stops it (AGENTS.md, plan stop rule).

The owner's rulings are now all on main (/home/user/Service-Desk): decisions/P-005/stop-8.md ("re-specify (Recommended)") and decisions/questions/P-005-s016-choices.md ("All as recommended (Recommended)"), both merged in #489 and #490. The design is frozen (mockup v56, library 71); every card keeps the black box decoded in plain English.

## What draft 2 must do
1. **R, from the design's side.** A review round's place in J1 is decided by what the round reviews (a spec's plan, a build) as its own file says, never by the folder it sits in. Take the plan-review, Critic plan-review and build/stage-review rounds out of question 22's groups (a) and (b), as R's fix says. Give the passing rounds the design's rows (:117, :118, :131, :132); send the failed rounds with no outcome line to question 23, restated. Where a round names the spec it reviews only in prose (R's M3B case), the row is drawn and the record lacks a field: that goes to question 24, not 22. Correct question 23's "No round is under both questions" and the What-changed line :35 to match. Then recount question 22, listing what stays (design reviews, security reviews, `_control/` files and any other class no row names) with the rows each was checked against.
2. **S.** Either revise rule (R) with one reason that holds for both :115 and :126 and name :119's exception (the owner's 20(b)), or redraw the two rows from their own records (for :126 the rounds file, or question 24). For the FAIL with no card (2026-10.jsonl:162), follow the review's reading 2: it belongs in the Records of the stop card's or Triage's event (:138, :139), not as a :115 card.
3. **T.** Join a readiness FAIL to its card by `trigger` = `outcome:` + the FAIL line's `session`, not by the next line. Add the three lines T names (2026-10.jsonl:116; 2026-11.jsonl:123, :124) as test cases in J1's test.
4. **The full pass again, for every row you touch.** Re-check each changed line of the J1 table against its source on main, and give the new counts (rows, sourced, to question 24, not drawn) and question 22's new file total with its groups.
5. **U to Z** as the review states them: U (S-014's rounds 1 to 3 review S-013, which has an outcome line; correct the three statements, keep the failed rounds in question 23 with the true reason); V (triage round 5 is on main); W (draw :174 and :187 by ledger type as :167 is drawn, or say why not); X (name `route` for :140, or send it to question 24); Y (say whether the join-up reviews inside specs/S-009.md:183 and specs/S-014.md:183 draw :123, and why); Z (experiments/P-005-E2.md:3).
6. **"What changed from draft 1"**: one line per change, each saying whether a criterion's meaning changed. **Plan review section**: "Round 1 FAIL (R, S, T); draft 2 answers R to Z."

## Must not
Choose for the owner where a ruling or the design does not settle a point; add recommendations (the Chief of Staff adds those). Change any design file, status, ledger, decision, result or test outside S-017's own J1 test text. Read a record's free prose to decide who acted (a round's own heading naming what it reviews is the record's statement of its subject, not prose about who acted; say where you rely on it).

## Paths
S-017, its review and the registrations: your worktree (item/P-005). Triage rounds 3 and 5, the design, dispatch log, reviews and decisions on main: /home/user/Service-Desk.
