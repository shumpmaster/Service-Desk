# Brief: Definer, S-024 draft 3 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 12 December 2026. Plan-review round 2: FAIL (reviews/S-024/_plan-review-round2-critic.md, copy at /home/user/Service-Desk/reviews/S-024/_plan-review-round2-critic.md). Round 3 is the last before the stop rule: a FAIL there goes to the owner. Make draft 3 complete.*

Work on build/definer/S-024 in /tmp/claude-0/s/314175813734/scratchpad/wt-definer, draft 3.

1. **B4:** say exactly how item 10's ledger decides that a record is on main's first-parent line, and apply it to every rule that says "main-line". Chief of Staff's preference, under L-0070: the case carries what makes it checkable (for example each added commit's first-parent position, or a ledger check against `git rev-list --first-parent <main>` in the full clones under `S018_CLONES`, which the Build gate already requires), with what happens when a clone is missing or shallow. Choose one and state it.
2. **B5:** take option (a): sweep every `read` case for every row S-020 dates by "the main-line commit adding" (or any first-parent rule), not only :120; complete each short one found, with its records checked by git and `gh api` (GET); state whether the three merges' `files` move :148 and :151 in S018-J1-experiment-checks-and-x, and name every such move in Risks as expected, or it is a stop.
3. **N9:** remove J2's two stale status-file remnants. **N10, N11:** carry to the Check author in the text as the Critic routes them.
4. Update the preamble's list of changes by kind, and the "Plan review" section, for every change draft 3 makes.

Commit as definer, trailers `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/definer-S024-3`, `Spec: S-024`, `Outcome:`. Push. Return `## Outcome` first, then each finding and what you did, then open questions.
