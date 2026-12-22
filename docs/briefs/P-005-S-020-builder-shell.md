# Brief: the Builder builds the timeline's addresses, kept place, shell and base stylesheet (S-020, M7, piece C: the sizing order's piece 8)

*Written by the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y), 7 December 2026, under the owner's ruling "In pieces, here (Recommended)" (decisions/questions/P-005-m7-build-route.md) and the start prompt "Keep building M7 in pieces, each reviewed before it joins item/P-005, starting with the sizing order's piece 8".*

surface owner: builder   spec: S-020 (frozen)   budget: one session
Worktree: /tmp/claude-0/s/954784658202/scratchpad/wt-builder3, on `build/builder/S-020-shell` from origin/item/P-005 (07a461ff, which holds pieces A and B, the reader). Run `npm --prefix src ci` first.
The repository copies: /home/user/Service-Desk, /home/user/Model-Lab, /home/user/Personal-Org-Operating-Model, /home/user/portfolio, all at full history. Run every locked check with `S018_CLONES=/home/user`. Read them; never write to them.
Commit with `git -c user.name=builder -c user.email=builder@agents.invalid commit` (author and committer both builder); each message's subject is a plain title, and it ends with the trailer paragraph `Agent-Session: session_01QBwHGMqJcjZ5yHMTcjdg5Y/builder-S020-shell`, `Spec: S-020` and `Outcome: <one plain sentence>`. No model names anywhere, no co-author lines. Do not push or merge. Commit as you go.

In scope: src/lib/** (new pure modules for this piece, e.g. src/lib/tl-address.js), their byte-identical copies in src/public/lib/ and src/tools/build.mjs's list; src/public/** for the shell: a new src/public/timeline.js and src/public/timeline.css, the page's start and address parser in src/public/sandbox.js and index.html only as far as needed to send `#/t…` to the timeline before the core fallback; tests/desk/** (your tests in tests/desk/ itself; the adapter is tests/desk/S-018/adapter.mjs). Out of scope: src/notify/**, src/functions/**, src/config/**, src/package.json, governance/**, specs/**, experiments/**, tests/acceptance/**, checks/**, docs/design/**, and every core screen's behaviour.

## Where things stand
- Pieces A and B (the reader: J1, J2, J16, J17, J3, AC47) are on item/P-005 at 07a461ff. Their returns and reviews are on the records branch `origin/claude/chief-of-staff-handoff-ctxknd` (docs/reports/P-005-S-020-builder-reader*.md, reviews/S-020-pieces/); read them with `git show <ref>:<path>` if useful.
- Locked suite at 07a461ff: 512 tests, 178 pass. Desk suite: 1651 pass. Run both first and keep the outputs for the compare.
- The sizing order (docs/reports/P-005-S-018-builder-sizing.md 3.5): piece 8 is "Addresses, the kept place, the shell and the base stylesheet with the system font (J13, AC48, AC10, AC17), after the ruling on item 3". That ruling is made: specs/S-020.md J13 and AC48 put every timeline place under `#/t/`; the core screens keep `#/` and `#/p/<name>` until M10.

## This piece
1. **J13 (specs/S-020.md, the J13 row):** a pure module that turns each place into its one address and back: `#/t/`, `#/t/needs`, `#/t/p/<repo>`, `#/t/p/<repo>/e/<event id>`, `#/t/p/<repo>/s/<sheet kind>/<id>` (the spec's fourteen sheet kinds), `#/t/p/<repo>/r/<record path>`, `#/t/bell`, `#/t/more`, `#/t/words`; ids percent-encoded; `<repo>` either way the owner's ruling allows. Unknown or unreadable parts open the nearest place that exists with one line saying what could not be found (AC48's last sentence; the line drawn in ProjectStates' existing can't-read style). Whatever J13 says about the start address and a bare open (S-019 draft 4, open question 35), follow the spec's words exactly; if they need a change outside your scope (the manifest), stop that part and report it.
2. **The page's router:** the desk's address parser sends a first part `t` to the timeline's screens before its fallback; every core address (`work`, `since`, `pf`, `waiting`, `p`, and the fallback to `#/`) behaves exactly as today. Prove it with a desk test over the core addresses.
3. **AC48 and AC10, the kept place:** the place (screen, project, open sheet, bubble or reader, scroll position, anything typed or picked) kept on the device across a reload and each read; only the owner closes what they opened; Back and the Desk tab return to the timeline's home `#/t/`, never the core home. Build the keeping and the address side now; the screens it keeps come in pieces 9 to 14, so draw only the shell's empty frames where a screen is not yet built, and say so.
4. **The shell and AC17's base:** the timeline's shell (the frame, the tab bar of Desk and Needs you with the round Now button, as the frozen design draws it in docs/design/mockups/timeline-v56-craft.html and the library docs/design/library/components/) and a base stylesheet src/public/timeline.css: the system font stack (the owner's ruling 2A), the design's colour tokens for light and dark, no sideways scroll at 360 and 414 CSS pixels, every control at least 44 by 44, contrast 4.5:1 for text and 3:1 for marks. Take values from the frozen design; add nothing new.
5. **The locked checks for this piece:** tests/acceptance/S-018/d2-j13-addresses.test.mjs and tests/acceptance/S-019/s019-j13-addresses.test.mjs, and whatever `view` kinds in the adapter (tests/desk/S-018/adapter.mjs) the address and shell cases need. Name which pass after and which still wait on later pieces, and why.

## Rules
- Every module the page loads is written in src/lib/ and served from a byte-identical copy in src/public/lib/, listed in src/tools/build.mjs: three changes per shared file.
- Your own tests go in tests/desk/ itself, not a subfolder.
- Never edit tests/acceptance/**, checks/**, specs/** or governance/**. If a locked check contradicts the spec, or the spec the code, stop that part and report it with file and line; do not widen.
- The design is frozen (v56, library 71): no new component, colour, word or layout. Where the design does not draw something this piece needs, say so; do not invent.
- No core screen changes how it looks or behaves.
- If the piece is larger than one session can finish well, finish and commit a coherent part (for example items 1 and 2) and say exactly what is left.

## Done means
Quote the summary lines of: the locked suite before and after (`S018_CLONES=/home/user node --test tests/acceptance/S-020/`, and the S-018 and S-019 address files on their own), with a compare by test name that no test that passed before fails now; `npm --prefix src test`; `npm --prefix src run build`; `cmp` of each copied file; `python3 governance/checks/surface_guard.py diff --range 07a461ff..build/builder/S-020-shell --branch build/builder/S-020-shell`; `git status` clean.

Return the six-part contract: changed (by file) · why · verified (command + output) · undone · needed outside your surface · open questions; with the tip commit and the lines of code and tests added.
