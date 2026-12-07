# P-005: the Builder's return on M7 piece C, round 1 (brief docs/briefs/P-005-S-020-builder-shell.md), verbatim

*Recorded by the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y). The Builder ran on build/builder/S-020-shell from 07a461ff, 7 December 2026, 03:18 to 03:50 UTC, tip 34672f2c. Its return follows unchanged.*

## What this means for you
Nothing failed and nothing was skipped, but four things need a ruling or a look. First, in dark mode the frozen design's selected tab draws a blue icon on a grey pill at about 2.5 to 1. The criterion asks for 3 to 1. I kept the design's colours as they are, since the design is frozen and I may not add a colour. Second, the frozen design has no words for two new things: the line that says what could not be found, and the one link from the timeline's home back to today's home. I wrote plain words for both, and the Design reviewer should check them and where the link sits. Third, five checks that look for something being absent now pass only because the screens inside the new frame are still empty. They prove nothing yet. Fourth, I read a notification tap on an old-style link as still belonging to today's desk, not as a bare open. You or the reviewer should confirm that reading.

What the merge brings: opening the desk with no address now lands on the timeline's own home at `#/t/`. That home shows the floating tab bar (Desk, Needs you) with the round Now button, and one link back to today's home. Every address today's screens use still opens exactly what it opened before. The timeline's places have one address each. A link to something that no longer exists opens the nearest place with one line saying what was missing. The phone keeps where you were on each place. The screens inside the frame are drawn empty until the later pieces build them. Nothing is irreversible: it is all on a local branch, not pushed or merged.

Tip commit: 34672f2c996116e6dabeab760170aab82423ae4f, on build/builder/S-020-shell in /tmp/claude-0/s/954784658202/scratchpad/wt-builder3. There are three commits, all by builder <builder@agents.invalid> with the trailers Agent-Session: session_01QBwHGMqJcjZ5yHMTcjdg5Y/builder-S020-shell, Spec: S-020 and Outcome:.
Lines added: code 642 of the Builder's own (src/lib 383, src/public/sandbox.js 42, timeline.js 85, timeline.css 131, build.mjs 1), plus 383 lines of byte-identical copies in src/public/lib. Tests and adapter: 471 new (view.mjs 126, s020-shell.test.mjs 314, adapter 6, edits to five desk tests 25).

## 1. Changed (by file)
- src/lib/tl-address.js (new; copy in src/public/lib/; listed in src/tools/build.mjs) — J13's addresses as a pure module:
  - every form under `#/t/` (home, needs, bell, more, words; `p/<repo>`, `/e/<event id>`, `/s/<kind>/<id>` for all fourteen sheet kinds, `/r/<record path>`), with ids percent-encoded;
  - `<repo>` accepted either way (short; owner/repo encoded; owner/repo with a bare slash), written back as the desk's own J1 project name;
  - `isBareOpen` and `startAddress`: no fragment or an empty one goes to `#/t/`;
  - `isTimelineAddress`: only `#/t` and `#/t/…`; `#/tx`, `#t/`, `#/p/t` stay core;
  - `resolvePlace`: the nearest existing place, plus AC48's one line;
  - `backOf` and `tabsOf`: Back and Desk go to `#/t/`.
- src/lib/tl-place.js (new; copied; listed) — AC10's kept place, per address, on the device: scroll, sheet scroll, open bubble, picks and typed words. Reads change none of it, and the oldest of 40 places is dropped first. Unwritable storage is harmless. `memoryStore` serves the adapter and the tests.
- src/lib/tl-shell.js (new; copied; listed) — the shell as a plain tree that the page and the adapter both read:
  - the frame, with each unbuilt screen as an empty frame;
  - TabBar (Desk, Needs you, links to `#/t/` and `#/t/needs`) and RoundButton Now (drawn disabled until piece 10);
  - Back (TopButton) on a project's page, linking to `#/t/`;
  - AC48's line in ProjectStates' can't-read block;
  - on home only, the link to the core home `#/` (TextButton);
  - Phosphor icon paths taken verbatim from the library previews, plus `toHtml`, `textOf` and `controlsOf`.
- src/public/timeline.js (new) — turns the tree into elements and keeps AC48's line until the owner moves on. It restores the kept scroll once per opening, and it adds timeline.css to the page on the first timeline draw, so index.html stays unchanged.
- src/public/timeline.css (new) — the base stylesheet:
  - every colour and shadow token of docs/design/library/tokens.json, light and dark (generated from the file, values unchanged), plus its space, radius and size tokens;
  - the system font stack from tokens `type.families.sans` (ruling 2A);
  - the library's shapes for the tab bar, tab, round button, circle button, text button and can't-read block, at the v56 mockup's positions;
  - everything scoped under `.tl` or `html.tl-page`;
  - motion only inside a `prefers-reduced-motion: no-preference` block, solid glass under reduced transparency or more contrast, and long ids that wrap instead of scrolling sideways.
- src/public/sandbox.js (+42 lines, no deletions):
  - `parseRoute` sends `#/t…` to a `tl` route before the core rules; the core rules are untouched;
  - `startSandbox` turns a bare open into `#/t/`, unless the address carries a core notification tap `?open=`;
  - the render branch draws the shell, puts the address right when it was not canonical, and switches `html.tl-page` against the core's `v2-page`;
  - a passive scroll listener keeps the place.
- tests/desk/S-018/adapter.mjs and new tests/desk/S-018/view.mjs — the `view` kind:
  - answers address, surface (timeline or core), screen, project, sheet, reader, not_found, centre and typed, plus text, html and controls from the shell tree;
  - follows the taps `open <address>`, `reload`, `read` (next_reads) and `open the core home` (follows the shell's own link);
  - core places use the page's own `parseRoute`;
  - fields for screens not yet built are given in the contract's form, empty, and named in an extra `not_built` list.
- tests/desk/s020-shell.test.mjs (new, 12 tests):
  - J13 round trips and the repo forms;
  - the start and bare open; AC48's nearest places;
  - Back and the tabs;
  - every core address's `parseRoute` result, equal to a table recorded from 07a461ff (29 addresses);
  - the page in the fake DOM: a bare open goes to `#/t/` and the shell; `#/` and `#/p/<name>` give the core screens; the not-found line appears and then goes;
  - the kept place;
  - the shell tree;
  - AC17: font, tokens, 44 by 44, widths, contrast.
- Desk tests updated for the spec's new landing:
  - ac24-work-ahead, ac81-bar-type and notify-ac75 (two openings) open the core home at `#/` instead of `''`;
  - notify-ac74-desk's "plain / is the desk's Home" now checks that plain `/` lands on `#/t/` with the shell, and that `#/` is the core Home with nothing to put right;
  - s018-adapter.test drops `view` from the not-built kinds.

## 2. Why
These are brief items 1 to 5: J13, AC48, AC10, AC9's start and link, and AC17's base. The bare open goes to `#/t/` by the J13 and AC9 wording (the owner's answer to open question 35). Core addresses keep their routes by J13 and the brief's rule that no core screen changes. Every value comes from the frozen library (v56, library 71); nothing new was added beyond the two unwritten word sets noted below.

## 3. Verified (command and output)
**The locked S-020 suite:** `S018_CLONES=/home/user node --test tests/acceptance/S-020/`

| | tests | pass | fail | skipped |
|---|---|---|---|---|
| Before (07a461ff, in a scratch worktree) | 512 | 178 | 255 | 79 |
| After (34672f2c) | 512 | 198 | 235 | 79 |

- Compare by test name (a script over the TAP files): 512 names on each side. Passed before but not now: 0. Newly passing: 20.
- 15 of the 20 are J13's:
  - `#/t/` and the four top places;
  - `#/t/p/<repo>`;
  - `/e/` at the pointer;
  - the event sheet;
  - the record reader;
  - each place's own address;
  - reload keeps the place;
  - project not connected;
  - event not in the read;
  - old id form treated as not found;
  - another device;
  - across each read;
  - about, sessions, milestone and handover sheets;
  - `#/` and `#/p/<name>` give the core home and project page;
  - start and bare open give `#/t/`, and the link gives `#/`.
- The other 5 pass only because the frame is empty: AC51 (no session start without a piece), AC53 #2, AC56 #2, "J7 up" #2 and "J7 late" #2. They are checks that something is absent; they say nothing yet.

**The S-018 and S-019 address files on their own:**

| File | Before | After | Compare |
|---|---|---|---|
| `S018_CLONES=/home/user node --test tests/acceptance/S-018/d2-j13-addresses.test.mjs` | 15 tests, 0 pass, 15 fail | 15 tests, 4 pass, 11 fail | 0 lost, 4 new |
| `S018_CLONES=/home/user node --test tests/acceptance/S-019/s019-j13-addresses.test.mjs` | 18 tests, 0 pass, 18 fail | 18 tests, 15 pass, 3 fail | 0 lost, 15 new (the same J13 tests as S-020's) |

The S-018 file's tests are superseded for S-020. Its 4 new passes are old `#/p/…` addresses, which now open as core places.

**Still failing in J13, and why:** three tests wait on J4's `waiting-list` kind, which is not built. Each fails with "the waiting-list result's `waiting` is not a list of J4 entries":
- the waiting world's `s/wait` and `s/<J4 kind>`;
- a step no longer waiting (AC24);
- the hold, merge and missing-card sheets.

**Other checks:**
- `npm --prefix src test`: 1663 tests, 1663 pass, 0 fail (before: 1651 pass; plus 12 new).
- `npm --prefix src run build`: `build: PASS (3 connected projects; 51 page modules in step)`.
- `cmp src/lib/X src/public/lib/X` for tl-address.js, tl-place.js and tl-shell.js: all identical.
- `python3 governance/checks/surface_guard.py diff --range 07a461ff..build/builder/S-020-shell --branch build/builder/S-020-shell`: `OK: 3 commit(s) in 07a461ff..build/builder/S-020-shell checked (0 merge(s) skipped, 0 exempt, 0 human)`.
- `git status`: clean. The scratch baseline worktree was removed.

## 4. Undone
- The screens inside the frame are empty frames (pieces 9 to 14): home's lists, a project's rows and centre, the sheets, the reader, the bell and last look, More and Words. Now is drawn disabled until piece 10. Back is a single TopButton until TopPills (piece 10).
- On the page, only "project not connected" is caught. The page does not run the reader yet, so a missing event or step opens as asked there. The adapter does check events, handovers and sessions against the read. Milestone ids and J4 steps open as asked everywhere until the sheets piece and J4's list exist.
- The page keeps only scroll per address for now. tl-place.js already holds the bubble, picks and typed words for the screens that bring them.
- The three J4-dependent J13 checks listed above.

## 5. Needed outside my surface
- Design reviewer:
  - the not-found words (tl-address.js `notFoundLine`, for example "Can't find Service-Desk: it is not a project the desk reads");
  - the link words "Today's home", taken from how open question 35 was put;
  - the link's place: top of the timeline home's frame. The spec leaves the link and its place to the Design reviewer.
- Design reviewer and owner: the dark lit-tab contrast, 2.49 to 1 (`accent` #0a6cff on `fill-selected` #3a3a3c), under AC17's 3 to 1. The desk test pins this figure as a named known exception, so any token change shows.

## 6. Open questions
1. Does the dark lit-tab contrast need a design ruling, or does the pill plus filled icon count as enough? AC17 says 3 to 1 for marks.
2. Is `/?open=<key>` (an old core notification tap with no fragment) a "bare open"? I read it as the core's own address, so it keeps today's screen. A strict reading would send it to `#/t/`.
3. After a timed read, an event that left the records keeps its open sheet ("only the owner closes what they opened"), rather than falling to the nearest place. Confirm this order of the two rules.
4. The five vacuous passes. Should the review count them only once their screens exist? The adapter's `not_built` field names what is empty.
