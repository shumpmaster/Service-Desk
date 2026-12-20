## What this means for you

Round 6 of piece 13 (the bell) is done and pushed. The head of `build/builder/S-020-bell` is 745fbe0e (it was d7b502de).

- **Merges:** the branch now has item/P-005 at b1f0304f and piece 10's round 11 at 7573724e, each merged with `--no-ff`. Piece 10's branch was still at 7573724e when I finished.
- **Word fixes:** both are in, with desk tests.
- **Locked suites:** in all four, the only tests that changed result between base 7573724e and my head are five J14 tests, and each went from failing to passing. No test that passes at base fails at head.

## 1. What changed (worktree /tmp/claude-0/s/370755368728/scratchpad/wt-bell)

There are three commits, all as `builder <builder@agents.invalid>`. Each ends with one trailer paragraph: `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13h`, `Spec: S-020`.

- **5bd14793: merge of item/P-005 (b1f0304f).** It had conflicts in five files. I kept both sides in each:
  - **tl-page.js (both copies, which are still identical):** it imports both tl-bell.js and tl-ahead.js/tl-shell.js. The model carries `bell` and also `plan`, `order` and `aheadUi`.
  - **timeline.css:** both blocks are kept, the bell's and piece 14's.
  - **timeline.js:** it imports both, and keeps both piece 14's Ahead handlers and the bell's click handler.
  - **build.mjs:** PAGE_LIB lists `tl-ahead.js` and `tl-bell.js`.
- **98ccb8fd: merge of build/builder/S-020-page (7573724e).** It had no conflicts. It brings in the page's reads, the `listAt = null` where no list is drawn, and the s025 desk tests.
- **745fbe0e: the word fixes,** in src/lib/tl-bell.js, copied byte for byte to src/public/lib/tl-bell.js.
  - **Item 2:** a new word set, `BELL_WORDS.cantSave`, reads "Mark as seen can’t be saved on this device right now. The bell still counts from your last saved look." A new export, `cantKeepWords(b)`, gives `cantSave` where looks are held (`!b.first`) and today's `cantKeep` words where no look can be read. Both the sheet's can't-keep line and the welcome use it.
  - **Item 3:** on the quiet sheet where every project has been compared, under `b.cantKeep`, the paragraph is now "You looked at …" followed by the can't-keep words, in place of "Anything that happens from now shows here, with a dot on the bell." That paragraph carries `data-k="tl-cant-keep"`. Mark as seen is still not offered there.
  - **Tests in tests/desk/s020-bell.test.mjs (now 28 tests):**
    - The "R4-B1 and N-1" test now expects `cantSave` wherever looks are held.
    - New test "Round 6: the can't-keep words …" checks the no-look form (on the sheet and in the welcome, in three project shapes) and the looks-held form (four shapes: with new events, quiet with a project not compared, a project not counted, none counted). The looks-held form must be said once, with no "first look" and no Mark as seen button. Where storage can be written, neither form is said.
    - New test "Round 6 (N5-1)" is the desk test you asked for: looks held, `cantKeep: true`, and every project quiet.

## 2. Why
Brief P-005-S-020-builder-bell-6.md, points 1 to 3. Point 2 comes from Design round 5 and the Reviewer's open question 2; point 3 from Design round 5 and Reviewer N5-1.

## 3. What I verified
- **Desk tests at head:** `S018_CLONES=…/clones npm --prefix src test` passed 1903 of 1903.
  - A run made between the two merges, while the base runs were going, failed 20 tests across ac79-being-recorded, ac91-glance-load and notify-ac73-rule0.
  - Rerun alone they passed 35 of 35, and the full run at head passed everything. I read those failures as load, not code.
- **Bell file:** 28 of 28 pass. All the s020-* desk files together: 239 tests, 238 pass, 1 skipped, because S018_CLONES does not hold Service-Desk.
- **Build:** "build: PASS (3 connected projects; 57 page modules in step)".
- **Copies:** `cmp` of every src/lib file against its src/public/lib copy shows no difference.
- **Surface guard:** `python3 governance/checks/surface_guard.py diff --range 7573724e..HEAD --branch build/builder/S-020-bell` reports "OK: 16 commit(s) in 7573724e..HEAD checked (6 merge(s) skipped, 0 exempt, 0 human)".
- **Locked suites.** Base is a `git archive` export of 7573724e and head an export of 745fbe0e, so the worktree stayed free. S-025 ran in jobs of its own; S-024, S-023 and S-020 ran in a second job. Each suite had its own TMPDIR, emptied after its run. I compared by test name with b-bell/cmp6.py:

  | Suite | Tests | Base failing | Head failing | Tests that changed result |
  |---|---|---|---|---|
  | S-025 | 520 | 105 | 100 | 5 J14 tests, all failing to passing |
  | S-024 | 477 | 104 | 99 | the same 5, all failing to passing |
  | S-023 | 469 | 105 | 100 | the same 5, all failing to passing |
  | S-020 | 463 | 113 | 108 | the same 5, all failing to passing |

  The five tests are J14's Mark as seen; "not recorded" time; first open; storage that cannot be written; and bell/label/count. The run logs' "done N" counts are one higher than the table, because they count raw `not ok` lines; the table counts by test name.
- **Push:** `git push` moved the branch from d7b502de to 745fbe0e. Every run had finished before this report, and I stopped no processes.

## 4. What is undone
Nothing from the brief. N5-2, N-2, N-3, the J14 commit-time limit, the quiet sheet's "You looked at" line on the live desk, #/t/bell over an empty frame, and the web font are left as the brief says.

## 5. Needed outside my lane
Design and Reviewer review of round 6.

## 6. Open questions
- **"Looks are held" means `!b.first`:** some connected project has a readable look. Where looks are held but no project is counted (every list unread), the sheet now says "The bell still counts from your last saved look." That is true in the sense that a count starts from that look once a list is read, but nothing is being counted at that moment. If you want the old words there, it is a one-condition change in `cantKeepWords`.
- **These words are the brief's, not mine:** the `cantSave` wording, and its place after "You looked at …" on the quiet sheet.

Scratch files are in /tmp/claude-0/s/370755368728/scratchpad/b-bell/:
- r6-base-*.tap and r6-head-*.tap: the locked runs
- r6-desk.tap: the desk run
- run6.sh and cmp6.py: the scripts
- msg6a.txt, msg6b.txt and msg6c.txt: the commit messages
- base6/ and head6/: the exports

Nothing to save to memory.
