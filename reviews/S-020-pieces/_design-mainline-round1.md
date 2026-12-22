*Recorded verbatim by the Orchestrator from the Design reviewer's return on build/builder/S-020-mainline at 293af095, round 1 of the main-line design review.*

Verdict: FAIL
Outcome: The 13 new drafted, frozen and registered events look right on the project page, but nine merges have been folded under them, so the "Big moments" and "Only what was merged" filters no longer show those merges.

**In plain words.** The page now shows the record events it was missing: three "A spec is drafted", two "A spec is frozen" and eight "An experiment is registered". Each sits on its own row in time order, with its time and its Records, and nothing overflows at 360 or 414 px in light or dark. Home has not changed. One thing did change that the brief does not claim. Under S-020's rule (x), the merge that dated each new event now rolls into that event's row. Because of that, the "Big moments" filter shows none of those 9 merges (before: all 9), and "Only what was merged" shows none of the 3 it showed before. The merges also lose their merge mark on the branch map. A filter the owner approved as "Only what was merged" now hides merged pull requests.

**What I ran** (everything is outside the repository, in /tmp/claude-0/s/249873984055/scratchpad/dr-ml/; the worktrees are removed)
- Detached worktrees at 293af095 (head) and 3e1d743d (base, the item tip that 293af095 merges; `git diff --stat 3e1d743d..293af095` is exactly the 8 files of c1bfac45..7d38cc38), with `npm ci` in each.
- The real desk on both sides: a script (tools/world.mjs) runs the real scheduler and src/lib/api.js `handle` against a fake GitHub served from S018_CLONES/Service-Desk at origin/main 805e9c64, as tests/desk/s020-first-open.test.mjs does. It renders home, the project page at first open, the whole page (every fold open, 400 pages), the event sheets of the 13 new events and the 9 merges, and the page with each filter set.
- Playwright and Chromium on the real style.css, sandbox.css and timeline.css under `html.sb.tl-page`, at 360×740 and 414×896, light and dark, with text, sizes, weights, colours and contrast dumped and page width measured (tools/cap.cjs, tools/rows.cjs; shots/ and shots/report.json).
- `npm --prefix src test` at 293af095 with S018_CLONES: 1978 tests, 1978 pass, 0 fail.

**Findings**

B1, blocking. Part A item 1, the owner's ruling in decisions/questions/P-005-design-round-8.md (answers 27 and 28, the plainly worded filters "Big moments" and "Only what was merged"); also item 19, since the filter's name no longer says what it holds.
- Evidence (out2-base/cuts.json, out2-head/cuts.json):
  - "Big moments": base shows all 9 of the merges 763f2a6f, 1fbd30b1, b6dfb2c1, 83102914, 4fc38784, 9c6b1be1, 8b0f24a5, dd71b14d and bf1f6c63; head shows 0.
  - "Only what was merged": base shows 3 (763f2a6f #416, 1fbd30b1 #429, b6dfb2c1 #458); head shows 0.
  - The filter panel's counts on first open change from 1529 to 1520 ("Big moments") and from 97 to 94 ("Only what was merged") (out/*/ap-text.txt).
  - On the branch map, the merge stations, for example `<g class="st main" data-n="3.1.60">` with the merge icon, become `<g class="st" data-n="3.1.61">` with the document icon, so they lose the main-merge fill set at timeline.css:614, 620 and 623.
- Cause: S-020:581 rule (x) says "the commit's own event rolls into it" (src/lib/eventreader.js:52-63). In base no merge ever rolled anywhere; in head 9 merges roll into `other` rows. The filters, unchanged in this diff, judge a row by the event it sits under: src/public/lib/tl-map.js:80-88 (`cutOf`), :164 (only a merge is a main station) and :349 (counts). So a merge folded under a row the filter leaves out disappears with it.
- I am not choosing the fix. If Triage reads this as S-020's rule against the owner's filter wording, rather than a gap in how the filters treat folded rows, it goes to the owner as a question.

N1, not blocking (no checklist item fails). The fold line "1 more step: <title>" is a fully rounded pill (src/public/timeline.css:378-379, src/public/lib/tl-page.js:852). Base had no fold line longer than 80 characters. Head has 9, up to 164 characters, which wrap to 3 to 5 lines at 360 px, and the pill's curve comes in close to the first and last lines (shots/rowv-head-360-light-9.png, rowv-head-414-light-12.png). Worth filing as a follow-up.

N2, not blocking, a question for Triage or the Definer. Merge bf1f6c63 ("Merge pull request #36 from …/build/definer/S-001-rev") brings in S-001 and EXP-001 to 004. It rolls under "Experiment registration — EXP-001" because a commit with several (x) events rolls into the first one by path (eventreader.js:50-53). S-020:581 does not say which one it should be, and the owner reads a spec revision filed under an experiment (shots/rowv-head-360-dark-0.png).

N3, not blocking. The two departures the brief lists (a frozen event left out after an ahead move until main is read again, and none for a history past two pages) are not a design finding. On screen the event is simply absent with no words, which fits S-020 AC1 ("never a guess"). Whether they are in the plans' words is the Reviewer's question.

**Checklist evidence for the change**
- Placement: the new rows sit in time order among their neighbours. S-009 and S-014 are inside milestone 3.1 (M4), which goes from 110 to 115 events. The S-001 and EXP rows are top-level numbers (444-448, 486, 1132, 3228, 3331), since their milestones are not recorded. Rows are renumbered around them, and merge 83102914 moves from 4540 to 3.1.99 because it now follows its event's number (eventnumbers.js:118).
- Time words: each new event carries both `occurred_at` and `recorded_at` (the merge's own times), so by S-020 AC6 it shows a plain time with no "recorded at" mark. The time is the same as its merge's: "A spec is drafted · 13 Nov, 8:09 am · GitHub" against "Merge · 13 Nov, 8:09 am". It is in America/Chicago (763f2a6f is committed at 2026-11-13T08:09:19-06:00), so item 20 holds.
- Records and sheets (items 1, 2 and 19; rule (x) at S-020:581: who, writer and time are the commit's, Records are the file and the commit, state `unknown`): the row is "A spec is drafted · 13 Nov, 8:09 am · GitHub", then the title, then "Unknown" (`tl-state q`, grey). The sheet shows "A SPEC IS DRAFTED", the title and 3.1.61, "Unknown · 13 Nov, 8:09 am", Its links "commit 763f2a6 · on GitHub", and Records "specs/S-009.md" (shots/head-sheet9-360-light.png, head-sheet12-414-dark.png). The 13 events are exactly the files S-020:602, :606 and :637 name.
- Item 12 and 25, width: scrollWidth equals clientWidth on every capture, home, page, whole page and all 22 sheets, at both widths and both themes. The text runs no further right than 338 px at 360 and 392 px at 414. No page errors.
- Items 10 and 25, contrast: the lowest on the new rows is 5.39 in light and 4.86 in dark (the "Unknown" chip). The lowest on the new sheets is 6.7 in light and 5.94 in dark.
- Items 8 and 14: the new rows use the existing roles: meta 13 px/400, number 12 px code, title 15.04 px, state chip 12 px/600. No new colour is introduced, and grey "Unknown" uses no coral.
- Nothing changed in src/public/*.css, *.html, timeline.js or lib/tl-*.js. Home's HTML is byte-identical before and after the page reads, and the screenshots match pixel for pixel. On the first-open page the only differences are the branch-map stations, the filter counts (B1), "Earlier: 5464 → 5472 more events", and the renumbering. The 360 px first-open screenshots match pixel for pixel; at 414 px only the "Earlier" line differs (shots/crop-*-page-414.png).
- Item 6: the fixture suites (service-desk, poom, md-extremes) pass in the 1978-test run.
- Part B: the diff does not carry out mockup v2, so part B does not apply.

**Already on the page before this change (not this change's)**
- The timeline sets `--font-sans` to the system stack (timeline.css:12), so no IBM Plex loads on the page (item 23). Later owner rulings may have settled this; I did not check.
- The fake clock starts at 2026-10-06 (tests/desk/helpers.mjs:111), so 6 October times show with no day. This is the same on both sides.

**Open questions**
1. B1: should a row keep the merge folded under it in "Big moments" and "Only what was merged" (and keep its main mark on the map), or does S-020's roll rule need the owner's word against those filter names?
2. N2: which of several (x) events should a merge roll into?

Nothing here came from memory.
