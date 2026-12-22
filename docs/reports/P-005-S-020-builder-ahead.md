## What this means for you

Piece 14 is built and pushed on `build/builder/S-020-ahead` (head 004ba419, five commits on top of 3fe8bd6c). What it adds:
- A project's page now has its **summary line**, for example "Design · 1 thing waits on you" or "Nothing waits on you". Tapping it opens **About this project**.
- The page now ends in **Ahead**, drawn from the project's own plan: the rest of the current phase, the next gate in blue, each milestone to come, the later gates and phases, **Not milestones yet**, **Change the order** and **Ask for something to become a milestone**.
- Each milestone opens its own **card**, which shows the dashed empty ring.
- A project with no plan shows "No plan on record yet" and **Ask for its plan to be shown here**.

Wherever no record holds something, the page says "not recorded" or the design's own words ("No estimate yet", "No phases yet"). No mockup example is shown.

The full desk suite passes (1853 of 1853). No locked check that passed before fails now, except tests that read the live clones while other builders were pushing to them. Those fail at the base too.

**One thing needs your decision:** commit e5522dd5 went in under the default identity "Claude <noreply@anthropic.com>" because I forgot the `-c user.name=builder` flags. Because of it, `surface_guard` fails on the range. The brief says never amend, rebase or force, so I left the history as it is and pushed without forcing. Two ways to fix it, either needs your OK:
- (a) Re-sign that commit on a new branch: cherry-pick 3fe8bd6c..004ba419 onto a fresh `build/builder/S-020-ahead-2` as builder. No force push is needed.
- (b) Accept it for this merge.

## 1. What changed, by file
- **src/lib/tl-ahead.js** (new, with its copy in src/public/lib/):
  - `summaryLine` and `summaryNode`: ProjectSummary's line. Until T17's record exists it gives the phase from the status file plus what waits, or "Checking <project>…", or "Can't read since <time> · tap for what to do" (L-0093's time). Its short form is "Can't read since <time>".
  - `aboutSheet`: purpose and where it stands read "not recorded". It shows the decoded card with idea, established, not yet, next and heading each "not recorded" and no outlook mark, then its phases, then what waits: Nothing, the count, or "Unknown while the desk can't read it" with Try again and Open on GitHub.
  - `planOf` and `notYetOf`: read section 3 of the plans (a dropped milestone is left out; only standard steps marked "taken on" count), then a plan's `## Not milestones yet` and intake/later-work.md.
  - `aheadModel` and `aheadNode` (AheadSection, GateRow):
    - The rest of the phase: the current milestone's row, the planned steps after Now (empty, since no record holds them yet), and the standard steps not started, folded.
    - Your next gate in blue. It opens its sheet only when J4 lists that gate as open.
    - Milestones to come show what each delivers ("not recorded"), Done when in the plan's own words, the state and "No estimate yet". No outlook is drawn.
    - Then the later gates and phases, Not milestones yet, and the two asks.
    - The asks' sheets (AheadSheets) are drawn hidden. Record the order and File the question each say "This can't be recorded yet…", because T31's record has no place yet. The order changed on the phone shows "Changed · not recorded".
  - `milestoneSheet` and `gaugeOf`: a milestone's card, with what it delivers and what it needs "not recorded", "No estimate yet", Done when, the dashed empty ring, and its plan as a record.
- **src/lib/tl-page.js** (and its copy):
  - Draws the summary line under the top row, only when the read is ok. While the page is being read or can't be read, the block above the list says the same words once (S-025 AC6).
  - Ahead replaces the divider-only block.
  - About and milestone sheets are added to `overlayOf`.
  - `pagePlaces` now gives: phase pill, project summary, project name, phase series (null), action plan (null), outlook mark (null), ahead, not milestones yet, steps next (null).
  - `stateNode` uses the shared `cantSinceOf`.
  - Milestone rows now carry their `id`.
- **src/lib/tl-sheets.js** (and copy): `sheetFrame` is exported.
- **src/lib/tl-shell.js** (and copy): `textOf` and `controlsOf` skip `hidden` nodes, so hidden sheets add no words or controls.
- **src/public/timeline.js**, three changes: `pageOf` passes the status phase; a click listener of its own opens and closes Ahead's sheets (close mark, scrim, focus back to the button), moves rows, keeps the order in this opening's page view, and redraws when the sheet closes; Escape closes an open Ahead sheet first.
- **src/public/timeline.css**: one appended block, tokens only.
- **src/tools/build.mjs**: `tl-ahead.js` added to the list.
- **tests/desk/fake-dom.mjs**: adds `hidden`, siblings, `before`/`after` and `focus`.
- **tests/desk/s020-ahead.test.mjs** (new): 11 tests, including two that drive the DOM:
  - Change the order: open, scrim, focus, move down, Record says it can't be recorded, closing redraws Ahead with "Changed · not recorded".
  - The ask: the close mark, the scrim and Escape each close it, focus goes back, and the address is unchanged.
  - About and a milestone's sheet: each opens by its address over the scrim, and Escape returns to the page.

## 2. Why
S-020 AC52, with AC55's record for each part, AC57's decoded card and AC21's order and ask, built as the brief and the frozen design (v56 ahead.js, the library at version 72) draw them.

Three fixes came from my own regression runs:
- Ahead had said "Checking <project>…" a second time on the page; it now says it once.
- My scrim had shared the `tl-scrim` class and broke the existing sheets' scrim test.
- A standard milestone's id had been showing, against PlainTitle; it is hidden again.

AC56's locked check flagged a milestone row as "a search control" because its Done when text contains "research". Rows now carry a short aria-label (name and state).

## 3. What I verified
- `npm --prefix src test` with `S018_CLONES=/home/user`: 1853 tests, 1853 pass, 0 fail (`desk3.txt`).
- `npm --prefix src run build`: "build: PASS (3 connected projects; 56 page modules in step)".
- `cmp` of src/lib and src/public/lib for tl-ahead.js, tl-page.js, tl-sheets.js and tl-shell.js: identical.
- `surface_guard.py diff --range 3fe8bd6c..build/builder/S-020-ahead --branch build/builder/S-020-ahead`: FAIL, one violation, e5522dd5's author (see above). The path checks are clean.
- Locked runs. Base = 3fe8bd6c; head = 74f1ea22, with the AC56 test re-run at the final code.

| Suite | Base pass / fail / skip | Head pass / fail / skip |
|---|---|---|
| S-025 | 389 / 106 / 25 | 384 / 111 / 25 |
| S-024 | 348 / 104 / 25 | 347 / 105 / 25 |
| S-023 | 339 / 105 / 25 | 338 / 106 / 25 |
| S-020 | 325 / 113 / 25 | 324 / 114 / 25 |

- **AC56** failed at 74f1ea22 in every suite (the "research" words). It is fixed in 5d5cd98d: re-run at the final code, it passes in S-025, S-024, S-023 and S-020.
- **The other four S-025 differences** are the S-025 "item 2" tests: a push during a first open, a push from a kept store, a rewritten main diverged, and a rewritten main 404. They read the live clone in /home/user/Service-Desk, whose branches moved during the run (build/builder/S-020-page at 23:25; a claude/chief-of-staff branch later). Re-run back to back, the base also failed two of these tests and the head failed four, every failure for the same missing-event or missing-branch reason. My piece does not touch the reads.
- **Newly passing tests: none.** The two AC52 J17 tests still fail, but only on places outside this piece:
  - the four-projects test now fails only on `project line` (4 projects) and on home's `handover flag` and More's `spend`, `ceiling` and `usage`;
  - the levels test fails only on `project line`, `sprint line` / `sprint branch 3.1.1`, and the gate sheet's `gate gauge`. That last one fails because at 13 Nov the read is still "Checking", so J4's gate isn't on the page (S-023/piece D).
  - Everything AC52 itself names now passes: phase pill, ahead, project summary, purpose, where it stands, not milestones yet, steps next, and the milestone sheets' delivers, needs, finish, done when and gauge.
- **S-025 AC5 limits**, measured with a script over S018-D2-levels (60 events), pageModel plus pageNode, 3000 times, 3 runs each:
  - Redraw time: base 0.84 / 0.84 / 0.91 ms, head 0.83 / 0.81 / 0.86 ms. No measurable increase, because Ahead is memoised per list built plus its inputs.
  - Markup per redraw: 19,851 bytes at the base, 37,248 at the head (+17.4 KB, the Ahead rows and its three hidden sheets).
  - Worker hand-off: nothing added. The plan is parsed on the main thread from the files already kept there.
- **Contrast, computed from the tokens:**
  - text-2 on ground: 4.84 light, 7.33 dark
  - text-2 on the wait wash: 4.77 light, 5.03 dark
  - accent-on-tint on accent-tint: 5.87 light, 8.6 dark
  - text-2-on-field on fill: 5.55 light, 4.86 dark

## 4. What is undone
- `project line` (T12, "under its name") is drawn nowhere on the page, so I give no place for it rather than a "not recorded" nobody can see. MapCard's or ProjectHeader's piece should draw it.
- About opens from the summary line only. TopCapsule's More doesn't exist yet (piece 13 or the bell's piece).
- The summary line sits in its own slot under the top row. Piece 11's MapCard should call `summaryLine(m)` or `summaryNode(m)` and drop the slot; one line to remove when merging (`summaryShown(m) ? summaryNode(m) : null` in `pageNode`).
- The changed order is kept for this opening of the desk only, not across reloads.
- The milestone level rows in the list carry no Gauge; only Ahead's rows and the milestone sheet draw the ring.
- A phase's "what it is" line reads "What it is: not recorded".
- PlanAheadMap, the map's view of what's ahead, belongs to the map card (piece 11).

## 5. Needed outside my lane
- The decision on e5522dd5 (above).
- In the live desk, Not milestones yet reads intake/later-work.md only if the page's reads fetch it. They may not, which is read and budget logic under S-025/S-026, so in the live desk it may read "not recorded" even though the adapter's cases show the list.

## 6. Open questions
1. Where should `project line` (T12) sit on a project's page?
2. Should the order changed on the phone be kept on the device across reloads, or for this opening only, as built? AC21 says "kept on the phone only".

Files: /tmp/claude-0/s/370755368728/scratchpad/wt-ahead/src/lib/tl-ahead.js, /tmp/claude-0/s/370755368728/scratchpad/wt-ahead/src/lib/tl-page.js, /tmp/claude-0/s/370755368728/scratchpad/wt-ahead/src/public/timeline.js, /tmp/claude-0/s/370755368728/scratchpad/wt-ahead/src/public/timeline.css, /tmp/claude-0/s/370755368728/scratchpad/wt-ahead/tests/desk/s020-ahead.test.mjs. Run logs: /tmp/claude-0/s/370755368728/scratchpad/b-ahead/runs/ (base-*.tap, head-*.tap, re-*-S-025.tap, desk3.txt); comparison script /tmp/claude-0/s/370755368728/scratchpad/b-ahead/cmp.py.
