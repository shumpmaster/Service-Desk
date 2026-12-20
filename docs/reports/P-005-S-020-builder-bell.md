## What this means for you

The bell (M7's piece 13) is built and pushed on `build/builder/S-020-bell`, two commits (e7bd91cb, 990ece9e) on top of 3fe8bd6c. Nothing has been merged.

- **The bell:** it now sits on home (next to the ?) and at the end of each project page's top row. Its dot means one thing only: something is new since you last tapped Mark as seen. Tapping it opens "Since you last looked".
- **The sheet:** it groups what happened by project, oldest first. Each entry has two lines, and commits are folded into the step they served. Projects with nothing new share one line. One line points you to Needs you, and an alerts line follows. The Mark as seen button clears everything.
- **New marks elsewhere:** each project page shows "N new since you looked" and a dot on each new row. Home shows the same count in each waiting project's line.
- **First open:** there is no dot and no count, the bell's wording follows the plan, and home shows a welcome line.
- **Where the last look is kept:** only in this device's own storage, as one value. If the device won't let it be saved, the sheet says so.

**Locked checks:** in all four locked suites, the same five J14 tests went from failing to passing. No test that passed before fails now.

## Six-part return

### 1. What changed, by file
- `src/lib/tl-bell.js` (new; byte-identical copy in `src/public/lib/tl-bell.js`; added to the page-module list in `src/tools/build.mjs`). It holds:
  - The last look on the device: `LOOK_KEY` `desk-tl-last-look-v1`, `readLook`, `markSeen`.
  - J14's count: `newSteps` and `bellModel`. Each project's count is kept with its events list, so the minute's redraw doesn't count again.
  - The drawing: the bell, BellSheet, NewMark's count and dot, ProjectLine's count, the welcome, and `homeBell`.
  - The entries' places for the checks: `bell title <id>` and `bell outcome <id>`.
- `src/lib/tl-home.js` (+copy): the bell in HomeHeader's capsule, the welcome, and ProjectLine's count in each WaitGroup. They are handed in as nodes (`homeModel` input `bell`), so tl-home doesn't import tl-bell. That avoids an import loop: tl-bell imports tl-home.
- `src/lib/tl-page.js` (+copy):
  - The bell at the end of the top row.
  - NewMark's count on the current phase heading, on its own line. With no phase heading (a project with no plan), it heads the list.
  - Each new row's dot.
  - A `'new'` mark in `drawnRows`.
- `src/public/timeline.js`, three hunks:
  - the import;
  - the last look's state, Mark as seen (write, then redraw at once), and the bell opened from where it was tapped;
  - the bell model in `view()`, plus the bell sheet over the frame.
- `src/public/timeline.css`: one block at the end, using tokens only.
- `tests/desk/S-018/view.mjs`, the test adapter:
  - `device.last_look` is read in, and `"unwritable"` stands for storage that refuses writes;
  - the "mark as seen" tap writes the case's `now`;
  - `bell` and `last_look` come from the code;
  - the bell's places are reported;
  - "bell" is taken off `not_built`.
- `tests/desk/s020-bell.test.mjs` (new, 8 tests, marked `join-test: S-018/J14`). Among them, one DOM test drives: open from a project's page, the close mark's and scrim's address, Mark as seen, Escape, and the dot gone afterwards. Another checks contrast in both themes.

### 2. Why
This is what S-020 AC50 and J14 ask for, drawn as v56 and library version 72 draw TopCapsule, BellSheet, NewMark, ProjectLine and ProjectStates' first open.

### 3. What I verified (command and result)
- **Four locked suites**, at 3fe8bd6c (an untouched copy of it) and at 990ece9e, with `S018_CLONES=/home/user`. TMPDIR was emptied after each run. Compared by test name:

| Suite | Tests | Failing at 3fe8bd6c | Failing at head |
|---|---|---|---|
| S-025 | 520 | 105 | 100 |
| S-024 | 477 | 104 | 99 |
| S-023 | 469 | 105 | 100 |
| S-020 | 463 | 113 | 108 |

  - No test went from passing to failing in any suite.
  - The newly passing tests are the same five in each suite: "J14: the bell, its label and each project's count read the last look…", "J14: Mark as seen writes the moment it was pressed…", "J14: no last look (a first open, storage cleared)…", "J14: storage that cannot be written…", and "J14: an event whose time is "not recorded" is never counted as new".
  - The bell's own entries pass inside the J17 T11 test. That test still fails, but on J1's outcome reading (PR #494), which is older than this piece.
- `npm --prefix src test`: 1850 tests, 1850 pass, 0 fail.
- `npm --prefix src run build`: "build: PASS (3 connected projects; 56 page modules in step)".
- `cmp` of src/lib against src/public/lib for tl-bell, tl-home and tl-page: identical.
- `python3 governance/checks/surface_guard.py diff --range 3fe8bd6c..build/builder/S-020-bell --branch build/builder/S-020-bell` (run after the first commit): "OK: 1 commit(s) … checked". It wasn't re-run after the second commit, which only changes `src/public/timeline.js` inside my lane.
- **Shared-file changes** (`git diff 3fe8bd6c`, default context): timeline.js 3 hunks, timeline.css 1, build.mjs 1.
- **S-025 AC5 limits**, measured with `/tmp/claude-0/s/370755368728/scratchpad/b-bell/measure.mjs`:
  - **Worker hand-off:** nothing added. The bell is counted on the main thread from the events the worker already returns; `readPage` and the message posted are unchanged.
  - **A minute's redraw:** the bell's model takes a median of 0.024 ms with 1,000 events and 0.082 ms with 5,000. The first count takes 0.97 ms and 5.79 ms.
  - **The whole view() of a page:** median 1.0 to 2.8 ms with or without a last look (the difference is within noise).
  - The event reader ran 0 times during 30 redraws.

### 4. What is undone
- **ProjectLine's "who is at work" half (J15) on home is not drawn**, only its new count. Home holds no runs or session lines per project; only a shown page reads them.
- **The alerts count reads "not recorded".** The desk does not read J5's log in the clear, and J5's per-project counts are not built yet. The model already takes `alerts: { sent }` for when they are.
- **More** in TopCapsule is not drawn (the bell stands alone in its capsule); it is piece 14.

### 5. What I need outside my lane
- **The bell counts only projects whose list the desk holds.** That means a page read this opening, or a list kept from an earlier open. Any other project, the portfolio included, shows "Checking <project>…" in the sheet, and its count is 0 until it is read. Counting every project on open would need the page reads for every project, which S-025 and S-026 settle (not changed here).
- **The alert route's clear counts** need a read by the desk, for the alerts line.

### 6. Open questions (calls I made)
1. **The first-open sheet keeps Mark as seen.** J14 lets only Mark as seen write the last look, and the locked unwritable-storage check taps it in the first-open state. So without the button, nothing could ever be compared. v56's paragraph ("From your next visit, this shows what happened since this one", marked as an example in the mockup) would be false under that rule. I wrote instead: "Once you tap Mark as seen, this shows what happened since then, and the bell gets its dot when something is new. Nothing is marked new until then." Home's welcome is reworded the same way. Please confirm, or rule that the first open writes the look itself. That would conflict with J14's "one value, the moment the owner marked as seen", and the J13 check expects no last look after a first open.
2. **A project with no plan has no phase heading,** so its "N new since you looked" heads the list on a line of its own. The locked J14 check needs the count on such a page.
3. **Each entry shows its recorded outcome after the title,** inside the same two-line cut, so `bell outcome` names words that are actually drawn. Entries without an outcome draw only the title, as the event sheet does.
4. **Storage that can't be written:** the sheet says "Mark as seen can’t be kept on this device: its storage can’t be written here, so each visit is a first look."

Nothing from memory was used.
