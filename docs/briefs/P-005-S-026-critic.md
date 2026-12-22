# Brief: Critic, S-026's plan review, round 1 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026.*

Review specs/S-026.md (draft, the Definer's 508c7366 on build/definer/S-026) in /tmp/claude-0/s/314175813734/scratchpad/wt-def26 against its standard: specs/_TEMPLATE.md, the frozen spec it extends (specs/S-025.md, there), and the owner's answer it is written from: `git -C /home/user/Service-Desk show 394a3220:decisions/questions/P-005-s025-floor.md`. The finding behind the answer is /tmp/claude-0/s/314175813734/scratchpad/pending/reviews/S-025/_critic-checks-round1.md (section 3 and S25-1). Do not read the Definer's return.

Judge:
1. S-026 adds the owner's rule and nothing else; it narrows only the S-025 words it quotes, and quotes them correctly.
2. **The Definer's reading, to refute if you can:** the rule is sized by everything the desk's reads under way still have to make ("the reserve", "the raised floor"), not by one cycle's desk reads, because one cycle's room would still let the page starve later cycles. Does this keep the owner's words ("each cycle serves the desk's own reads before the page's, so Needs you is never starved by the timeline") without widening them? Can the desk know the reserve when the rule needs it (the tree already read), and is the rule testable on S-025's fake?
3. With S-026, can S-025's checks prove the floor and one-move push cases for every order S-026 still allows, with no desk read refused? Name any order or call size (AC7's up to 30 a call) that still breaks it.
4. Facts carry evidence that says what is claimed (open what you can: S-025 lines, tests/acceptance/S-025 at 7f036c7f via `git -C /tmp/claude-0/s/314175813734/scratchpad/wt-check show 7f036c7f:<path>`, src/lib/scheduler.js at 225de94f via `git -C /tmp/claude-0/s/314175813734/scratchpad/wt-builder10 show 225de94f:src/lib/scheduler.js`).

Return `Verdict: PASS` or `Verdict: FAIL`, then `Outcome:`, then findings with routes, the files you read, and any line to quote whole in the record.
