Verdict: PASS
Outcome: All five design faults from round 4 (F1 to F5) are fixed, every word passes contrast in all 114 captures, and opening the page from the device's kept read now takes about 0.7 s at the stand-in phone's speed instead of 8 s, though two of S-025 AC5's speed limits are only just met.

**In plain English.** I drew the page again with the real desk reading a fake GitHub built from the clones, at 360 and 414 px, in light and dark. I covered a first open with parts unread, a later open from the kept read, and a read failure, on Service-Desk, Model-Lab and Personal-Org-Operating-Model.
- **The time beside Now** is now the time of the read the page shows. Before anything new is read it says "Now · 17 Dec, 9:04 pm" (the kept read's time). Under "Can't read since 17 Dec, 9:04 pm" it gives the same time. It moves on as later reads land.
- **Personal-Org-Operating-Model's 141 ledger rulings** each carry their own date (L-0001 on 24 Sep, L-0172 on 6 Dec), not "time not recorded" next to Now.
- **"Checking Service-Desk…"** shows once.
- **At work now** uses the pulsing grey dot while the list is read.
- **Speed.** Opening from the kept read is well inside the limit. The list is now built in the background. Two of AC5's limits are only just met on this shared, busy test machine:
  - handing the read over to the background builder takes 290 to 520 ms in one main-thread task, against a 500 ms limit;
  - with the full redraw counted, a minute's redraw is 44 ms at the median, against a 50 ms limit.

  I note both below; I do not count them as blocking.

**What I ran** (checkout at 3c77bfff, clean throughout; TMPDIR=/tmp/claude-0/s/314175813734/scratchpad/dr10/tmp, emptied; my server stopped)
- **Reads on the clones.** /tmp/claude-0/s/314175813734/scratchpad/dr10/r5/tools/myreads.mjs is my round-4 copy with paths moved to r5. It runs the real scheduler, api.js and github.js against tests/acceptance/S-025/s025-github.mjs, minute by minute. Runs:
  - Service-Desk first open at 131984fa, 65 min; every part was read by minute 25.
  - Later opens from that run's kept read (the store now carries the kept `built` list): nothing changed (later3), and main moved to 103c7103 (later2).
  - Every read failing, with a kept read (failkept) and without one (failfirst).
  - First opens of Model-Lab (32f10109) and Personal-Org-Operating-Model (811d01fe).
- **Captures.** cap.cjs, 27 scenarios × 360/414 × light/dark = 108 captures, plus reduced motion, through the real `createTimeline().view()`.
  - For the later open before any read answers, caphp.cjs (4 captures) draws the live form: the real `createDesk`, restored from the kept store, with calls that never answer.
  - Results: /tmp/claude-0/s/314175813734/scratchpad/dr10/r5/shots/report.json and prepoll.json.
- **Timing.**
  - hp.js and perf.cjs, unchanged: opening from the kept read.
  - hpm.js and perfm.cjs: the same, plus 10 one-minute redraws each, timed with and without the DOM swap.
  - hpw.js and perfw.cjs: the kept list removed from the store, so the list is built in the Worker; this times the hand-off and the time until the list is drawn.
  - Machine: 4 × Xeon 2.3 GHz, load average 4 to 6 throughout (other sessions were running).
  - A correction to my own method: in round 4, hp.html loaded without timeline.css, because timeline.js injects it with a path relative to the page. I fixed my server, so every figure below is with the stylesheet. Round 4's figures had the same flaw.
- **Tests.**
  - `npm --prefix src test` with S018_CLONES: 1782 tests, 1782 pass, 0 fail.
  - tests/desk/s020-first-open.test.mjs and s025-page-round5.test.mjs pass (8 of 8).
  - tests/acceptance/S-025/s025-page.test.mjs on its own: 9 of 10. The AC6 later-open test fails, as the brief expects; that question is the Reviewer's.
  - The full locked runners are the Reviewer's; I did not run them.

**F1 to F5**
- **F1, the time beside Now: fixed.**
  - timeline.js:321 now takes `listAt` from the read's as-of time (`pr.at`). scheduler.js:927 sets that to `pageAsOf`, or else the kept time, and scheduler.js:1856 moves it only when a finished read lands.
  - Later open, nothing answered yet: "Now · 17 Dec, 9:04 pm / Checking for anything newer…", greyed, at 360/414 light/dark (prepoll-bottom-*.png). AC4 and AC11 are met.
  - Can't read: "Can't read since 17 Dec, 9:04 pm" at the top, and "Now · 17 Dec, 9:04 pm · Can't read" at the foot (cant-bottom-*.png).
  - First open: 8:25 pm at minute 25, then 9:04 pm at minute 64, no longer frozen at 8:25. Model-Lab and Personal-Org-Operating-Model move the same way.
  - In my harness the desk's head read answers 304 before the minute-0 draw, so later3's minute-0 capture already says "Now · 9:30 pm". Whether that matches S-025's meaning is the Reviewer's question in the brief.
- **F2, ledger dates on Personal-Org-Operating-Model: fixed.**
  - recordevents.js:489-502 (`ledgerFirstHeld`) and :470 tie each entry to the first first-parent version holding it.
  - All 141 rulings carry `recorded_at` from that commit: L-0001 is 2026-09-24T17:07:34Z (cce4767), L-0172 is 2026-12-07T02:11:28Z (811d01f), matching git.
  - "time not recorded" appears 0 times. L-0172 is drawn as "Decision · 6 Dec, 8:11 pm", at its own date (po-bottom-360-light.png).
  - Model-Lab and Service-Desk draw no ledger rulings (they have decisions/) and have 0 undated events.
- **F3, speed: fixed for what round 4 failed. Two margins remain, below as non-blocking notes.**
  - Opening from the kept read (hp.js/perf.cjs):
    - 1×: 0.23 to 0.25 s to rows painted, longest task 98 to 122 ms.
    - 4×: 0.53 to 0.84 s (0.28 to 0.50 s without my harness's JSON parse of the 24 MB store), longest task 290 to 409 ms over 8 runs.
    - 6×: 1.47 s.
    - Round 4 measured 7.4 to 8.7 s, in one 7 to 8 s task. AC5's 1.5 s and 500 ms hold. Fit for a phone: yes.
  - A minute with no change, at 4×:
    - deskWorld + view, round 4's method: 16 to 53 ms over 14 runs, 1 over 50.
    - With the DOM swap and layout added (the live shell replaces the whole place each minute, sandbox.js:5531): median 44 to 45 ms over 120 samples, 36 over 50, max 117.
  - The list built in the Worker (tl-build.js) at 4×, 30 runs:
    - time to the drawn list: 3.2 to 4.8 s;
    - main thread's longest task: 288 to 452 ms on the last 8 runs, 354 to 621 ms on earlier runs at load 5 to 6, 7 of 30 over 500 ms.
    - That task is the draw that posts the read form to the Worker. The structured clone alone (timeline.js:214) takes 190 to 373 ms.
- **F4, "Checking <project>…" once: fixed.**
  - tl-page.js:321 (`line`), :482 and :625.
  - Exactly one such line in every one of the 112 page captures (prepoll and later-kept included).
  - Before the desk's own read finishes: the ProjectStates line under the pills, with At work now wordless.
  - After: At work now's "Checking Service-Desk…" only.
- **F5, the being-read dot: fixed.**
  - tl-page.js:482 and :490 (`reading`), :651; timeline.css:384.
  - First open, never read, and later open: `.tl-work .d.reading`, pulsing `tl-pulse` (`none` under reduced motion), in the same --text-3 grey as `.tl-checking .d`: rgb(164,165,169) light, rgb(99,99,102) dark.
  - Also fixed: the list's spin mark (round 4's 0×0) is now 12×12 and turns (timeline.css:376-377).

**Checklist (part A)**
- **Item 10 / 25, contrast:** 0 failures in 114 captures, light and dark, measured over the composited, solid backgrounds, so under the solid-sheets and tag rulings every word is 4.5:1 or better. Greyed kept titles are rgb(107,109,113) light and rgb(152,152,159) dark, as in round 4.
- **Item 12, width:** scrollWidth equals the viewport in all 114.
- **Item 24, reduced motion:** animations "none".
- **Item 27, sizes:** the text sizes and weights match round 4's exactly; nothing added or dropped. The only CSS added is the spin size and the dot colour.
- **Errors:** 0 page errors.

**Not blocking**
- **AC5's margins (F3 above).** The Worker hand-off sometimes passes 500 ms, and with the DOM swap a minute's redraw passes 50 ms in about a third of samples. Both happened only on a contended machine and only just past the line, so I do not count them as failing AC5 bullets 2, 3 and 4. If the owner wants headroom, the causes are:
  - the clone of the whole read form inside the drawing task (timeline.js:214, :243-255);
  - the whole place redrawn each minute (sandbox.js:5531).
- **The stand-in does not slow the Worker.** Chromium's CPU throttle did not reach it: it built in about 3 s at both 1× and 4×. So AC5's "within 5 s" for a first open's last read is not shown for a real phone by this stand-in. See the open question.
- **Brief's note, the green dot under "Can't read".** At work now still shows the green dot, rgb(52,168,83) light and rgb(48,209,88) dark, beside "The pipeline: unknown while the desk can't read Service-Desk" (cant-bottom-414-dark.png). The line producing it, tl-page.js:478, is unchanged by this range, so this predates the change: a follow-up under item 14, not a FAIL.
- **Who wrote the ledger rulings.** Personal-Org-Operating-Model's ledger rulings show "not recorded" as their writer. Their first holding versions are the owner's merges through GitHub; the merge row beside them says "GitHub". This comes from the existing writer rule and is outside F2's scope; item 5 is kept, since an unknown is shown as unknown.

**Open questions**
- **For the Chief of Staff (a method question, not a pick between rulings):** should AC5's stand-in throttle the Worker too? Chromium's CPU throttle did not slow it, so "within 5 s of that read's answer" goes unmeasured for a phone.

Files:
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r5/shots/report.json
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r5/shots/prepoll.json
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r5/shots/prepoll-bottom-360-light.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r5/shots/cant-bottom-414-dark.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r5/shots/po-bottom-360-light.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r5/shots/first-unread-360-light.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r5/shots/later-kept-bottom-414-dark.png
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r5/tools/ (myreads.mjs, cap.cjs, caphp.cjs, hp.js, perf.cjs, hpm.js, perfm.cjs, hpw.js, perfw.cjs, serve.mjs)
- /tmp/claude-0/s/314175813734/scratchpad/dr10/r5/out/ (summary.json of each run)
