# Brief: Builder, piece 13 round 6 (the bell): the merge round and two word fixes (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026, under L-0070.*

Round 5 (d7b502de) passed both reviewers. Piece 14 has since joined item/P-005 at b1f0304f, and piece 10's round 11 (build/builder/S-020-page at 7573724e, built on b1f0304f) is due to join next. This round brings the bell onto both and settles two non-blocking word points from round 5. Change nothing else.

**1. Merge item/P-005 (b1f0304f), then build/builder/S-020-page (7573724e), each with `--no-ff`, in that order.**
- Expect conflicts in tl-page.js (both copies), timeline.css, timeline.js and build.mjs.
- Keep both sides' behaviour:
  - the page's reads (piece 10);
  - the summary line, About and Ahead (piece 14, which follows the page label's phase, L-0097);
  - the sheets (piece 12);
  - the bell.
- Keep both sides' tests.
- If piece 10's branch moves past 7573724e before you finish, merge only up to 7573724e and say so.

**2. The can't-keep words where looks are held (Design round 5; Reviewer's open question 2).**
- The problem: storage can still be read while a write is refused. Then "…so each visit is a first look" is untrue, because the old looks are still read.
- Where no look can be read: keep today's words.
- Where looks are held and only the write was refused, say instead: "Mark as seen can’t be saved on this device right now. The bell still counts from your last saved look."
- Test both.

**3. The all-compared quiet sheet under cantKeep (Design round 5; Reviewer N5-1, tl-bell.js:408-413).**
- When `b.cantKeep` is set, drop "Anything that happens from now shows here, with a dot on the bell." and show the can't-keep words (item 2's choice) in its place.
- Add a desk test with looks held, `cantKeep: true` and every project quiet.

**Leave as is:**
- N5-2: grouping by the raw strings.
- N-2: the list's time, which waits for scheduler.js after piece 10 joins.
- N-3.
- J14's commit-time limit (L-0096).
- The quiet sheet's "You looked at" line on the live desk.
- #/t/bell over an empty frame.
- No web font.

**Where, identity and runs.**
- Work in /tmp/claude-0/s/370755368728/scratchpad/wt-bell on build/builder/S-020-bell.
- Commit as `builder <builder@agents.invalid>` with `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13h` and `Spec: S-020`.
  - End each message, merges included, with ONE trailer paragraph: `Outcome:`, `Agent-Session:` and `Spec:` on consecutive lines.
  - Never amend, rebase or force. Push the branch when done.
- Run the locked runners S-025, S-024, S-023 and S-020 at 7573724e (base) and at your head.
  - Use `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and a TMPDIR per run, emptied only after that run ends. Give S-025 a job of its own.
  - Compare the set of results per test name: no test that passed at base may fail at head.
  - Stop only processes you started, by their id.
- Run the desk tests, the build, `cmp` of src/lib against src/public/lib, and `python3 governance/checks/surface_guard.py diff --range 7573724e..HEAD --branch build/builder/S-020-bell`.
- Before ending your turn, wait for every run to finish and put its result in your report. Do not end your turn "waiting for runs".

Do not read reviews/ or anything named *review*. Return the six-part contract.
