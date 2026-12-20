Verdict: PASS
Outcome: The four round 2 points I was asked to check are fixed. They hold in 90 renders at 360, 380 and 414 px, light and dark, and in a real browser, and nothing new blocks.

**In plain English.**
- A milestone left over from an earlier phase now shows under that phase, headed "Passed its gate".
- A milestone with no phase on record shows under its own heading, "Not in a phase on record". It no longer looks like part of Launch.
- A reached milestone reads "Reached · 22 Nov" with a green ring, and it is left out of Change the order.
- While the desk can't read the project, every milestone row, the gate row and About's phase list say "as last read".
- In a real browser, opening or closing either Ahead sheet now redraws it from its own state:
  - a reopened sheet never shows moves you threw away, or old words, or the line it said before;
  - Ask opens empty;
  - focus goes to the close mark on open, and back to the button you opened from on close, including after Record the order.
- All text reads at 4.5:1 or better, nothing scrolls sideways, and the only new CSS value uses existing tokens.
- The Builder's noted risk is real, and I reproduced it. It is small and an older pattern, so I list it as non-blocking.

**What I ran.** I edited nothing in the repository. The checkout at b853e92d has a clean git status, my TMPDIR /tmp/claude-0/s/370755368728/scratchpad/dr-ahead/tmp is empty, and none of my processes are still running. I made no base worktree, because the locked runs are the Reviewer's part.
- **Crafted renders**, made with /tmp/claude-0/s/370755368728/scratchpad/dr-ahead/tools/gen3.mjs (pageModel → pageNode → shellTree at the head). Sheets were opened through the model's own `view.ahead`. The output is in /tmp/claude-0/s/370755368728/scratchpad/dr-ahead/out3.
  - **Service-Desk.** I used the real P-003, P-005 and later-work files from the clones. Build is begun with M7 only, so M6 (Design, not begun) falls in an earlier phase and M4 (P-003, "reached: 2026-11-22") counts as reached. I added a test line, M12, that names no phase. Cases: page, About, order sheet, Ask, can't read, can't read with About, and M4's milestone sheet.
  - **Model-Lab:** page, can't read, can't read with About.
  - **Personal-Org-Operating-Model**, which has no plan: page, and can't read with About.
  - **An extremes project:** long names; a Discovery milestone that is reached; a Discovery milestone not begun; one with no phase; a Design milestone that is reached. Cases: page, order sheet, can't read.
- **Captures**, made with tools/cap2.cjs in Playwright and Chromium at 360×740, 380×780 and 414×896, light and dark. That is 90 renders.
  - Rendered text and computed styles are in /tmp/claude-0/s/370755368728/scratchpad/dr-ahead/shots3/report-r3-sd-page.json.
  - Crops are in /tmp/claude-0/s/370755368728/scratchpad/dr-ahead/crops3/.
- **Real browser**, made with tools/bro3.cjs: the head's own timeline.js and createTimeline in Chromium at 360 px, with real taps, typing, Escape, Tab and Enter. Redraws were applied with sandbox.js's morph (tools/morph.js, the same file as in round 2). Screenshots are shots3/bro3-order-reopened.png and shots3/bro3-ask-reopened.png.
- **Earlier probe**, made with tools/bro3e.cjs: the same page, with `more: true` and a slow stand-in for `world.earlier` that counts its reads.
- **Tests:** `node --test tests/desk/s020-ahead.test.mjs` passed 21 of 21. `cmp src/lib/tl-ahead.js src/public/lib/tl-ahead.js` reports no difference.
- **Tokens:** `git diff 98c2cacb..b853e92d -- src/public/timeline.css` adds one rule, timeline.css:554 `.tl-ah-ring.reached`. It uses `--status-ok-arc` and `--status-ok-wash` (defined at :37 and :65) and has no hex, rgb or hsl value.

**Round 2 points, checked**
1. **A leftover milestone drew as if it were part of Launch: fixed** (A5).
   - The code is tl-ahead.js:348-358 (model) and :494-499 and :512-515 (draw).
   - Crafted Service-Desk shows "Design · Passed its gate", then M6 "Planned", above "Build, the rest" (crops3/r3-sd-page-360-light-0.png).
   - M12 shows under "Not in a phase on record" after Launch (crops3/r3-sd-page-414-dark-2.png).
   - Extremes: "Discovery · Passed its gate" holds M5 and M6, and the loose M7 has its own group.
   - Headings are 600 17/22 and the "when" text is 13/18 `text-2`, the same as the other phase heads. Contrast is 4.84 in light and 7.33 in dark.
2. **A reached milestone showed as Planned: fixed** (A5).
   - The code is planOf at tl-ahead.js:134-137, the row at :320-321, and the ring and state at :375-382.
   - M4 reads "Reached · 22 Nov" with an ok ring and `tl-state ok`. Contrast is 5.39 in light and 9.55 in dark.
   - M4's sheet reads "Reached · 22 Nov · Criteria met: not on record yet…" (:543).
   - It is left out of the order sheet (:426-428): the order sheet lists M6, M8, M9, M10, M11 and M12, with no M4.
3. **(Point 4) About while the desk can't read the project: fixed.**
   - The code is tl-ahead.js:264-265.
   - Service-Desk reads "Discovery · Passed its gate · as last read … Build · Now · as last read … Launch · Not started · as last read" (shots3/r3-sd-cant-about-360-light-vp.png).
   - Model-Lab reads the same with "Design · Now · as last read".
   - Personal-Org-Operating-Model has no phases, so it adds nothing.
   - The gate row now ends "· Not reached · as last read" (:399).
   - All 9 Ahead states on the Service-Desk can't-read page carry it, including "Reached · 22 Nov · as last read".
4. **(Point 7) Focus after Record the order: fixed.** The code is timeline.js:550-569, with focus going back through `ahShow('[data-ahopen="order"]')`. In the browser, the steps "recorded", then close mark, gave focus `open:order`.

**Sheets opened, closed and reopened in Chromium** (condensed log; scroll stayed at y 1391 throughout, and there were no page errors)
- **Order sheet.**
  - Tap to open: focus on the close mark.
  - Move, then Escape: closed, ids back to M2,M3, focus on Change the order.
  - Redraw: nothing changes.
  - Reopen: ids M2,M3, no said line. Two redraws: nothing changes.
  - Closing by the close mark and by the scrim behave the same.
- **Ask.**
  - Typed, filed, then a redraw: the words and "This can't be recorded yet…" stay.
  - Close mark: the text is empty, there is no said line, and focus is on Ask.
  - Redraw while closed: nothing changes.
  - Reopen: empty box, no said line (shots3/bro3-ask-reopened.png). Two redraws: nothing changes.
- **Record the order.**
  - Close: ids M3,M2, "Changed" shown, focus on Change the order.
  - Reopen: M3,M2 with no said line.
- **Keyboard only:** Enter on the opener goes to the close mark; Enter on the close mark goes back to the opener.

**Blocking findings:** none.

**Non-blocking findings**
1. **The Builder's noted risk is real, and I reproduced it** (timeline.js:464-482 and :488-507).
   - What happened: I tapped Earlier, so one read ran. A second tap at once was correctly ignored. I then opened and closed Change the order, and the next tap on Earlier started a second read while the first was still running (`reads: 2`).
   - Cause: `redrawHere`'s `finally` clears `loadingEarlier` on every redraw. The Earlier button has no loading state, so nothing on screen shows the read under way.
   - Effect: one extra read, and the list may step back one page further than tapped. Nothing false is shown.
   - It is older than this piece: at c6462c87 a fold's toggle (redrawHere at :592) already reset the flag. Scrolling up near Earlier calls loadEarlier too, so a sheet opened during a slow read widens a window that was already there.
   - It matters little for the design. It is worth a follow-up: clear the flag only in loadEarlier's own path.
2. **A reached milestone with no events can disagree with the list above it** (A5; the failure predates this piece, so it is a follow-up).
   - On crafted Service-Desk, the list's row for M4 says "Not begun · No events yet" (tl-page.js:656, unchanged since c6462c87). Ahead now truthfully says "Reached · 22 Nov".
   - The real records don't cause this today, because M4 has events there (round 2's real-page run).
3. **"No estimate yet" sits beside "Reached · <date>"** (tl-ahead.js:383). Asking for a finish estimate on something already reached reads oddly. Dropping it for reached rows would be plainer.
4. **"Changed · not recorded" appears behind the scrim only on the next redraw after Record the order.** It shows at once on close. This is unchanged from round 2 and is hidden behind the scrim, so it is not a finding against what is visible.

**Checks that hold, in all 90 renders**
- No sideways scroll and no page errors.
- No text below 4.5:1; the lowest is 4.50, the same as round 2.
- Names of up to 3 lines and long unbroken words wrap at 360 px.
- Tap targets are unchanged.

**Open questions:** none for the owner. On the Chief of Staff's reading of AC52 (the phase is the one the page's pill shows): every render agrees. With home set to Discovery, the pill, the line ("Build · 1 thing waits on you"), About ("Build · Now") and Ahead all say Build.

Memory: I used none; nothing new to save.
