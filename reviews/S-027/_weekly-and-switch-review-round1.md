Two verdicts. (A) the weekly comparison, 9125146c, and (B) the operating model's 3.11.0, 18c58cce. Both start at da17e0e8.

# (A) The weekly comparison

Verdict: FAIL

Outcome: No planted fault ended as PASSED, and all four real sets on GitHub came out the same when made again. But a false row number can be put under "check by hand", and the notes then tell you to accept it. Two smaller faults and one sentence in the notes should be fixed with it.

## Blocking: a false row number can be accepted
I planted a wrong number on a commit's row that no pull request touches ("99" where "30" is right).

| Pull request #2 since the set was made | Result |
|---|---|
| untouched | DIFFERENT (1), right |
| only commented on, so no line of its own differs | NOT PASSED YET (3), listed as `CHECK (#2)` |

- **What goes wrong:** step 3 of "Checking by hand" says a moved number "is right if that pull request's own lines are". Here #2 has no differing lines, so nothing contradicts it and the false number is accepted.
- **How likely:** any comment on a pull request after the set was made is enough.
- **Cause:** `sortDifferences` counts a place as resting on a changed pull request if other words in that pull request could move it. It does not ask whether the pull request's own rows differ.
- **Possible fix:** where no row of a changed pull request differs, treat every number or order difference as real. Where one does, reword step 3 so that its lines must explain the move. Add a test with a comment and a false number.

## Should fix with it
1. **A fault already found can be lost.** With a false title in the first set and the second set's run answering 404, the check ended NOT DONE and never mentioned the first set. If that 404 stays, nobody ever hears of the fault. Print each finished set's result before NOT DONE.
2. **The wrong copy withdraws a true set.** With `--desk` or `--clone` pointing at another repository, a true set read DIFFERENT, with "GitHub no longer has the desk's code that made it". That should be NOT DONE. Check each copy's origin first.
3. **The notes are wrong about V9's sample.** See the second claim below.

## The builder's two claims
- **"The jobs already note made_at before reading anything": confirmed** on all three projects' main. It is the first step, before either checkout. No workflow changes, so there is nothing new for the owner to approve.
- **"V9's sample and the last clean check are left to the Chief of Staff": half right.**
  - The record of the last clean check may be kept by hand. AC9 names no tool for it.
  - The sample may not. AC9 says the script "draws V9's sample", and S-020 AC42 asks for a script in `src/tools/`. I found none there.
  - It can be a change of its own, since L-0142 covers the comparison alone. But the notes should say it is not built yet and is still owed, not that it is "the Chief of Staff's own weekly work".

## Your other questions
- **A false row ending as PASSED:** I found no way. The comparison uses the same code that made the set, so it cannot see a fault in that code. V9's sample is there to catch that.
- **True sets withdrawn needlessly:**
  - Moved, new and deleted branches, and later pull requests, all pass in the tests.
  - A commit GitHub no longer has reads as a difference, as the rule accepts.
  - A set with one part missing also reads DIFFERENT. If the job is just then running, that is a false alarm; the line says to look again.
- **NOT DONE when something can't be read:** yes for every failed GitHub or Git read I tried or read in the code, except the wrong copy above.
- **The token, and writing:** it reads GitHub by GET alone and fetches with Git alone, and error words are cleaned. No token was in the three reports, and my copies' branches were unchanged. It does print the values that differ, so for the private project keep that output and its `--report` file out of the public repositories.

## What I ran
- The builder's tests: 10 of 10. The planted faults above.
- The real comparison, once a project:

| Project | Sets | Result | Time | GitHub calls |
|---|---|---|---|---|
| Service-Desk | 1 | same | 23 s | 12 |
| Model-Lab | 1 | same | 9 s | 10 |
| Personal-Org-Operating-Model | 2 | same | 12 s | 11 |

- Nothing needed checking by hand in any of them.
- Scope guard OK.

## Not checked
- A real set whose pull request had changed in a way that shows, a deleted branch's commit fetched from GitHub by its id, or real sets of two versions.
- How far back GitHub keeps edits to a pull request's words.

# (B) The operating model's 3.11.0

Verdict: FAIL

Outcome: The code and the workflow are right, and I found no fault in them. Two texts are missing: the ledger entry S-046 asks for, and the operating notes, which this change makes wrong. No code needs to change.

## Blocking, words only
1. **No ledger entry.** S-046's "Adoption by projects" asks for `asks_merge.py` "with its ledger entry and version file". The commit has the file and the version, but no entry. L-0149 is not that entry: it says each project's workflow change comes to the owner separately.
2. **docs/handover/P-005/ready-made-lists.md becomes wrong:**
   - Line 20 says the job runs every 15 minutes in Service-Desk "because the agents' own merges don't start it". That stays true for Model-Lab only.
   - Lines 25 and 35 say only a run by hand deletes withdrawn files. The next automatic merge will now delete them too.
   - So "save a copy first" becomes a must. S-046 asks for it before a withdrawal is filed.
   - (A) edits the same file, so agree which of the two changes carries this.

## Would a list go stale longer than the owner was told?
Not in any case S-046 describes. The owner was told "up to about 6 hours" if the job fails or the Orchestrator writes directly. Three things can pass that:
- **Two misses in a row.** If the six-hour run also fails, the list can be about 12 hours old.
- **GitHub running the schedule late.** On the 15-minute schedule, gaps of up to 24.7 minutes were measured.
- **The merge job dying between a merge and its starts.** Nothing is started, and the six-hour run is again the backstop.

In each, phones still catch up from GitHub before the grey goes, so nothing untrue is confirmed. One clause in the PR would cover it: "longer if that run fails too". Merges made by a person still start the job at once.

## What holds
- `asks_merge.py` is byte for byte the model's at its merged main. Between 3.10.2 and 3.11.0 only that tool, VERSION and one line of SETUP.md changed, so nothing else needs copying.
- The merge job already holds `actions: write`. No permission changes.
- The schedule is exactly S-046's `7 */6 * * *`. Each of the two starts is tried whatever the other did, and a failed one ends red.
- S-027 J3 allows the slower schedule once asks-merge starts the job. AC9's 5 minutes should hold, but no run has measured it yet.

## What I ran
- The locked job test, with the frozen copies: 9 of 9. It accepts the new schedule.
- The desk's merge fixtures, notify-j16-jobs: 18 of 18.
- The model's own tests for S-046, on the same file: 25 passed.
- Scope guard OK.

## Not checked
- A real start by asks-merge: that can only be seen after the merge.
- The desk's other tests, and CI on either branch.

I used the frozen copies for the clones, no browser, and one test file at a time. My worktrees and scratch are removed, and I changed no file in /home/user.

