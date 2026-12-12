Verdict: FAIL
Outcome: Round 1's five findings are fixed, but on the live read the page now draws no phases and floods the list with hundreds of undated branch rows, and four smaller blocking problems remain: "Earlier" does nothing for its first five taps, one grey line is below 4.5:1, list titles don't grey while being read, and the phase pill names the wrong phase.

**In plain English.** I drew the page again at 360 and 414 px wide, in light and dark. This time most captures came through the new live path: `deskWorld` with a desk whose `pageReads` returns each repository's real main-line commits (100 per page, newest first), its real branch list and parsed session files. The rest used round 1's injected data, which still holds the plan files.

Every round 1 finding holds as fixed:
- Folds open with their rows.
- Escape closes the sessions sheet.
- The earlier and rolled-up lines pass contrast.
- Text is no longer faded while a project is being read.
- Now is the blue hairline line.
- The narrow pill, Ahead's full sentence and the weights also hold.

But the live page itself is not yet the designed page:
- It has no phases or milestones, because the plan file isn't passed in. So Service-Desk says "No phases" and "None is on record yet".
- It ends with about 460 rows reading "Unknown · time not recorded": 229 branches, most of them already merged, plus 228 commits with no title.
- "Earlier" does nothing for its first five taps.
- "At work now" is 4.29:1 while being read.
- Event titles don't grey while the page is being read.
- The phase pill says "4 Launch" while the work and the open fold are in Build.

**What I ran**
- **Renders.** Playwright and Chromium at 360x740 and 414x896, light and dark, at 58a336cd, through the real `createTimeline().view()` on style.css, sandbox.css and timeline.css.
  - 27 scenarios, 108 captures.
  - Live form (h.js), for Service-Desk, Model-Lab and Personal-Org-Operating-Model:
    - Service-Desk with one waiting question; every fold; "Earlier" tapped; the centre line; both pill menus.
    - At work with two runs.
    - The sheet with runs, and quiet.
    - Runs unread, alone and with work. Session lines unread, on the page and in its sheet.
    - The main line unread, and its phase menu.
    - Can't read.
    - Model-Lab and its phase menu.
    - Personal-Org-Operating-Model.
    - Home.
  - Round 1's injected form (h1.js, which has levels): the page, folds, "Earlier", the phase menu, work and checking.
- **Also checked:**
  - Reduced motion.
  - Escape, with a hashchange redraw as sandbox.js's nav does.
  - Home at 2a2109ac against 58a336cd.
- **Tests.**
  - `node --test tests/desk/s020-page.test.mjs tests/desk/s020-page-2.test.mjs tests/desk/s023-reads.test.mjs`: 36 of 36 pass.
  - `npm --prefix src test`: 1760 pass, 0 fail, 1 skipped. The skip is s020-first-open, which needs S018_CLONES and is the Reviewer's.
  - `cmp` of src/lib and src/public/lib for tl-page, tl-waiting, scheduler, events and records: all identical.
  - `git status` in wt-review is clean.
- **Where the evidence is:**
  - Harness and live-form data: /tmp/claude-0/s/314175813734/scratchpad/dr10b/tools/ (h.js, cap.cjs, mkform.mjs, kinds.mjs, phase.mjs, dbg2.cjs, esc.cjs, homeshot.cjs).
  - Screenshots and report.json (text, computed styles, scrollWidth, contrast per text node, errors): /tmp/claude-0/s/314175813734/scratchpad/dr10b/shots/

**Round 1 findings, now (all hold)**
1. **Taps redraw.** timeline.js:446 now uses the node as it is, and the catch logs the error.
   - Every fold opens with its rows: 1.1:2, 1.2:4, 1.3:6, 2.1:33, 3.1:13, 4.1:3. 3.5 and 3.6 are empty milestones.
   - 0 console errors.
   - On the live form "Earlier" steps 80, 60, 40, 20, then "Show earlier events". After that it calls `wantEarlier`, and the next 100 commits draw as "Earlier: 80 more events, 13 to 30 Nov". I tested 12 taps.
   - The injected form shows a remaining defect: see B3.
2. **Escape closes the sheet.** Escape sets the hash to the page and the sheet is gone (timeline.js:366-373). A second Escape changes nothing.
3. **Words on `--fill`.** `.tl-earlier` and `.tl-rolled > summary` now use `--text-2-on-field`, rgb(90,92,96) on #eae9ee. No contrast failures in sd, ml, po, work or cant, light or dark.
4. **Being-read text.** Text is no longer faded:
   - "Checking for anything newer…", "Checking Service-Desk…", Now and Ahead all pass in both themes.
   - The spinner's animation is "none" under reduced motion.
   - Exceptions: B4, B5 and question 1.
5. **Now is a hairline line.**
   - Computed: border-top 1px `--separator`, 14/19 weight 400 `--text-2`.
   - "Now · 10:04 am" is 600 `--accent-text` (#0759bd light, #6cb4ff dark), with an 8 px `--accent` dot and "Nothing newer. Read just now."
   - This matches timeline-v56-craft.html:3183-3185.

**Ruled non-blocking points (hold)**
- **Narrow pill.**
  - At 360 the phase pill is the ring with "4" alone. At 414 it reads "4 Launch".
  - With no phase it reads "No phases", and the ring is hidden below 400.
  - The project name is never cut (scrollWidth equals clientWidth at both widths). Pill height is 44.
- **Ahead** has its full sentence.
- **Weights.** Only 400, 600 and 700 on the page. Home changes as a result: `.tl-prl-row .q` and `.tl-ps .l` go from 500 to 600. Home's screenshot differs only in that box, (69,307)-(238,527), and its text hash is identical. This is within ruling 7.
- **Checking everywhere (B1, design side).** While a part is unread, these all say "Checking Service-Desk…": At work, the sheet's pipeline, Handover needed, the sheet's by-line, and the phase menu.
- **Other items:**
  - Item 12: scrollWidth equals the viewport in all 108 captures.
  - 0 page errors.
  - All 61 tokens used in timeline.css are defined, and the diff adds no raw colours.

**Blocking findings**
- **B1. No phases or milestones on any live page.** Fails item 1 (TopPills "every phase stays in the list", LevelRails), item 7 and ruling 2.
  - `pageForm` passes only session files (timeline.js:123), and deskWorld sets `levels: [], files: {}` (timeline.js:180). So `readTimeline` returns 0 levels for all three repositories.
  - Service-Desk, which has a four-phase plan that the injected read draws, shows:
    - a flat list;
    - the pill "No phases";
    - the menu "None is on record yet. A plan's phases and gates will show here." This is a "None…" claim for a part the page never read.
- **B2. The live list ends with hundreds of undated "Unknown" rows.** Fails item 5 and item 1 (AC11's pages, ProjectStates).
  - On first open, Service-Desk draws 477 event rows: 20 dated rows, then 229 "Branch · … Unknown · time not recorded" and 228 untitled "Commit · not recorded · Unknown". Model-Lab has 78 of each.
  - Cause 1: `pageForm` counts a branch as open unless its head sha is on the first-parent line (timeline.js:115-118). A merged branch's head is a second parent, so it never is. 153 of the 229 heads are ancestors of origin/main.
  - Cause 2: `branch_commits: {}` (timeline.js:123) leaves each branch and its head commit with no title or time.
  - Caveat: the branch list is the clone's origin refs, fetched 12 Dec 01:28 UTC. Any merged branch not yet deleted gives this.
  - Screenshots: work-360-light.png, runsunread-360-dark.png.
- **B3. "Earlier" does nothing for its first five taps on a page with folds.** This is the rest of round 1's finding 1 (AC11, LevelRails).
  - The newest fold (3.2) is drawn open. Its `toggle` fires on insert and sets `v.reach` to 30 Nov (timeline.js:384-385). `windowOf` takes the earlier of the page and that reach (tl-page.js:261-266), so the window already reaches 30 Nov.
  - Each tap adds one page (timeline.js:326, :330), but the page stays inside the reach.
  - Measured on the injected form: "Earlier: 74 more events, 13 to 29 Nov" and 174 rows are unchanged through taps 1 to 5. Only tap 6 changes it, to 60 more. The scroll-up path uses the same code.
  - Evidence: dbg2.cjs.
- **B4. "At work now" is 4.29:1 in light while being read.** Fails item 10 and ruling 5 ("Words on `--fill` use `--text-2-on-field`").
  - timeline.css:322, `.tl-pp.reading .tl-list .t`, also matches `.tl-work .t`, so the title is `--text-2` #6b6d71 on `--fill` #eae9ee.
  - Seen in the checking, runs-unread and sessions-unread captures, at 360 and 414. Dark passes.
- **B5. Being read does not grey the event titles.** Fails ruling 5 ("sets text to `--text-2`") and timeline-v56-craft.html:3192.
  - `.tl-pp.reading .tl-list a.t` (timeline.css:322) loses to `html.tl-page .tl .tl-ev a.t` (timeline.css:351).
  - Computed title colour in the runs-unread state: rgb(28,29,33), which is `--text-1`.
- **B6. The phase pill names the last phase drawn, not the current one.** Fails item 1 (TopPills v54, "the phase pill keeps the current phase") and ruling 7 ("so pill and list agree").
  - tl-page.js:311-312 takes the last phase row in the tree.
  - On Service-Desk that is "Phase 4, Launch", whose newest event is 24 Nov. The newest event (11 Dec) and the fold opened at load (3.2) are in Build.

**Not blocking**
- **"Show earlier events" while nothing is read.** It draws when the main line is unread (tl-page.js:618, `m.more`), above Checking.
- **Pill label while unread.** The phase pill reads "No phases" while the events are unread, though its menu says "Checking…".
- **Doubled line.** With the session lines unread, the sheet says "Checking Service-Desk…" twice in a row, the by-line and then the empty list (screenshot sesunread-sheet-360-light.png).
- **Open sessions (ruling 11 keeps this).** On the live form Service-Desk has 6 open session lines, yet the page reads "At work now · no AI session here" and "No AI session has worked here in the records read".
- **Pill doesn't follow the centre.** The phase pill doesn't follow the phase at FixedCentre (TopPills). This was already so before this change.

**Open questions (for the owner, through the Chief of Staff)**
1. **Faded tags vs 4.5:1.** Ruling 5 asks that tags fade to .55, following timeline-v56-craft.html:3191, and also that every text stay at 4.5:1 or better. The tags hold words ("Done", "Merged", "Unknown", "reconstructed"), and at .55 they measure 2.28 to 2.31:1 in light and 2.49 to 3.78:1 in dark (timeline.css:320-321). The frozen mockup and ProjectStates' or item 10's 4.5:1 can't both hold here. I haven't picked one, and I haven't counted it toward this FAIL.
2. **Branches and the first-open count.** If the branch read (B2) is meant to list GitHub's branches as they are, which of them count as open? This changes how many rows the page draws, and the first-open request count is the Reviewer's.
