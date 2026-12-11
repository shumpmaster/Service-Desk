Verdict: FAIL
Outcome: Nearly every round 1 finding is fixed and the new states draw correctly, but two things block: a row kept from a project the desk can't show gives a false time and wrongly says "can't read", and the dark Needs-you badge still doesn't use the library's dark colours. One more change is needed because of my own round 1 ruling: removing the quiet line's period broke a locked check that used to pass, so the period has to go back.

**Plain-English summary.** Home now keeps a waiting step on screen when its project's read fails, marked "As last read, at …". "Can't read since" now gives the real time the reads started failing. PhaseSeries has lost its blue bar. The strip's labels no longer overlap. All the grey text passes 4.5:1, and the can't-read heading is a 44 px tap target. The Needs-you tab shows no badge while what waits is unknown, and its screen-reader label says "not known yet". The Late banner now shows when nothing has been read since the desk opened.

Three things are still wrong:
- **The can't-show row.** When a project is read but can't be drawn, its kept row says "As last read, at 10:05 am: the desk can't read Service-Desk now". Both halves are false: the row comes from an earlier read, and the desk can read the project; it just can't show it.
- **The dark badge.** It uses the light theme's tokens, not the library's dark colours.
- **The period.** I asked for it to be removed in round 1. Without it, the locked check AC14 "Checking…" fails, so I withdraw that ruling.

**Scope.** Range b92d9822..28d99334 (round 2: 7b1e21ce..28d99334). I read the pack, my round 1 verdict, the Reviewer's round 1 verdict, the Chief of Staff's round 2 rulings, S-020 AC14, AC16, AC17 and AC54, and library bundle.css. I did not read the Builder's return or summary.

**Evidence**
- **Renders.** 60 renders with Playwright and Chromium at deviceScaleFactor 1, at 360x740 and 414x896, light and dark, from the worktree's src/public. Data came from the fake desk, the vt3 fixtures (Service-Desk, Personal-Org-Operating-Model, portfolio), md-extremes and twoProjects.
- **Scenarios:**
  - vt3, the baseline
  - cant, cantsd: one project can't be read
  - checking, checkingsd: one project still being read
  - cantdrift: Service-Desk fails from the first read, for 10 minutes
  - cantlater: read, then failing
  - late: read, then every read fails for 7 minutes
  - latenever: every read fails from the opening, for 6 minutes
  - cantshow: Service-Desk drawn, then its drawing throws from 10:02:08
  - cantshowfirst: its drawing throws from the first read
  - extremes, two
  - lateproj
  - reduced motion, for checking
- **The draw failure.** To make the drawing throw, the harness served a patched copy of sandbox.js from outside the repository: a hook before `buildProject`. Nothing in the worktree was changed, and `git status` stays clean.
- **Files:**
  - screenshots and report-all.json (text, computed styles, controls, strips, badge): /tmp/claude-0/s/954784658202/scratchpad/dr5/shots/
  - script: /tmp/claude-0/s/954784658202/scratchpad/dr5/tools/live2.mjs
  - strip crops: /tmp/claude-0/s/954784658202/scratchpad/dr5/crop-*.png

**Blocking findings**

1. **A kept row on a project the desk can't show gives a false time and the wrong words.** (checklist A5, no made-up figures; AC16; Chief of Staff ruling 2, "Can't show this project")
   - **What it shows.** cantshow-360-light.png and cantshow-360-dark.png. The row reads "As last read, at 10:05 am: the desk can't read Service-Desk now". Directly under it, the block says "Can't show this project", and the header says "Live · as of 10:05 am".
   - **Why the time is false.** The entries are kept only on a successful drawing (src/public/timeline.js:124-126), so they come from a read no later than 10:02:08. `as_of` is set to `p.ok`, the newest successful read, which is the one that couldn't be drawn (src/public/lib/tl-home.js:249).
   - **Why the words are wrong.** The words "the desk can't read <project> now" are fixed at tl-home.js:331 for every state. In the 'error' state the read succeeded.
   - **Fix.** For a project that can't be shown, the mark should give the time of the read the entries came from (the `at` kept at timeline.js:125). It should say the desk can't show the project, not that it can't read it.
   - **The block's sentence.** In the same state the block says only "What waits on you there: Unknown while the desk can't show it." (tl-home.js:181), while a kept row shows just above. The can't-read block says "So nothing from X after <time> shows…", which squares the two. The can't-show block should do the same.

2. **The dark Needs-you badge is not the library's.** (round 1 finding 4a; library bundle.css:846, `[data-theme="dark"] .dk-nybadge { color: #1c1c1e; background: #e5e5ea; box-shadow: 0 0 0 2px #2c2c2e; }`)
   - timeline.css:212 sets only the token form. The dark render computes background rgb(209,209,214), text rgb(0,0,0) and ring rgb(28,28,30) (report-all.json, vt3 dark).
   - Light matches the library exactly: rgb(58,59,64), white, a 2 px white ring, top 3 and right 9, 18 high. Contrast is 11.2:1 in light and 13.8:1 in dark.
   - The fix is a dark rule with the library's three literals.

3. **Restore the quiet line's period. This withdraws my round 1 finding 6.** (locked check tests/acceptance/S-020/s020-d2-ac9-14-16-54-home.test.mjs:53-54)
   - The check matches `/Nothing waits on you in ([^\n.]*)/` on whitespace-flattened text (d2-lib.mjs:174). With no period, the match runs on into "Checking portfolio", so it fails with "the quiet line names the unread project: Nothing waits on you in Service-Desk, Model-Lab, Personal-Org-Operating-Model Checking portfolio".
   - It passed in round 1. It is now the only new failure in that file: 7 pass and 7 fail, against 8 and 6 before. The other six fail on Needs you or the project page, as in round 1.
   - AC54 quotes the line inside parentheses, so it does not forbid a period. My ruling followed v56's drawing, and that does not outweigh a locked check. Put the period back at tl-home.js:441.

**The points you asked me to rule on**

- **Needs you while what waits is unknown: PASS.**
  - cantsd, checkingsd, cantdrift, latenever and cantshowfirst: no badge, and the tab label reads "Needs you, not known yet" (tl-home.js:133).
  - With known steps and another project unknown, the badge counts the known ones ("Needs you, 1 waiting"), and home's sentence adds "… can't be read right now, so it may hold more." That fits ruling 6 and AC54.
- **The Late banner with no read since opening: PASS.**
  - latenever shows "Late: no read has worked in the 6 minutes since the desk opened. The desk reads every 2 minutes, so nothing here is known yet.", with the header "Late · not read yet" (tl-home.js:62-64, :77-80). It is driven by the scheduler's `openedAt` (scheduler.js:247, timeline.js:149).
  - The wording is the build's own: AC14 and v56 give only the form with a time. Non-blocking: the Definer should record it.
- **"Can't show this project" on home: PASS on the block, FAIL on its kept rows (finding 1).**
  - The block has the name, the red dot and "Can't show this project", with Try again and Open on GitHub.
  - The sentence reads "Service-Desk can't be shown right now, so it may hold more."
  - The project is never quiet or calm: cantshowfirst's badge is unknown and it does not appear in the quiet line. That matches ruling 2.
- **Rows marked "As last read, at …" after a failed read: PASS for a failed read.**
  - cantlater and late: "As last read, at 10:00 am: the desk can't read Service-Desk now" stays, and the badge keeps 1.
  - The mark is 400 13 px, 5.18:1 in light and 5.94:1 in dark.
  - It fails only in the can't-show state (finding 1).
- **The tab badge ink disc: PASS in light, FAIL in dark (finding 2).** It moves to right 17 on the current tab (timeline.css:215), as the library does.
- **The strip wait label and its role=img label: PASS.**
  - Checked in all 60 renders: no "waiting …" label overlaps an axis word. At 360, "waiting 1 day" sits at x 182-251 and "now" at 258-280. In extremes, "waiting 8 days" is centred at 147-224.
  - A strip with a wait has role=img and the label "From 2 Nov to now; waiting 1 day since 14 Nov, 8:00 pm", with its svg aria-hidden. A strip with no wait stays aria-hidden (tl-home.js:372-388).
  - Caveat: the label width is estimated at 5.9 px a character, not measured. It held in every case I rendered.
- **Axis word contrast: PASS.**
  - The axis words are now 600 11 px `--text-2` (timeline.css:238), the library's form.
  - Sampled from the screenshots against their real backgrounds: 4.84 to 4.97:1 in light, and 5.3 to 7.3:1 in dark (vt3, extremes, cantshow).
  - The two lower readings (4.26 and 3.96) were sampled where the fixed tab bar overlaps the content in a full-page capture. They are not real backgrounds.
- **The 44 px can't-read head link: PASS.**
  - The whole head row is now the link (`a.hr`, min-height 44, tl-home.js:385, timeline.css:264-265). It measures 300x44 or 300x49 in every render, in ink with no underline.
  - It opens the project.
- **The quiet line without a period: withdrawn.** Restore the period (finding 3).

**Round 1 findings, rechecked**
1. **A known step leaving home: fixed.** cantlater and late keep the row and the badge.
2. **"Can't read since" giving the current time: fixed.** cantdrift reads "Can't read since 10:00 am" after 10 minutes, from `failure.since` (timeline.js:115, :134).
3. **The blue bar behind PhaseSeries: fixed.** `.tl-ps .bar` computes transparent in light and dark (timeline.css:218). "No phases yet" draws as four dashed outlines.
4. **The library's badge and strip labels:**
   - (a) the badge: light fixed, dark not (finding 2);
   - (b) the overlapping labels: fixed;
   - (c) the axis words: fixed.
5. **Contrast and tap size: fixed.**
   - `.tl-wait` with no time is `--text-2`: 5.18:1 in light, 5.94:1 in dark.
   - `.tl-ktag` is `--text-2-on-field`: 5.55:1 in light, 4.86:1 in dark.
   - The head link is 44 high or more.
6. **The period: withdrawn** (finding 3).
7-10. **Earlier non-blocking points:** see below.

**Checks that hold**
- **Width (A12):** sideways scroll is 0 in all 60 renders, including with the quiet group open. There are no page errors.
- **Tap targets (A11):** every control in `.tl` is at least 44 high in all 60 renders.
- **Colour never the only sign (A13):** every state still carries words.
- **Reduced motion (A24):** respected.
- **Quiet is honest (A4):** no "Nothing needs you" while a project is unread, can't be read or can't be shown.
- **Tests:**
  - tests/desk s020-home, s020-shell and s018-adapter: 47 of 47 pass.
  - Locked home and J7 checks: 7 pass and 7 fail, as set out under finding 3.

**Non-blocking findings**
- **The quiet summary row.** It still has no grey dot or chevron to show it opens (WaitGroup; v56 :5275).
- **Can't-read blocks.** They still sit above "Projects", not among the projects. With every read failing, "Projects" heads an empty section (latenever-360-light.png).
- **The no-read sentence.** With no rows, home's sentence lists each project that can't be read as its own sentence. latenever gives three, followed by three blocks.
- **Late uses `openedAt`, not `visibleSince`.** AC14 says "while the desk is open and visible". If the desk is opened, hidden and shown again before any read succeeds, the banner counts the hidden time.
- **"Try again"** still reloads the whole page (timeline.js:183-188).

**Open questions**
- A project that has failed since its first read, with no good read in this opening, shows "Can't read since 10:00 am", the time of its first failure. Should it use the core's "in this opening" wording instead (P-001-glance-opening-wording.md, B)? This is carried over from round 1.
- The words of the Late banner for "no read since opening" are the build's own. Should the Definer add them to AC14?

Files: /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/src/public/lib/tl-home.js, /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/src/public/timeline.js, /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/src/public/timeline.css, /tmp/claude-0/s/954784658202/scratchpad/wt-builder4/tests/acceptance/S-020/s020-d2-ac9-14-16-54-home.test.mjs, /tmp/claude-0/s/954784658202/scratchpad/dr5/shots/report-all.json, /tmp/claude-0/s/954784658202/scratchpad/dr5/shots/cantshow-360-dark.png, /tmp/claude-0/s/954784658202/scratchpad/dr5/shots/latenever-360-light.png, /tmp/claude-0/s/954784658202/scratchpad/dr5/shots/vt3-360-light.png, /tmp/claude-0/s/954784658202/scratchpad/dr5/tools/live2.mjs
