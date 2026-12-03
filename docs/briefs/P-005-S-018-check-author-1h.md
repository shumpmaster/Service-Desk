# Brief: the Check author fixes part 1's last finding (C1-R) under the owner's T11 ruling

*Written by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ), 3 December 2026. Sent to part 1's Check author, resumed. Follows docs/briefs/P-005-S-018-check-author.md and -1g.md; every rule there holds.*

Round 3 failed part 1 on C1-R. The Critic's return, verbatim: /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/critic-p1-r3.md. The owner ruled (decisions/questions/P-005-s018-checks-stop.md): fix it, then one focused review of the fix only. **The owner's T11 reading, for both parts:**
- a commit: its subject as `plain_title` and its `Outcome:` sentence as `outcome`, where its last paragraph carries both `Agent-Session:` and `Outcome:`;
- a pull request: its title as `plain_title` and its outcome sentence (AGENTS.md §4: the first sentence after anything that failed or was skipped in its "What this means for you" paragraph) as `outcome`, where its body carries its own `## Purpose` section;
- a verdict file: its `Outcome:` line after `Verdict:` as its review event's `outcome`; `plain_title` "not recorded";
- anything else: both "not recorded". **Required**, not just allowed.
- The Chief of Staff's settlings: the form counts only on records made after the desk took it (L-0062, d4b8f1bd); a commit is matched by a sha of 7 characters or more.

Do:
1. C1-R as the Critic's fix steps 1 to 3: S018-J1-merge-none expects #497's title and its outcome sentence word for word; a review case holding reviews/490/reviewer.md copied from Service-Desk's main, with its adding commit; pull requests without `## Purpose` (#44, #407, #483 and the rest) expect "not recorded". Update open point 17.
2. C1-T: read `Outcome:` from the last paragraph only.
3. Fakes: a build giving "not recorded" for #497 fails; a correct build passes; a PR-title on a pre-batch-1 pull request fails; the skipped failure sentence as outcome fails.
4. Re-run the suite. Same branch (build/check-author/S-018), same identity, `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-1h`. Return the six-part contract with each fix by file:line.
