Ruling: the records milestone (M6) is accepted; the main line is merged into item/P-005 with the item's own ledger entry "S-013 superseded" moved from L-0062 to L-0068, and pushed; a Builder reads the desk's code and re-sizes the build before the Build gate
Recorded: the owner's own answer (the owner answered in the session by the question tool, verbatim; the Chief of Staff wrote it down)
Milestone: M6, M7, M8

Question: questions/P-005-m6-build-needs.md, filed at cc6c48ce on the session's branch in pull request #501 before it was put, and put to the owner in the Chief of Staff's session session_01QBwHGL5kDnagwPsJbcZjoK on 4 December 2026, by the question tool. Recorded in the same pull request as its question (AGENTS.md §5), as this session can push one branch only.

## The owner's words, verbatim
Put as three questions, in one prompt:
- "M — the records milestone (M6), 'the records can carry the timeline'. I re-ran its two tests on today's records: 6 of 6 pass. Every kind of event has a record of its time and who did it, and each field the records lack or have to piece together already has one of your earlier rulings beside it. Accepting it finishes Design and lets the Build gate come to you. Do you accept M6?" Options: "Accept M6 (Recommended)"; "Not yet".
- "L — the timeline's working branch still runs the operating model's older version (3.7.2). Your own order says building starts only after the desk takes the newer version, which the main line did on 1 December. Merging the main line in clashes on one decision-log number: both lines used 62 for different entries. I'd move the branch's own 'S-013 superseded' entry from 62 to 68. That is a one-time exception to the never-edit rule, on that branch only, recorded by its own log entry, and nothing cites the old number. I tried the merge here: only the log and its two generated summaries clashed, and all 398 timeline tests gave the same results before and after. May I do this and push it to item/P-005?" Options: "Merge it in and push (Recommended)"; "Hold the item branch".
- "R — before you set the build's spending ceiling at the Build gate, the spec has a Builder read the desk's code and re-size the work. It writes nothing. The spec's estimate is 3,500 to 6,000 lines of code and 160 to 260 tests, with a proposed ceiling of twice the upper end. The Builder runs on a different AI model from the one that wrote the tests, as the rules require. Start that reading now?" Options: "Read and re-size now (Recommended)"; "Wait until I ask".

M. "Accept M6 (Recommended)"
L. "Merge it in and push (Recommended)"
R. "Read and re-size now (Recommended)"

## What it means for P-005
- M: M6 is accepted by the owner (docs/projects/P-005.md, line 110), on AC46 and AC61 passing at main d95b8454. Design's milestones are done; the Build gate is next.
- L: the Orchestrator merges origin/main into item/P-005 with a merge commit. The merged ledger is the main line's ledger followed by the item branch's own entries, its "S-013 superseded" renumbered L-0062 → L-0068, by the rule the check run's copy already uses (decisions/questions/P-003-build-blocked.md); the digest is rebuilt; a ledger entry records the move as this ruling's one-time exception, on item/P-005 only. The main line numbers its next entries past the item branch's highest. This is the owner's leave to push item/P-005 for that one push.
- R: a Builder, on a different model from the Check author and the Reviewer (D-056), reads src/ and returns a size for M7 and M8; it writes nothing. The Build gate case then carries the measured size and a proposed ceiling for the owner to set.
