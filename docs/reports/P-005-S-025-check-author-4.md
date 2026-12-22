Outcome: I made the three corrections the owner approved. Each locked check now asks only what the plans say, the stand-in still passes every case it passed before, and each corrected check still fails against versions that break the rules it keeps.

Commit 526facaf is pushed normally, with no force, to origin build/check-author/S-025 (it was 39cea9cc there). It is committed as check-author with the Outcome, Agent-Session (session_01QBwHGLFjVFY4zZy6vCTMw2/check-author-4) and Spec: S-025 trailers, and has no co-author line or model name. I changed only tests/acceptance/S-025/. I did not read src/, tests/desk/ or any Builder return.

## What changed
1. **The later-open test (AC6).** Files: `s025-page.test.mjs`, plus `laterOpenUnread`, `laterOpenErrors`, `listRows` and `listKey` in `s025-lib.mjs`.
   - "Not begun" and "No events yet" are now forbidden only in minutes when part of the list is unread.
   - The first window runs from minute 0 until the call (minute from J2's `log`, call found from the fake's log) in which the opening's first head read and its first round's last branches page have both answered. That minute itself is not counted, because its view may be drawn after the answers.
   - The second window, from the head move at minute 2 until the rows change, is unchanged, as S-025:89 to :91 have it.
   - If either answer is missing, every minute before the change counts as unread.
   - The rows compared now run from the first phase row to Now. That leaves out At work now, and also Ahead, which comes after Now. Ahead goes slightly beyond the brief's words, but it follows from the same definition.
2. **The dating test (AC1).** Files: `s025-reads.test.mjs`, with the loop moved into `addingCommitErrors` in `s025-lib.mjs`.
   - Handovers and session starts are no longer checked for writer, so they keep `agent chief-of-staff`. Their time is still checked against the adding commit, including the 482de75b check.
   - A card's event (`queue/*.md`) is not checked for time, since it keeps its dispatch-log `card` time. I also skipped its writer check: the old rule checked writer only on events dated by their adding commit, and a card's is not. That is my reading; the brief only named the time.
   - Every record-file event must still carry a date.
3. **The fake's tree read.**
   - In `s025-github.mjs`, `git/trees/<x>` now accepts a tree sha as well as a commit sha or ref, with the same body. Its log records `tree` (the tree answered) and `sha` (the commit asked for, or null).
   - `s025-standin.mjs` reads trees by tree sha, taken from `commit.tree.sha` in its head, commit-list and compare answers. That covers both the page's tree reads and the desk's own read after a head move.
   - Two knock-on edits were needed so a desk reading by tree sha is not failed by a test:
     - The 300-file push case in `s025-reads.test.mjs` now finds main's tree by `tree`, not by commit sha.
     - `identity()` in `s025-lib.mjs` uses `tree`.
   - New test in `s025-github.test.mjs`: tree sha, commit sha and ref give the same body, and an unknown sha gives 404.
   - `README.md` has a new "Round 4" section, and the lines it changes are updated.

## What I ran
I ran `S018_CLONES=/home/user node --test tests/acceptance/S-025/` with TMPDIR under ca4/tmp, once on 5cbf2786 and once on the change, then compared the results test by test:
- Before: 575 tests, 268 pass, 227 fail, 80 skipped.
- After: 576 tests, 269 pass, 227 fail, 80 skipped.
- The only differences are the new fake tree test (passes) and the AC1 test's new title.
- Every stand-in test passes as before: both any-order proofs, the margin at stake, and the raised floor against a plain-500 floor.
- The 227 failures are the same tests as before. The page and reads tests fail with "does not exist yet" because item/P-005 has no `reads` kind (J2). That means the corrected AC6 and AC1 tests have not yet run against the Builder's desk.

## What each corrected test still catches
Runs are in /tmp/claude-0/s/314175813734/scratchpad/ca4/mut/mut.mjs.
- **AC6** (made-up J2 results: answers by minute 1, head move at 2, list replaced at 5):
  - Passes a desk that draws "Not begun" at minute 1, after everything has been read.
  - Fails "Not begun" at minute 0.
  - Fails "No events yet" at minute 3.
  - Fails a new list drawn in two steps (minute 3, then 5).
  - Fails At work now changing at minute 1 with "Not begun" at minute 3. The old test would have stopped checking at minute 1.
  - Fails a run where no branches page answered and "Not begun" is drawn at minute 1.
  - Fails a kept list not drawn at minute 0.
- **AC1** (real paths and adding commits on Service-Desk at 131984fa):
  - Passes the events as J1 gives them.
  - Fails a verdict file with the wrong time, with the wrong writer, or with no date.
  - Fails a handover with the wrong time or with no date.
  - Fails a card event with no date.
- **Tree read:** the new tree test, run against the old fake, fails (404 where 200 is expected).

## Left open
- **AC6 gap:** if the head read and the last branches page both answer in minute 0, nothing is checked before minute 2. In that case a kept "Not begun" drawn at minute 0 before the answers would not be caught. This follows from counting only whole minutes before the answer minute.
- **Definer's unsettled note:** if a kept "Not begun" is drawn greyed while part of the list is unread, S-025:89 and :91 pull in different directions. The test still forbids it in those minutes. That remains for you if you want it settled.
- **Cleanup:** the ca4/tmp folder is empty, and I removed my scratch worktree for the baseline run.
