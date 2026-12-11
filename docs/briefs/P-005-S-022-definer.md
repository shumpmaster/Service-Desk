# Brief: the Definer drafts S-022, the timeline's tests made true to S-020 and two meanings settled

*Written by the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y), 7 December 2026, under the owner's answers to questions/P-005-s020-followon.md (#544), given in the session: "Write the follow-on (Recommended)", "Only phases with events (Recommended)", "Restart, checks too (Recommended)". The answer record will be decisions/questions/P-005-s020-followon.md on main.*

surface owner: definer   spec: S-022 (new, draft 1)   budget: one session
Worktree: /tmp/claude-0/s/954784658202/scratchpad/wt-definer, on `build/definer/S-022` from origin/item/P-005 (07a461ff). Write specs/S-022.md from specs/_TEMPLATE.md, in the form of specs/S-021.md (an extension: `lineage: [S-020]`, supersedes nothing, `milestones: M7`, status draft).
Commit with `git -c user.name=definer -c user.email=definer@agents.invalid commit`; subject a plain title; trailer paragraph `Agent-Session: session_01QBwHGMqJcjZ5yHMTcjdg5Y/definer-S022`, `Spec: S-022`, `Outcome: <one plain sentence>`. No model names, no co-author lines. Do not push or merge.

## Read first
- Your own read-only answers: /home/user/Service-Desk/docs/reports/P-005-S-020-definer-questions.md (on the branch claude/chief-of-staff-p005-rjfb2h; also in the main checkout's working tree).
- The Check author's: /home/user/Service-Desk/docs/reports/P-005-S-020-check-author-questions.md.
- The card: /home/user/Service-Desk/questions/P-005-s020-followon.md.
- specs/S-020.md (frozen) and the locked files it names.

## What S-022 holds
1. **Locked test changes that keep S-020's meaning** (the Check author's list, items 1, 2 and 3): S018-J1-project-rounds entry 4 narrowed with `"source_has": "round3-verbatim"` and, for faithfulness, the kept S-023 rounds 1, 2, 4 to 15 and reviews/7/_plan-review-s009-round1-verbatim.md added with their adding commits; S018-J1-who-decided-b-after and -b-no-uptake matched with `"kind": "decision"`. Name each file and line; the Check author makes the changes after the freeze.
2. **AC47, by the owner's answers** ("After the phases (Recommended)", decisions/questions/P-005-ac47-unplaced-events.md; and "Only phases with events (Recommended)"): only phases that have events are drawn as rows, each keeping its fixed number (Discovery 1, Design 2, Build 3, Launch 4), so a gap among 1 to 4 is allowed for a phase not drawn; events whose record names no milestone, or whose milestone has no phase, sit at project level after the phases, numbered 5, 6 and on in time order with no gap; phases not reached stay in Ahead (AC52). Say how d2-ac47-numbers.test.mjs:136-139 and :159-161 change (the Check author's item 4).
3. **AC8, by the owner's answer** "Restart, checks too (Recommended)": any later record for the same piece of work that does not end the step restarts the two hours; a `checks` step (who: the automatic checks) with no outcome line also shows `stalled` after two hours; say whether a `checks` dispatch with no outcome is an event (your point and the Check author's point 3 both say S-020 leaves it open; settle it in the way that lets the stalled mark show). Name the new cases the Check author writes.
4. **Clarifications that keep meaning** (your points 1, 2, 3, 4, 5 and 7): research title = first `# ` line else `not recorded`; a trailer `<session id>/<role>-<brief>` names session `<session id>`; S-015's round 2 matches by `, round <k>` in any heading of a plan.md or `_plan-rounds-*` file, brackets included; the freezing commit told by line 3 at each main-line commit that changed the spec (not recorded until the read holds it); a merge commit's `who` by the merge line (:581 reads "as J1's line for that commit gives them"); the uptake commit is the one whose ledger holds the entry and whose first parent's does not, and an untied ledger entry has `not recorded` writer and time. The uptake for a repository born on the version: keep S-020 as written ((a) until the repository has an uptake record); state it.
5. **Nothing else.** No new screen, word, component or colour; the design stays v56. The build's readings your answers found not to fit (rolled-up numbering by host, any agents.invalid author as writer, a ledger entry dated by `date:`) are build fixes to S-020 as frozen; mention them only as "not changed".

Write AC lines with traces as S-021 does, a "What changes in the locked checks" section listing every file and line, Areas touched (tests/acceptance/S-018/** cases and the one test file, through the Check author), and a Plan review section. Keep it short.

Return the six-part contract with the commit sha, starting `## What this means for you` and one plain-English paragraph.
