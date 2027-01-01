# Brief: Reviewer, the Build gate's hand check on S-024's dating rows (Critic N3)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 20 December 2026.*

Work read-only in /tmp/claude-0/s/249873984055/scratchpad/wt-n3, a detached checkout of item/P-005 at c1bfac45. Run checks and tests freely; never change files in the repository (outputs go under /tmp/claude-0/s/249873984055/scratchpad/n3-out/, a TMPDIR of your own, emptied only after your runs end). Stop only processes you start, by id.

**The question.** S-020:510 says a record's event is dated by its **main-line commit**: "the first commit on the main branch's first-parent line whose tree holds that record; its time is its committer time". The Critic's N3 on S-024's locked checks (reviews/S-024/_critic-checks.md:39) found that in item 12's case the build moves only row :120 (to 1fbd30b1), while row :116 stays at 23256968, :148 at feab1573, and EXP-007's :151 is still dated by the side-branch commit 57c024b8; s018-j1-events passes because its expectations pin only `match` and `count`. No locked check holds the build to main-line dating for those rows. This is the hand check the Critic asked for at the Build gate.

**Do.**
1. Find S-024's item 12 case and the rows :116, :120, :148, :151 it names (specs/S-024.md, its Risks near :351, tests/acceptance/S-024/, and the case's records under tests/). Read S-020:505-515.
2. Run the build's events reader on that case at c1bfac45, as the S-024 runner does (S018_CLONES=/tmp/claude-0/s/249873984055/scratchpad/clones if a clone is needed), and for each of the four rows give: the record, the commit and time the build dates its event by, and the main-line commit S-020:510's rule gives (show the git command that finds it: first-parent line of the case's main, first commit whose tree holds the record).
3. Say for each row whether the build meets S-020:510, and if not, why (the code path, file:line).

**Return.** One plain-English paragraph first (what holds, what does not). Then `Verdict: PASS` if every row is dated by its main-line commit, else `Verdict: FAIL`, then `Outcome: <one plain sentence>`, then the evidence per row, then open questions. Do not repeat the verdict line anywhere else in your return.
