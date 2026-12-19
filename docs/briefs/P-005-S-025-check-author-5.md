# Brief: Check author, one correction to S-025's locked checks (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 19 December 2026, from the owner's answer "Correct the one (Recommended)" (card questions/P-005-s025-now-time.md, #560).*

**The correction, and nothing else.** In tests/acceptance/S-025/s025-lib.mjs, `listKey` (:273) keys the Now row by its item alone, without the time after "Now ·", so that the minute's passing S-025 AC5 allows (specs/S-025.md:75) is not counted as the list changing. Every other row stays keyed by item, event, number and title. Update the comment above it to cite AC5 and the owner's answer. Change no other test, helper or fake.

**Where.** /tmp/claude-0/s/314175813734/scratchpad/wt-check, on build/check-author/S-025. First `git fetch origin item/P-005` and move the branch onto it with `git merge --ff-only origin/item/P-005` (12ea1b75; your 526facaf is already in it). Do not read src/, tests/desk/, reviews/S-020-pieces/ or any Builder return. Do not run the suite against the work.

**Identity.** Commit as `git -c user.name=check-author -c user.email=check-author@agents.invalid commit`, the message ending with a trailer paragraph: `Outcome: <one plain sentence>`, `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/check-author-25e`, `Spec: S-025`. Never put model names in commits or files; no co-author lines and no Claude-Session lines. Push normally (`git push origin build/check-author/S-025`); never force.

Return `Outcome: <one plain sentence>` first, then the diff in full and the commit sha.
