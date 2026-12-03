# Brief: the Check author answers round 1's findings on part 2 of S-018's locked checks

*Written by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ), 3 December 2026. Sent to part 2's Check author, resumed. Follows docs/briefs/P-005-S-018-check-author.md; every rule there holds.*

Round 1 of the locked checks' review failed part 2. The Critic's return, verbatim, is /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/critic-p2-r1.md (to be recorded in reviews/S-018/_critic-checks.md, your pack's feedback file). It is the review of your work: read it whole.

1. **Fix every blocking finding, C2-A to C2-G**, as a class: where a finding names one place or one kind, sweep every check of your part for the same fault.
2. **C2-B**: the Chief of Staff checked the Critic's question. Personal-Org-Operating-Model's main never held Q-035 without its answer: both came in the same first-parent commit f04aec9 (`git log --first-parent origin/main -- questions/Q-035-approve-s042.md reviews/S-042/_owner-answer-q035.md`). So mark the case `altered` (the answer file left out) and say in d2-README that, by J4 (spec line 421), no real waiting question exists on any main; or use part 3's real waiting records (its cases/d3-j4/, built from side-branch and older commits, d3-5) where they serve.
3. **C2-C and C2-D**: you may read part 3's case files (on build/check-author/S-018-d3, merged on orch/P-005-S018-locked; `git -C /home/user/Service-Desk show orch/P-005-S018-locked:tests/acceptance/S-018/cases/d3-j4/<file>`) and reuse them by copying into cases/d2/ with their sources; never edit part 3's files.
4. **C2-E**: if you add the per-place map, add it to d2-README as an extension of the contract, never a change.
5. **Non-blocking C2-H to C2-P**: fix those you can without changing a criterion's reading; for any you leave, say why in d2-README.
6. **Open point D2-1** (J17's "the form the test names" against "no field name is assumed"): leave as an open point; the Chief of Staff takes it to the owner.
7. Re-run the suite and your fakes, with a fake for each fix that the old check passed wrongly.

Same branch (build/check-author/S-018-d2, /home/user/wt-check-S018-d2), same identity, `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-2b`. Return the six-part contract, with each finding's fix by file:line.
