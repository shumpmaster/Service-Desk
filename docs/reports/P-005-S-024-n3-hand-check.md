*Recorded verbatim by the Orchestrator from the helper's return (n3-hand-check), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Only one of the four rows is dated the way S-020:510 requires. I ran the build's event reader through the S-018 adapter on S-024's copy of item 12's case, at c1bfac45. Row :120 (the spec frozen) is dated by the main-line merge 1fbd30b1, as the spec expects. Rows :116, :148 and :151 are still dated by the side-branch commits 23256968, feab1573 and 57c024b8. The rule wants the first-parent merges 763f2a6f, 81dee470 and 9c6b1be1. The case does hold those merges now, but it does not hold the main commit ffbefc49 or the chain of commits leading back from it. So the reader cannot trace main's first-parent line, and it falls back to every commit in the case, oldest first. That makes the earliest "added" commit win, and for all three rows that is the side-branch commit, since each was made before its merge. Row :120 is right because the freeze rule takes the last commit to change the spec on its `frozen_at` day, and that happens to be the merge. The tests still pass because the expectations pin only `match` and `count`. This confirms the Critic's N3.

Verdict: FAIL
Outcome: Rows :116, :148 and :151 of S018-J1-experiment-checks-and-x are dated by side-branch commits rather than their main-line commits, so the build does not meet S-020:510 for them; only :120 does.

**How it was run.** Read-only, in /tmp/claude-0/s/249873984055/scratchpad/wt-n3 at c1bfac451f04d3199aab9730eedb0a82519e8ba6, with TMPDIR set to /tmp/claude-0/s/249873984055/scratchpad/n3-out/tmp. I called the adapter directly, which is the same call the locked tests make through readEvents in tests/acceptance/S-018/s018-lib.mjs:
`node tests/desk/S-018/adapter.mjs tests/acceptance/S-024/cases/S-018/j1/S018-J1-experiment-checks-and-x.json <out>`
- Output: /tmp/claude-0/s/249873984055/scratchpad/n3-out/S-024.json (21 events).
- For comparison I ran the locked S-018 case the same way: /tmp/claude-0/s/249873984055/scratchpad/n3-out/S-018.json (16 events).

The main-line commits come from the full clone /tmp/claude-0/s/249873984055/scratchpad/clones/Service-Desk. It is not shallow and it holds ffbefc49. For each path:
`for c in $(git rev-list --first-parent --reverse ffbefc49); do git cat-file -e $c:<path> 2>/dev/null && { git show -s --format='%h %cI' $c; break; }; done`
For :120 I used `git rev-list --first-parent --reverse ffbefc49 -- specs/S-009.md` and read line 3 at each commit with `git show <c>:specs/S-009.md | sed -n 3p`. As a check, `git rev-list --first-parent ffbefc49 | grep -c` gives 0 for each of 57c024b8, feab1573, 23256968 and 76c6e0f1, so none of them is on the first-parent line.

**Evidence per row**
- **:116, "A spec is drafted"** (specs/S-009.md)
  - The build dates it by 23256968, 2026-11-13T04:47:50Z (event 20, source `S-009.md@23256968…#:116`).
  - The main-line commit is 763f2a6f, 2026-11-13T08:09:19-06:00 (14:09:19Z), a merge and the first first-parent commit whose tree holds the file.
  - **Not met.**
- **:120, "A spec is frozen"** (specs/S-009.md)
  - The build dates it by 1fbd30b1, 2026-11-13T23:26:04Z (event 25). The locked S-018 case gave 76c6e0f1.
  - On the first-parent line, line 3 reads `status: draft` at 763f2a6f and bc3aa8b0 and `status: frozen   frozen_at: 2026-11-13` at 1fbd30b1, so the right commit is 1fbd30b1, 17:26:04-06:00.
  - **Met.** But it is met because of the day rule: `frozenBy` (src/lib/recordevents.js:321-336) takes the last commit touching the spec on or before 2026-11-13 UTC, and 1fbd30b1 happens to be the latest of all such commits in the case, branch commits included.
- **:148, "A fact is filed in the library"** (library/facts/F-git-dates-settable-01.md)
  - The build dates it by feab1573, 2026-11-12T06:41:41Z (event 17).
  - The main-line commit is 81dee470, 2026-11-12T10:39:58+00:00 ("Merge item/Q-025 into main").
  - **Not met.**
- **:151, "An experiment is registered"** (experiments/EXP-007-widget-refresh.md)
  - The build dates it by 57c024b8, 2026-11-04T20:49:42Z (event 6).
  - The main-line commit is 9c6b1be1, 2026-11-06T10:39:38-06:00 (16:39:38Z, #300).
  - **Not met.**

**Why the three rows fail (the code path)**
1. src/lib/eventbase.js:178-185 builds `mainLine` by starting at `get(p.main)` and following first parents. The case's `commits` hold 16 objects but not ffbefc49 itself, and its `branches`, `branch_commits` and `pull_commits` are empty. So `get(p.main)` finds nothing and `mainLine` is empty.
2. src/lib/recordevents.js:308-310, `mainCommits`: when `mainLine` is empty it uses every object in `p.commits`, side-branch ones included, sorted by committer time.
3. src/lib/recordevents.js:357, `addedOnMain`, then takes the earliest commit marked `added` for the path. That is used at :396 (:116), :403 (:148) and :408 (:151). In each case the side-branch commit is older than its merge: 23256968 before 763f2a6f, feab1573 before 81dee470, 57c024b8 before 9c6b1be1. So the side-branch commit wins.

The spec's Risks (specs/S-024.md:348-352) list the moves expected for :116, :148 and :151. They do not appear, and s018-j1-events cannot see that because it pins only `match` and `count` (specs/S-024.md:75).

**Open questions**
1. **Who fixes this: the build or the case?**
   - The adapter contract (tests/acceptance/S-018/README.md:31-35) asks a case that depends on main-line commits to hold "the first-parent commits of main that place it". Item 12's copy holds the placing merges but no chain from ffbefc49 down to them, so no reader can trace the first-parent line from this case alone.
   - If the case is completed (ffbefc49 and the first-parent commits back to 9c6b1be1, line 420 of the first-parent list), the existing `mainLine` path would give the right commits. That is a revision of a frozen copy, so it would go through a spec change.
   - If the build should cope without the chain, the fallback at recordevents.js:309 needs a rule other than "earliest by time". This is the Chief of Staff's call.
2. **The same fallback may affect other cases.** Any other `read` case without a held first-parent chain would date its "Who decided" (b) and (x) rows this way. Item 10's ledger audit checks the commits a case holds against the clone; it does not check which commit the reader picks.
3. **Out of scope:** the checklist in OPERATING_MODEL v2.5.1 §12, including the PR-body rule, was not applied. This brief covers a hand check of one case at a fixed commit, with no PR or diff in scope.

No files in the repository were changed. Nothing in this report came from memory; there were no memory notes.

---- next return ----

The real desk does not date any of the three records by its main-line commit. In fact it shows no "spec drafted", "fact filed" or "experiment registered" event for them at all. I ran the page reader at c1bfac45 against the full clone at 1c93efaf, with the same fake GitHub the s020-first-open test uses. It read the whole commit list (4,787 commits) and found main's first-parent line in full (1,100 commits), so the 500-commit question does not arise. The problem is elsewhere. Commits in that list carry no file lists, so the page learns which commit added a file from the oldest entry in GitHub's history for that file. For a file that came in through a merge, that entry is the side-branch commit (23256968, 57c024b8, feab1573). The reader then looks for a commit on the first-parent line that adds the file, finds none, and makes no event. The library fact is not read on the page at all. The fallback at recordevents.js:308-310 never runs on a finished page read, because main's own commit is always held. What the page does show is the side-branch commits as ordinary commit events at their own times. Across the whole Service-Desk page these four kinds of event (:116, :120, :148, :151) appear zero times, and 1,509 of the 1,654 record files read are dated by a commit that is not on the first-parent line.

Verdict: FAIL
Outcome: On a real Service-Desk page the desk makes no event at all for rows :116, :148 and :151 of these three records (or for :120), so it does not date them by their main-line commits; it shows the side-branch commits only as plain commit events.

**How it was run** (read-only; nothing in the repository changed, and `git status` in the worktree is clean)
- The harness is /tmp/claude-0/s/249873984055/scratchpad/n3-out/h/first-open-1c93.test.mjs. It is tests/desk/s020-first-open.test.mjs with three changes:
  - imports point at the worktree by absolute path;
  - REF is set to 1c93efafd26db826491fa3ac014d214a95688794. The clone's HEAD is 1c93efaf; its origin/main is 805e9c64, an ancestor;
  - after the page is fully read, it writes out the page's events and `pr.form()`.
- It ran the real scheduler, api.js and github.js against a fake GitHub served from the clone. It passed in 108 s and read all 4,787 commits, 1,654 record files and 47 ledger versions. TAP output: /tmp/claude-0/s/249873984055/scratchpad/n3-out/first-open.tap.
- I then ran the event reader on the saved read with /tmp/claude-0/s/249873984055/scratchpad/n3-out/h/read-form.mjs and /tmp/claude-0/s/249873984055/scratchpad/n3-out/h/count-x.mjs.
- Outputs: /tmp/claude-0/s/249873984055/scratchpad/n3-out/page-events.json and /tmp/claude-0/s/249873984055/scratchpad/n3-out/form.json.

**(1) Where the placing merges sit, and the 500 limit**
- On the first-parent line from 1c93efaf (`git rev-list --first-parent 1c93efaf | grep -n`):
  - 1fbd30b1 is at 225;
  - 763f2a6f is at 247;
  - 81dee470 is at 330;
  - 9c6b1be1 is at 552.
- The line has 1,100 commits.
- The desk does not read the first-parent line, though. It reads `commits?sha=<head>`, which is every commit reachable from the head, newest first. The fake gives that as `git log` order. In that list the positions are:
  - 763f2a6f at 1,485 and 23256968 at 1,539;
  - 81dee470 at 1,731 and feab1573 at 1,802;
  - 9c6b1be1 at 2,251 and 57c024b8 at 2,372.
- So none of them is inside a first 500. That does not matter for the page:
  - MAX_MAIN_PAGES (5) is a limit per call;
  - the page reader reads the list to its end ("100 a page, no cap", src/lib/scheduler.js:2196);
  - the page draws only once the list is done (scheduler.js:2603, `drawable`);
  - the run held all 4,787 commits, and `commitIndex` built a first-parent line of 1,100 that includes all four merges.

**(2) What the real desk dates each record by**
- **specs/S-009.md, :116 (and :120).**
  - The page's adding commit is 23256968 (the oldest entry of the path history, scheduler.js:2549-2554). It is not on the first-parent line.
  - The merges 763f2a6f and 1fbd30b1 are on the line but carry no `files` or `adds` (list-form commits, github.js `keptCommit`).
  - So `addedOnMain` (recordevents.js:357) and `frozenBy` (:324) find nothing on the line, and no :116 or :120 event is made.
  - The page shows 23256968 (2026-11-13T04:47:50Z) and 76c6e0f1 only as `commit` events.
  - The rule's commit is 763f2a6f (and 1fbd30b1 for :120).
- **library/facts/F-git-dates-settable-01.md, :148.**
  - The page never reads the file: `pageFileClass` returns null for library/ (scheduler.js:52-62, with the reason given at :55). The file is absent from `form.files`.
  - No event is made. The rule's commit is 81dee470.
- **experiments/EXP-007-widget-refresh.md, :151.**
  - The page's adding commit is 57c024b8, which is not on the first-parent line. 9c6b1be1 is on the line but carries no files.
  - No :151 event is made. 57c024b8 (2026-11-04T20:49:42Z) appears only as a `commit` event.
  - The rule's commit is 9c6b1be1.
- **Whole project:** 0 events on rows :116, :120, :148 and :151. Of the 1,654 record files read, 145 have their adding commit on the first-parent line and 1,509 do not.

**(3) The fallback at recordevents.js:308-310**
- It runs only when `mainLine` is empty, that is, when the read does not hold the main head commit (eventbase.js:181). On a finished page read the head is always held, so it does not run there.
- If it did run (a read holding the commits but not the head, like item 12's case), it would sort every held commit by time and take the earliest `added`. That picks the side-branch commit: here 23256968 and 57c024b8, through their `adds`.
- With the line found, as on the real page, the failure takes a different form: no event at all rather than a wrong date. The page shows the side-branch commit as a plain commit event, at the branch commit's time and not the merge's.
- A record held beyond a partial list cannot happen on the page, since it draws only once the list is done.

**Open questions**
1. The adding commit the page holds is GitHub's path-history oldest, and GitHub's history leaves out merges that only bring a file in (the spec makes the same point at S-024:230). So the page cannot see which first-parent merge placed a record. Should the page read find a record's placing commit differently, for example by walking the first-parent line it already holds and using the files of a compare per merge? Or is this a known limit that S-020/S-025 accept? I found no spec line accepting it. This is for the Chief of Staff to route.
2. Is it intended, and stated to the owner, that the page never reads library/ (scheduler.js:55)? If so, row :148 cannot appear on any page.
3. The same adding-commit source feeds `idx.addedBy` (eventbase.js:206) for the other record events. So other records brought in by merges, possibly most of the 1,509 above, may also be dated by branch commits on the page. I did not check that row by row.
4. My earlier hand check (item 12's case) still stands. There the fallback runs because the case holds no head commit. On the real desk the result is different (no event rather than a branch-dated event), and neither one meets S-020:510.

Nothing in this report came from memory.
