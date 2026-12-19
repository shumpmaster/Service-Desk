# Brief: Check author, S-025's locked checks, round 4: three corrections (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 19 December 2026.*

The owner answered "Correct the three (Recommended)" (decisions/questions/P-005-s025-checks-fix.md, #559). Make exactly the three corrections you and the Definer gave in your read-only answers (docs/reports/P-005-S-025-questions-check-author.md and -definer.md, in /tmp/claude-0/s/314175813734/scratchpad/pending/), and nothing else.

Work in /tmp/claude-0/s/314175813734/scratchpad/wt-check, on build/check-author/S-025 (now at item/P-005, 5cbf2786). Touch only tests/acceptance/S-025/ (no src/, no tests/desk/, no specs). Do not read src/, tests/desk/ or any Builder return.

1. **s025-page.test.mjs:35 (AC6, later open).** Forbid "Not begun" and "No events yet" only in minutes in which a part of the list is unread: from minute 0 until the later open's first head read and its last branches page have both answered (read from J2's `log`), and from the first `head_moves` minute until the rows change. Leave the minute-2-onward case as S-025:89 to :91 has it. Also follow S-025:22: the list runs from its first phase row to Now, so At work now's own rows are not part of the rows compared.
2. **s025-reads.test.mjs:67 (AC1).** Check time and writer against the adding commit only where J1 (S-018:267, :414; S-020:554 onward) takes them from it. Handovers and session starts keep `agent chief-of-staff`. A card's event keeps its dispatch-log `card` time. Leave those fields to S-018's locked tests. Keep the 482de75b time check and the check that no record-file event is undated.
3. **The fake's tree read (s025-github.mjs).** `git/trees/<x>` resolves `<x>` to a tree, accepting a tree sha as well as a commit sha or ref, and gives the same body. Update the stand-in (s025-standin.mjs) to read by tree sha, as S-001 J1 does.

Show that the stand-in still passes every S-025 case it passed before, and that the three corrected tests still fail against a stand-in that breaks each rule they keep (a short mutation note for each). Run `S018_CLONES=/home/user node --test tests/acceptance/S-025/` with TMPDIR=/tmp/claude-0/s/314175813734/scratchpad/ca4/tmp, and empty that folder after.

Commit as `git -c user.name=check-author -c user.email=check-author@agents.invalid commit`, subject in plain words, trailers `Outcome: <one sentence>`, `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/check-author-4` and `Spec: S-025`. No co-author lines, no model names anywhere. Push normally (no force) to origin build/check-author/S-025.

Return `Outcome: <one plain sentence>` first, then what changed, what you ran, and anything left open.
