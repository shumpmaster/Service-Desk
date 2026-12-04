# Brief: a fresh Critic reviews the census of record forms, revision 2 (P-005, before S-018)

*Written by the Chief of Staff (session_01QBwHGKkV6dkCqU6DEjHngF), 2 December 2026, for a fresh Critic (.claude/agents/critic.md). Read-only. Return your verdict file's text for the Orchestrator to record verbatim at reviews/S-018/census.md, then the six-part contract (AGENTS.md §2). Open with a plain-English paragraph for the owner. Never write a verdict marker in the middle of a line.*

## What you review
specs/S-018-census.md in /home/user/wt-orch-S018 (commit b3e297a5, merged at c887d688), against its brief, docs/briefs/P-005-S-018-census-definer.md (in /home/user/Service-Desk). It is a census, not a spec: a list of every form in which the four connected projects keep the records the frozen design's card-map rows draw (docs/design/cards/README.md, the Coverage table from line 99). The owner ruled on stop card 9 that the desk reads each project's own record forms, older and home-grown ones included (decisions/P-005/stop-9.md on main). This review is its own record: a FAIL here sends the census back to the Definer and counts no plan round against S-018.

## How to review: against the full listings, not a sample
Take each repository's full listing yourself, independently of the census's own script: `git -C <repo> ls-tree -r --name-only origin/main` for /home/user/Service-Desk, /home/user/Model-Lab, /home/user/Personal-Org-Operating-Model and /home/user/portfolio, and the files item/P-005 adds (`git -C /home/user/Service-Desk diff --name-status 6aa6ef9e origin/item/P-005`; the clone is shallow, so the three-dot form has no merge base; check that 6aa6ef9e is indeed where the item line leaves main). Then:
1. **Every file placed once.** Run the census's self-check, and also make your own check that does not reuse its patterns' code. Any file in no group or two is a finding.
2. **No record hidden as "not drawn".** Open every not-drawn group and look inside it for files that are records a row draws (rulings, reviews, verdicts, research, requests, logs, session lines, status, briefs and reports with verdict or outcome lines). A record in a not-drawn group is blocking.
3. **Each form told apart truly.** For each form, test its telling rule (path, name, heading or fixed line) against the files: does it catch files that are not that form, or miss files that are? Re-take the counts for every form in Model-Lab and Personal-Org-Operating-Model and portfolio, and at least every decision, ruling, review and research form in Service-Desk. Note any "no field, prose only" claim that is false (a field exists) or the reverse.
4. **Verdict and round forms in full.** Search every file in every repository for every way a verdict or round is written (`Verdict:` in any case or emphasis, `VERDICT:`, joint verdicts, `## Round <k>`, "The round's verdict was …", PASS or FAIL in a heading or table, no verdict line at all in a review file) and check each way is a census form or part of one.
5. **The row table.** For each of the 98 card-map rows, check the forms the census names against the row's "Record exists" and "Record missing" cells and its Examples, and look for a form in any project that bears on the row but is not named.
6. **The floor and the corrections.** Check the floor table (round 3's AF to AK, Triage part 1), and the census's corrections of earlier figures (Model-Lab: 18 intake requests, Q-008 and Q-018 without one; 13 stop rulings put as questions; P-002-build-gate-terms.md a fourth `Milestone: Design-6` file that is not a gate ruling).
7. **Open questions 22 to 25 and "Open for S-018".** Does each bearing list hold? Is any case left out that the census's own forms raise?
8. **Must-nots.** The census writes no spec rules, makes no choices for the owner, adds no recommendations, and reads no free prose to decide who acted.

A finding is blocking if a form or a record is missing, misplaced, or mis-told so that S-018 written from this census would misdraw or drop an event the design shows. Otherwise non-blocking. Name each finding with a letter from BA onward, with file and line, and the fix.

## Do not read
docs/reports/, any -notes.md file, or the briefs other than this one and the census's own brief.

## Round 2 (added for this review)
You review **revision 2** (d9445b9e, merged into orch/P-005-S018). Revision 1 failed: reviews/S-018/census.md (findings BA to BN). Return your verdict file's text for the Orchestrator to record at reviews/S-018/census.md (round 1 kept as reviews/S-018/_census-round1.md). Do the full pass of items 1 to 8 above afresh, not only a check of BA to BN; then say for each of BA to BN whether revision 2 fixes it. The clone is now deepened: `git merge-base origin/main origin/item/P-005` gives 6aa6ef9e. Name new findings from CA onward. You hold no shell: use Glob, Grep and Read over the working trees, which are at origin/main (Service-Desk's item files are in /home/user/wt-orch-S018).
