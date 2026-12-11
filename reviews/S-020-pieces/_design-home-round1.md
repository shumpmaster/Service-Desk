Verdict: FAIL
Outcome: Home looks right in outline, but it drops a known waiting step as soon as its project's read fails, it shows a moving clock time as "Can't read since", and several parts are not drawn as the library draws them (a blue bar behind PhaseSeries, a blue tab badge, overlapping and low-contrast strip labels, a 22 px link).

**Plain-English summary.** The timeline's home now shows what waits first, then the projects, the quiet group, the read states, the Late banner and the Needs-you badge. It never scrolls sideways at 360 or 414 px. The core screens render exactly as before. Five problems block it:
- **A known step can disappear.** Once Service-Desk had been read with its failure card waiting, a later failed read made the card vanish from home. The badge lost its count too. Home then said only that the project "may hold more". That is the "home never hides a waiting step" failure.
- **A false time.** A project never read in this opening shows "Can't read since <the current time>", and that time moves forward on every read.
- **Not drawn as the library draws it:** a blue bar behind every PhaseSeries, a blue Needs-you tab badge where the library draws an ink disc, and the strip's "waiting …" label printed on top of "now".
- **Contrast and tap size:** some grey words are under 4.5:1, and the can't-read block's project-name link is only 22 px high.
- **The quiet line's period:** remove it (finding 6).

**Scope.** I did not read the Builder's summaries. I judged from:
- the diff b92d9822..7b1e21ce;
- the rendered page;
- the design pack, S-020, v56 and library 71 (bundle.css and the component READMEs).

I did not judge the dark selected tab (S-022).

**Evidence**
- **Renders.** 64 home renders and 24 core renders, with Playwright and Chromium at 360x740 and 414x896, light and dark, on the worktree's src/public. Data came from the fake desk (tests/desk/fake-desk.mjs) and the vt3 and extremes fixtures. Reduced motion was also rendered for the checking state.
- **Home scenarios:** vt3 (1 waiting); one project can't be read (cant, cantsd); one project still being read (checking, checkingsd); a project read and then failing (cantlater); a project failing from the first read for 12 minutes (cantdrift); every read failing for 7 minutes (late, and lateproj on a project's page); md-extremes (25 waiting, 5 projects); twoProjects.
- **Files:**
  - screenshots and report-*.json (text, computed styles, controls): /tmp/claude-0/s/954784658202/scratchpad/dr4/shots/
  - core renders: /tmp/claude-0/s/954784658202/scratchpad/dr4/core/
  - scripts: /tmp/claude-0/s/954784658202/scratchpad/dr4/tools/live.mjs, probe.mjs and shots2b.mjs
- `git status` in the worktree stayed clean.

**Findings**

1. **Blocking: a known waiting step leaves home when its project's read fails.** (AC16 "Its waiting steps stay on the waiting list as last read… A failed read never empties the waiting list"; AC18; checklist A3 and A4)
   - probe.mjs: before the failure, home lists Q-901-failure-207 and the tab reads "Needs you, 1 waiting".
   - After Service-Desk's reads fail for 3 minutes, the row is gone and the tab reads "Needs you", with no badge.
   - Home shows only "Service-Desk can't be read right now, so it may hold more." The late and cantlater renders show the same: under Projects there is nothing at all.
   - Cause: src/public/timeline.js:94 builds the list from `b.model`, which the core empties on a failed read. The core Waiting screen also drops it; that is not this piece's.
   - The adapter path (tests/desk/S-018/view.mjs homeOf) builds the list from the case data, so the locked checks do not see this.
   - The row's "As last read, at …" mark (tl-home.js:309) therefore never shows on the real page.

2. **Blocking: "Can't read since <time>" gives the current time, not when reading failed.** (AC16; checklist A5, no made-up figures)
   - src/public/timeline.js:89 and :99 set `failed` to `isoOf(nowMs)` on every drawing, and tl-home.js:376 shows it when the project has no good read.
   - The cantdrift render, after 12 minutes of failing reads, says "Can't read since 10:12 am".
   - The scheduler already keeps the true time, `st.failure.since` (src/public/lib/scheduler.js:878), and `pf.failure.since` (:441).

3. **Blocking: PhaseSeries is drawn on a solid blue bar.** (library PhaseSeries, bundle.css:768-775; checklist A14, one meaning per colour)
   - style.css:67 `.bar { background: var(--link) }` reaches `.tl-ps .bar` (timeline.css:215), which does not reset the background.
   - Computed background: rgb(11,87,208) in light and rgb(138,180,248) in dark, behind every series. "No phases yet" reads as blue blocks with dashes, not four dashed outlines (vt3-360-light.png).
   - The AC17 test only checks timeline.css's own selectors, so it cannot catch a core rule reaching in.

4. **Blocking: the tab badge is the wrong colour, and two strip labels fail the library.** (TabBar README v48; bundle.css:844-846, :1195-1196; PhaseSeries; checklist A10/A25, AC17)
   - (a) **Tab badge.** The Needs-you badge is blue (`--accent-select`, timeline.css:210) with no ring. The library draws "a small ink disc… ringed in the bar's colour": `--ink-dot` with `--ink-button-text` and a 2 px surface ring, #e5e5ea on #2c2c2e in dark. The project row's blue badge is correct (bundle.css:318).
   - (b) **Overlapping labels.** The strip's wait label is always centred (tl-home.js:353), so "waiting 1 day" prints over "now" at 360 and 414 (vt3-360-light.png, cant-360-light.png). v56 (lines 9058-9060) moves it to end 30 before now when it would collide.
   - (c) **Low-contrast axis dates.** "2 Nov" and "now" use 9.5 px `--text-3` (timeline.css:235): 2.46:1 on white and about 2.8:1 in dark. The library's own strip uses 600 11 px #6b6d71 / #a7a7ad (bundle.css:778, :787), and its v55 rule moves strip axis words to text-2.

5. **Blocking: two text contrasts and one tap target are below the bar.** (AC17 4.5:1 and 44x44; checklist A10, A11)
   - **Waiting with no time.** `.tl-wait` that is not live, "waiting since: not recorded", is `--text-3` (timeline.css:192), 2.46:1. It shows on every merge and hold row in the extremes and two renders. The library's v55 rule sets `.dk-wait` to text-2 (bundle.css:1195).
   - **The no-check tag.** "This view cannot tell a stopped feed from a quiet one" (`.tl-ktag`, timeline.css:155) is #6b6d71 on #eae9ee, 4.29:1, in light. The library's rule for small grey words on a fill is text-2-on-field (bundle.css:1192).
   - **The project-name link.** In the can't-read block (tl-home.js:378) it measures 243x22 or 105x22. v56 makes the whole row the tap target.

6. **Blocking, small: remove the period.** The quiet line reads "Nothing waits on you in Personal-Org-Operating-Model, portfolio." (tl-home.js:402). AC54 gives "Nothing waits on you in operating model, Model-Lab" with no period, and v56 draws it without one (timeline-v56-craft.html:5275, :10211, :12081). My ruling: no period. AC54's words are verbatim, and the period makes the line read as a closed sentence when "Checking …" lines can follow it.

7. **Non-blocking: the calm line leaves out "what the AI team is at work on".** (AC54; ProjectStates)
   - The line (tl-home.js:389-393) gives "All N projects are quiet. Read …, as of …".
   - The at-work part needs J15 (a later piece). Leaving it out, rather than showing an example, is right.
   - I could not render the calm state from the live fixtures: every fixture has something waiting.

8. **Non-blocking: the strip and ages carry no record yet.** (AC14; WaitGroup)
   - deskWorld passes `events: []` (timeline.js:90), so the strip never shows merge or stop dots, and the age comes only from `snap.headAt`.
   - With the fake desk (committedAt null), every project reads "age unknown". I could not confirm that a real read gives an age.
   - The strip is `aria-hidden` (tl-home.js:358); v56 gives it a label when it carries a wait ("From 31 October to now; waiting …"), at :9063.

9. **Non-blocking: smaller gaps from the library.**
   - The quiet summary row has no grey dot or chevron to show it opens (WaitGroup "a grey dot"; v56 :5275 SUG_CHEV).
   - The can't-read blocks sit above the "Projects" heading, not among the projects as v56 draws it (:10198-10210).
   - With every read failing, "Projects" heads an empty section (late-414-light.png).
   - The tab badge sits at top 6 / right 12, where the library has 3/9, and 17 on the current tab.

10. **Non-blocking: invented or carried over by the build, not drawn by the design.**
    - Home's AC16 sentence, with no rows, lists each unreadable project as its own sentence ("…portfolio can't be read right now…"). Three projects make four lines; v56 does not draw this case.
    - "Try again" reloads the whole page (timeline.js:139-142); the library says it shows Checking… and then what happened.
    - "Can't be undone" is shown on every gate and stop-card row (tl-home.js:301). That fits v56's major 3 for cards with a kill or drop choice, but it does not read the card's own choices.

**Checks that hold**
- **Width (A12):** sideways scroll is 0 in all 64 home renders, including with the quiet group open; no page errors.
- **Targets (A11):** the row buttons are 152x44 and 140x44; Try again and Open on GitHub are 44 high; the project rows are 304 by at least 95; the quiet summary is 328x64; the tabs, Now and the link are as in piece C.
- **Reduced motion (A24):** the checking dot's tl-pulse animation is off under reduce in all four renders and on otherwise.
- **Colour never the only sign (A13):** Late, Stopped, can't-read, PhaseSeries and the waits all carry words.
- **Unread projects (A4, AC14, AC54):** no "Nothing needs you" while a project is unread or unreadable. checkingsd shows "Nothing waits on you in Personal-Org-Operating-Model." with "Checking Service-Desk…" and "Checking portfolio…" under it.
- **Badge while nothing is known:** with no known step and a project unread, the badge has no count and the tab is labelled "Needs you". That is defensible, since nothing known waits. Once finding 1 is fixed, a failed project's last-read steps should keep the count.
- **Words:** home's sentence, the heading with its count, "Decide what's next", "Show on timeline", "Unknown while the desk can't read it", the Late banner and the live label all match AC14, AC16 and AC18. "Live" becomes "Late" with a grey dot.
- **Core screens:** #/, #/p/Service-Desk and #/waiting, opened directly or after #/t/, are pixel-identical to round 2's base renders. The only change is the "checked N s ago" digits, bbox about (128,135)-(142,153).
- **The AC17 test change** (tests/desk/s020-shell.test.mjs:247-254) is sound in its values. All 14 hexes are the library's own literals in .dk-hh and .dk-ps (bundle.css:678-692, :768-787), and the timeline's rules still match `.tl` or `html.tl-page` alone. It is loose in reach, though:
  - it removes those hexes wherever they appear in the rules, not only in the header and PhaseSeries rules;
  - its dark-block regex strips only the first dark block;
  - it cannot catch a core rule reaching in (finding 3).

  The stricter check would allow each literal only in its own rule. Non-blocking.
- **Tests:**
  - s020-home, s020-shell and s018-adapter: 38 of 38 pass.
  - Locked s020-d2-ac9-14-16-54-home and j7-outside-check: 8 pass and 6 fail. Every failure is on Needs you or a project's page ("Nothing waits on you.", "Read 1 min ago", "Unknown…" on the project's page, steps on #/t/needs), which later pieces build. The Orchestrator should confirm those are expected at piece D.

**Open questions**
- Should a project that failed from its first read, with no good read in this opening, show its failure time ("since 10:00 am") or wording like the core tile's "in this opening" (P-001-glance-opening-wording.md, B)? AC16 does not separate the two cases.
- Finding 1 also hits the core Waiting screen: after a failed read it shows "Waiting on you 0" with "Can't read Service-Desk since 10:01". That is not this piece's, but it predates M10 and may be worth filing.
