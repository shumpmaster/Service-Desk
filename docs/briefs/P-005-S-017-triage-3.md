# Brief: Triage on S-017's plan-review round 3 FAIL (P-005), the third failed round

*Written by the Chief of Staff (session_01QBwHGJTEVEMPRRr7Q4zaEP), 1 December 2026, for a fresh Critic acting as Triage (.claude/agents/critic.md). Read-only. Return the six-part contract (AGENTS.md §2) with the routing and the root cause, opening with a plain-English paragraph for the owner. Never write a verdict marker in the middle of a line.*

## The failure
- S-017 superseded S-016 by the owner's answer to stop card 8, "re-specify (Recommended)" (decisions/P-005/stop-8.md on main), which reset the rounds and asked for a row-by-row pass of the design's card map.
- Its plan review failed three rounds running, in /home/user/wt-orch-S017/reviews/S-017/: round 1 (_plan-review-round1.md: R, S, T blocking), round 2 (_plan-review-round2.md: AA blocking), round 3 (plan.md: AF to AJ and AK's :144 blocking). The rounds were run by hand, so the machine raises no card; it is filed by hand, as stop-7 and stop-8 were.

## The chain to trace (all readable)
- The spec as reviewed: /home/user/wt-orch-S017/specs/S-017.md (draft 3). Its "What changed" sections give drafts 1 to 3.
- Triage of S-016's rounds 3 and 5: /home/user/Service-Desk/triage/P-005-S-016-round3.md and P-005-S-016-round5.md.
- The frozen design's card map: /home/user/Service-Desk/docs/design/cards/README.md (the table from :99, sources from :245).
- The records of every connected project the desk reads: /home/user/Service-Desk (with dispatch-log/), /home/user/Model-Lab, /home/user/Personal-Org-Operating-Model, /home/user/portfolio.
- The owner's rulings: decisions/P-005/stop-4.md to stop-8.md, decisions/questions/P-005-*.md on main.
- Do not read docs/briefs/ (other than this brief), docs/reports/ or any -notes.md file.

## What to answer
1. For each blocking finding of round 3 (AF to AJ, AK's :144): which stage failed (the Definer, an earlier review, the Chief of Staff's briefs, the design, or the records), and where the fix belongs.
2. The root cause across S-017's three rounds and S-016's last three. Round 3's Critic names one: each pass read the design's rows against one repository's record forms, and the sweep of other projects searched one form only. Test that. Is the deeper cause that the connected projects keep their records in different forms (the operating model's versions differ between them), so a spec that must draw every event from every project's records is open-ended? What would stop it recurring: a census of each project's record forms before any spec text, a narrower scope (for example drawing only records in the operating model's current form, the rest shown as "not recorded"), a record change in the other projects, or something else?
3. Anything that implicates an earlier Critic, Triage or brief (flag it, D-050). Round 3 already flags rounds 1 and 2 on Model-Lab's source check.
4. Whether the stop rule truly fires here (governance/checks/orchestrator.py, the failed-round count; stop-8 reset the rounds).
5. Which of the stop card's routes the records support (re-specify, criteria-wrong, checks-wrong, confirm, re-scope, drop), with the evidence for and against each. re-specify counts as a strike and criteria-wrong does not (governance/ROUTING.toml). confirm is one focused check of the spec as it stands, with no rewrite. Round 3's Critic raises an escalation for the owner: whether the desk reads each connected project's own record forms, or only the model's current form with the rest accepted as not shown. Say which route that question belongs to. Do not weigh the owner's preferences beyond the files above.
6. Whether any of open questions 22 to 25 can be put to the owner before the next draft.
