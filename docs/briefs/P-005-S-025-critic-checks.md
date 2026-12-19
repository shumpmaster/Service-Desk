# Brief: Critic, S-025's locked checks (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026.*

Check tests/acceptance/S-025/ (the Check author's be8bce88 and 7f036c7f on build/check-author/S-025) against specs/S-025.md (frozen, L-0089), in /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25: a detached checkout at 7f036c7f with src/, tests/desk/, docs/handover/, docs/briefs/ and docs/reports/ removed. Read reviews/S-025/plan.md there, the earlier plan reviews at /home/user/Service-Desk/reviews/S-025/_plan-review-round1-critic.md to -round4-critic.md, and the owner's answer /home/user/Service-Desk/decisions/questions/P-005-s025-freeze.md. Do not read the Check author's return. You have no shell; the tests' README states what the Check author ran.

Judge:
1. Every acceptance criterion and join sheet of S-025 that a test can hold is held by a test that fails for the wrong desk and passes for the right one; name any criterion left unchecked or checked more loosely or more tightly than the spec says.
2. The fake GitHub (s025-github.mjs) answers as the spec's Facts say GitHub does (pages, Link headers, ETag and 304, the hour's reset, 403 at 0, compare's caps, 404 for a gone commit, the branches query), and draws its answers from git, not from hard-coded values that could drift.
3. The owner's freeze condition (decisions/questions/P-005-s025-freeze.md): the two push cases are shown to hold for any order of the desk's and the page's calls, or the work stops. Does s025-order.test.mjs with s025-standin.mjs prove that for the orders the spec names, and does the stand-in follow AC2 and AC4 as written rather than in the way that makes the proof easy?
4. The runner (run.cjs) runs S-024's runner unchanged and then S-025's tests, adds no hook or redirect, and edits no locked file under S-018 to S-024.
5. The pending E3 part: one test fails, naming E3, until experiment P-005-E3's result is built in; nothing else depends on a guess about E3's outcome.
6. **The Check author's readings, to refute if you can** (README): the floor case holds every read, the desk's own included, to 500 as the spec words it (S25-1); AC10's live label on home checked only through the Late banner (S25-2); AC12's pill checked only as "names a phase or No phases yet" (S25-3); the branch-event match (S25-4); AC1's time accepted as author or committer time in either field (S25-5). Say for each whether it keeps the spec's meaning or must go to the Definer or the owner.

Return `Verdict: PASS` or `Verdict: FAIL`, then `Outcome:`, then findings with routes, the files you read, and any line that must be quoted whole in the Critic-Check record.
