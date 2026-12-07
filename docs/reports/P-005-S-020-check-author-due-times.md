## Outcome

These are faults in the cases, not in the form check, with one exception: Q-033. I would keep J4's `due_at` form (RFC 3339 only) and complete the cases. Every expected time was taken from real history I looked up when writing the case, but most of those records were never put into the read. That breaks my own README promise: "commits are GitHub's objects … for the files whose times the list reads" (tests/acceptance/S-018/d3-README.md:37).

- **AC1 does not cover this.** S-020 says that a part the desk has not yet read shows the being-read or can't-read state, "never quiet, 'nothing waiting' or 'not recorded'". The desk is expected to go and fetch the commit, deployment or status it needs. Only `holds_up` has `| "not recorded"` in J4's form; `due_at` does not. The rank and AC41 both need `due_at` as a real time (`rankKey` calls `instant(due_at)`).
- **An honest build gets "not recorded" here only because the case's read is short.** I count that as my fault, not the build's.
- **Q-033 is the exception.** Its record is already in the read, so a change belongs in the build or a spec ruling, not the case.
- **The home check at line 53 is a fault in the case.**
- **All fixes go through a new fix spec.** Every one of these files is locked; I edited nothing and committed nothing.

I read origin/item/P-005 at ab609184 through `git archive` into /tmp/claude-0/s/954784658202/scratchpad/ro-p005. I did not switch the worktree, which is on build/check-author/S-022. I checked history in /home/user/Service-Desk and through `gh api`. I did not run the build or the tests, and did not read src/ or tests/desk/.

## Per case

**1. P-005-dor-2 in S020-J4-sd-merge-by-hand, -conflict and -merged** (tests/acceptance/S-020/cases/j4/)
- **Where the value comes from:** these cases expect no `due_at` for this gate. It is caught only by the form check on every entry. The read holds just the head commit (2730c0ce, or 6d7bc3d9 and c587bcd5 in the merged case), and no docs/gates/ file.
- **Is the record in the read?** No.
- **Can it be completed?** Yes. Two records are candidates, both on main's first-parent line before the head:
  - The gate case docs/gates/P-005/design-gate-1-case.md, added by ba691710 at 2026-11-12T23:22:15-06:00. This is AC40's start, which the build uses. The card text says "The Design gate, case 1."
  - The card file queue/P-005-dor-2.md, added by 984f4bc7 at 2026-11-13T05:36:25Z. My own d3-steps case used this kind of record for P-005-dor-3 (04b722ec, 14:50:17Z), following the rule that a step is due "when the desk's rules first put it on the list" (S-020.md:409).
- **Fix:** add both commit objects, and the gate case file to `files`. The card is still unanswered at both heads: decisions/P-005/dor-2.md first lands at 5ceb3a58, 14:14:25Z.

**2. The older hold card ci-hold-36132341d06c in S020-J4-sd-missing-card and -found**
- **Should it be listed at all?** No. J4 lists "the newest hold card" only, and s020-j4-waiting.test.mjs:94-96 already requires that at 821406df the only hold entry is ci-hold-5c01bb4f4ce3.
- **Is the record in the read?** No. Its adding commit 3a78b9a1 (2026-11-11T21:44:33Z, first-parent) is missing, so the read cannot even show which card is newest. It holds only 884ce48d, which adds 5c01bb4f4ce3. The commit between that and the head, 636e8814, is also missing.
- **Fix:** add 3a78b9a1. The same GitHub object is already in S020-J4-sd-hold-open.json. With it, the build can tell which card is newest and leave the older one off the list.

**3. deploy:45202613953/1 and deploy:37686411421/2 in S018-D3-J4-deploy-waiting** (both the d3-j4 copy and the identical d2/from-d3 copy)
- **Where the value comes from:** the case expects no `due_at`. AC40's start is "the deployment's review request", and d3-6 says that request is the deployment's `waiting` status. The read has `deployments: []`, no statuses, and a `pending_deployments` I built by hand with `wait_timer_started_at: null`.
- **Is the record in the read?** No.
- **Can it be completed?** Yes, from GitHub:
  - Run 45202613953 (head 24664c2d): deployment 8002602958, environment production, created 2026-11-23T15:12:31Z, `waiting` at 15:12:33Z.
  - Run 37686411421, attempt 2: deployment 6921141774, environment preview, created 2026-10-07T21:18:46Z, `waiting` at 21:18:47Z. This one is already in S018-D3-AC40B-sd-deploy.json.
- **Fix:** add each deployment with its `waiting` status only. Leave out the later `queued`, `in_progress` and `success` statuses, so the case keeps its altered waiting state, and mark that as altered.
- **Error to correct at the same time:** the case's `pending_deployments` for 37686411421 names `production`, but its real environment was `preview`.

**4. question:Q-033 in S018-D3-J4-po-q033-open**
- **Where the value comes from:** the case expects no `due_at`. Its "main" is 2981b9d, a commit on a side branch whose `files` list adds questions/Q-033-approve-s041.md at 2026-11-30T01:35:30Z. That record is in the read.
- **Can it be completed with the pull request?** No. Pull request #66 was opened at 2026-11-30T13:07:56Z, after the case's `now` of 02:00Z. Adding it would put a future record in the read.
- **What d3-3 says:** my open point d3-3 (S-018/d3-README.md:148) already settles this. A question's J4 due time is the main-line commit that brings its file to main; AC40 uses the pull request's `created_at`; J4's check accepts either.
- **Fix:** no case change. The build should take the adding commit that is in the read. If the Definer rules that the pull request is the only source, this case cannot be completed and needs that ruling.

**5. status:P-004 in S020-J4-sd-missing-card**
- **Where the value comes from:** 2026-11-04T20:54:17Z is from my search of the real history. J4 says due "at the main-line commit whose status file first shows its item waiting on that card". It does not say "adds", so a build that only uses adding commits misreads J4.
- **Is the record in the read?** Not enough of it. The read keeps only `status: modified` for 2a09981a, because my README strips `patch` (S-018/README.md:46). Nothing in the read shows the file's earlier content.
- **Can it be completed?** Yes. In real history status/P-004.toml goes from `dispatched` at 7f62d93c to `waiting-owner`, gate `dor-fail`, card 1 at 2a09981a. No later commit up to 821406df touches it. GitHub's own patch for 2a09981a shows exactly that change.
- **Fix:** keep the `patch` for status/*.toml in this commit object, and say so in the README. Alternatively, add 7f62d93c with the file's content at that commit.
- **Smaller error:** the altered read still lists 2a09981a as adding queue/P-004-dor-fail-1.md, while the tree lacks that file and no commit removes it. Note that under `altered`.

**6. P-003-failure-15 and Q-026-stop-1 in S018-D3-J4-sd-2026-11-12-failure** (both copies)
- **Where the value comes from:** 14:29:35Z and 08:18:34Z are the times the notes files reached main: 8b6f2cdf (08:29:35-06:00, #378) and 2e68a77e (02:18:34-06:00, #373). Both are first-parent and add decisions/P-003/failure-15-notes.md and decisions/Q-026/stop-1-notes.md.
- **Is the record in the read?** No; only 9811f81d is. Without those commits the read can only bound the time ("no later than the head"), so "not recorded" is the honest answer.
- **Fix:** add both commit objects.

## Which fix, and what changes where

**Complete the cases; keep the form check.** Under my lane rule no locked file is edited, so this needs a fix spec (`fixes: S-020`). It would copy the criterion, and I would write, under tests/acceptance/<fix spec>/:
- Completed copies of the cases:
  - S020-J4-sd-merge-by-hand, -conflict and -merged: add 984f4bc7 and ba691710, plus the gate case file.
  - S020-J4-sd-missing-card and -found: add 3a78b9a1, and the status patch in 2a09981a.
  - S018-D3-J4-deploy-waiting: add the two deployments and their `waiting` statuses, and fix the environment.
  - S018-D3-J4-sd-2026-11-12-failure: add 8b6f2cdf and 2e68a77e.
- A supersede table in the form of s020-supersede.mjs, pointing the tests that load these cases at the new copies. Those tests are s020-j4-waiting, s020-ac63-shared-code, s020-ac57-card, s020-d2-ac12-13-53-56-words and s020-d2-j17-not-recorded, plus the S-018 d3-j4 tests that S-020 runs as they stand.
- A README line saying that a J4 case's read holds the record behind every listed entry's `due_at`. That includes the status-file patch for a missing card, and the adding commits of every hold card so "newest" can be told.

**For the Definer, not me:**
- Which record gives a gate's J4 `due_at`: the card file's commit or the gate case's (AC40). Today only the question has a stated "either" (d3-3).
- If they want `due_at: "not recorded"` to be legal, J4's form must say so and give it a place in the rank and in AC41. Only then would the form check be replaced.

## s020-d2-ac9-14-16-54-home.test.mjs:53

Yes, this is a fault in the case. `flat()` (S-020/d2-lib.mjs:174) turns newlines into spaces and "…" into "...". AC54's quiet line has no full stop ("Nothing waits on you in operating model, Model-Lab", with "Checking portfolio…" under it). So the capture `[^\n.]*` runs on into "Checking <unread>" and stops only at the first dot of "...". The test's own check then finds the unread project's name in the capture and fails a correct page.

The fix, in a superseding copy of the test:
- Match on the unflattened `r.text`, or end the capture before the "Checking" or "Can't read" line, e.g. `/Nothing waits on you in (.*?)(?=\s*(?:Checking |Can't read|\.|\n|$))/`.
- Keep the check that the line does not name the unread project.

The same test also compares against the repository name (`short()`); AC54's example uses display names ("operating model"). It is worth checking that the line names projects the way the "Checking" line does.

## Files
- /tmp/claude-0/s/954784658202/scratchpad/ro-p005/specs/S-020.md (J4 :708; AC40 :509-521; :409; the reads paragraph, :554)
- /tmp/claude-0/s/954784658202/scratchpad/ro-p005/tests/acceptance/S-020/d3-lib.mjs (:117-118, `rankKey`)
- /tmp/claude-0/s/954784658202/scratchpad/ro-p005/tests/acceptance/S-020/cases/j4/
- /tmp/claude-0/s/954784658202/scratchpad/ro-p005/tests/acceptance/S-020/s020-j4-waiting.test.mjs (:94-96)
- /tmp/claude-0/s/954784658202/scratchpad/ro-p005/tests/acceptance/S-020/s020-d2-ac9-14-16-54-home.test.mjs (:53)
- /tmp/claude-0/s/954784658202/scratchpad/ro-p005/tests/acceptance/S-018/cases/d3-j4/ (and its d2/from-d3 copies)
- /tmp/claude-0/s/954784658202/scratchpad/ro-p005/tests/acceptance/S-018/d3-README.md (:37, :148, :151)
- /tmp/claude-0/s/954784658202/scratchpad/ro-p005/tests/acceptance/S-018/README.md (:46)
