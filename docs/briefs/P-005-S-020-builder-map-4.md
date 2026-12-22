# Brief: Builder, piece 11 round 4 (the map card): the merge round (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026, under L-0070.*

Round 3 (da09b609) passed both reviewers. Piece 14 (the summary line, About and Ahead) has since joined item/P-005 at b1f0304f. Piece 10's round 11 (build/builder/S-020-page at 7573724e) is built on b1f0304f and is due to join next. This round brings the map card onto both and fixes one small point. Change nothing else.

**1. Merge item/P-005 (b1f0304f), then build/builder/S-020-page (7573724e), each with `--no-ff`, in that order.** The first merge conflicts in tl-page.js (both copies), timeline.css, timeline.js, build.mjs and tests/desk/fake-dom.mjs.
- **The summary line:** piece 14 owns it. tl-ahead.js exports `summaryLine(m)` (and `summaryNode`), and tl-ahead.js's header comment says piece 11 draws ProjectSummary's line from `summaryLine`. Where the map card shows the project's summary line, call piece 14's `summaryLine`. Drop any wording or phase reading of your own. The line takes the page label's phase (the owner's L-0097).
- **"No plan yet" against the pill's "No phases":** take piece 14's words.
- Keep both sides' behaviour everywhere else: the page's reads (piece 10), the sheets (piece 12), the bell's shared code if present, and your map card. Keep both sides' tests and both sides' fake-dom additions.
- If piece 10's branch moves past 7573724e before you finish, merge only up to 7573724e and say so.

**2. Focus lost after a "Show all" tap that changes nothing (Reviewer round 3, finding 1).**
- Where: tl-map.js:802-815 with :785 and :874.
- What happens: with no lane hidden, `act()` looks for `[data-map-lanes="all"]` before `fill` has run, so focus falls to the body.
- Fix: run `fill()` before the refocus, or refocus in a microtask.
- Add a desk test that checks focus after a tap (fake-dom may need `activeElement`). Check it in Chromium too.

**Leave as is (recorded for the handoff):** the height with no cap (put to the owner); the 500-station, 50-lane minute at about 50-55 ms (AC5's own case passes); a name cut only by dropping its code shows no "…" (a later design call); focus sent to the body when a cut name is chosen; a stepped-left name before its lane's first station.

**Where, identity and runs.**
- Work in /tmp/claude-0/s/370755368728/scratchpad/wt-map on build/builder/S-020-map.
- Commit as `builder <builder@agents.invalid>` with `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-11d` and `Spec: S-020`.
  - End each message, merges included, with ONE trailer paragraph: `Outcome:`, `Agent-Session:` and `Spec:` on consecutive lines.
  - Never amend, rebase or force. Push the branch when done.
- Run the locked runners S-025, S-024, S-023 and S-020 at 7573724e (base) and at your head.
  - Use `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`, a TMPDIR per run, emptied only after that run ends. Give S-025 a job of its own.
  - Compare the set of results per test name: no test that passed at base may fail at head.
  - Stop only processes you started, by their id.
- Run the desk tests (`npm --prefix src test`), the build, `cmp` of src/lib against src/public/lib, and `python3 governance/checks/surface_guard.py diff --range 7573724e..HEAD --branch build/builder/S-020-map`.
- Before ending your turn, wait for every run to finish and put its result in your report. Do not end your turn "waiting for runs".

Do not read reviews/ or anything named *review*. Return the six-part contract.
