Verdict: FAIL
Outcome: Piece 14 fails on three blocking defects. The summary line is blank on a 360 px phone. On the real Service-Desk page the summary line and Ahead say Discovery while the phase pill says Build. Any redraw closes an open Change the order or Ask sheet and wipes what the owner did in it.

**In plain English.** The new summary line, About this project, Ahead, the milestone card and its dashed gauge ring mostly draw as the design intends. All text reads at 4.5:1 or better in light and dark. Nothing scrolls sideways at 360 or 414 px. Every colour comes from a design token, and the one blue appears only on "Your next gate". Three things block it:
- On a 360 px phone the summary line under the top pills shows a dot and a chevron with no words. That happens on every project.
- On the real Service-Desk page (fed the repository's own records through the locked fake GitHub), the pill reads "Build", but the summary line reads "Discovery · 2 things wait on you". Ahead then shows "Discovery, the rest", names the Design gate as "Your next gate", marks the Build gate "Not reached", and never shows M7, the milestone actually being built.
- Opening Change the order or Ask for something to become a milestone and then getting any redraw of the page (the desk redraws on its reads) closes the sheet, wipes the typed words and undoes moves not yet recorded.

**What I ran.** Nothing was edited. The checkout /tmp/claude-0/s/370755368728/scratchpad/wt-rev-ahead at 59151802 is clean (`git status` empty). I made no base worktree. My TMPDIR /tmp/claude-0/s/370755368728/scratchpad/dr-ahead/tmp is emptied. My one background run finished on its own.
- **Crafted renders** (tools/gen.mjs: pageModel → pageNode → shellTree at the head, using the real plan files from the clone snapshot):
  - Service-Desk: P-003.md, P-005.md and intake/later-work.md, in Build, M7 begun, one wait holding M7.
  - Model-Lab: P-002.md, in Design. Once quiet, once with an open Build gate.
  - Personal-Org-Operating-Model: no plan.
  - An extremes project: long names, an unbroken long word, 12 waits.
  - Sheets: About, a milestone's card with its Gauge, Change the order (order kept as M10, M8, M9), Ask, Ask for its plan, and the standard-step folds opened.
- **Real page** (tools/real.mjs): the locked S-025 runner (`runReads`, Service-Desk at 131984fa, 65 minutes, S018_CLONES=…/clones) through the head's own adapter. I kept the last minute's view.
- **Captures** (tools/cap.cjs): Playwright and Chromium at 360×740 and 414×896, light and dark, full page and viewport. 64 renders, each with its rendered text and computed styles in shots/report-sd-page.json and shots/report-real.json. The page uses the system font stack (`--font-sans`), as the library's tokens set.
- **Redraw test** (tools/redraw.cjs): sandbox.js's morph, copied read-only from the head, applied to the page with the same drawing.
- **Tests:** `node --test tests/desk/s020-ahead.test.mjs` passed 12 of 12.
- All output is under /tmp/claude-0/s/370755368728/scratchpad/dr-ahead/ (shots/, crops/, out/, tools/).

**Blocking findings**

1. **The summary line is empty below 380 px.** (AC52; library ProjectSummary: "Below 380 points wide it takes its short form …, never cut"; checklist A1)
   - src/public/timeline.css:531 hides `.l.long` below 380 px and shows `.l.short`.
   - src/lib/tl-ahead.js:204 draws `.l.short` only when the short form differs from the long one. In every read state they are the same (tl-ahead.js:192-193).
   - The page draws the line only in that read state (tl-page.js:829, 843). So at 360 px the line is always blank.
   - Evidence: computed `.tl-sum .l` is 0×0 at 360 in all 16 page captures and in the real page ("Discovery · 2 things wait on you", 0×0). At 414 it is 338×20. See shots/om-page-360-light-vp.png: dot and chevron, no words.

2. **The summary line and Ahead contradict the page's phase pill and the records.** (AC52: "the rest of the current phase", "the owner's next gate"; checklist A5, no figure or state that isn't true; A1)
   - src/public/timeline.js:422 passes home's phase (`hp.phase`). tl-ahead.js:227-228 (`currentPhaseOf`) prefers it over the page's own phase.
   - For Service-Desk, home's `phaseOf` (tl-home.js:171-187) gives Discovery. The page's pill gives Build.
   - Real-page evidence (shots/real-414-light-vp.png, crops/real-0.png):
     - pill "Build"; line "Discovery · 2 things wait on you";
     - "Discovery, the rest · Before the Design gate";
     - "Scope, limits and owners agreed · In progress";
     - "4 of Discovery's standard steps not started";
     - "Design gate · Your next gate" in the one blue;
     - "Build gate · … · Not reached";
     - under Build only M9 and M10. M7 and M8 appear nowhere in Ahead.
   - About's phase list is drawn from the same phase (tl-ahead.js:233), so it would read Discovery "Now" too. I did not render About on the real page.
   - Home's Discovery reading is older than this change: home's tile already showed it. That part is a follow-up. Putting it on the page against the pill is new.

3. **A redraw closes Ahead's open sheets and wipes what the owner did there.** (P-001-trial-view-notes-1.md, a refresh keeps "open sheets, scroll, typed text"; checklist A15; AC21's order "kept on the phone")
   - Ahead's sheets open by removing `hidden` in the DOM (timeline.js:560-566). They are not part of the address.
   - The desk redraws through sandbox.js's morph (sandbox.js:5518, 5440-5443; morphNode :183-199). The morph resets attributes and textarea values from the fresh drawing.
   - tools/redraw.cjs, with an identical drawing:
     - before: `{"ask":true,"order":true,"text":"Make the bell its own milestone","ids":"M6,M4,M8,M9,M10,M11"}`
     - after: `{"ask":false,"order":false,"text":"","ids":"M4,M6,M8,M9,M10,M11"}`
   - A reload loses them the same way. The piece's own DOM test uses the fake DOM with no morph, so it cannot see this.

**Non-blocking findings** (smaller gaps from library 72 and mockup v56, or added by the build)
- **Sizes against library bundle.css:1059-1100:**
  - rings 22 px, library 18 (timeline.css:548); the Gauge is 22, the library's 34;
  - the row's "What it delivers" and "Done when" are 13/18, library 14/19 (:542);
  - "No estimate yet" is 13/20, library 12/18;
  - the card heads are 13/18, library 12/16 (:568);
  - "Not milestones yet" rows are 14/19, library 15/20;
  - codes are 12/16, library 13/18.
- **Next gate edge:** 1 px `--accent-tint-edge` (#d4dae2 in light, grey) where the library has 1.5 px `--accent` (timeline.css:562). The gate's line is `text-1`, where the library has `text-2`. It still reads blue by its wash and "Your next gate" in accent-on-tint #0759bd, 5.97:1 on the tint.
- **Layout:** milestones to come sit in an open list with a top rule. The library draws a rounded hairline box (`.dk-ahlist`).
- **Buttons:** Change the order and Ask wrap side by side (timeline.css:575). The library stacks them (`.dk-ahacts`, column). At 360, Ask wraps to two lines next to a shorter ink button, and the foot sits close under them.
- **Close controls:** Ahead's sheets close with a "×" text button (`.tl-sheet-x`, 44×44, `text-2-on-field`). The other sheets use the close icon (`.tl-sheet-close`). Both meet 44×44.
- **Added, not drawn by the design:**
  - "Other milestones in the plan" (tl-ahead.js:447);
  - a Not milestones yet card reading "not recorded" on a project with no plan (the library's no-plan Ahead is the divider, one line and the card);
  - "The one in progress stays first" in the order sheet, which does not list the one in progress (library: "numbered after the one in progress").
- **Both plans read as one:** Service-Desk's two plans, P-003 and P-005, are read as one, with the foot naming both. P-003's M4 line carries " · reached: 2026-11-22", and planOf (tl-ahead.js:127-131) ignores reached. In the crafted render, M4 shows as "Planned", a milestone to come. On the real page it is not drawn: the list holds it, so it is not counted as to come. P-003's Launch standard steps appear under Service-Desk's Launch. Watch this once finding 2 is fixed.
- **Codes in body text:** the no-plan card and the foot name docs/projects/ paths in body text rather than small grey codes after the words (checklist A19).
- **The milestone card has no Outlook line.** AheadSheets draws "Can't say yet" where nothing is built. AC57 says each part reads "not recorded" until its record exists. Is leaving it out right? The Reviewer should confirm.
- **Real page, Not milestones yet:** it reads "not recorded" because the page's reads do not hold intake/later-work.md, as the Chief of Staff called it. The record exists in the repository.

**Checks that hold**
- Sideways scroll 0 and no page errors in all 64 renders, extremes included.
- 0 text below 4.5:1 in light or dark, the sheets opened included.
- Blue only on "Now" (already there before) and "Your next gate".
- Every new CSS value is a token, no hex or rgb literal.
- An open gate's row takes the wait colour with "Yours · open: …" (GateRow v49).
- Tap targets: rows ≥44 high, folds 44, buttons 44, up/down 44×44, sheet closes 44×44. The summary row is 36, as the library draws it.
- The Ask text box is 16 px.
- Folds keep their open state across a redraw, because morph skips `details[open]`.
- The no-plan page shows "No phases" on the pill and "No plan on record yet" with Ask for its plan to be shown here.
- The milestone card shows the dashed empty ring with no number and words for it.
- About and the milestone card show the decoded card's parts as "not recorded".
- No example words from the mockup appear.

**Open question: moves across phases.** My reading: allow moves only within a phase. Ahead groups milestones under their phase, so a move across phases sets an order Ahead never draws. P-005.md §3 also says only the owner's ruling changes a milestone's phase or order. The library's buttons are "off where a milestone would pass one it needs", which fits the same rule. No ruling decides this either way. It is the Chief of Staff's design call, or the owner's if it is treated as an ordering ruling.

**Follow-ups already on screen before this change**
- Home's phase for Service-Desk reads Discovery (tl-home.js:171-187, which counts P-005's gate decision files as none passed).
- At 360 px the project pill's long name runs under the phase pill (Personal-Org-Operating-Model).
