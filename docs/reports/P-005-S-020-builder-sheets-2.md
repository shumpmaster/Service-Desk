## What this means for you
All 15 round-2 items are done in one commit, 35a742c0, on build/builder/S-020-sheets. The branch is local only: nothing pushed or merged. The three locked suites now pass 3 to 4 more tests than they did at 29dcbd5f, and no test that passed before now fails. When you open a card's sheet, the gate case, question or handover shows its own plain words. Every sheet starts with an icon, a word and a one-line "what it is". The reader says who wrote the record and when. Dotted words open Words with that entry lit, and closing takes you back to where you were. The sessions you'd expect now show "It took" and their names.

Two things are still open, and neither can be fixed in my lane:
- **Steps of a project still marked "Checking" open no sheet.** Its records aren't dated yet, which is the reads work S-025 owns. One locked S-018 test fails because of this.
- **Item 15 has no buttons.** Needs you isn't built, so there is nothing to reuse. As the brief says, I added nothing.

## What changed (35a742c0)
- **src/lib/sessionevents.js (J16):**
  - Reads the batch-1 keys: `name`, `from_handover` (now `started_from`), `handover_required` (now `handover_needed`), `context_used` (now `context_share`) and `projects`.
  - Reads the end line's `handover` and `snapshot`.
  - A session start comes out as reconstructed only when no record names its items.
- **src/lib/tl-sheets.js:**
  - Kind icons, and a `KIND_WHAT` line for every kind (item 14).
  - The kind word is "Check", and decisions/ files are "Decision" (item 11).
  - `decodedCard`/`recordPathOf` read the gate case file, the handover record path and the end-line snapshot (items 1-2).
  - A question keeps its whole choice text (item 3), and would_change keeps its full stop (item 4).
  - Choices show plain words first, then the code in grey. The words are v56 PWANS where drawn, else the record's own words. Nothing is listed after "Also accepted" (item 10).
  - `handoverOf`/`handoverCard` open the handover the session wrote, with outlook, marks and snapshot. `itTookOf` shows the time, and the tokens even without a context share (item 5).
  - The reader recognises "What this means for the owner" and other plain headings. A "Written by" preamble is a summary in a grey line, never the opening. The reader has a top line with who and when, and Open on GitHub uses the record's own version (items 9, 12).
  - A PR's checks come from runs already read, matched by head sha, else "Its checks are not read yet." There is no new read (item 6).
- **src/lib/tl-page.js:** places J16 sessions by their `projects`. `pagePlaces` gets "it took" and the session name. The reader is decoded with the handover parts (v54). It also passes `pullChecks` and `opener`.
- **src/lib/tl-home.js:** the ? now sits on the label row in `tl-hh-top`, so it no longer covers the no-check line (item 8).
- **src/public/timeline.js (3 hunks):** a dotted word or a link records where it came from. Words lights the entry and scrolls to it once. Close returns to where you came from, and the reader's back names its opener and returns to it (item 13).
- **src/public/timeline.css:** grey words use `--text-2-on-field`, and the comment at the old :415-418 is rewritten (item 7). The new rules are .ki, .cw, .tl-ho-rd and .tl-hh-top. Outside the piece-12 block only one region changed.
- **Tests:**
  - tests/desk/S-018/adapter.mjs and view.mjs now feed the decoded card the record and pull checks.
  - The new tests/desk/s020-sheets-2.test.mjs has 17 tests covering items 1-15.
  - Three tests in tests/desk/s020-sheets.test.mjs were updated to the new words.
- **Copies:** src/public/lib copies were synced.

## Why
These are round-2 brief items 1-15. The stopping points came from the gate, question and handover case files, the batch-1 session-line rules in v3_checks.py, and v56 (PWANS/PWGATE words, kind icons at :3636-3648).

## What I verified
- **Locked runs:** `S018_CLONES=/home/user TMPDIR=<my scratch, emptied after> node --test --test-reporter=tap tests/acceptance/<S>/`, compared by test name with the 29dcbd5f runs:

| Suite | 29dcbd5f pass/fail | 35a742c0 pass/fail | Newly failing | Newly passing |
|---|---|---|---|---|
| S-018 | 204/198 | 207/195 | 0 | 3: AC57 S018-D3-AC57B gate, handover, question |
| S-020 | 321/118 | 325/114 | 0 | 4: the same three, plus "J17, AC55, AC51, J16 (present): batch 1's session keys … shown as recorded" |
| S-023 | 335/110 | 339/106 | 0 | 4: the same four as S-020 |

  No test is missing or added in any suite. The files are in /tmp/claude-0/s/314175813734/scratchpad/b12out/ (base-*.tap and new-*.tap).
- **`npm --prefix src test`:** 1814/1814 pass. It was 1797 at 29dcbd5f; the 17 new tests make up the difference.
- **`npm --prefix src run build`:** PASS ("3 connected projects; 55 page modules in step").
- **cmp:** tl-sheets, tl-page, tl-home and sessionevents are identical to their src/public/lib copies.
- **`python3 governance/checks/surface_guard.py diff --range 225de94f..build/builder/S-020-sheets --branch build/builder/S-020-sheets`:** "OK: 3 commit(s) … checked".

## What is undone
- **The S-018 d2-j17 file under the S-020 hooks** (my own runner, one file) still fails 3 of its 10 tests:
  - Test 3 (milestones) also failed at 29dcbd5f.
  - Test 4 fails because the J1 reader gives a check run a trailer session. That is reader territory, and it failed at 29dcbd5f too.
  - Test 7 fails because the cards' projects are "Checking": their records are not dated, so no sheet opens.

  So the choice-text fix (item 3) is checked only by the desk tests, not by that locked test.
- **The two T11 tests (36 and 37)** in the targeted AC57 runs fail as they did before; they are not mine.
- **Item 15:** no answer buttons, as above.
- **Brief's "left as is":** I did not change them (the Words order, "AI sessions"/"Orchestrator", the J4 names, SessionList grey words).

## Needed outside my lane
- **S-025 / deskWorld reads:** date the record files (or let a "Checking" project's steps open their sheets). This is what unblocks locked test 7 above.
- **Words review:** someone should approve the `KIND_WHAT` lines I wrote myself, because v56 has none for them: commit, merge, decision, answer, ruling, other, session start, hold, missing card, research, and failure (based on the card map).
- **PWANS consequences:** I left them out for confirm, re-scope and stop, because v56's are specific to its examples. A design call is needed on general consequence words.

## Open questions
1. Should a "Checking" project's steps open their sheets with what is already read, before S-025 dates the records?
2. Are my own one-line "what it is" words, and the missing PWANS consequences for confirm, re-scope and stop, acceptable, or should design supply them?
