# Brief: Critic, one correction to S-025's locked checks (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 19 December 2026.*

The owner answered "Correct the one (Recommended)" to questions/P-005-s025-now-time.md (#560): the Check author leaves the Now row's time out of the later-open comparison, and a Critic checks it. Check commit 14e084be (build/check-author/S-025; parent 12ea1b75, item/P-005), checked out at /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25. The whole change is `listKey` and its comment in tests/acceptance/S-025/s025-lib.mjs:273-276.

Check against specs/S-025.md (:75 AC5, :87-91 AC6, :161-162 item 3) and the card's words:
1. Does the change do only what the owner approved: the Now row keyed by its item alone, every other row as before, no other test, helper or fake changed (compare with `git diff 12ea1b75 14e084be` as given here: one file, 4 lines added, 1 removed)?
2. Does it narrow the test to the plan's own words without weakening what AC6 holds (rows' numbers and states kept until every part is read, then replaced whole in one draw)? Name any case the old key caught that AC6 requires and the new key misses.
3. Its comment cites decisions/questions/P-005-s025-now-time.md, the answer record that will land after #560: say whether that is acceptable.

Do not read src/, tests/desk/, reviews/S-020-pieces/ or any Builder return. Return `Verdict: PASS` or `Verdict: FAIL` on the first line, `Outcome: <one plain sentence>` on the second, then findings, each blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Do not name any AI model.
