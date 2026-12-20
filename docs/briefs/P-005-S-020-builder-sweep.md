# Brief: Builder, piece 15 round 1 (the sweep) (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026, under L-0070.*

Pieces 8 to 14 are on item/P-005. Piece 15 is the last piece of M7. It sweeps the whole timeline against S-020's words and the design, and closes the small follow-ups the reviews left. Build on a new branch, build/builder/S-020-sweep, from item/P-005 at 0786129a. Every fix holds across every place it applies to: search for each fault's class, not only its one instance.

## 1. Words: AC55 and AC56 across every place
- **AC55** (specs/S-020.md:452 and the list under it). Every place that reads a record the operating model does not yet write shows one of two things:
  - "not recorded";
  - or the design's own words for a missing record: "No estimate yet", "No plan on record yet", "No phases yet", or a dashed empty ring with no number.

  It never shows the mockup's example. Go through the list place by place, and for each one name the code that draws it and the test that holds it.
- **AC56** (specs/S-020.md:461). Nothing the mockup marks as an example ships as data:
  - no "Mockup only" previews;
  - no "Other kinds of ask · examples" section;
  - no search control.

  Render the desk from sample records and look for every example string in v56 and v57 (docs/design/mockups/), not only the ones the locked test lists.
- **Words left open by earlier pieces:**
  - "Checking Checking" in the pill (piece 10, N5);
  - "No plan yet" against the pill's "No phases": take piece 14's words everywhere;
  - home's phase reading: home, the summary line, About and Ahead all take the page label's phase (L-0097);
  - "No AI session has worked here" shown while the drawn commits carry session trailers.

## 2. Both widths, light and dark, contrast
- Check every screen of the timeline at 360 px and 414 px, in light and dark, in Chromium. The screens are:
  - home;
  - a project's page;
  - the map card with its filter;
  - the bell and its sheet;
  - Ahead, About and the gate sheets;
  - the sheets, the reader, the checks list, the session views, the key and Words.
- Text must meet 4.5:1, or 3:1 for large text and for controls' edges. This includes the text under the tab bar's glass, which was below 4.5:1 before these pieces.
- Fix what fails. Report each screen's worst ratio before and after, with screenshots at deviceScaleFactor 1 in /tmp/claude-0/s/370755368728/scratchpad/sweep/shots/.

- **"…sits in folded milestones" where none exist** (tl-page.js:874; Design reviewer, bell round 7): when a cut matches nothing, say what is true for a project with no milestones or none matching.
- **The phase pill at 360 px shows only its count ("3") without the phase's name ("Build")** on a project's page (Builder, bell round 7; the same before the bell). Make the phase's name fit, or say what gives way, as v56 draws it.

## 3. Follow-ups from the reviews
Fix each of these, with a test where it can be tested:
- **Spacing lost under the desk's own CSS (Design reviewer, bell round 6, finding 1).** On the real desk, sandbox.css:78 `html.sb p:where(:not(.v2 *)) { margin: 0; }` beats timeline.css's paragraph margins (for example :545 `.tl-blsince` and :564 `.tl-blquiet, .tl-blnot`), so the bell sheet's lines run together. Find every timeline rule this beats, on every screen, by loading style.css, sandbox.css and timeline.css on `html.sb.tl-page` as app.js and sandbox.js do, and restore the design's spacing.
- **Bell:**
  - N-2: the list's time is taken at the end of the read cycle. Take it when that project's list was read; scheduler.js can now be changed, since piece 10 has joined.
  - N-3: an event dated after its list's read.
  - #/t/bell opens over an empty frame.
  - N7-2: under a cut, a heading carries the new dot when every new row under it is hidden. Make the heading's dot count only the new rows the cut keeps, so the heading's count and its dots agree (Design 5).
  - N7-1: on a plan project, "Nothing open matches …" comes before the phase heading that carries the count. Check the order against v56 and make it one order for every project.
  - N7-3: with every fold open, a heading can show the dot with no new row drawn under it, because of the 20-row window. Make the dot and the drawn rows agree, or say "more below".
  - N6-1: the stale comment at timeline.js:535 ("each visit then a first look"); make it match `cantKeepWords`.
  - N5-2: group stale lists by instant, not by raw string.
  - Where some projects have no look, the sheet names them and then says the bell "still counts from your last saved look"; accepted as is (Design round 6, finding 2), no change.
- **Page:**
  - The page stays wanted after it is closed.
  - The Now row keeps an old time over "Read just now" (N2).
  - Piece 10's round 11 open question: a never-whole first opening, then a desk read that fails at a later open, now shows "Checking…" where it used to show "Can't read since". Check it against S-025 AC9, AC10 and AC11 and L-0093, fix it if it contradicts them, and pin it with a test either way.
- **The summary line before the desk's first read (Reviewer, map round 4, finding 1).** The rule that the line never says "nothing waits on you" before the desk's first read now rests only on timeline.js:436 setting `unfinished`. Add a desk test through `deskWorld`/`pageOf` with home's project at `checking` and the list read that pins it.
- **Ahead:**
  - "Passed its gate" lacks "as last read".
  - An impossible reached date shows raw.
  - "No estimate yet" sits beside Reached.
  - The list says "Not begun" for a reached milestone.
  - A reload loses an open sheet: keep it only if the route already holds the sheet; otherwise leave it and say so.
  - Focus is lost after Earlier loads.
  - redrawHere's `finally` resets loadingEarlier.
- **Map:**
  - Choosing a shortened name sends focus to the page body; return it to the filter button.
  - A name stepped left can sit before its lane's first station.

## Leave as is (recorded for the handoff)
- **The map card's height with no cap.** It is the owner's question.
- **No web font is loaded.** Report what v56 names and what the desk falls back to; change nothing.
- **Gate lines, captions and the words under main and in the window.** No record places the gates.
- **A minute's redraw past 50 ms.** Report it; don't optimise unless a fix above touches it.
- Anything that would change a frozen spec's meaning: stop and report it, don't build it.

## Where, identity and runs
- Work in a new worktree, /tmp/claude-0/s/370755368728/scratchpad/wt-sweep, on build/builder/S-020-sweep from 0786129a.
- Commit as `builder <builder@agents.invalid>` with `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-15a` and `Spec: S-020`.
  - End each message with ONE trailer paragraph: `Outcome:`, `Agent-Session:` and `Spec:` on consecutive lines.
  - Never amend, rebase or force. Push the branch when done.
- Run the locked runners S-025, S-024, S-023 and S-020 at 0786129a and at your head.
  - Use `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and a TMPDIR per run, emptied only after that run ends. Give S-025 a job of its own.
  - Compare the set of results per test name: no test that passed at base may fail at head.
  - List every test that newly passes.
  - Stop only processes you started, by their id.
- Run the desk tests, the build, `cmp` of src/lib against src/public/lib, and `python3 governance/checks/surface_guard.py diff --range 0786129a..HEAD --branch build/builder/S-020-sweep`.
- Wait for every run to finish before ending your turn, and report its result.

Do not read reviews/ or anything named *review*. Return the six-part contract.
