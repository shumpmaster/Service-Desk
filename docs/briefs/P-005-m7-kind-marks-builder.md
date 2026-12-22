# Brief: Builder, each event drawn with its own kind's icon (P-005, S-020 AC4, M7)

*Written by the Chief of Staff (session_01QBwHGHzHFPtpDwprjqJr9A), 22 December 2026.*

Worktree /tmp/claude-0/s/833008158648/scratchpad/b11, branch build/builder/S-020-kind-marks, from the combined branch (orch/P-005-merge-main) at e2585dc9, which holds your rows work. Commit as builder, the trailer `Agent-Session: session_01QBwHGHzHFPtpDwprjqJr9A/builder-11` and `Spec: S-020`, as on your last branch. Same rules: src/public/lib is generated; no locked test, spec, governance or card file; no push; no shared ref moved.

**The fault.** S-020 AC4 (specs/S-020.md:428): an event of the key's eleven kinds "is drawn with that kind's own icon (KindRows, StatusMark's disc)", and one outside them "with the `other` icon and its record's own name". On the live list, src/lib/tl-page.js gives a mark only to commits, merges and sessions; pull requests, branches, reviews, gates, decisions, research and stops share one small dot (the reviewer's :692, before the rows joined). And src/public/sandbox.css:104 (`.ic { fill: none … }`) empties the row icons, so those drawn are a faint hairline in light and dark. The map's stations draw them rightly, and so does the new key on build/builder/S-020-live-gaps.

**Build.** Every row of a project's list, folds, rolled-up steps, the later and earlier pages, and any other place the timeline lists an event, draws its kind's icon as the library's KindRows, StatusMark, EventWeight and v56 (docs/design/mockups/timeline-v56-craft.html) draw it: size, disc, weight, place on the line, colour (colour never marks a kind). Where v56 gives a routine event a plain dot by its weight, follow v56, and say which kinds that is and by which line. Reuse the map's and the sheets' icon source; one source for all. Fix the emptied icons in the timeline's own stylesheet, not in sandbox.css, and show that the core screens do not change.

**Check** in a browser at 360, 414 and 1280, light and dark, on the real records: one row of each kind that the records hold, and contrast. Add desk tests for each kind's icon and for the filled icons' style. Row heights must not grow, and landings, folds and the pointer must stay as you left them.

**Return**, short: changed · why · verified · undone · needed outside · open questions. Run the desk suite once, the locked files your change can reach, not the S-025 files. Do not end your turn waiting for runs.
