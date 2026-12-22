Verdict: FAIL
Outcome: Most of round 3's page faults are fixed, but five things still fail S-025. The time beside Now is wrong. On Personal-Org-Operating-Model, 141 ledger rulings show above Now with "time not recorded". Opening the page from the device's kept read takes about 8 s on a stand-in phone. "Checking Service-Desk…" shows twice on a later open. While the list is read, At work now shows only a green "at work" dot.

**In plain English.** I drew the page again, with the real desk reading a fake GitHub served from the clones. It works out well on a first open: with nothing read yet, the list is empty and says "Checking for anything newer…". "Checking Service-Desk…" shows once, and no milestone claims "Not begun". Once the read finishes, no Service-Desk or Model-Lab row says "time not recorded" (round 3 had 855). On a later open, the kept list draws at once, greyed. "Can't read since" names the kept read's time, and every word passes contrast.

Five things are still wrong:
- **The time beside Now.** On a later open, and under "Can't read since 17 Dec, 9:04 pm", it names the moment the page was opened, a time at which nothing was read. After a read it freezes, for example "Now · 8:25 pm" at 9:04 pm, beside "Read just now".
- **Personal-Org-Operating-Model's ledger rulings.** All 141 are drawn just above Now with "time not recorded", though the ledger versions the page read date every one of them.
- **Opening from the kept read.** It takes 2 s on the test machine and 7 to 9 s at the stand-in phone's speed, in one main-thread task. S-025 AC5 allows 1.5 s. It is not fit for a phone.
- **"Checking Service-Desk…" twice.** It shows twice on a later open.
- **The At work now dot.** While the list is read it is the green "at work" dot, now with no words beside it.

**What I ran**
- **Reads on the clones.**
  - My own copy of the S-018 adapter's `reads` kind: /tmp/claude-0/s/314175813734/scratchpad/dr10/r4/tools/myreads.mjs. It runs the real scheduler, api.js and github.js against tests/acceptance/S-025/s025-github.mjs on the clones, minute by minute. It writes the desk's `deskWorld` at chosen minutes and a per-minute summary.
  - Service-Desk first open at 131984fa: every part was read by minute 25.
  - Later open from that kept read, a day later: once with nothing changed, and once with main moved to 103c7103 (70 commits).
  - Every read failing, with and without a kept read.
  - First opens of Model-Lab (32f10109) and Personal-Org-Operating-Model (811d01fe).
- **Captures.**
  - Each world, checked to give byte-identical HTML after JSON, drawn in Chromium through the real `createTimeline().view()`.
  - 27 scenarios × 360/414 × light/dark = 108 captures, plus reduced motion, with text, computed styles, per-node contrast and scrollWidth.
  - Results: /tmp/claude-0/s/314175813734/scratchpad/dr10/r4/shots/ (report.json).
- **Timing.**
  - tools/hp.js with perf.cjs: the real `createDesk` restored from the kept store, then `deskWorld` and `view`, at CPU throttle 1×, 4× and 6×.
  - Machine: 4 × Xeon 2.3 GHz.
- **Tests.**
  - `npm --prefix src test`: 1775 tests, 1774 pass, 0 fail, 1 skipped.
  - s020-page, -2 and -3: 45 of 45 pass.
  - `cmp` of each changed src/lib file with its src/public/lib copy: identical (api.js and github.js have no copy).
  - The checkout is clean at 0f16030a. TMPDIR was emptied and my server stopped.

**What holds**
- **First open, parts unread** (Service-Desk minutes 0 to 24, Model-Lab, Personal-Org-Operating-Model; first-unread-*, ml-unread-*, po-unread-*):
  - No phase, milestone or event row.
  - The list ends "Checking for anything newer…" and draws no Now row.
  - "Checking <project>…" shows once.
  - The phase pill and its menu say "Checking".
  - "Not begun" and "No events yet" appear 0 times.
- **Later open from the kept read** (later-kept-*):
  - The kept list draws at once, greyed: titles rgb(107,109,113) light and rgb(152,152,159) dark.
  - Milestone counts say "Checking" instead of "Not begun · No events yet" (tl-page.js:528).
  - The new list replaces it whole once read.
- **Read failure.**
  - With a kept read: "Can't read since 17 Dec, 9:04 pm", the kept read's time (S-025 AC9, AC11).
  - Never read: "Checking Service-Desk…", the Late banner after 4 minutes, and no can't-read block.
- **Branch rows** take the head commit's title and time, for example "Branch · 11:25 pm · the builder / Read a project's page as S-025 and S-026 say…" (S-025 AC2).
- **Home's live label** goes on as the desk's own reads finish ("Live · as of 8:10 pm" at minute 10 of the first open), with no Late banner (S-025 AC10).
- **Checklist items.**
  - Item 10 and 25: 0 contrast failures in 108 captures.
  - Item 12: scrollWidth equals the viewport in all 108.
  - 0 page errors.
  - Item 24: with reduced motion, the animations are "none".
  - No CSS changed in the range, so sizes are as in round 3.

**Blocking findings**
- **F1. The time beside Now is wrong.**
  - **Fails:** S-025 AC11 (the time is the as-of time of the read the page shows, so the kept read's), AC4 (kept read, greyed), AC5 ("A minute's passing changes … 'Now · <time>'") and S-020 AC14. Checklist items 4 and 5.
  - **Evidence:**
    - Can't-read state at 9:30 pm, 18 Dec: "Can't read since 17 Dec, 9:04 pm" at the top, and "Now · 9:30 pm · Can't read" at the foot (cant-bottom-360-light.png).
    - Greyed kept list: "Now · 9:30 pm · Checking for anything newer…" (later-kept-bottom-414-dark.png).
    - First open finished at 8:25 pm; at 9:04 pm the row reads "Now · 8:25 pm / Nothing newer. Read just now." (first-read-bottom-360-light.png).
    - Model-Lab reads "Now · 8:05 pm" at 8:39 pm.
  - **Cause:**
    - timeline.js:203 sets the time to now whenever `pr.done`. A restored kept read is reported done (scheduler.js:819), so a kept list gets the opening's time.
    - The build is cached on head and version (timeline.js:195), so the time then freezes. tl-page.js:433 prefers this `listAt` over the read's own time.
- **F2. Personal-Org-Operating-Model: 141 ledger rulings undated, directly above Now.**
  - **Fails:** S-025 AC1 (a ledger entry is tied to "the first version on main's first-parent line holding the entry"; never "time not recorded" or sorted next to Now while its records hold a time). Checklist items 5 and 6. This is round 3's F1, still open for this project.
  - **Evidence:**
    - Rows 1406 to 1546 are "Decision · not recorded L-0001 … L-0172 … time not recorded", up to Now (po-bottom-360-light.png).
    - The page did read 45 ledger versions.
    - git dates both ends: L-0001 is first in cce4767 (2026-09-24), and L-0172 first in 811d01f (2026-12-06).
  - **Cause:** `ledgerAdder` (recordevents.js:467-480) still uses only the date-and-message rule. It ignores the `files_at` versions that scheduler.js:2430-2436 hands it.
  - **Why the locked checks miss it:** they run only Service-Desk, which has decisions/, so ledger rulings are not drawn there (recordevents.js:282). s025-reads.test.mjs:28 also leaves the ledger out of the dating check.
- **F3. Opening from the kept read is far over S-025 AC5.**
  - **Fails:** S-025 AC5 ("at most 1.5 s of main-thread work" at 4×; no task over 500 ms).
  - **Evidence, from tap to rows painted (Service-Desk, 5,974 events):**
    - 1.8 to 2.1 s at 1×.
    - 7.4 and 8.7 s at 4×, with one main-thread task of 7.1 to 8.3 s.
    - 12.5 s at 6×.
  - A first open's last read builds in one task too (2.6 s in Node at 1×).
  - A minute with no change takes 56 to 96 ms at 4×, against AC5's 50 ms.
  - **Cause:** `readTimeline` runs whole on the main thread in readPage (timeline.js:200). There is no worker or slicing anywhere in src/public.
  - **Fit for a phone: no.**
- **F4. "Checking Service-Desk…" shows twice on a later open.**
  - **Fails:** S-025 AC6 ("While that line shows, At work now draws its unread parts … with no words of its own").
  - **Evidence:** the page's state is "checking" while the runs at work are unread (tl-page.js:296), which takes about the first minute of every later open. In that state the ProjectStates line (tl-page.js:586) and At work now's "Checking Service-Desk…" both show (later-kept-*, 2 lines each).
  - **Cause:** tl-page.js:457 silences At work only when `!m.parts.main`.
  - A small fix.
- **F5. While the list is read, At work now's dot is the green "at work" dot.**
  - **Fails:** S-025 AC6 ("'At work now', the pulsing grey dot"). Checklist items 13 and 14.
  - **Evidence:** on a first open and a never-read page, the row is only "At work now" with a pulsing rgb(52,168,83) dot (rgb(48,209,88) dark) at opacity .55 (first-unread-360-light.png). Nothing is known to be at work.
  - **Cause:** tl-page.js:457 returns `idle: false`, so timeline.css:381's `--status-moving-dot` applies.
  - The colour was there at 7aa3caa2. This change removed the words that qualified it, so the green now stands alone. A small fix.

**Not blocking**
- The list's "Checking for anything newer…" line carries `<i class="spin">`, but only `.tl-now .spin` is styled (timeline.css:376). Its mark measures 0×0, so the line has no being-read mark.
- Already there before this change: under "Can't read", At work now keeps the green dot beside "The pipeline: unknown…" (tl-page.js:450 at 7aa3caa2). Follow-up, item 14.
- An artefact of my setup, not a finding: the clones' branches are newer than my simulated clock, so some branch rows sort after Now's time.
- First open of Service-Desk: every part was read by minute 25 of the simulated clock. The request counts are the Reviewer's.

**Open questions:** none for the owner. F1 to F5 are each held to a line of S-025 as written.

Files:
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r4/shots/report.json
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r4/shots/cant-bottom-360-light.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r4/shots/later-kept-bottom-414-dark.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r4/shots/first-read-bottom-360-light.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r4/shots/po-bottom-360-light.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r4/shots/first-unread-360-light.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r4/shots/first-unread-phase-414-dark.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r4/tools/myreads.mjs
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r4/tools/cap.cjs
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r4/tools/hp.js
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r4/tools/perf.cjs
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r4/out/ (the per-minute summary.json of each run)
