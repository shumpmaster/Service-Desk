# Brief: the Check author fixes part 2's last findings (C2-AE to C2-AG) under the owner's ruling

*Written by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ), 3 December 2026. Sent to part 2's Check author, resumed. Follows docs/briefs/P-005-S-018-check-author.md, -2b.md and -2c.md; every rule there holds.*

Round 3 failed part 2 on C2-AE, C2-AF and C2-AG. The Critic's return, verbatim: /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/critic-p2-r3.md. The owner ruled (decisions/questions/P-005-s018-checks-stop.md): fix them, then one focused review of the fixes only; altered cases are allowed for milestone order. **The owner's T11 reading, for both parts:**
- a commit: its subject as `plain_title` and its `Outcome:` sentence as `outcome`, where its last paragraph carries both `Agent-Session:` and `Outcome:`;
- a pull request: its title as `plain_title` and its outcome sentence (AGENTS.md §4: the first sentence after anything that failed or was skipped in its "What this means for you" paragraph) as `outcome`, where its body carries its own `## Purpose` section;
- a verdict file: its `Outcome:` line after `Verdict:` as its review event's `outcome`; `plain_title` "not recorded";
- anything else: both "not recorded". **Required**.
- The Chief of Staff's settlings: the form counts only on records made after the desk took it (L-0062, d4b8f1bd); a commit is matched by a sha of 7 characters or more (C1-S: change d2-j17's full-sha match to a prefix match).

Do:
1. C2-AE: make d2-j17's `outcomes()` give the reading above for every kind; correct open point D2-23 (part 1 now holds the same reading).
2. C2-AF: as the Critic says: an altered copy of S018-D2-levels with two of P-005's section 3 lines swapped, an altered pair of `Spec:`-trailed commits whose earlier one feeds the higher id, each saying what changed and that no real record exists; assert at least two sibling milestones are compared in each test.
3. C2-AG: forbid "not recorded" and any count of what waits; accept "Nothing waits on you" and a null summary.
4. At will: C2-AH to C2-AK, and C3-AG (cases/d2/from-d3/ drifted from part 3's cases: re-copy from /home/user/wt-check-S018-d3/tests/acceptance/S-018/cases/d3-j4/ at 918fa757, or drop "unchanged"; critic-p3-r3.md in the same folder).
5. Fakes for each fix; re-run the suite. Same branch (build/check-author/S-018-d2), same identity, `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-2d`. Return the six-part contract with each fix by file:line.
