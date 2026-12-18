## Outcome
S-024's locked checks are written exactly as items 1 to 13 list them, and they load. The audit finds 74 gaps before the copies and none after. The S-023 run gives the same result before and after. Under the S-024 runner, 8 J4 tests go from fail to pass and none go from pass to fail. I committed on build/check-author/S-024 (6dcdbb41, author check-author) and pushed it to origin. The surface guard says OK.

Model: Opus 5.5. Open sprint: P-005, S-024. Branch: build/check-author/S-024 (worktree /tmp/claude-0/s/314175813734/scratchpad/wt-check, from origin/item/P-005 at 7b6aed6e).

**One possible stop for a ruling.** The event-list comparison the Risks section asks for found three kinds of change outside the spec's literal list of expected differences (details under Verified). I did not work around them; they need a ruling.

## Changed
All files are new, under /tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-024/. No file under S-018, S-019, S-020 or S-023 was edited.

- **cases/**: 26 completed copies at `cases/<spec>/<folder>/<file>`.
  - Item 1 (7 files): the head's governance run, plus one `{kind:hold}` `present:false` entry.
  - Item 2: AC62-five's hold card moves to `expect_sent_not`.
  - Item 3 (2 files):
    - commits 3a78b9a1 and 3c9acc2a;
    - run 43242825939 altered to its state at `now`, with the real values named in a created `altered`;
    - two due entries.
  - Item 4 (9 files):
    - commits 3a78b9a1, 884ce48d, 50e6892c and run 47012580532;
    - three entries in sd-main;
    - in handover-sample, also 339f2c98 plus `due_at`, with a created `altered`.
  - Item 5 (3 files): P-004 `file_history` and `files_at` at a6c41854.
  - Item 6: ffbefc49.
  - Item 7 (2 files): the deployment and its first `waiting` status.
  - Item 12:
    - five merges;
    - `files_at` for specs/S-009.md;
    - `why` and `about` changed to name 1fbd30b1;
    - no `altered` (N11).
  - Every added object is GitHub's, read on 2026-12-12 with GET only, and named in `sources`.
  - Objects that an existing case already held are reused byte for byte: 3a78b9a1, ffbefc49, 8002602958/22938675844 and the P-004 history.
- **d3-lib.mjs**: S-020's file with only :294 changed, plus the `addingCommits` helper (item 8). The helper builds commits from git (`--first-parent --diff-filter=A --no-renames`).
- **s024-reading.test.mjs**: `join-test: S-024/J1`. It runs `waiting-list` on every handed read and fails on a non-empty `reading` (item 9).
- **s024-audit.mjs**: the audit rules (item 10). They tell main's first-parent line from the clones. AC62's fifth project is audited as sd-2026-11-17 and sd-main-pulls against the Service-Desk clone (N12).
- **s024-ledger.test.mjs**: 7 tests covering:
  - the audit after the copies (no findings);
  - the audit before the copies (gaps only in copied files);
  - each copy against its source;
  - the table;
  - the d3-lib diff;
  - the loader search and redirect probe;
  - the README sentences.
- **s024-supersede.mjs**: CASES (26), D3LIB, LOADERS (27), LOADER_SEARCH and the redirect (item 11).
- **s024-hooks.mjs**: sends imports of S-020's d3-lib.mjs to S-024's copy.
- **run.cjs**: carries `join-test: S-024/J1` and `S-024/J2`. It loads S-023 before S-024 for both the redirects and the hooks.
- **package.json**: points `main` at run.cjs.
- **README.md**:
  - how to run;
  - the J4-case sentence, now for every case;
  - the items table;
  - item 8's note on `runs` at the moments;
  - item 9's `reading` form;
  - the audit rules, including N12;
  - the search command and its 27-file output;
  - which spec candidates were dropped and why;
  - S23-3 in the Check author's words, recorded as closed by S-024;
  - open points S24-1 and S24-2.

## Why
specs/S-024.md items 1 to 13, under the brief docs/briefs/P-005-S-024-check-author.md and plan-review routes N10, N11 and N12.

## Verified
- **Ledger:** 7 of 7 pass with S018_CLONES=/home/user. The audit finds 74 gaps across 142 reads before the copies, all in copied files or reads built from them, and none after.
- **Broken versions:** each of these makes the ledger fail:
  - drop a hold card's adding commit (tests 1 and 3 fail);
  - drop a governance run (tests 1 and 3);
  - leave item 3's run unaltered (test 3);
  - drop 1fbd30b1 (tests 1 and 3);
  - set d3-lib's commits back to `[]` (test 5).
- **S-023 runner, before and after:** identical, 525 tests, 223 pass, 222 fail, 80 skip.
- **S-024 runner:** 533 tests, 240 pass, 213 fail, 80 skip. Compared with S-023's run:
  - 8 J4 tests go from fail to pass: sd-2026-11-17-answered, sd-2026-11-18-answered, sd-handover-real, sd-handover-taken, sd-main-pulls, sd-main, sd-pr473-back-at-ready and sd-session-done. The reason is that their hold-card and due records are now in the read.
  - The J1 test for experiment-checks-and-x passed before and passes now; its name changes only because `about` changed.
  - 8 own tests are new, and all pass, including the reading test.
  - No test goes from pass to fail.
- **Still red, the same as before:**
  - sd-2026-11-12-failure, -11-13 and -11-17: the build gives `due_at` "not recorded" for questions and cards whose adding commit the case does hold (for example 04b722ec, bc3aa8b0, 3c9acc2a, 99560d9e).
  - sd-handover-sample: the build lists no handover entry.
  - J6 approve-past-30-days: `result.opens` is out of form.
  - AC62.
  - The audit finds every one of these reads complete, so these are build findings, not short cases.
- **Event list before and after (N10 / Risks).** I ran the build's adapter `read` on each source and each copy. The full list is in /tmp/claude-0/s/314175813734/scratchpad/ca24/events.txt.
  - Expected differences:
    - one check event per added governance run;
    - commit or merge events for 3a78b9a1, 3c9acc2a, 884ce48d, 50e6892c, 339f2c98 and ffbefc49 (batch1);
    - for item 12, five merge events (763f2a6f, bc3aa8b0, 1fbd30b1, 9c6b1be1, 81dee470), and :120 moves from 76c6e0f1 to 1fbd30b1 at 2026-11-13T23:26:04Z.
    - Those are all the events the five item-12 commits produce: the five merges plus the :120 event.
  - Item 5: no differences. Counts are unchanged for the pinned item-12 events.
  - The build still dates :116 by 23256968, :151 by 712c951f and :148 by feab1573, not by the added commits. Its J1 test passes anyway.
  - **Outside the literal list (possible stop, needs a ruling):**
    - (a) Every added event shifts the `number` of later events by 1 or 2. This is mechanical, caused by the expected additions.
    - (b) In sd-handover-sample, `recorded_at` of the session-start event and the handover event changes from "not recorded" to 2026-11-29T18:49:50Z, because 339f2c98 now dates them.
    - (c) In S018-D3-J6-approve-past-30-days, the deploy event for run 45202613953 is dropped and an event for deployment-8002602958 is added. S018-D2-at-work adds an event for deployment-7473470006.
  - AC62 has no `projects[]` of its own; its reads come from 11-13 and 11-17, which are covered above.

## Undone
- Nothing in the spec's list is left undone.
- I did not write a report file. The event comparison and the test results are only in the scratch files /tmp/claude-0/s/314175813734/scratchpad/ca24/{events.txt, s024.tap, before-s023.tap, after-s023.tap}.
- The commit leaves out the session's attribution lines (the co-author line and session link), because the project rule says never to add AI co-author lines or model names to commits.

## Needed outside surface
- A ruling from the Chief of Staff or the owner on whether event-list differences (a) to (c) count as expected or as a stop.
- The Builder's attention to the still-red J4 cases, whose records are present.

## Open questions
1. Do (a) the number shifts, (b) the handover `recorded_at` dated by 339f2c98, and (c) the deploy event now made from the deployment rather than the run fall under "an event J1 makes from an added record"? Or is each a stop?
2. S24-1: the audit reads two rules from J4's own text (a merge card whose tip is merged, and a deploy that asks no reviewer) so that complete cases are not called short. Is that acceptable?
3. S24-2: the decision-card rule approximates S-009's show rule and errs toward asking for more records. Is that acceptable?
4. The loader table drops six candidates that read none of the items' files (s020-d2-ac9-14-16-54-home, s020-d2-j14-last-look, s020-d2-j7-outside-check, s020-d3-ac45-notes, s020-ledger, s018-j16-sessions). It adds d2-j15-at-work, the d3-j4 folder readers, s023-ledger and S-024's own two tests. The README records this.
