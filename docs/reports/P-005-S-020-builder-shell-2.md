# P-005: the Builder's return on M7 piece C, round 2, verbatim

*Recorded by the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y). The same Builder, resumed with the round 1 reviews, 7 December 2026, about 15:01 to 15:09 UTC, tip 5fd66a2f. Its return follows unchanged.*

## What this means for you
Nothing failed and nothing was skipped. Every blocking design finding from round 1 is fixed except item 3, which the Chief of Staff said is not a code change and records separately.
- **The link:** the link back to today's home now looks like the design library's blue text button, in light and dark. It sits at the foot of the timeline home's frame, after the screen drawn there, never above the home header.
- **The edge:** the frame now sits 16 pixels from the screen's edge, as the rest of the desk does.
- **The not-found line:** it no longer puts placeholder words in quotation marks. Its words come first, and any id follows them in grey.
- **The smaller fixes:** these were asked for now and are done:
  - an empty page no longer scrolls;
  - the line survives a reload until you move on, and never comes back after a visit to today's screens;
  - one apostrophe style is used throughout;
  - an address naming a project followed by an unknown part now opens that project, not home.

Two things were left as asked:
- the Now button stays drawn but untappable until piece 10;
- the scroll-restore retry is left to the piece that draws the first screen.

The dark selected-tab colour was not touched; it goes to you. Nothing here is irreversible: two new commits on the local branch, nothing pushed or merged.

Tip: 5fd66a2fabad525820b29becbe785e1625141608 on build/builder/S-020-shell in /tmp/claude-0/s/954784658202/scratchpad/wt-builder3. Two new commits, 24a6da2e and 5fd66a2f, on top of 34672f2c, with no amend and no rebase. Both are by builder <builder@agents.invalid> as author and committer, with the trailers Agent-Session: session_01QBwHGMqJcjZ5yHMTcjdg5Y/builder-S020-shell, Spec: S-020 and Outcome:.

Lines since round 1:
- **Code:** +148/−86 in the Builder's own files, plus +60/−38 in the byte-identical copies.
- **Tests and adapter:** +95/−1.

## 1. Changed (by file)
- **src/lib/tl-address.js** (copy in src/public/lib/):
  - **Plain words (Design 4):** `parseTimeline` now reports a missing part as `{ missing: 'project'|'event'|'sheet'|'record' }` and an unknown part as `{ part }`. The new `notFoundParts` gives `{ words, code }`, for example "Can’t open that address: it names no project", or "Can’t find that event in what the desk has read" with the id as the code.
  - **One string for the adapter:** `notFoundLine` and `lineText` still give the line as one string. `resolvePlace` also returns `notFoundParts`.
  - **Apostrophes (Design 11):** curly throughout.
  - **Nearer project (Reviewer 2):** `<repo>/<unknown part>`, with no form letter, now opens the project with the line. It used to read "repo/part" as one project and open home.
- **src/lib/tl-shell.js** (copy):
  - **Grey id (Design 9):** AC48's block draws its words, then the id in `<span class="code">`.
  - **Link place (Design 2):** the "Today’s home" link moved to the foot of home's frame, after the drawn screen. The words are unchanged.
  - `textOf` now trims each part, so the words and the id are joined by one space.
- **src/public/timeline.css:**
  - **Link colour (Design 1):** the link's rule is now `html.tl-page .tl a.tl-textbtn` (0,3,2), which outweighs `.tl a` (0,1,1) and sandbox.css's `html.sb a:where(…)` (0,1,2). It is accent-text in both themes, on the timeline only.
  - **Edge and padding (Design 5 and 7):** a new rule, `html.tl-page body { padding: 0 <safe-area insets> }`, holds only on timeline pages. `.tl` loses its `margin: 0 -12px`, so the frame is the screen's width. Back, the link and the not-found block sit at 16, and the 120 px bottom room no longer doubles `.tl`'s own.
  - **Grey id style:** `.tl-cant .code` is 13/18 in text-2, as the library's `.code` is.
- **src/public/timeline.js:**
  - The page's timeline state now lives in `createTimeline(store)`, one per opening, instead of module globals. Its methods are `view`, `forgetSaid`, `keepPlace`, `restorePlace` and `leftPlace`.
  - **Kept across a reload (Design 8):** AC48's line is kept on the device under `desk-tl-said-v1` with its address. It goes when the owner opens any other place.
- **src/public/sandbox.js:**
  - It makes one `createTimeline(store)` at start and uses its methods.
  - **Gone after a core screen (Reviewer 8):** every core-screen draw calls `timeline.forgetSaid()`, so the line never comes back after a core screen, even after a reload.
- **tests/desk/S-018/view.mjs:** the adapter draws the line from `notFoundParts`, as the page does.
- **tests/desk/s020-shell.test.mjs:** six new tests:
  - plain unquoted words, the grey id and one apostrophe;
  - `<repo>/<part>` opens the project;
  - the link's place after the drawn screen, and its TextButton rule;
  - the 16 px frame with no body gutter or bottom room;
  - 4.5:1 for the grey id on its block, and for the link on the ground, in both themes;
  - in the fake page: the line is kept across a reload, then gone after `#/` and after a later reload.

## 2. Why
The Chief of Staff's round 1 message:
- Design blocking 1, 2, 4 and 5, with the ruling on the link's place.
- Non-blocking Design 7, 8 and 11 and Reviewer 2 and 8, to fix now.
- Design 9: the "code in grey" form, applied with item 4.

Left as instructed:
- **Design 10:** Now stays drawn disabled until piece 10.
- **Reviewer 4:** the restore retry belongs to the piece that draws the first screen.
- **Design 3:** not a code change.
- **Design (c), the dark tab contrast:** unchanged, for the owner.

## 3. Verified (command and output)
- **Locked suite:** `S018_CLONES=/home/user node --test tests/acceptance/S-020/` gives 512 tests, 198 pass, 235 fail, 79 skipped, the same as round 1's after.
  - Compared by name with round 1's after.tap: 512 names on both sides, 0 that passed before and fail now, 0 newly passing.
  - Against 07a461ff: 0 lost, 20 newly passing, the same 20 as round 1.
- **S-018 J13 file:** `S018_CLONES=/home/user node --test tests/acceptance/S-018/d2-j13-addresses.test.mjs` gives 15 tests, 4 pass, 11 fail. Against round 1: 0 lost, 0 new.
- **S-019 J13 file:** `S018_CLONES=/home/user node --test tests/acceptance/S-019/s019-j13-addresses.test.mjs` gives 18 tests, 15 pass, 3 fail. Against round 1: 0 lost, 0 new. The 3 still wait on J4's `waiting-list` kind, as in round 1.
- **Desk suite:** `npm --prefix src test` gives 1669 tests, 1669 pass, 0 fail. That is round 1's 1663 plus 6 new.
- **Build:** `npm --prefix src run build` reports `build: PASS (3 connected projects; 51 page modules in step)`.
- **Copies:** `cmp src/lib/X src/public/lib/X` reports tl-address.js, tl-place.js and tl-shell.js identical.
- **Surface guard:** `python3 governance/checks/surface_guard.py diff --range 07a461ff..build/builder/S-020-shell --branch build/builder/S-020-shell` reports `OK: 5 commit(s) in 07a461ff..build/builder/S-020-shell checked (0 merge(s) skipped, 0 exempt, 0 human)`, exit 0.
- **`git status`:** clean.
- I did not re-run the Design reviewer's Playwright renders. Both fixes are held by desk tests, but only by reading the rules: the link's computed colour against sandbox.css, and the x = 16 edge.

## 4. Undone
- **Now:** drawn disabled until piece 10 (Design 10, as instructed).
- **Scroll restore:** still once per address at the first draw. The retry is left for the piece that draws the first screen (Reviewer 4, as instructed).
- **Still adapter-only:** the page still passes only the connected projects to `resolvePlace`. A missing event or step is still caught only in the adapter until the piece that puts the reader on the page (Reviewer 6, carried).
- **Vacuous passes:** the five passes that hold only because the frame is empty are unchanged, and should still not be counted (Reviewer 5).
- **Dark selected tab:** 2.49:1, for the owner.

## 5. Needed outside my surface
- **Owner:** a ruling on the dark selected-tab contrast (Design (c)).
- **Chief of Staff:** record that item/P-005 is not deployed and that the landing waits for the Build gate (Design 3), as you said you would.
- **Design reviewer:** re-render the link (accent-text, foot of home) and the x = 16 edge in round 2.

## 6. Open questions
- AC48's line now lasts across reloads until the owner opens any other place, a core screen included. Please confirm that "moves on" includes leaving to today's screens and coming back. I read it so, which matches the Reviewer's finding 8.
