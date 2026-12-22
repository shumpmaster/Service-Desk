# Brief: Reviewer and Design reviewer, piece 15 (the sweep), round 1 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

Piece 15 is M7's last piece: a sweep across every screen of the timeline. The Builder's brief is pending/docs/briefs/P-005-S-020-builder-sweep.md. Read it first: its three sections, and its "leave as is" list, are what you judge against. The work is five commits on build/builder/S-020-sweep, from 0786129a (item/P-005's head) to 88cc13f4. All paths are under /tmp/claude-0/s/370755368728/scratchpad/.

**What the branch says it does, to test, not to trust.**
- **Words (AC55, AC56).** "Checking Checking" is gone. Home, the summary line, About and Ahead take the page label's phase (L-0097) through a new `pageLabelPhase`. "No AI session has worked here" no longer shows while the list's commits carry session trailers. "…sits in folded milestones" now says what is true. Each waiting row's short form says "Your answer brings: not recorded" where nothing is recorded.
- **Bell and page.** The list's time is the cycle's start (N-2). An event dated after its list's read counts at the read time (N-3). #/t/bell draws over the page it came from, or home. Dot counts follow the cut, and Earlier says "k new since you looked" (N7-2, N7-3). "Nothing open matches" comes first (N7-1). Stale lists are grouped by instant (N5-2). Leaving a page stops wanting it, which replaces piece 10's sticky choice. The Now row's time is the list's read time.
- **Ahead and map.** "Passed its gate · as last read". An impossible date reads "Reached · its date not recorded". A reached milestone's Ahead row has no estimate, but its card keeps "No estimate yet" (AC55 and the locked J17 check). Only the Earlier read clears its own flag, and focus returns to Earlier. After a cut or "Show everything", focus returns to the filter button. A lane's name is never placed before its first station; three placeLabels tests were changed to match.
- **Spacing.** sandbox.css's paragraph reset no longer reaches timeline places; a weightless reset takes its place there.
- **Contrast.** Light `--text-2` on the page uses `--text-2-on-field`; the ask box's edge is `--icon`; home's dark card uses v56's dark sheen; a sheet's kind line in dark is #a7a7ad.
- **Kept as is:** the phase pill at 360 px shows its number alone (v56's rule, name in aria-label); no web font; the map card's height; gate lines.

**Setup.**
- The checkout is /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell, detached at 88cc13f4, with `npm --prefix src ci` done. Both of you share it; edit nothing in it.
- Base: 0786129a, in a detached worktree of your own; remove it when done.
- Use `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and a TMPDIR per run, emptied only after that run has finished.
- The Builder's screenshots are in sweep/shots/before/ and sweep/shots/after/ (contrast.txt, worst.json). You may use them, but measure for yourself.
- Stop only processes you started. Do not read the Builder's returns. Edit nothing.

**Reviewer:**
- Read every commit against the brief and the frozen spec (S-020, and S-025 where the page's reads are touched). For each claim above, find the code and a test that pins it. Name any claim with no test.
- Judge the changes of earlier choices: leaving a page stops wanting it; N-2's list time; the reached milestone's card keeping "No estimate yet"; a lane name only from its first station; a kept, never-whole read whose desk read fails shows "Checking" for 4 minutes, then S-023 AC14a's first-open rule. Check the last against S-025 AC9–AC11 and L-0093. Check that home keeping its status-file phase until the page's first whole read fits L-0097.
- Check the spacing change does not shift any core screen.
- Run the locked runners S-025, S-024, S-023 and S-020 at both sides. Compare the set of results per test name and, for tests failing on both sides, the failure messages. Give S-025 a job of its own. Expect no change.
- Run `npm --prefix src test`, the build and `cmp`.
- Run `surface_guard.py diff --range 0786129a..88cc13f4 --branch build/builder/S-020-sweep`.
- Check each commit's author and trailers.

**Design reviewer:**
- Every screen of the timeline (home, page, map card and filter, bell and its sheet, Ahead, About, the sheets, the reader, checks, event review) at 360 and 414 px, light and dark, at the top and scrolled, with the page's real CSS (style.css, sandbox.css and timeline.css on `html.sb.tl-page`).
- Contrast 4.5:1 or better for words, 3:1 for edges that carry meaning. Judge the two low readings the branch calls artifacts: "Decide what's next" under the band's fade at 360, and "where merged work lands" clipped at the map panel's rim at 360 dark.
- The paragraph spacing now restored on timeline places, against v56.
- The words of section 1, plain and true to what the records hold, with no example strings from mockups v56 or v57.
- Focus after a cut, "Show everything" and Earlier. Tokens only.

**Return.** First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran, and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file.
