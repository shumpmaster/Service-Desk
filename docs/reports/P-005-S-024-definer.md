## Outcome

I wrote S-024 draft 1 with the owner's choice, "S-024, real runs (Recommended)", and pushed it. It is in specs/S-024.md on build/definer/S-024, commit 9ae6fc76, from origin/item/P-005 at a6b0fbf4. It is ready for its plan review; I have not run the test suite.

It extends S-020, S-022 and S-023, supersedes none, and is milestone M7, status draft. The Check author would complete 25 locked case files and copy one test library. Every record it names was re-checked today with git (first-parent line) and `gh api` (GET only).

I found one more short case that neither audit had: **S018-D2-session-batch1**. Its handover's records reached main only through the merge ffbefc49, and its read doesn't hold that commit. A locked test (s020-d2-ac12-13-53-56-words.test.mjs:152-156) requires that handover, so the case is now item 6.

## What each part says
- **Header and AC1.** No new meaning. AC1 is the "Unchanged" clause, in the form of S-023 AC4, traced to V9. It writes down two readings the checks follow:
  - A hold card is listed only while the latest governance run on the head has not concluded success. A run still going at the case's `now` keeps the hold listed.
  - AC3 works per project, as its text says (your ruling under L-0070).
- **Item 1: real runs.** sd-2026-11-13, -17, -17-answered and -18-answered (7 files) each get their head's governance run, and each run concluded success before the case's `now`. Each case then expects no hold entry. The runs are 43447486559, 43795053025, 44094522111 and 44314129475.
- **Item 2: AC62's fifth project.** ci-hold-36132341d06c moves from `expect_sent` to `expect_sent_not`. The spec names this as the one locked expectation that changes, for the owner's approval on the freeze card.
- **Item 3: sd-2026-11-12-failure** (both files, replacing S-023's copies). It adds 3a78b9a1 and 3c9acc2a, and expects the hold due 2026-11-11T21:44:33Z and question:P-003-baseline-proof due 2026-11-12T03:46:03Z.
  - **My ruling:** add run 43242825939 as it stood at `now`. Three fields change, each with its real value named under `altered`: status `in_progress`, conclusion null, and `updated_at` set to its start time, 14:58:50Z.
- **Item 4: the nine ffbefc49 files.** They get 3a78b9a1, 884ce48d, 50e6892c and run 47012580532, which failed. sd-main expects ci-hold-821406df0efa due 2026-12-02T09:15:39Z, with the older two holds absent. sd-handover-sample also gets 339f2c98, with its handover due 2026-11-29T18:49:50Z.
- **Item 5: the three d2 levels cases.** They get status/P-004.toml's history (2a09981a, 7f62d93c, 51633938) and its version at a6c41854, kept out of `commits`, plus an `altered` note.
- **Item 6: S018-D2-session-batch1.** It gets ffbefc49's commit object.
- **Item 7: two deploy runs waiting more than 30 days.** This covers at-work's run 41310057067 and approve-past-30-days' run 45202613953.
  - **My ruling:** each case gets its deployment and that deployment's first `waiting` status: 7473470006 with status 21107852232, and 8002602958 with 22938675844.
  - With these records the cases pass whether a run past 30 days is read as still a J4 entry or as failed.
- **Item 8: the d3-lib copy.** Its `projectAt` builds each moment from the clone, with every adding commit and status history, and `not_got: []`. `runs` stays `[]`, and the README says why.
- **Item 9: the README fixes a form for a read that is not finished.** It is an optional `reading: [project]` field on a waiting-list result.
- **Item 10: a static audit test** (s024-ledger), run over every case the runner hands any test, including cases built at test time from other cases. It also checks that each d3-j4/from-d3 pair is identical, and that each copy adds exactly the records its item lists.
- **Item 11: the supersede table and runner.**
  - The redirect maps only the original locked file paths, never S-023's own copies.
  - s023-supersede.mjs loads before S-024's redirect, so S-023's ledger still reads the original locked files.
  - S-024's runner becomes the run the Build gate reads.
  - S23-3 is recorded in the Check author's words as closed.
- **Item 12: nothing else changes.** It lists the cases audited as complete or not short.
- **The rest.** The join sheets, facts with commands and times, risks, and the stop rule (any other test that changes result is a stop). Cost is about $15. "Owner's rulings" quotes the owner's answer verbatim.

## Open questions
1. **For the freeze card:** item 2 is the one locked expectation that changes, and the owner must approve it there.
2. **Noted, not asked:** at 30 days, S-020 has two rules side by side for a run still waiting. Its J15 line (S-020:719) makes it a J4 entry, and its J6 line (S-020:710) shows it as failed. Item 7 makes both cases pass either way, so this only becomes an owner question if the two rules ever produce different lists.
3. **Not run:** the audit is written as a test, and the spec asks the Check author to run it before and after making the copies. I committed without the Co-Authored-By lines, because the project's CLAUDE.md forbids AI co-author lines.
