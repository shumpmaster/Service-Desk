# Brief: Builder, main-line dating round 3: the Reviewer's round 1 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 21 December 2026, under the owner's pace ruling (L-0070): build choices that the plans' words settle are made and reported.*

**Where.** /tmp/claude-0/s/249873984055/scratchpad/wt-mainline, on build/builder/S-020-mainline at 335b8832. Touch only src/** and tests/desk/**.

**Read first** the Reviewer's round 1 in full: /tmp/claude-0/s/249873984055/scratchpad/returns/reviewer-mainline-1.md (it reviewed 293af095; your round 2 is unaffected by these findings). Make these three changes and nothing else:
1. **Finding 1 (blocking).** The kept read's form gained `changes`, so by S-025 AC4 ("The kept read moves to a new store name when its form changes, and the old one is deleted", specs/S-025.md:48-73) raise `PAGE_STORE_VERSION` (src/lib/scheduler.js:2204) in both copies, so an older kept read is deleted and read afresh. Test: a v1 kept read is not restored, the old store is deleted, and the frozen events appear on the next read.
2. **Finding 2.** Keep `histFirst` with the read (scheduler.js:2237-2240, :2560-2568), so a two-page spec history interrupted between its pages finishes with its `changes` and its frozen event. Test it.
3. **Finding 4.** After an ahead push that changes a frozen spec, the frozen event is now dropped until main is read again (scheduler.js:2351-2353). On append-only main a later change cannot move the first commit after which line 3 reads frozen, so keep the held history and its frozen event; drop it only where the held answer could change: where main was rewritten (the head is not a descendant of the read's head), where the held history is incomplete. Make no history read (S-025 AC4). Test: a push changing a frozen spec's body keeps its frozen event at the same commit, on a kept device and a fresh one alike (S-020 AC47).

Leave findings 3, 5, 6 and 7 as they are; the Chief of Staff records them.

**Identity.** `git -c user.name=builder -c user.email=builder@agents.invalid commit`; a plain subject; ONE trailer paragraph: `Outcome: <one plain sentence>`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-3`, `Spec: S-020`. No model names, no co-author lines. Never amend or force; push with `git push origin build/builder/S-020-mainline`.

**Run.** `npm --prefix src test` with `S018_CLONES=/tmp/claude-0/s/249873984055/scratchpad/clones`, the build, `cmp` of each touched lib file with its copy, revert each change on a copy and see its test fail, and the S-020, S-023 and S-024 locked runners at 335b8832 and your head compared per test name and by failure messages, then S-025 in a job of its own at your head only, comparing its result with the Reviewer's head run (394 pass, 102 fail, 80 skipped; the AC1 test at s025-reads.test.mjs:63 fails at 335b8832 because item/P-005's S-025 helper correction (138fe14a) is not yet in your branch: merge origin/item/P-005 into your branch first, as builder, with a merge commit, and expect that test to pass). A TMPDIR of your own under /tmp/claude-0/s/249873984055/scratchpad/bm3-tmp, emptied after each run ends; stop only processes you start, by id. Do not end your turn waiting for runs.

Return the six-part contract.
