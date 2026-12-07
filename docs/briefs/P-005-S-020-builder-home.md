# Brief: the Builder builds the timeline's home, its states and banners (S-020, M7, piece D: the sizing order's piece 9)

*Written by the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y), 7 December 2026, under the owner's ruling "In pieces, here (Recommended)" (decisions/questions/P-005-m7-build-route.md) and the start prompt "Keep building M7 in pieces, each reviewed before it joins item/P-005".*

surface owner: builder   spec: S-020 (frozen)   budget: one session
Worktree: /tmp/claude-0/s/954784658202/scratchpad/wt-builder4, on `build/builder/S-020-home` from item/P-005 at b92d9822 (pieces A to C: the reader, the addresses, the kept place and the shell). Run `npm --prefix src ci` first.
The repository copies: /home/user/Service-Desk, /home/user/Model-Lab, /home/user/Personal-Org-Operating-Model, /home/user/portfolio, at full history. Run every locked check with `S018_CLONES=/home/user`. Read them; never write to them.
Commit with `git -c user.name=builder -c user.email=builder@agents.invalid commit`; subject a plain title; trailer paragraph `Agent-Session: session_01QBwHGMqJcjZ5yHMTcjdg5Y/builder-S020-home`, `Spec: S-020`, `Outcome: <one plain sentence>`. No model names, no co-author lines. Do not push or merge. Commit as you go.

In scope: src/lib/** (e.g. a new src/lib/tl-home.js), their byte-identical copies in src/public/lib/ and src/tools/build.mjs's list; src/public/timeline.js, src/public/timeline.css, and src/public/sandbox.js only where the timeline's draw needs it; tests/desk/** (your tests in tests/desk/ itself; the adapter tests/desk/S-018/adapter.mjs and view.mjs). Out of scope: as piece C's brief (docs/briefs/P-005-S-020-builder-shell.md on main): no core screen changes, no tests/acceptance/**, checks/**, specs/**, governance/**, docs/design/**, src/notify/**, src/functions/**, src/config/**, src/package.json.

## Where things stand
- Locked suite at b92d9822: 512 tests, 198 pass. Desk suite: 1669 pass. Run both first and keep the outputs for the compare.
- Piece C drew the shell with empty frames; this piece fills home.
- A follow-on plan, S-022, is in its freeze; it changes the numbering, stall and a few readings, not home. Build to S-020 as frozen; do not take S-022's changes in this piece.

## This piece
1. **Home (AC9, the home part; AC14; AC15; AC16; AC54; J7's outside check → the desk):** DeskHome under HomeHeader's band: what waits on the owner first (PriorityList), "Projects" with WaitGroup cards (name, PhaseSeries, the two-week strip, ProjectLine), the quiet group ("Nothing waits on you in …") that unfolds; the live label and read ages (AC14), the being-read state, the 4-minute Late banner; the stopped banner (AC15, from J7's handed state); a failed read's states (AC16); the nothing-waiting state (AC54) and the Needs-you badge. As the frozen design (v56) and the library draw them; add nothing.
2. **What waits:** PriorityList and the badge read the waiting list (J4, AC18). If J4's list is not built yet (it is M8's in the sizing order), build only what home needs to show every waiting step by name and the badge's count, from J4's form, and say exactly what you built of J4 and what is left; if that is too large for this piece, stop that part and report it. The desk must never show "Nothing needs you" or no badge while something waits (Design review, piece C round 1, finding 3: the timeline's landing must not hide a waiting decision). M7 does not reach main until home shows what waits.
3. **Carried from piece C's reviews (decided by the Chief of Staff):**
   - A fresh open of the desk (not a reload) counts as moving on: AC48's kept not-found line is dropped on a bare open; a reload keeps it.
   - The kept line is checked for shape on load (`words` and `code` strings only); anything else is dropped, never drawn.
   - The kept place's scroll restore retries until home's content is drawn, as the core's restoreScroll does (sandbox.js around :5813-5834).
   - The "Today's home" link stays at the foot of home's frame, after the drawn screen.
4. **The locked checks for this piece:** S-019's s019-d2-ac9-14-16-54-home, the J7 outside-check files, and whatever `view` cases home needs; name which pass after and which still wait on later pieces, and why. Say which of piece C's five vacuous passes now pass for real.

## Rules
As piece C's brief: three changes per shared file; tests in tests/desk/ itself; never edit tests/acceptance/**, checks/**, specs/** or governance/**; a locked check that contradicts the spec, or the spec the code, stops that part and is reported with file and line; the design is frozen (v56, library 71); no core screen changes; if the piece is too large, commit a coherent part and say what is left.

## Done means
The summary lines of: the locked suite before and after with a compare by test name (no test that passed before fails now); `npm --prefix src test`; `npm --prefix src run build`; `cmp` of each copied file; `python3 governance/checks/surface_guard.py diff --range b92d9822..build/builder/S-020-home --branch build/builder/S-020-home`; `git status` clean.

Return the six-part contract: changed (by file) · why · verified (command + output) · undone · needed outside your surface · open questions; with the tip commit and the lines of code and tests added; starting `## What this means for you`.
