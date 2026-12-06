# Brief: the Builder fixes pieces 1 and 3 after their first reviews

*Written by the Chief of Staff (session_01QBwHGLLmc6gr4PPrNT6sSH), 4 December 2026. Follows docs/briefs/P-005-S-018-builder-frame.md, which still holds. The reviews, verbatim: reviews/S-018-pieces/_reviewer.md (piece 1 PASS, piece 3 FAIL) and reviews/S-018-pieces/_design-reviewer.md (both FAIL), at /home/user/Service-Desk on this session's records branch. Read both in full.*

Worktree: /tmp/claude-0/s/010136313693/scratchpad/wt-builder. Commit as before, with `Agent-Session: session_01QBwHGLLmc6gr4PPrNT6sSH/builder-S018-frame-2`, `Spec: S-018`, `Outcome:`. Do not push or merge.

## Piece 1, on build/builder/S-018-frame (then rebase build/builder/S-018-github-kinds onto its new tip; both branches are yours and unpushed)
- Design reviewer 1 (blocking): `done` and `passed` keep the `status-ok-mark` disc and take their tag in `text-2` with no tag background, as StatusMark draws them.
- Design reviewer 2: `running` and `queued` get StatusMark's grey hourglass mark (`text-2` on `surface`), as its README says.

## Piece 3, on build/builder/S-018-github-kinds
- Reviewer 1 (blocking): a merge commit carrying an agent's `Agent-Session:` trailer is written by that agent (`the Orchestrator` for the Orchestrator), never "GitHub" (AC3; J1's record writer). Add a test of your own that checks `writer` for S018-J1-merge-agent-commit's shape.
- Reviewer 2 and Design reviewer 1 and 2 (blocking): until the owner rules on how a pull request's own states show (it is being put to the owner in the superseding spec), apply AC5 as written: a pull request's open, draft or closed-unmerged state is outside J2's mapping, so it shows `other` with the record's own word, GitHub's value as the record holds it. Never "Awaiting merge", "Draft" or "Closed" on a non-waiting state. A merged pull request stays "Merged".
- Reviewer 3: a closed branch's word follows the same rule.
- Reviewer 4: a commit's `who` never falls back to `author.login`; with no author name it is "not recorded".
- Reviewer 5: a run GitHub no longer gives takes `who` from the commit its status names, marked reconstructed (J1, S-018:401).
- Design reviewer 3: no made-up title: a deployment or a gone run with no title of its own shows "not recorded" as its title.
- Leave Reviewer 6, 7 and 8 as they are, and say so in your return (the uptake date, the outcome sentence, `waits_on_owner`: later pieces).

## Done means
The locked checks at each tip (passed, failed, skipped, and which J1 and J2 cases pass); `npm --prefix src test`; the build; `surface_guard.py diff` for each range; each copy byte-identical. Return the six-part contract with each branch's tip, and one line per item above.
