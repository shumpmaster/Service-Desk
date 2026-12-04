# Brief: a fresh Critic reviews S-018 draft 4, plan review round 4 (P-005)

*Written by the Chief of Staff (session_01QBwHGKTEFs33uZUc51nZ5x), 2 December 2026, for a fresh Critic (round 4; follows docs/briefs/P-005-S-018-critic-3.md) (.claude/agents/critic.md). Read-only. Return your verdict file's text for the Orchestrator to record verbatim at reviews/S-018/plan.md, then the six-part contract (AGENTS.md §2). Open with a plain-English paragraph for the owner. Never write a verdict marker in the middle of a line (write a quoted one out in words); keep exactly one column-0 `Verdict:` line, followed by an `Outcome:` line.*

## What you review
specs/S-018.md in /home/user/wt-orch-S018 (draft 4; the commit is named in the dispatch message), against the frozen design (docs/design/ on main in /home/user/Service-Desk: the card map, docs/design/cards/README.md, from line 99; mockup v56; the Desk Element Library), the census (specs/S-018-census.md, revision 6, in the same worktree), and the owner's rulings (decisions/P-005/ and decisions/questions/ on main, decisions/questions/P-005-s018-open.md among them).

**This is S-018's plan review round 4.** Round 1 failed (reviews/S-018/_plan-review-round1.md), round 2 passed (_plan-review-round2.md), round 3 failed (_plan-review-round3.md, IA and IB blocking, IC non-blocking). **A FAIL here is S-018's third failed round and stops the spec**, so judge blocking strictly by the bar below, neither softer nor harder.

## How to review
1. **Round 3's findings.** Check IA, IB and IC are fixed, and that each fix holds as a class on the files in all four projects: IA, every place the spec says a question waits or stops waiting (J4, AC18, J5, AC40, (xii), (xx)(f), the question and answer form lines), tested on every question file on each project's main; IB, every summary form, each giving subject, kind and round from a fixed line or a file name, never prose, with the class recounted by those rules, and the rounds no longer shown named.
2. **J1 (xx) (a) to (f) read fields only**, as its opening says: test each.
3. **The owner's answers 22 to 27** still hold as given, with the owner's words verbatim, and nothing from a choice the owner did not pick.
4. **The full pass, afresh**, as round 2 was briefed (docs/briefs/P-005-S-018-critic-2.md, "How to review", items 1 to 8): every one of the card map's 98 rows against each project's forms and files at each repository's origin/main (`git -C <repo> ls-tree -r --name-only origin/main`) and what item/P-005 adds (`git -C /home/user/Service-Desk diff --name-status 6aa6ef9e origin/item/P-005`); every census form has a line that truly reads its files; the census's own gaps; the floor from S-017 round 3 (AF, AG's name part, AH, AK); rounds; "Open for S-018" items 1 to 21; must-nots. Where you rely on an earlier round instead of checking, say which rows.
5. **Open questions that remain** (6 to 9 and 11): readiness, one line each.

A finding is blocking if S-018 as written would misdraw or drop an event the design shows, in any project, or contradicts a ruling. Otherwise non-blocking. Name each finding with a letter pair from JA onward, with file and line, the route (the Definer, or the Chief of Staff for a question), and the fix.

## Do not read
docs/reports/, any -notes.md file, any brief other than this one, -critic-2.md and -critic-3.md, the Definer's return, and anything under /tmp.
