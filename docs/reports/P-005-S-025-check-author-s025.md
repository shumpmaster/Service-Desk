*Recorded verbatim by the Orchestrator from the helper's return (check-author-s025), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

## 1. What I did
I changed S-025's helper `addingCommitErrors` in /tmp/claude-0/s/249873984055/scratchpad/wt-ca2/tests/acceptance/S-025/s025-lib.mjs. It now checks four card-map rows against the commit S-020's table rule (x) names: the main-line commit (S-020:510, :581). I didn't just exempt them. Every other event is still held to its file's adding commit (S-025 AC1).
- **Telling the rows apart.** An event belongs to one of the four rows when its `kind` is `other` and its `kind_name` contains the card map's name for the row, ignoring case. This is the same match S-018's locked cases use. The path alone is never used.
  - :116 "spec is drafted"
  - :120 "spec is frozen"
  - :148 "fact is filed"
  - :151 "experiment is registered"
- **Finding the commit.** A new function, `mainLineCommits(clone, ref, paths)`, makes one `git log --first-parent --diff-merges=first-parent --root --no-renames --name-status <ref>` pass, then one `git cat-file --batch`. It gives two commits per path:
  - `added`: the first commit on the ref's first-parent line whose tree holds the file. This is used for :116, :148 and :151.
  - `frozen`: the first commit on that line after which line 3 starts `status: frozen`, where the commit before it did not. This is used for :120.
- **What the check requires.** The event's time must equal one of that commit's two dates, as the adding-commit check already allows. Its writer must be the one `commitWriters` gives for that commit, by S-020 J1's record writer. Two cases are errors: the event has no time, or no main-line commit can be found.
- **Other changes.** The helper also returns a new count, `mainLined`. I added a comment naming the owner's answer (questions/P-005-s025-adding-commit.md, #580, L-0102), in the same form as Round 4's comment. Nothing else changed: no test file, no README.

## 2. Commit
- Commit 4492e305414071751b7b15b195e20f497830a775 on build/check-author/S-025-mainline, based on item/P-005 at 3e1d743d.
- Author `check-author <check-author@agents.invalid>`. It has one trailer paragraph (Outcome / Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/check-author-3 / Spec: S-025), with no model names and no co-author lines.
- Pushed with `git push -u origin build/check-author/S-025-mainline`; the remote is at 4492e305.

## 3. Runs (`node --test tests/acceptance/S-025/`, with S018_CLONES set and TMPDIR under ca2-tmp)
- At 3e1d743d, from a `git archive` copy: 576 tests, 395 pass, 101 fail, 80 skipped. It took about 56 minutes.
- At 4492e305: 576 tests, 395 pass, 101 fail, 80 skipped. It took about 58 minutes.
- The two sides have the same set of passing tests and the same set of failing tests. No test that passes at 3e1d743d fails at the head, and none changed the other way.
- After normalising paths and timings, the two logs differ only in node's stack frames for test scheduling (s020-j5-alerts and s020-j6-actions). Every failure message is the same on both sides.
- The AC1 test ("item 2, first open (AC1, J1) …") passes on both sides, with the same count: 1074 events dated, 958 written. As expected, the build on item/P-005 shows none of the four kinds yet.
- Both TMPDIRs are emptied and the copy of 3e1d743d is removed. Both runs have finished; I stopped no processes I didn't start.

## 4. What the change does on events of the four kinds
I wrote a small fixture, kept only in my scratchpad and not committed (/tmp/claude-0/s/249873984055/scratchpad/ca2-fixture/fx.mjs). It uses Service-Desk's clone at 131984fa, covering specs/S-*.md (3 files) and experiments/*.md (9 files).
- **Commits found.** `added` matches, for all 12 paths, an independent search for the first first-parent commit whose tree holds the file. On all 12, `added` is a different commit from the file's adding commit (the one each file's events were held to before this change).
- **Frozen commits.** S-009's is 1fbd30b1 and S-014's is 83102914. In each, line 3 is `status: frozen` and the first parent's line 3 is `status: draft`. S-001 was never frozen.
- **Correct events pass.** 14 events dated and written by their main-line commits give 0 errors (`mainLined` 14). An ordinary review event of a spec file, dated by its adding commit, also passes.
- **Broken versions are caught.** Each of these fails:
  - all 14 events dated by the adding commit instead (14 errors);
  - a "frozen" event dated at the drafting commit;
  - a non-row event of a spec file dated by the main-line commit (still held to the adding commit);
  - a wrong writer.

## 5. Open points and limits
- **Row :148 never reaches this helper.** library/ is not in RECORD_LIKELY, so `datedByAdding` filters out its events before the new code runs. The four-row check runs only on files the helper already looked at, which keeps "change nothing else". If :148 should be checked here, a further brief has to widen the path filter.
- **A stray commit in an S-018 case.** The "why" text of S-018's case tests/acceptance/S-018/cases/j1/S018-J1-experiment-checks-and-x.json (the specs/S-009.md match) names 76c6e0f1 as the commit after which S-009 is frozen. 76c6e0f1 is off main's first-parent line. Row :120's main-line commit is the merge 1fbd30b1. The case doesn't check the time, so nothing breaks, but its text doesn't match S-020:510.
- **Time is matched loosely.** A time matches either of the commit's two dates, as the adding-commit check already allows. S-020:510 says the main-line commit's time is its committer time, so a stricter check would accept only that one; I kept the looser match.

## 6. Files
- /tmp/claude-0/s/249873984055/scratchpad/wt-ca2/tests/acceptance/S-025/s025-lib.mjs (the change; `MAIN_LINE_ROWS`, `mainLineRow`, `mainLineCommits`, `addingCommitErrors`)
- /tmp/claude-0/s/249873984055/scratchpad/ca2-logs/base.log and /tmp/claude-0/s/249873984055/scratchpad/ca2-logs/head.log (the two runs)
- /tmp/claude-0/s/249873984055/scratchpad/ca2-fixture/fx.mjs (the fixture, not committed)

No memory notes were used (none existed).
