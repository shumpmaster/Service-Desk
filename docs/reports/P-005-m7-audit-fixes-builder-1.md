Builder return: M7 desk audit faults B2 and B3 (S-020). Both are fixed and committed. The full suite passes and the surface guard passes.

Branch `build/builder/S-020-m7-audit`, worktree /tmp/claude-0/s/833008158648/scratchpad/b1. One commit, 4731c6b1, on top of item/P-005 at 2a781c97. It was committed as builder <builder@agents.invalid> with the trailers Outcome, `Agent-Session: session_01QBwHGHzHFPtpDwprjqJr9A/builder-1` and `Spec: S-020`. It has no model names and no co-author line: the brief and CLAUDE.md forbid them, so I left out the generic attribution lines.

**1. What changed, by file**
- **/tmp/claude-0/s/833008158648/scratchpad/b1/src/lib/tl-page.js** (copied unchanged to src/public/lib/tl-page.js by `npm --prefix src run sync`):
  - `pageModel` now takes `lists: false` (a page that keeps no list of events) as having nothing to read. Every part counts as read, so nothing is "unread" and no checking state comes from the page itself. No map is built (`mm: null`). The model carries `noList` and `lastMoved`.
  - The phase pill says "No phases", not "Checking" or "No phases yet". Its accessible name and its menu give the bell's sentence.
  - ProjectStates' line (`data-k="tl-page-nolist"`) says "The portfolio isn’t counted: the desk keeps no list of its events." It reuses `noListWords` from tl-bell.js, has no being-read dot, and replaces "Checking portfolio…".
  - The Now row says "Last moved <ago>. Read <ago>." from home's own read of the portfolio, not "Nothing newer".
  - At work now says "The desk reads no runs or session lines for the portfolio" with the idle ring. It no longer shows the pulsing being-read dot and never says "no AI session here".
  - `pagePlaces` reports the phase pill as "No phases".
  - If home itself is still reading the portfolio (`unfinished`), "Checking portfolio…" still shows for that read only, because that read is real.
- **/tmp/claude-0/s/833008158648/scratchpad/b1/src/public/timeline.js**: `pageOf` passes `lists` and `lastMoved` (home's `newest` for the project) into `pageModel`.
- **/tmp/claude-0/s/833008158648/scratchpad/b1/src/public/timeline.css**:
  - `.tl-pill.proj > summary .nm` gains `min-width: 0; overflow: hidden; text-overflow: ellipsis`, so a long name is cut inside its own pill with an ellipsis.
  - The comment that said "the project's name is never cut" now says the phase pill gives way first (v45) and a name still too long is cut (TopPills v34).
  - A new `.tl-pstate` rule: the existing checking line's font and colour, with no dot.
- **/tmp/claude-0/s/833008158648/scratchpad/b1/tests/desk/s020-m7-audit.test.mjs** (new, 3 tests):
  - The portfolio page's model and drawing: no "Checking", no map or skeleton, no being-read classes, says it keeps no list, pill "No phases", last move shown, the At work words.
  - The same through the real `createTimeline` on the fake DOM, with `lists: false` set as the desk sets it.
  - The CSS clip rule, and that the pill's accessible name and text keep "Personal-Org-Operating-Model" whole.

**2. Why**
- **B2:** the portfolio's page had `events: null, lists: false` permanently, and the page read that as "not read yet", so it said "Checking" for good. L-0094 settled the same fault on the bell: say plainly that no list is kept, and never claim to be checking what nothing reads. The page now does the same, in the bell's words, using only components it already had.
- **B3:** the name was set to `nowrap` with no clipping, so it overflowed under the phase pill. The TopPills README (v34) says a long name is cut inside its own pill.

**3. What I verified (commands and results)**
- `npm --prefix src run sync` gave "wrote 59 generated files; build: PASS (3 connected projects; 58 page modules in step)". `npm --prefix src run build` gave the same PASS.
- `node --test tests/desk/s020-m7-audit.test.mjs`: 3 passed, 0 failed.
- `npm --prefix src ci && npm --prefix src test`: ci exit 0. The tests gave 2018 tests, 2017 passed, 0 failed, 1 skipped (that skip is in the existing suite); exit 0. Log: /tmp/claude-0/s/833008158648/scratchpad/b1-test.log
- `python3 governance/checks/surface_guard.py diff --range origin/item/P-005..HEAD --branch build/builder/S-020-m7-audit` gave "OK: 1 commit(s) in origin/item/P-005..HEAD checked (0 merge(s) skipped, 0 exempt, 0 human)"; exit 0.
- **Shots:** taken with the Design reviewer's harness (`WT=<b1> OUT=<dir> NOW=2026-12-21T17:00:00Z ONLY='^(pf-page|po-page-top)$' SIZES=360x740,414x896 node dr-audit-tools/shots.mjs`). There are 8 before and 8 after, covering pf-page and po-page-top at 360 and 414, light and dark. They are in /tmp/claude-0/s/833008158648/scratchpad/b1-shots/before/ and /tmp/claude-0/s/833008158648/scratchpad/b1-shots/after/, with summary.txt, .txt and .json beside each.
  - Every after shot reports 0 errors, 0 sideways scroll, 0 low contrast and 0 small targets.
  - Before: the portfolio page shows the "Checking" pill, a skeleton map, "Checking portfolio…" and "Checking for anything newer…".
  - After: "No phases", no map, the no-list sentence, "Last moved 33 days ago. Read 1 min ago.", and the At work words.
  - The Personal-Org-Operating-Model pill now reads "Personal-Org…" and stays clear of the phase pill.

**4. Undone**
- The po-page-top shots are taken about 3 seconds after opening, so the phase pill still says "Checking" in them, not the audit's "No phases yet". The clip does not depend on which word that pill shows; I did not take a later-timed shot.
- I did not change Ahead's own words for a project with no plan. On the portfolio page it shows "What comes next for portfolio." and "portfolio’s hold none it can read". Those words already existed, but they say "portfolio" where the bell says "the portfolio".

**5. Needed outside my surface**
None. Nothing under tests/acceptance/** or governance/** was touched.

**6. Open questions (for the Design reviewer or the Chief of Staff)**
1. **Wording of the page line.** I used the bell's exact sentence, "The portfolio isn’t counted: the desk keeps no list of its events." That follows the brief's "same plain words". On the page itself, "isn't counted" refers to the bell's new count. If the plainer "The desk keeps no list of the portfolio’s events." is preferred, that is a one-line change.
2. **Words I wrote myself.** These are new and not in v56 or the bell: the phase pill's "No phases" (the library's short form, without "yet"), the Now line's "Last moved …", and At work's "The desk reads no runs or session lines for the portfolio". The Design reviewer should check them against v56. I found no portfolio-page words in timeline-v56-craft.html to copy.
3. **Removing the map card.** I dropped the map card entirely for a page that keeps no list. With nothing listed there is nothing to map. Confirm this is acceptable under "no skeleton map".
