# Brief: the Builder fixes piece 3's open-branch state (S-018, before the Build gate)

*Written by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. docs/briefs/P-005-S-018-builder-frame.md and -2.md still hold. The round 2 reviews, verbatim: /home/user/Service-Desk/reviews/S-018-pieces/_reviewer-round2.md (piece 3 FAIL on finding 1) and _design-reviewer-round2.md (PASS). Read the piece 3 part of both.*

Worktree: /tmp/claude-0/s/639346606870/scratchpad/wt-builder, branch build/builder/S-018-github-kinds (tip 1988e329; piece 1, a311606b, is already merged into item/P-005 as a02e192e). Commit as `builder <builder@agents.invalid>` with `GIT_COMMITTER_NAME=Claude GIT_COMMITTER_EMAIL=noreply@anthropic.com`, the subject a plain title, the trailer paragraph `Agent-Session: session_01QBwHGMvQCRMb5u8iJENsG6/builder-S018-frame-3`, `Spec: S-018`, `Outcome: <one plain sentence>`. No model names. Do not push or merge.

## The one fix (Reviewer round 2, finding 1, blocking)
- A branch whose pull request is open or a draft shows `other` with GitHub's own word for the pull request's state (the record's value as it holds it, so "open"), exactly as a closed one already shows `other` "closed". Never the made-up `running` "Running". This holds at both places: src/lib/events.js:281 and :300. A merged one stays as it is.
- Add unit tests of your own: an open pull request's branch and a draft pull request's branch, each giving `other` and "open", beside the closed case at tests/desk/s018-events.test.mjs:164.
- Keep the copy in src/public/lib/ byte-identical.
- Touch nothing else; the non-blocking findings stay for later pieces, and say so in one line.

## Done means
The locked checks (`node --test tests/acceptance/S-018/`: passed, failed, skipped, and which J1 and J2 cases pass, against round 2's 76 passed); `npm --prefix src test`; `npm --prefix src run build`; `cmp` of each copied file; `python3 governance/checks/surface_guard.py diff --range a311606b..build/builder/S-018-github-kinds --branch build/builder/S-018-github-kinds`; `git status` clean. Return the six-part contract with the tip commit, the before and after output of the open and draft cases, and the commands' result lines verbatim.
