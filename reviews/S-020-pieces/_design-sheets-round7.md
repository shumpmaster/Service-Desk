Verdict: PASS
Outcome: With the real desk behind the page, piece 12's sheets and reader now get every record file the desk has read, and they draw exactly as they did in round 5; piece 10's page states are unchanged, and the change leaves the opening and redraw times where they were at f1aa46c6.

**In plain English.** The round 6 problem is fixed. The page used to get only the three plan files. Now it gets all 1,550 record files the desk read, both on a first open and on a later open from the kept read. On the real desk, the waiting readiness card P-004-dor-fail-1 shows "Your choices" with "Answer: resubmit" and "Answer: stop" again. The handover shows its Got done, You ruled, Still open and Next starts with parts. The reader shows the handover and the review file instead of saying it has not read them. All 156 sheet renders on the real desk's files match, word for word, what the page drew when I handed it the files myself. Piece 10's states (first open unread, later open greyed, "Checking" once, "Can't read since", the time beside Now) match round 6 in every capture. At 4× CPU throttle, opening from the kept read takes the same time at both commits and stays well under 1.5 s. A minute's full redraw passes 50 ms about as often at f1aa46c6 as at ca6e2e4b. That was already true before this change, so it is reported as a follow-up, not a FAIL.

**What I ran.** Checkout wt-review12 at ca6e2e4b, left clean with 0 changes. TMPDIR /tmp/claude-0/s/314175813734/scratchpad/dr12/tmp, now empty. My three servers (ports 8799, 8781, 8782) are stopped by their process ids. All output is under /tmp/claude-0/s/314175813734/scratchpad/dr12g/.
- **Real-desk reads** (tools/myreads.mjs: the real scheduler, api.js and github.js against the locked fake tests/acceptance/S-025/s025-github.mjs, S018_CLONES=/home/user). Seven runs: first, later2, later3, failkept, failfirst, Model-Lab and Personal-Org-Operating-Model.
  - Every per-minute summary field matches round 6 exactly, apart from the deskWorld time in node: page state, rows, Checking count, Now line, "Can't read", drawable/done, Not begun, No events yet, not recorded.
  - laterhang, the run whose calls never answer, did not finish and was ended by its 900 s timeout. Round 6 has no output for it either.
- **Files reaching the page** (tools/formfiles.mjs and the dumped worlds).
  - Restored real desk: `pr.form().files` holds 1550 and the page holds 1550. The five files that round 6 found missing are all on the page now.
  - Page file counts by world:
    - first/world-64: 1550
    - later3/world-0 (later open, greyed): 1550
    - failkept/world-0 and world-7 (can't read, kept): 1550
    - later2 (push to 103c7103): 1580
    - Model-Lab: 354
    - Personal-Org-Operating-Model: 360
    - first/world-1 and failfirst (nothing read yet): 0, which is correct.
- **Sheets** (tools/cap7.cjs, round 6's cap list: 39 scenarios × 360/414 × light/dark = 156 renders, at viewport height and tall).
  - Real desk files only (rf0) against the fixture's files added (rf1): 156 of 156 identical text.
  - Against round 6's files-given renders: identical text in all except sesitem. Its extra branch and merge rows are the reviewed commits themselves (f1aa46c6 at 17:12:52 UTC and ca6e2e4b at 17:13:31 UTC on 19 Dec), which the fake reads live from /home/user/Service-Desk. They are not the change.
  - Font sizes, weights and families are identical in all 156.
  - Tap sizes are identical except sesitem's, for the same live-data reason.
  - 0 page errors. scrollWidth equals the viewport in all 156.
  - Model-Lab and Personal-Org-Operating-Model event sheets: 8 renders, 0 errors, 0 contrast failures.
  - Later open: handover, reader-ho, reader-rev, ev-gate and ev-stop rendered from later3/world-0 (kept read, greyed). 20 renders, text identical to the first open, 0 errors, 0 contrast failures, no "has not read".
- **The real waiting card** (tools/w4.cjs, wf.cjs).
  - P-004-dor-fail-1 has "Answer: resubmit ↗" and "Answer: stop ↗" at 360/414, light/dark, the same as with the files handed in (shots/realwait-P004-merged-*.png).
  - The hold card is the same as files-in.
  - wf.cjs's other cards (P-005-stop-9, -dor-fail-3, -dor-4, the due-test-2 question) still lose their choices when their files are withheld. Those are fixture-only cards: their queue files do not exist in the real repo, so "not recorded" is right for them.
- **Piece 10** (tools/cap10.cjs: 27 scenarios × 4 = 108 captures, plus caphp.cjs for 4 later-open captures).
  - 0 errors, 0 contrast failures, scrollWidth equals the viewport in all.
  - The "Checking <project>…" count matches round 6 in every capture.
  - Computed styles (selector, size, weight, colour, background, animation, opacity) are identical to round 6 in all 108. Only positions moved, by the live rows.
  - Reduced motion: animation "none".
  - prepoll.json is byte-identical to round 6: `.tl-pp.reading`, "Checking Service-Desk…" once, greyed titles rgb(107,109,113) light and rgb(152,152,159) dark, dot `d reading` with `tl-pulse`, and "Now · 17 Dec, 9:04 pm / Checking for anything newer…".
  - cant-360-dark: "Can't read since 17 Dec, 9:04 pm".
- **Copy-failure and one-Answer checks:** report-copy.json (48 renders) and report-uq5.json (24) are byte-identical to round 6.
- **Timing** (tools/perf7.cjs with hpm.js). Chromium at 4× CPU throttle and 360 px. The real `createDesk` is restored from the kept store (out/first/store.json), then `deskWorld` and `view` run, then ten minutes of redraws. Six runs each at f1aa46c6 (its src/public taken with `git archive` into dr12g/base) and at ca6e2e4b, run alternately with nothing else running.

| Measure | f1aa46c6 | ca6e2e4b |
|---|---|---|
| Opening, store parse to rows painted (limit 1.5 s) | 637–908 ms | 695–933 ms |
| Drawing (`view`) | 165–296 ms | 185–299 ms |
| deskWorld at open (includes the new `pr.form()` call) | 50–87 ms | 41–80 ms |
| Longest main-thread task | 337–454 ms | 334–507 ms |
| A minute's deskWorld + view, no page swap | 6–70 ms | 16–30 ms |
| A minute with the whole page swapped and laid out: median | 61 ms | 60.5 ms |
| Same: share over 50 ms | 45 of 60 | 41 of 60 |
| Same: highest | 127 ms | 103 ms |

  - The longest task is the first one, which includes parsing the 23 MB kept store in the test harness.
  - 0 errors.
- **Tests:** `npm --prefix src test` gave 1842 tests, 1842 pass, 0 fail. The locked runners, cmp, scope and the surface guard are the Reviewer's.

**Findings**
1. **Not blocking. Round 6's blocking finding is fixed** (checklist items 1, 5, 17 and 21; P-001-board-answer.md, P-001-gate-buttons.md).
   - src/public/timeline.js:278-290 (`pageFiles`) puts `pr.form().files` under the plans, and :349 passes the result as `files`.
   - Evidence:
     - shots/realwait-P004-merged-360-dark.png
     - shots/rf0-handover-414-dark.png
     - shots/rf0-reader-ho-360-light.png
     - shots/rf0-report-vp.json and rf1-report-vp.json (156 of 156 equal)
     - shots/rf0-later-*.png
2. **Not blocking. Piece 10's page states are unchanged** (items 4, 10, 12, 24 and 25): shots/p10/report.json and prepoll.json, as above.
3. **Not blocking, already there before this change: text under the floating tab bar's glass.** This is item 10. The pixel sampler finds the same failures as round 6, in both the viewport and tall reports, with the same texts and ratios: for example home-360-dark "waiting 5 days" 1.01, and home-414 "Can't be undone" 4.01/3.93. That "Can't be undone" is the second card's label, at y=864 under `.tl-tabbar` (top 814). The first card's label passes.
   - All the sheets: 0 failures.
4. **Not blocking, already there before this change: a minute's full redraw passes S-025 AC5's 50 ms.**
   - With the whole page swapped and laid out, about 70% of minutes pass 50 ms at both commits, with the same median.
   - Without the swap, ca6e2e4b stays within 16–30 ms. The change adds nothing measurable: `pageFiles` hits its cache each minute.
   - This is the margin piece 10's round 5 named (sandbox.js:5531, the whole place redrawn each minute). No other limit is crossed: opening is at most 933 ms against 1.5 s.
   - One opening task at ca6e2e4b reached 507 ms. The 500 ms task limit applies to a first open's last read and a push's rebuild, not to opening from a kept read.

**Open questions**
- For the Chief of Staff: point 4 stands at both commits. If the owner wants AC5's 50 ms met as measured with the page swap, that is a follow-up on the minute's redraw path, not on piece 12.
- The kept-read cache key (head|version|keptAt, timeline.js:285) and whether the full texts stay on the main thread are the Reviewer's to judge. The renders show no stale file set on a first open, a later open, a failed read or a push to 103c7103.

Key files:
- /tmp/claude-0/s/314175813734/scratchpad/dr12g/shots/ (rf0-report-vp.json, rf0-report.json, rf1-report-vp.json, rf0-report-vp-handoverreaderhoreaderrevevgateevstop-later.json, report-copy.json, report-uq5.json, p10/report.json, p10/prepoll.json)
- /tmp/claude-0/s/314175813734/scratchpad/dr12g/tools/ (myreads.mjs, formfiles.mjs, cap7.cjs, cap7b.cjs, cap10.cjs, caphp.cjs, w4.cjs, wf.cjs, cpfail.cjs, uq5.cjs, irr.cjs, perf7.cjs, hpm.js, pserve.mjs, perf7.log)
- /tmp/claude-0/s/314175813734/scratchpad/dr12g/out/ (each run's summary.json, worlds and store.json)
- /tmp/claude-0/s/314175813734/scratchpad/dr12g/test.log
