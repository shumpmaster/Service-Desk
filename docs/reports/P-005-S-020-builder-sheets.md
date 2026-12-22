## What this means for you
Piece 12's sheets are built and committed on build/builder/S-020-sheets. Nothing has been pushed or merged. Before, the page drew nothing when you tapped an event, opened a record, a handover or a step's card. Now it draws:
- an event's sheet, with its records, the links they give, its checks and its session tag (Claude, Run or PR)
- a reader for record files inside the desk, with Open on GitHub at the foot
- the handover card, with Read the handover and Open in Claude
- session start items in the list, which open the session list on that session
- the decoded card for every waiting kind (parts, choices, "Can't be undone")
- the Words sheet, opened from a new ? button on home

No new reads were added. The reader only opens files the page has already read, and the reads themselves are left for S-025. Against 225de94f, the three locked runs have **0 regressions and 29 newly passing checks each**. The desk's own 1797 tests all pass.

Two locked checks disagree with the frozen design or the spec, so I stopped on that part and you need to rule on it (see Open questions). Some criteria are only partly reached because of reader or waiting-list gaps outside this piece (see What's undone).

## What changed (2 commits on 225de94f)
- `5401afdf` Draw an event's sheet, the reader, the handover card, a step's card and Words
- `29dcbd5f` Keep the reader's slide-in inside the reduced-motion rule, and list the decoded card as built

Files:
- /tmp/claude-0/s/314175813734/scratchpad/wt-builder12/src/lib/tl-sheets.js is new. It holds the event sheet, record list and links, the CheckList, the session link, the reader, the handover card, the decoded card, the wait sheet, the Words list (the v56 Glossary as drawn) and `pageExtras`.
- src/lib/tl-page.js: the page model carries what the sheets need. Two new functions: `overlayOf` picks which sheet to draw, and `pagePlaces` gives the places map. The session start item is drawn here, and SessionList marks the session that opened it.
- src/lib/tl-home.js: the ? button in home's header, going to #/t/words.
- src/public/lib/ copies of the three files above. They are byte-identical, and tl-sheets.js is added to the list in src/tools/build.mjs.
- src/public/timeline.js has 4 small hunks: one import, `...pageExtras(...)` in deskWorld, four fields passed in pageOf, and the words screen. pageForm, openBranches and how deskWorld reads are not touched.
- src/public/timeline.css: one appended block, tokens only, every selector under .tl. Motion only happens when reduced motion is not asked for.
- tests/desk/S-018/view.mjs and adapter.mjs: they now report records, session_tag, session and places, the words screen, and the `decoded-card` kind.
- tests/desk/s018-adapter.test.mjs: decoded-card is taken out of the "not built" list.
- tests/desk/s020-sheets.test.mjs is new, with 22 tests. Each of seven sheets has a DOM path test (open, Escape, close mark, scrim): the event sheet, handover card, card sheet, wait sheet, SessionList, reader and Words.

## Why
Brief P-005-S-020-builder-sheets.md: AC13, AC51, AC53 and AC57, drawn as the frozen v56 design draws them.

## What I verified (commands and results)
- Locked runs with `S018_CLONES=/home/user` and my own TMPDIR, emptied after each run, compared by test name with 225de94f. S-024 was run from orch/P-005-M7's tests/acceptance/S-024 placed over the commit.
  - S-020: 292 ok / 147 fail before → 321 ok / 118 fail now. 0 regressions, 29 newly passing.
  - S-023: 306 / 139 before → 335 / 110 now. 0 regressions, 29 newly passing.
  - S-024: 314 / 139 before → 343 / 110 now. 0 regressions, 29 newly passing.
  - The 29 newly passing checks: AC13 ×2, AC57 for every card kind including AC57B stop, hold and merge, and J17 unreadable, T16, T29 and AC51-missing.
- `npm --prefix src test`: 1797 pass, 0 fail.
- `npm --prefix src run build`: "build: PASS (3 connected projects; 55 page modules in step)".
- `cmp`: all seven src/lib/tl-*.js files match their src/public/lib copies.
- `surface_guard.py diff --range 225de94f..build/builder/S-020-sheets --branch build/builder/S-020-sheets`: OK, 2 commits checked.

## What's undone
- J17 T3 (a run's session should read "not recorded"): the J1 reader gives check and deploy events the commit's session (src/lib/events.js:396, :416, :438). I left it alone because it is the J1 reader, not this piece.
- J17 "present" (batch 1 session keys shown): the J16 reader does not yet read batch 1's keys.
- AC53 "one kind and one name everywhere", J17 T21 and AC12's waiting-line test: in the D3 J4 cases, home and the page draw the entry 0 times, so its sheet has nothing to give places from. The cause is the waiting list (J4) and how it is placed, not the sheets.
- J13 three kinds: "J4 lists no missing card entry". J4 does not list that kind.
- J13 awkward: a step that is no longer waiting does not show its record (for example decisions/questions/P-005-s012-pr-counted.md). It needs that file read, and I could not add a read.
- The core Waiting AC53 test needs the adapter's core Waiting view (AC20), which is not built.
- J17 T11 and the milestone places (delivers, needs, finish): milestone sheets are not in this brief.
- Not built yet:
  - dotted-underline words outside the wait sheet
  - More's Words (More is not built)
  - the bell's sheet
  - the batch 1 cards for handover, question and gate (AC57B): J4 does not list a handover.

## What's needed outside my lane
- J1 reader, src/lib/events.js: a run's session should be NR (T3).
- J16 reader: read batch 1's session keys.
- J4 / tl-waiting: list the missing card and handover kinds, and place the D3 J4 entries.
- S-025: the reads that the reader and the no-longer-waiting record need.

## Open questions
1. A locked check contradicts the frozen design. tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs:124, and the same in S-018's copy at :135, wants the order Strike < Tests < Automatic checks < Stop card < Who does the work. But:
   - the frozen Glossary (docs/design/mockups/timeline-v56-craft.html:12019-12048) puts Who does the work first and Stop card before Strike;
   - the card map (docs/design/cards/README.md:45-69) puts Tests and Automatic checks before Strike;
   - specs/S-020.md:450 asks for "the card map's order".

   I kept the frozen design's order. Your ruling is needed: does the check change, or the design?
2. specs/S-020.md:450 also asks that each waiting kind's name be the same in the Words sheet. The frozen Glossary has no entries for J4's names (Design gate, Failure card, Question, Deploy and so on). I added nothing, per "add nothing" in the brief.
3. timeline.js has 4 small hunks, against the brief's "three changes per shared file". Please confirm that is acceptable, or say which one to fold.
