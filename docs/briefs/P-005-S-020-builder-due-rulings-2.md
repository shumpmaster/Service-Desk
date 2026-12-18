# Chief of Staff rulings on the Builder's S-023 and S-022 round, round 2 (under decisions/questions/P-005-pace.md, L-0070)

*12 December 2026, session_01QBwHGLFjVFY4zZy6vCTMw2. For the Builder and both reviewers. Round 1: Reviewer FAIL (reviews/S-020-pieces/_reviewer-due-round1.md), Design reviewer PASS (_design-due-round1.md). Round 1's rulings stand.*

1. **Fix in this round, the Reviewer's findings 1, 2 and 3:**
   - (1) `deployDue` never takes a deployment whose statuses name another run, and returns `needs` when the run has no `head_sha`. Dated only from the run's own deployment's first `waiting` status.
   - (2) The page asks for what `decisionCardDue` needs: the notes file's adding commit (its path allowed in `HISTORY_PATH_RE`, asked in `neededReads`), and where the notes changed after reaching main, the read that gives their earlier version; or, if that read is not one S-020:553 allows, the entry stays `needs` and you report it as a stop with the line.
   - (3) A single hold card's adding commit is asked for, as for several.
   - Add tests under tests/desk/ for each, with the Reviewer's probes (/tmp/claude-0/s/314175813734/scratchpad/rev1/dep.mjs, notes.mjs, hold.mjs) as cases.
2. **Also fix, the Reviewer's finding 6:** S-022 AC11's uptake rule includes the root commit ("the root commit included"): a root commit whose ledger holds the S-042 entry and whose version is 3.9.0 or later is the uptake commit.
3. **Left, named:** finding 4 (`waitingRead` lists dated entries of a project under `checking`) waits for S-024's `reading` form; finding 5 (`missingCardDue` trusting `file_history` complete and first-parent) is noted for S-024's form, which is now being settled against GitHub's list.
4. **Not in this round:** the Design reviewer's three open questions (the first open's state before 4 minutes; "Live · as of" counting an unfinished read; the can't-read block's time) go to the Definer; build nothing for them.
5. Commit on top of 256d1c5f; do not rewrite the round's commits. Same Done means as the brief, with the base still a6b0fbf4, plus the compare against 256d1c5f.
