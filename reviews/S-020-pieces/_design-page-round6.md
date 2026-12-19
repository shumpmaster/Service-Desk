Verdict: PASS
Outcome: Whenever a later open has had no answer from the page's own branches round, the kept list now stays greyed and neither word appears, with the rows' numbers unchanged and no flicker, while a first open and "Can't read since" look exactly as in round 5.

**In plain English.** I drew the page again from the real desk reading a fake GitHub built from the clones. That covered Service-Desk, Model-Lab and Personal-Org-Operating-Model, at 360 and 414 px, in light and dark, minute by minute. I ran the same scenarios on the code before the fix (0f79ffde).

- **Before the fix:** on a later open, the page never asked for the branches at all. The list lost its grey as soon as the desk's own read confirmed the head, and "Not begun" and "No events yet" appeared.
- **After the fix:** the page asks for the branches, and the list stays greyed until that round has answered through its last page. The grey then clears once, in one draw.
- **The time beside Now** is as in round 5. It shows the kept read's time (17 Dec, 9:04 pm) before anything answers, then moves with the desk's own read.
- **The one oddity I found** is old and not caused by this change; it is a non-blocking follow-up (below). If the page's own branches reads fail three times in a row, the page says "Can't read since <the current minute>", although the desk is reading fine. A first open did exactly the same before this fix.

**What I ran** (checkout /tmp/claude-0/s/314175813734/scratchpad/wt-review at 4c8d5b6b, clean before and after; TMPDIR /tmp/claude-0/s/314175813734/scratchpad/dr10/tmp, emptied; my baseline worktree at 0f79ffde has been removed; my server is stopped)

- **The read runs.** Tool: /tmp/claude-0/s/314175813734/scratchpad/dr10/r6/tools/myreads.mjs. It is round 5's harness with two additions:
  - it records the list's greyed/not state at every redraw, in changes.json;
  - with BDELAY and BMODE set, it fails the page's own branches requests (the desk's are left alone) until a chosen minute. BMODE picks every page or only the pages after the first.
- **Runs at 4c8d5b6b and 0f79ffde:**
  - first opens at 131984fa and at b9a001ee, 65 minutes each;
  - later opens: nothing changed (later3); main moved to 103c7103 (later2); main moving at minute 2 (b9apush, the locked case's shape);
  - failkept and failfirst;
  - later opens with the page's branches held back:
    - l3d2: every page, until minute 2;
    - l3d2l: later pages only, until minute 2;
    - l3all: every page, until minute 4;
    - l3last: later pages only, until minute 4;
    - l2last: later2 with later pages held until minute 4;
    - b9last: b9apush with later pages held until minute 4;
  - Model-Lab and Personal-Org-Operating-Model: a first open, then a later open with every page held until minute 4.
- **Captures.** cap6.cjs made 160 captures (40 scenarios × 360/414 × light/dark) through the real `createTimeline().view()`. caphp.cjs made 4 more of the live desk restored from the kept store, with calls that never answer. Results:
  - /tmp/claude-0/s/314175813734/scratchpad/dr10/r6/shots/report.json
  - /tmp/claude-0/s/314175813734/scratchpad/dr10/r6/shots/prepoll.json
- **Tests.**
  - tests/acceptance/S-025/s025-page.test.mjs: 10 of 10 pass. The AC6 later-open test passes, logging "head and branches answered by minute 0; the rows change at minute 3; minutes held unread: 2".
  - tests/desk/s025-later-branches.test.mjs, s020-first-open.test.mjs and s025-page-round5.test.mjs: 9 of 9 pass.
  - `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: identical.
  - The full locked runners are the Reviewer's.

**Findings, by brief item**

1. **Greyed until the page's branches answer: met. Not blocking.**
   - The change is at src/public/lib/scheduler.js:701 (`pageReading` keeps reading until `branchesChecked`), :924 (`done = whole && checked && branchesChecked`) and :2483 (set by a round's last page).
   - l3d2: `.tl-pp reading` at minutes 0 and 1, the branches answer at minute 2, and the grey clears at minute 2. Captures: l3d2-m0/m1/m2-*.png, all 4 sizes and themes.
   - l3d2l, where only the later pages are held, behaves the same. A first page alone does not release the list.
   - At 0f79ffde the same scenarios were never greyed after minute 0. The page sent no branches request at all on a later open (held.json is empty).
2. **No flicker: met.** changes.json shows one greyed-to-read flip in l3d2, l3all, l3last, l2last and b9last.
   - b9apush flips read, greyed, read. That is the head move at minute 2, as AC6 asks.
   - Every redraw follows a desk change, so nothing flips between the minute marks.
   - At both commits, later3 and b9apush agree minute by minute on everything drawn. The one difference is an internal version counter that nothing draws.
3. **Neither word while greyed: met.** "Not begun" and "No events yet" appear 0 times in every capture where the list is greyed or the AC16 block shows. That covers Service-Desk, Model-Lab and Personal-Org-Operating-Model.
   - The milestone counts (".tl-lv .cnt") are the same in every greyed minute. They change only in the one draw that clears the grey (l3all minutes 0 to 3, then 4).
4. **The time beside Now: as round 5 found it.**
   - Before anything answers: "Now · 17 Dec, 9:04 pm / Checking for anything newer…", greyed. Same in all 4 prepoll captures.
   - While greyed, it moves with the desk's own read: 9:30, then 9:31 (AC10, AC11).
   - After a head move it holds until the desk's read finishes: b9last minute 2 says "9:31 pm".
5. **First open and "Can't read since": unchanged.**
   - At both commits, the per-minute summaries of first, b9afirst, failkept and failfirst agree on everything drawn.
   - The captures show "Can't read since 17 Dec, 9:04 pm" and "Now · 17 Dec, 9:04 pm · Can't read" (cant-*.png).
   - A first open with parts unread is greyed, with "Checking Service-Desk…" once.
   - A first open once read shows "Now · 9:04 pm / Nothing newer. Read just now."
6. **Item 10 / 25, contrast:** 0 failures in 164 captures, light and dark, measured over the composited backgrounds.
7. **Item 12, width:** scrollWidth equals the viewport in all 164. **Item 6:** 0 page errors.

**Not blocking (already present before the change; item 4 and item 5 follow-ups)**

- **"Can't read since" from the page's own reads failing.** If the page's branches requests fail three times running, the page shows ProjectStates' block, "Can't read since 9:32 pm … What waits on you there: Unknown while the desk can't read it".
  - The time is the current minute, and it moves each minute.
  - The same block sits above a "Waits on you here 2" list that the desk did read (l3all-m2-top-360-dark.png).
  - A first open with the same fault does exactly this at 0f79ffde too (fball run, minutes 4 and 5).
  - The fix only adds one more path to this existing state, since a later open now reads branches. It matches AC11 as worded ("the last finished read"). It does sit oddly with AC10's intent that the page's reads never make the project look unreadable while the desk's own reads go fine.
  - I raise it as a follow-up for the Chief of Staff, not a FAIL.

**Open questions**

- **For the Chief of Staff (from the follow-up above):** should a failure of only the page's own reads draw the AC16 "Can't read since" block at all? The alternative is to keep the greyed being-read state, as AC7 does for the floor. If the block does stay, should its time be the current minute? This needs a ruling; I have not picked one.

Files:
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r6/shots/report.json
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r6/shots/prepoll.json
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r6/shots/l3d2-m1-360-light.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r6/shots/l3d2-m2-414-dark.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r6/shots/l3all-m2-top-360-dark.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r6/shots/b9last-m2-360-light.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r6/shots/prepoll-bottom-360-light.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r6/out/ and /tmp/claude-0/s/314175813734/scratchpad/dr10/r6/outb/ (summary.json, changes.json, held.json for each run, after and before the fix)
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r6/locked-page.tap
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r6/tools/ (myreads.mjs, cap6.cjs, caphp.cjs, serve.mjs, sum.py)
