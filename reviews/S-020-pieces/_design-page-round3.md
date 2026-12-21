Verdict: FAIL
Outcome: Round 2's six design findings are fixed, but reading the record files fills the live page with 855 undated rows: on Service-Desk the 855 rows just above Now all say "time not recorded". S-020:553 forbids that while a read the page needs, here the commit that added each file, has not been made.

**In plain English.** I drew the page again on the live form at 360 and 414 px wide, in light and dark. This time the plan and record files were read in full, and I also drew states with parts still unread. Most of what round 2 asked for now works:
- The phases and milestones draw.
- Merged branches no longer flood the list.
- "Earlier" moves on every tap.
- Every word passes 4.5:1, and the tags keep their colour while the page is being read.
- Titles grey while the page is being read.
- The phase pill names the current phase, and says "Checking" while the page is being read.

What is new and wrong is how the record files show. Every decision, ruling, review, stop card, research file and handover is drawn with no date, because the page never reads the commit that added the file. They sort to the newest end of the list. So the rows just above Now on Service-Desk are 855 "Decision card — … · Done · time not recorded" rows, and the real newest events (11 Dec) sit 855 rows higher. Model-Lab gets about 291 such rows and Personal-Org-Operating-Model about 415. A second, smaller problem: while the record files are still unread, milestones claim "Not begun · No events yet" for work that has events, and their numbers change as reads land.

**What I ran**
- **Live form for 225de94f.** /tmp/claude-0/s/314175813734/scratchpad/dr10c/tools/mkform2.mjs dumps each clone at origin/main:
  - every first-parent commit (Service-Desk 1074, Model-Lab 129, Personal-Org-Operating-Model 69);
  - the branches with head commits in github.js's GraphQL shape;
  - the session files;
  - every file that `pageFileClass` picks: Service-Desk 1550 (plans 3, spec headers 3, class 2 519, class 3 1025), Model-Lab 354, Personal-Org-Operating-Model 360.
- **Harness.** dr10c/tools/h.js feeds `deskWorld` through a `desk.pageReads` that returns the new `files`, `filesUnread`, `planUnread`, `version` and `activeFailed` fields.
- **States drawn.**
  - Full read: the page, its bottom, every fold, 6 taps on "Earlier", both pill menus.
  - At work, and its sheet. The quiet sheet.
  - Runs unread. Runs failed, and its sheet. Work with runs unread.
  - Session lines unread, and its sheet.
  - Model-Lab and Personal-Org-Operating-Model, each with its bottom and phase menu.
  - The main line unread, and its phase menu. Can't read. Home.
  - Partly read: main line only, plus menu; plans and spec headers read but records unread, plus menu; half the record files read; branches not yet placed (100 commits read), plus menu; "Earlier" on a partial main line.
- **Captures.** 35 scenarios, 140 captures, Playwright and Chromium, through `createTimeline().view()` on style.css, sandbox.css and timeline.css. Screenshots and report.json (text, computed styles, contrast per text node, scrollWidth, render timings) are in /tmp/claude-0/s/314175813734/scratchpad/dr10c/shots/
- **Tests.**
  - `node --test tests/desk/s020-page.test.mjs s020-page-2 s020-page-3`: 45 of 45 pass.
  - `npm --prefix src test` (with TMPDIR in my scratchpad, emptied afterwards): 1775 tests, 1774 pass, 0 fail, 1 skipped (s020-first-open, the Reviewer's).
  - `cmp` of src/lib and src/public/lib for tl-page, tl-waiting, scheduler, events, records, eventreader and eventbase: all identical.
  - The checkout is clean.
- **Timing.** dr10c/tools/perf.cjs, Chromium on 4 × Xeon 2.1 GHz, with CPU throttling to stand in for a phone.

**Round 2 findings, now**
- **B1, phases drawn: holds for the plan, not for the records** (see F1 and F2).
  - Full read: Service-Desk draws Discovery to Launch with 1.1 to 4.1. The menu lists 1 to 4. The pill reads "3" at 360 px and "3 Build" at 414 px.
  - Model-Lab: "1 Discovery".
  - Personal-Org-Operating-Model has no docs/projects plan, so it reads "No phases yet" and the menu "None is on record yet…". That is correct: the read shows no plan.
  - While unread, the pill says "Checking" and the menu "Checking Service-Desk…" (tl-page.js:486-506). The list carries its own Checking line (tl-page.js:654).
- **B2, branches: fixed.**
  - `openBranches` (timeline.js:286-303) keeps 122 of Service-Desk's 229 branches, unplaced 0.
  - Each branch row is dated from its head commit and marked "recorded at", for example "Branch · 11 Dec, 9:17 pm · the builder".
  - With only 100 commits read, 206 heads are unplaced, and the page says Checking rather than drawing them.
- **B3, "Earlier": fixed.** It moves from the first tap: 875, 895, 915 … 995 rows, and "1203 more" becomes 1183, 1163 … over 6 taps. It works the same on a partial main line.
- **B4, contrast: fixed under the ruling.**
  - "At work now" is rgb(90,92,96) `--text-2-on-field` on the fill while being read.
  - Tags (Unknown, reconstructed, recorded at) stay at opacity 1 and pass in both themes.
  - Icons and the work dot are at .55.
  - 0 contrast failures in all 140 captures.
- **B5, titles grey: fixed.** `.tl-ev a.t` is rgb(107,109,113) light and rgb(152,152,159) dark while being read (timeline.css:210-211).
- **B6, phase pill: fixed.** It takes the newest event placed in a phase, and says "Checking" while events are unread.
- **Points 9 and 11: hold.**
  - Point 9: runs failed gives "Unknown…" in the sheet and no stale list.
  - Point 11: the sessions sheet says "Checking Service-Desk…" once, and no "Show earlier events" is drawn while the main line is unread.
- **Other checks.**
  - scrollWidth equals the viewport in all 140 captures.
  - 0 page errors.
  - Escape still closes the sheet.
  - Reduced motion: animation "none".

**Blocking findings**
- **F1. Record files draw as hundreds of undated rows next to Now.**
  - **Fails:** S-020:553 ("the commit that added each record file" is a read the desk may make; "Until every part a place needs has been read, that place shows … 'Checking <project>…' … never … 'not recorded'"). Also item 5, item 1 (ProjectStates; TopPills/FixedCentre opening at Now), and round 3 point 1.
  - **Cause, part 1:** each record event's time comes from `idx.addedBy(path)` (src/lib/eventbase.js:185-188), which needs commits that list their files. `pageForm` (timeline.js:245-272) hands the reader only the main line's commit list, so addedBy finds nothing.
  - **Cause, part 2:** `deskWorld` treats the part as read once `filesUnread` is 0 (timeline.js:343). The builder's own comment admits the gap: scheduler.js:43, "a library entry's event needs its adding commit's files, which no read holds".
  - **Evidence:** full read of Service-Desk:
    - 875 drawn rows plus 1203 earlier.
    - Rows 1228-2082 are all "Decision / Stop card / Review · not recorded … time not recorded".
    - The rows directly above "Now · 10:04 am" are "Decision card — Q-025 stop-1 … Q-027 stop-1" (sd-bottom-360-light.png and the other sd-bottom-* captures).
    - Counted with dr10c/tools/nc.mjs: decision 327, review 544, handover 116, research 73, stop 47, gate 15, check 5 without a time.
    - Model-Lab: about 291. Personal-Org-Operating-Model: about 415.
- **F2. Milestones claim "Not begun · No events yet" while records are unread, and renumber as reads land.**
  - **Fails:** round 3 point 1 ("never … 'None…' or silence"), S-020:553, item 4 and item 5.
  - **Evidence:** in planread-414-dark.png, with plans and spec headers read and records unread:
    - milestone 3.3 "Every decision card shows the Chief of Staff's recommendation…" (M4) reads "Not begun · No events yet". After the full read it is 3.1 with 85 events.
    - milestone 3.1 is M7 in that state but 3.3 after the full read.
    - Discovery, Design and Launch are missing from the list and the menu, though the plan holding them is read. The menu reads "3 Build" plus "Checking Service-Desk…".
  - The page does carry a Checking line, so this is transient. But the milestone rows assert facts the read doesn't yet support.

**Not blocking**
- **Draw time (asked for in the brief).**
  - Building Service-Desk's page from a full read takes about 0.78-0.85 s of main-thread time on the test machine. Drawing the view adds 40-50 ms. First paint comes at about 1.2 s after the data is loaded.
  - At 4× CPU throttle (a mid-range phone) that is 3.2 s plus 0.19 s, with first paint about 5.1 s. At 6× it is 5.0 s, with first paint about 8 s. Model-Lab alone is about 85 ms unthrottled (nc.mjs).
  - `readPage`'s cache key includes the minute (timeline.js:175), and `applyActive` bumps `version` every poll (scheduler.js:807). So the whole Service-Desk read is redone at least once a minute: roughly a 3 s freeze each minute on such a phone.
  - **Not fit for a phone as it stands.** No checklist item covers speed, so I report it rather than fail on it.
- **Two identical Checking lines.** In every reading state the page shows "Checking Service-Desk…" twice on one screen: the ProjectStates line under the pills and the new list line (tl-page.js:654). Round 3 point 11 spirit; item 19.
- **J15 wording.** When only the runs-at-work read failed, the sheet says "Unknown while the desk can't read Service-Desk", though Service-Desk itself was read.
- **No fold opens at load on Service-Desk.** Its newest events (branches and commits of 11 Dec) belong to no phase, so no fold opens, while the pill says Build. The rule as written is consistent with this.
- **Pre-existing, and a correction to my round 2 report.** Personal-Org-Operating-Model's project pill cuts the name at both widths (nmCut true in round 2's report.json too). My round 2 line "the project name is never cut" held only for Service-Desk. This is a follow-up, not caused by this change.
- **Left as is per the brief.** Service-Desk shows "At work now · no AI session here" with 6 open session lines (ruling 11), and the pill doesn't follow the centre.

**Open questions (for the owner, through the Chief of Staff)**
1. Should record events be read whole within S-020:553's budget, by reading each file's adding commit, or should the page hold them as "Checking" until that read exists? Service-Desk has 1550 such files, and at 2 units a history read that is far past one opening's cap of 6 blob calls a cycle. The Reviewer owns the counts.
2. Is about 3 s of main-thread work a minute on a mid-range phone acceptable for the page, or should it read and draw only the window it shows?

Files: /tmp/claude-0/s/314175813734/scratchpad/dr10c/shots/report.json, /tmp/claude-0/s/314175813734/scratchpad/dr10c/shots/sd-bottom-360-light.png, /tmp/claude-0/s/314175813734/scratchpad/dr10c/shots/planread-414-dark.png, /tmp/claude-0/s/314175813734/scratchpad/dr10c/tools/h.js, /tmp/claude-0/s/314175813734/scratchpad/dr10c/tools/cap.cjs, /tmp/claude-0/s/314175813734/scratchpad/dr10c/tools/nc.mjs, /tmp/claude-0/s/314175813734/scratchpad/dr10c/tools/perf.cjs, /tmp/claude-0/s/314175813734/scratchpad/dr10c/tools/mkform2.mjs
