# Brief: Reviewer and Design reviewer, main-line dating round 13 (P-005, M7, Build gate)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 21 December 2026.*

The Design reviewer passed bc401d22; the Reviewer failed it on one blocking finding: a spec removed and re-added kept its held history, so a kept phone gave the pre-removal freeze date (an older form existed at 35106a22), plus a non-blocking unsafe default for a malformed `dirty` entry at restore. One commit followed: ce8525c9 on build/builder/S-020-mainline (brief docs/briefs/P-005-S-020-builder-mainline-13.md, untracked in /home/user/Service-Desk). It says: a file leaving the tree also drops `changes`, `grown`, `dirty` and `histFirst`; a missing or malformed `dirty` entry restores as `[[grown, filesAt]]`; tests 25 and 26 added. Test, do not trust.

**Reviewer:** judge bc401d22..ce8525c9 against L-0112, L-0113, S-020 AC1, AC47, :120, :510, :581, S-025 AC4, AC5/AC7. Rerun your round 9 probe in both forms, and your sweep at ce8525c9 (hidden change-and-restore sequences excluded; add removals and re-adds to it), and report any wrong date outside L-0113. Run `npm --prefix src test`, the build, `cmp`, `python3 governance/checks/surface_guard.py diff --range bc401d22..ce8525c9 --branch build/builder/S-020-mainline`, the locked runners S-024, S-023, S-020 at both shas, a revert check, and the author and trailers.

**Design reviewer:** at ce8525c9 against bc401d22, on the real CSS at 360 and 414 px, light and dark, rerun your routes and a remove-and-re-add route; confirm nothing changes on screen apart from a re-added spec's frozen row now withheld on a kept phone.

**Setup, return.** As before: your own detached clones or worktrees, removed when done; `S018_CLONES=/tmp/claude-0/s/249873984055/scratchpad/clones`; a TMPDIR per run, emptied after; stop only processes you start; do not read the Builder's returns. First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran, and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line. Never put model names in any file.
