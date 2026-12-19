Verdict: FAIL
Outcome: The merge keeps piece 10's page states and piece 12's drawing exactly as passed, but with the real desk behind them piece 12's sheets lose the record files the desk has read: a waiting card's sheet drops "Your choices" and every Answer button, and the reader says "The desk has not read this file" about files it did read.

**In plain English.** Piece 10's page states look exactly as they did when they passed: a first open with parts unread, a later open greyed, "Can't read since", one "Checking" line and the grey dot. Piece 12's sheets also still draw exactly as they did in round 5, as long as they are given the records. The problem is that the merged page no longer gives them the records. It passes the sheets only the three plan files. The desk itself had read 1,550 record files.

So on the real desk, the readiness card P-004-dor-fail-1, which is in the data and waiting on you, opens a sheet with no choices and no Answer buttons. A gate or stop card's plain-words parts (the idea, what's established, what's not yet) all say "not recorded". A handover's "Got done / You ruled / Still open / Next starts with" also all say "not recorded". Opening a handover or review file says the desk has not read it, which is untrue.

Round 5 did not show this because its stand-in desk handed the records in directly, and the full test suite (1840 of 1840 pass) has no test for this path.

**What I ran** (checkout wt-review12 at e9408f66, left clean; TMPDIR /tmp/claude-0/s/314175813734/scratchpad/dr12/tmp, now empty; my server on port 8799 stopped; everything under /tmp/claude-0/s/314175813734/scratchpad/dr12f/)
- **Real-desk reads.** I ran round 5's piece-10 runs again on the merged code: the real scheduler, api.js and github.js against the locked fake tests/acceptance/S-025/s025-github.mjs, with S018_CLONES=/home/user. Seven runs: first, later2, later3, failkept, failfirst, Model-Lab and Personal-Org-Operating-Model. Script: /tmp/claude-0/s/314175813734/scratchpad/dr12f/tools/myreads.mjs.
  - Every minute's summary matches round 5's exactly in all seven runs: page state, row count, Checking count, Now line, "Can't read" line, drawable/done flags, "Not begun", "No events yet" and "time not recorded".
  - Some row text differs (new branches, and events up to 19 Dec 7:43 am). That comes from other sessions pushing to /home/user/Service-Desk, which the fake reads live. It is not the merge.
- **Piece 10's captures.** cap10.cjs (round 5's 27 scenarios) at 360/414, light/dark: 108 captures, plus caphp.cjs (4 captures of the live later open, restored from the kept store).
  - 0 page errors, 0 contrast failures, 0 sideways overflow.
  - Computed styles match round 5's report in all 108, and reduced motion still gives animation "none".
  - "Checking <project>…" count per capture matches round 5's in every capture.
  - Later open: `.tl-pp.reading`, "Checking Service-Desk…" once, greyed titles rgb(107,109,113) light and rgb(152,152,159) dark, dot `d reading` in rgb(164,165,169) / rgb(99,99,102) with `tl-pulse`, and "Now · 17 Dec, 9:04 pm / Checking for anything newer…".
  - Can't read: "Can't read since 17 Dec, 9:04 pm" (p10/cant-360-dark.png).
  - The only size difference from round 5 is home's "?" Words button (17px 700), which piece 12 added and you have already passed.
- **Piece 12's sheets.** cap.cjs (round 5's cap2 list) on the real desk's world (first/world-64.json), 156 renders × 2. With rf=0 the page gets the files the merged desk gives it; with rf=1 the fixture's record files are added, as round 5's stand-in desk did. I also ran cpfail.cjs (48 renders), uq5.cjs (24), w4.cjs and wf.cjs (wait sheets), and formfiles.mjs (restores the real desk and compares what it read with what the page gets).
  - The one Answer button's failed copy: all 24 uq5 renders match round 5's report-uq5.json exactly (positions, styles, text, contrast).
  - Choice-row copy failures: all 48 renders match round 5's report-copy.json exactly.
  - With the files given (rf=1), every wait sheet, event sheet, the Words sheet, the session list and the reader for an unread file draw the same text as rounds 3 to 5. The only differences come from the data: event numbers, and times and writers the real desk now knows.
  - Every text size and weight is one rounds 3 to 5 already passed. scrollWidth equals the viewport in all renders, and there are 0 page errors.
- **Tests.** `npm --prefix src test`: 1840 tests, 1840 pass, 0 fail. The locked runners, the cmp of src/lib with src/public/lib, scope and the surface guard are the Reviewer's.

**Findings**

1. **BLOCKING. The sheets lose the records the desk read.** Checklist item 1 (the screens as passed: piece 12 round 5, and P-001-board-answer.md, P-001-gate-buttons.md), items 17 and 21 (one button per option, a gate's choices as buttons in its sheet), and item 5 (an unknown said in words only when it is unknown; here a known record is said to be unread or "not recorded").
   - **Cause.** src/public/timeline.js:322 starts `pages[repo].files` as `{}`, and :331 sets it to `v.plans`, which :246 filters to `docs/projects/*.md`. At d0826af6, line 239 was `files: (pr && pr.files) || {}`, every record file the desk had read.
   - The sheets read only that: src/lib/tl-page.js:379 (`ctx.files = m.files`) and :391 (the reader's text). The merge kept piece 10's line and dropped piece 12's source.
   - **Evidence that the desk read the files and the page does not get them** (formfiles.mjs, real desk restored from out/first/store.json): `pr.form().files` holds 1550 files, the page holds 3. Each of these is in the form and not on the page:
     - docs/handoff/2026-12-09-chief-of-staff-p005-48.md, 9719 chars
     - reviews/P-004-widget-why-and-data/critic.md, 418 chars
     - queue/P-004-dor-fail-1.md, 1379 chars
     - queue/P-005-dor-3.md, 2968 chars
     - queue/Q-027-stop-1.md, 1565 chars
   - **Waiting card on the real desk.** P-004-dor-fail-1's sheet has no "Your choices" and no Answer buttons. With its file given it has "Answer: resubmit ↗" and "Answer: stop ↗", with "Can't be undone" on stop. Same result at 360/414, light/dark:
     - /tmp/claude-0/s/314175813734/scratchpad/dr12f/shots/realwait-P004-merged-360-light.png
     - /tmp/claude-0/s/314175813734/scratchpad/dr12f/shots/realwait-P004-filesin-360-light.png
   - **Other wait sheets, with page files only** (wf.cjs):
     - the stop card P-005-stop-9 loses its choices;
     - the gate P-005-dor-4 loses its case parts and its Accept/Hold/Recycle choices;
     - the question P-005-due-test-2 loses "Your choices";
     - their idea/established/not yet/next/heading lines all read "not recorded".
   - **Reader and handover.** reader-ho and reader-rev say "The desk has not read this file, so it is not shown here." (tl-sheets.js:88, :382). The handover card's Got done / You ruled / Still open / Next starts with read "not recorded".
     - /tmp/claude-0/s/314175813734/scratchpad/dr12f/shots/rf0-reader-ho-360-light.png
     - /tmp/claude-0/s/314175813734/scratchpad/dr12f/shots/rf0-handover-360-dark.png
     - for comparison: rf1-reader-ho-360-light.png
   - The drawing code itself is intact: with the files given, every one of these matches round 5.

2. **Not blocking. Piece 10's page states are unchanged.** Items 4, 10, 12, 24 and 25 all hold, as above.
   - p10/first-unread-360-light.png: "Checking Service-Desk…" once, "Checking for anything newer…", the grey dot.
   - p10/prepoll-bottom-414-dark.png: the later open, greyed.
   - p10/cant-360-dark.png: "Can't read since".
   - Reports: /tmp/claude-0/s/314175813734/scratchpad/dr12f/shots/p10/report.json and prepoll.json.

3. **Not blocking, already there before this merge.** The pixel sampler finds text below 4.5:1 on home and on the session item in the list. It is under the floating tab bar's glass, with the same items and ratios as round 3's report-pct.json: for example "waiting … " 1.01 in 360 dark, and "Service-Desk" 3.19 in 414 dark. The sheets themselves have 0 failures. This is unchanged by the merge.

**Open questions**
- None for the owner. One point for the Builder's brief: no test feeds piece 12's sheets through `deskWorld` with the real desk's `pageReads`, which is why 1840 of 1840 pass. A check that a read card's choices and a read handover's text reach the sheet would catch this.

Key files:
- /tmp/claude-0/s/314175813734/scratchpad/dr12f/shots/rf0-report-mlevpoev.json and rf1-report-mlevpoev.json (contrast on tall views), rf0-/rf1-report-vp-mlevpoev.json, report-copy.json, report-uq5.json
- /tmp/claude-0/s/314175813734/scratchpad/dr12f/tools/ (myreads.mjs, h.js, serve.mjs, cap.cjs, cap10.cjs, caphp.cjs, cpfail.cjs, uq5.cjs, wf.cjs, w4.cjs, formfiles.mjs)
- /tmp/claude-0/s/314175813734/scratchpad/dr12f/out/ (each run's summary.json and store.json)
