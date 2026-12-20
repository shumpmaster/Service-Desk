## Builder return: P-005 M7 piece 15 (the sweep), S-020

I finished all three sections, plus the AC55 and AC56 passes. The branch is pushed: build/builder/S-020-sweep, from 0786129a, head 88cc13f4, worktree /tmp/claude-0/s/370755368728/scratchpad/wt-sweep. It has 5 commits, all as `builder`, each with the trailer paragraph `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-15a` and `Spec: S-020`. 25 files changed (+956 / −153).

I made one wrong change and reversed it. To meet "No estimate yet sits beside Reached", I had removed the estimate from a reached milestone's card. The locked S-018 J17 check then gave a new message: `M4's sheet: place "finish" draws null, not "No estimate yet"`. It appeared inside a test that already fails at base, so comparing by test name alone did not catch it. Commit 88cc13f4 puts the card's words back. Only Ahead's row now leaves the estimate out beside Reached.

### 1. What changed
**Section 1, the words (7b1b21d6)**
- Pill and menu: "Checking Checking" is gone; piece 14's words are used everywhere.
- Home, the summary line, About and Ahead all take the page label's phase. This is the new `pageLabelPhase`, used by `deskWorld` and by the S-018 view adapter.
- "No AI session has worked here" no longer shows while the list's commits carry session trailers (`trailerSessions`). The sessions sheet now names those sessions.
- "…sits in folded milestones" now says what is true: the rows are folded, they are earlier than the list shows, or nothing matches (`emptyWhere`).

**Section 3, bell and page (da9b9ee1)**
- N-2: the list's time is the cycle's start.
- N-3: an event dated after its list's read counts at the read time.
- #/t/bell draws over the page it was opened from, or over home.
- N7-2 and N7-3: dot counts follow the cut, and Earlier says "k new since you looked".
- N7-1: "Nothing open matches" comes first.
- N5-2: stale lists are grouped by instant.
- N6-1: the stale comment is fixed.
- Leaving a page stops wanting it (`desk.leavePage`).
- N2: the Now row's time is the list's read time.
- Round 11 and the summary line before the desk's first read are pinned by tests.

**Section 3, the rest (d5b8c1b0)**
- Ahead:
  - "Passed its gate · as last read".
  - An impossible date reads "Reached · its date not recorded".
  - No estimate in a reached milestone's row.
  - The list says "Reached" where the plan says so.
  - Only the Earlier read clears its own flag, and focus returns to Earlier.
- Map:
  - A cut or "Show everything" returns focus to the filter button.
  - A lane's name is never placed before the lane's first station (it is cut beside the button, else hidden).
- Spacing: sandbox.css's paragraph reset (weight 0,1,2) no longer reaches timeline places; a weightless reset takes its place there. Chromium confirms the restored margins for .tl-blsince, .tl-blquiet, .tl-blnot, .tl-nocheck, .tl-pline, .tl-prl-sum, .tl-ah-p, .tl-ah-foot, .tl-ah-gl and `.tl-ah-phh p`. Core screens are unchanged.

**Section 2, contrast (0e3d939b)**
- Light mode: `--text-2` on the page is the tokens' `--text-2-on-field`, the value v56 sets for the page.
- The ask box's edge is now `--icon`.
- Dark mode: home's project card uses v56's dark sheen, and a sheet's kind line is #a7a7ad.
- AC55: each waiting row's short form now says "Your answer brings: not recorded".

### 2. Why
The brief's three sections, in order. The fixes apply to every place the same fault occurs, not only the one reported.

### 3. What I verified
- **Desk suite** (`npm --prefix src test`): 1959 tests, 1958 pass, 0 fail, 1 skipped (the same skip as at base).
- **Other checks:** `npm run build` passes ("3 connected projects; 58 page modules in step"). `cmp` of src/lib against src/public/lib is identical for every shared file; access, api, configcheck and github have no public copy. `surface_guard.py diff --range 0786129a..HEAD --branch build/builder/S-020-sweep` reports `OK: 5 commit(s)`.
- **Locked runners at 0786129a and at head 88cc13f4:** run with S018_CLONES set and one TMPDIR per run, emptied after each run; S-025 had its own job. Results are identical:

| Runner | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| S-024 | 533 | 353 | 100 | 80 |
| S-023 | 525 | 344 | 101 | 80 |
| S-020 | 518 | 330 | 109 | 79 |
| S-025 | 576 | 395 | 101 | 80 |

  - Compared by test name: no test that passed at base fails at head, and no test newly passes.
  - I also compared the failure messages inside tests that fail at both. After 88cc13f4 there is no new message.
  - The failures at base are adapter kinds that are not implemented (alert-run, wait-count, value-targets, device-log and others).
  - One mixed S-025 run, started before 88cc13f4, was stopped by its process id and discarded.
- **Contrast:** 25 screens × 360/414 × light/dark in Chromium at deviceScaleFactor 1.
  - Ratios are taken on pixels: the 10th percentile of the ground under each word.
  - I fixed the measuring tool so SVG text is hidden from the ground shot; base was re-crawled the same way.
  - Screenshots and per-screen numbers are in /tmp/claude-0/s/370755368728/scratchpad/sweep/shots/before/ and /tmp/claude-0/s/370755368728/scratchpad/sweep/shots/after/ (contrast.txt, worst.json).
  - Worst text ratio, before → after:

| Screen | Before | After |
|---|---|---|
| ahead, light | 4.3 / 4.2 | 5.15 / 5.29 |
| page, key and phase-menu at 414, light | 4.39 | 5.34 |
| map-filter, light | 3.36 / 3.79 | 4.56 / 5.2 |
| home, dark | 3.86 / 3.75 | 4.56 |
| event-review, 360 dark | 4.14 | 4.86 |
| ask box edge, light / dark | 1.47 / 2.26 | 3.96 / 5.22 |

  - Every other screen is unchanged and passes: about 5.9–6.7, bell 4.86–5.55, checks 4.67–4.71, sheets and reader 4.7–7.3, needs and more 11–13.
  - Two low readings remain after, and both are measuring artifacts at an edge, not words at rest:
    - "Decide what's next" at 2.0–2.7, at 360 on the page: it sits under the band's 16 px fade (`.tl-band::after`) as it scrolls past.
    - "where merged work lands" at 3.67 in map-filter, 360 dark: a sliver clipped at the panel's bottom rim. The same text reads 4.86 inside the panel.
- **Focus in Chromium:** after choosing a cut, focus is on `summary.tl-fbtn`; after "Show everything", the same; after Earlier, on `button.tl-earlier`.
- **AC56 render:** 0 errors, and no example strings from v56 or v57. The only new hit is the design word "Your answer brings:".

### 4. What is undone
- **AC55 table (place → code → test):**

| Place | Code | Test |
|---|---|---|
| Plain titles and outcomes | tl-page.js / tl-sheets.js | s018-events, acceptance S-020 j17 |
| Project and sprint line | tl-ahead.js ("What it is: not recorded") | s020-ahead; locked j17 still says `places` lacks "project line" and "sprint line", at base too |
| Summary line and About | tl-ahead.js summaryLine, aboutSheet | s020-ahead AC52 |
| Run's session | tl-sheets.js SessionLink | s020-sheets |
| It took / What it took | tl-sheets.js | s020-sheets-2 |
| Session name, Handover needed | tl-page.js, tl-sheets.js | s020-page |
| Handover parts | tl-sheets.js | s020-sheets-2, s020-sheets-6 |
| Milestone order | tl-page.js listTree | s020-page planNames |
| Gauge | tl-ahead.js gaugeOf (dashed, no number) | s020-ahead; locked j17: gate sheet lacks "gate gauge" `places`, at base too |
| No phases yet / No plan on record yet | tl-page.js, tl-home.js, tl-ahead.js | s020-page-2, s020-page-3, s020-home, s020-ahead |
| Delivers, needs, No estimate yet, Not milestones yet | tl-ahead.js | s020-ahead, s020-sweep-ahead |
| Card parts | tl-sheets.js decodedCard, waitSheet | s020-sheets* |
| Your answer brings | tl-home.js waitRowNode | s020-home AC18 |

- **Order/ask sheets on reload:** the route does not hold them, so a reload closes them. I left that as it is. Milestone, about, gate and other sheets are in the route and reopen.
- **Phase pill at 360:** I kept v56's rule. Below 370 px the pill shows its number alone so the project pill keeps its name; the phase's name stays in its aria-label.
- **Web font:** v56 preconnects to fonts.googleapis.com but loads no stylesheet. Its first `--font-ui` names Inter and JetBrains Mono, and is later overridden by the system stack. The desk uses the tokens' system stack (-apple-system … sans-serif, ruling 2A). Here, Chromium's system-ui resolves to Inter or DejaVu through fontconfig. I changed nothing.
- **Minute's redraw:** in the harness, a view-only redraw takes 7–12 ms on the page and 1–2 ms on home. I did not time deskWorld's full minute path, and did not optimise.
- **Left as the brief asks:** the map card's height, and the gate lines, captions and words under main.
- **#/t/more** draws an empty frame, at base as well. More is not among M7's pieces.

### 5. Needed outside my lane
None. The locked S-018 J17 shortfalls named above ("project line", "sprint line", "sprint branch" and "gate gauge" `places`) predate this branch.

### 6. Open questions
1. A reached milestone's card still says "Roughly when: No estimate yet", because AC55 and the locked check require it. Should a reached milestone be exempt? That would be a spec change, so I did not build it.
2. Placing a name only from its first station means a lane starting near the right edge has its name cut or hidden until panned. Three placeLabels desk tests were changed to match. Please confirm this against MapFilter.
3. Leaving a page now stops wanting it. This replaces piece 10's earlier "sticky" choice.
4. N-2: pageAsOf is now the cycle's start, not lastSuccessAt.
5. For a kept, never-whole read whose desk read fails: before 4 minutes the page shows "Checking"; after 4 minutes, S-023 AC14a's first-open rule takes over. This is pinned by a test, but please check it against S-025 AC9.
6. Home keeps its status-file phase until the page's first whole read.
