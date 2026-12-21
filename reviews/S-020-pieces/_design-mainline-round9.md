*Recorded verbatim by the Orchestrator from the Design reviewer's return on build/builder/S-020-mainline at bc401d22, round 9 of the main-line design review.*

Verdict: PASS
Outcome: On route V at bc401d22, a phone that kept its earlier read now shows "A spec is frozen" at M and P2 with the same text, time and styles as a new phone. One other row changed on screen, on route X. That case falls inside the limit the owner accepted (L-0112, L-0113), and the Chief of Staff's brief already accepts it.

**What I ran**
- **Setup.** Two detached worktrees of /home/user/Service-Desk, one at 35106a22 (base) and one at bc401d22 (head), each with its own `npm ci`. I reused the scratch history from round 8 (/tmp/claude-0/s/249873984055/scratchpad/dr-ml8/sim2) and the round-8 tools, copied to /tmp/claude-0/s/249873984055/scratchpad/dr-ml9/tools. Each run had its own TMPDIR.
- **Routes, at both shas.** V, W, X, Y, U, plus the kept2 checks (tk, and the same-day sk).
  - Route U opens head on a store written by 35106a22. That store has no `dirty` record (counted: 0), so it tests the old-store path.
- **Capture.** Playwright and Chromium on the real style.css, sandbox.css and timeline.css, at 360×740 and 414×896, light and dark. Tags: vkM, vkP, vfM, vfP, xk3, xf3, ukM, skM, wkM, wfM, vkB; home, first page, and the full list scrolled to the S-099 rows. That is 264 captures, with the rendered text and computed styles in /tmp/claude-0/s/249873984055/scratchpad/dr-ml9/shots/report.json.
- **Suite.** `npm --prefix src test` at head: 2008 tests, 2007 pass, 0 fail, 1 skipped.
- **Cleanup.** Worktrees removed and pruned, TMPDIRs emptied, no processes of mine left. Screenshots are kept outside the repository in /tmp/claude-0/s/249873984055/scratchpad/dr-ml9/shots/.

**Findings**

1. **Round 8's finding 1 is fixed. Not blocking.**
   - Route V on a kept phone (freeze X2 at 16:00, merge M at 16:50 the same day, two-commit push P2):
     - Base: vkM and vkP showed only "A spec is drafted".
     - Head: they show "A spec is drafted 8d357c48" and "A spec is frozen 0a33d6d0", the same as the new-phone runs vfM and vfP.
   - The same-day merge on route kept2 (skM) now keeps the frozen row (/tmp/claude-0/s/249873984055/scratchpad/dr-ml9/kept2-head.log). Route U (ukM, the old store) also now shows it at M.
   - Kept and new phones at head render the same rows, in every width and scheme, on all three views. The only difference is the opening clock time ("Now · 5:01 pm" against "5:38 pm"), because the two runs opened at different times.
   - Row text: "A spec is frozen · 20 Dec, 10:00 am · not recorded". Sizes 13px meta, 15.04px title, 12px badge. Contrast 6.25 light; colour rgb(152,152,159) on dark.
   - Evidence: shots/head-vkM-full-360-dark-rows.png and shots/head-vkP-page-414-light.png. No overflow (scrollWidth equals clientWidth on all 264 captures) and 0 page errors (cap.log).

2. **Route X: a kept phone now shows a row it did not show before. Not blocking: within L-0112 and L-0113.**
   - The case: the kept phone sees freeze X2, then a single push of two commits that unfreezes (R1) and refreezes (R2) with the same text. The spec's blob is 59822d74 at both X2 and R2.
   - Base: xk3 showed no frozen row.
   - Head: xk3 shows "A spec is frozen · 20 Dec, 10:00 am" (X2), where a new phone (xf3) shows "20 Dec, 12:00 pm" (R2).
   - This is the hidden change-and-restore that L-0113 rules a known limit (docs/LEDGER.md:1516-1527). It is the same case as tests 12, 13 and 19, which the brief accepts.
   - It is the only screen change outside route V that I found. I'm reporting it so the owner knows the kept phone now shows a date here rather than no row.

3. **Nothing else changed on screen.** Text and styles are identical between base and head for vfM, vfP, xf3, wkM, wfM and vkB on all views, and for every home view.
   - The diff touches only src/lib/scheduler.js, src/public/lib/scheduler.js (byte-identical to each other) and tests/desk/s020-mainline-kept.test.mjs. There is no CSS or markup change, and part A has nothing new to judge.

4. **Older gap, unchanged by this commit. Not blocking, follow-up.**
   - After a same-day body edit B, the kept phone (vkB, ukB, tkB) shows no frozen row, while a new phone shows it at 1a7171a8. Base and head match.
   - The new test asserts this as "no event rather than a guess (AC1); the day rule is its own item" (tests/desk/s020-mainline-kept.test.mjs:653-657 at bc401d22). Likewise, the kept xk4 still shows no row against the new phone's 1cc09bc0, on both shas.

Open questions: none.
