## Outcome

S-024 draft 2 is written and pushed: commit e6a29ff6 on build/definer/S-024, in /tmp/claude-0/s/314175813734/scratchpad/wt-definer/specs/S-024.md (draft 1 was 9ae6fc76). It answers B1 to B3 and N1 to N8, and adds the "spec is frozen" case from the Builder's report as a new item 12 ("Nothing else" moves to 13). The spec now completes 26 case files plus the d3-lib copy. No criterion, screen or word changes. I re-checked every added fact today with git and `gh api` (GET only). I did not run the test suite.

Changes below are numbered by line in draft 2. A "Plan review" section (:13-26) also records how each finding was answered.

## Each finding and what I did
- **B1: "the one locked expectation" was not true.** The preamble (:41-61) now keeps every expectation unchanged except a list of all changes, by kind. That list is what the freeze card puts to the owner:
  - **entries added:** item 1 (7 files), item 3 (2 files) and item 4 (sd-main);
  - **one entry tightened:** item 4, the handover's `due_at`;
  - **one entry moved:** item 2, the AC62 hold card;
  - **one `why` corrected:** item 12.

  Every other change is a record added. Item 2's freeze note (:87) now says "the one entry S-024 moves" and points to that list. "Open questions for the owner" (:309) repeats the kinds, and names `file_history`/`files_at` among the records added.
- **B2: item 5's history, settled against GitHub.** Item 5 (:114-121) now holds GitHub's own list, the form S-023's README fixes (README :39-40). I read that list today, every page: it is exactly 2a09981a, 7f62d93c and 51633938. All three are on main's first-parent line, 51633938 adds the file, and `git log --first-parent` gives the same three. If GitHub's list ever differs, that is a stop. The Facts (:263) now cite the gh command. S-023:133's "and so on" names no further commit; there is none.
- **B3: item 8 could not be carried out as written.** I dropped the status/ bullet (:136-142). status/ is not in `DIRS`, so moments hold no status file and list no missing card, as today. Item 8 now names the exact lines its copy changes: S-020/d3-lib.mjs:294 only (`projectAt`'s return: `commits` filled, `not_got: []`), plus one helper added directly after it. The ledger checks the copy matches S-020's on every other line.
- **N1:** item 9 (:146) adds s024-reading.test.mjs. It runs the adapter on every case and fails any result with a non-empty `reading`.
- **N2:** item 11's loader list (:174-184) now does three things:
  - it corrects the j13 tests to item 1's file (d2-j13-addresses.test.mjs:151, s020-j13-addresses.test.mjs:163);
  - it lists the candidate readers of cases/d2, from-d3, d3-j6 and j1, S-020's own tests included;
  - it has the Check author record the search in the README.
- **N3:** every import of S-020/d3-lib.mjs, s020-lib.mjs's included (:14, :82), now resolves to S-024's copy, so one module instance serves the run (:142).
- **N4:** the Facts (:241-247) add `gh api …/commits/<sha>` for ffbefc49, 339f2c98 and the three item-12 merges, each listing its file `added` or `modified`, all on one page.
- **N5:** each item that creates an `altered` field now says so (items 3 to 6). The ledger allows that for items 3 to 7 and 12 only, unlike s023-ledger :46 (:166).
- **N6:** the Risks (:288-289) and the stop rule (:296) now make the before-and-after run list every event-list difference, and name the expected ones:
  - a J4 due time;
  - a hold card's listing;
  - item 12's :120 event at 1fbd30b1, and its :116 event at 763f2a6f;
  - events J1 makes from added records that no expectation pins.

  Any other difference is a stop.
- **N7:** item 11 (:189) says S-023's README never held S23-3. S-024's README states it for the first time, in the Check author's words, and records it closed.
- **N8:** no change. The citations note (:11) says reviews/S-023/plan.md is on item/P-005.
- **Brief 4: new item 12 (:191-205), S018-J1-experiment-checks-and-x.**
  - **Why it is short:** the case's 11 commits are all side-branch commits, and it holds no `files_at`.
  - **What S-022 AC9 needs:** the first-parent commits that changed specs/S-009.md:
    - 763f2a6f (adds the file; `draft`);
    - bc3aa8b0 (`draft`);
    - 1fbd30b1 (`frozen`, 2026-11-13T23:26:04Z).
  - **The record kept from GitHub doesn't help here:** GitHub's path list holds 7 commits and none of these merges, so it cannot give that history. The case holds the three commit objects in `commits` instead, plus `files_at` at all three.
  - **The `why`:** corrected from 76c6e0f1 to 1fbd30b1. The `match` and the count of 2 stay.
  - **The audit:** six j1/j2/j16/ac8 `read` cases hold a frozen spec, and only this one expects its event. The ledger keeps that rule for every `read` case (:163).

## Open questions
1. **The owner's freeze card:** it must list every change by kind as the preamble does, not a single changed expectation.
2. **Item 12's :116 event.** Adding 763f2a6f may move "A spec is drafted" from 23256968 to 763f2a6f. The count is unchanged. I named it as an expected difference rather than ruling on S-020's adding-commit reading for row :116, which belongs to S-020/S-022, not this spec.
3. **Item 11's loader list** is a list of candidates from a search of test files. The Check author confirms each one and records the search.
