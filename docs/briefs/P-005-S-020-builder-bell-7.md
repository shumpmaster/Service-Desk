# Brief: Builder, piece 13 round 7 (the bell): merge the map card (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026, under L-0070.*

Round 6 (745fbe0e) has passed the Design reviewer; the Reviewer is still on it. Piece 11, the map card, has joined item/P-005 at a99846bf. It conflicts with the bell in tl-page.js (both copies), timeline.css, timeline.js and build.mjs. This round is the merge alone. Change nothing else.

**1. Merge item/P-005 (a99846bf) with `--no-ff`.**
- Keep both sides' behaviour:
  - the map card, which draws piece 14's summary line in its top row through `summaryNode`/`summaryShown`;
  - the page's own slot for the line, used only when there is no map card;
  - the bell at the end of the pill row and its sheet.
- Keep both sides' imports, CSS, tests and fake-dom additions, and both modules in build.mjs's PAGE_LIB.
- If the Reviewer's round 6 verdict comes back with a fault, I will send it separately. Do not fix anything in this round.

**2. Check with the real desk, not only the fixtures.** Piece 12's merge passed every test and still lost the record files.
- In Chromium at 360 and 414 px, check a project's page: the bell, the map card and its line, all together.
- Use the page's real CSS: style.css, sandbox.css and timeline.css on `html.sb.tl-page`.
- Report anything that overlaps, is drawn twice or is missing.

**Where, identity and runs.**
- Work in /tmp/claude-0/s/370755368728/scratchpad/wt-bell on build/builder/S-020-bell.
- Commit as `builder <builder@agents.invalid>` with `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13i` and `Spec: S-020`.
  - End the message with ONE trailer paragraph: `Outcome:`, `Agent-Session:` and `Spec:` on consecutive lines.
  - Never amend, rebase or force. Push the branch when done.
- Run the locked runners S-025, S-024, S-023 and S-020 at a99846bf (base) and at your head.
  - Use `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and a TMPDIR per run, emptied only after that run ends. Give S-025 a job of its own.
  - Compare the set of results per test name. No test that passed at base may fail at head. Expect only the bell's five J14 tests to change, from failing to passing.
  - Stop only processes you started, by their id. Another Reviewer is running in wt-rev-bell; leave its processes alone.
- Run the desk tests, the build, `cmp`, and `python3 governance/checks/surface_guard.py diff --range a99846bf..HEAD --branch build/builder/S-020-bell`.
- Wait for every run to finish before ending your turn.

Do not read reviews/ or anything named *review*. Return the six-part contract.
