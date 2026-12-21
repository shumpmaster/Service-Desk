Verdict: PASS
Outcome: Round 1's four blocking design findings are fixed: the link is blue and sits at the foot of home, the not-found words are plain with the id in grey, and everything is on the 16 px edge. The core screens render exactly as before, and nothing scrolls sideways at 360 or 414 px.

*The Design reviewer's round 2 on M7 piece C (build/builder/S-020-shell at 5fd66a2f), verbatim (dispatched by the Chief of Staff, session_01QBwHGMqJcjZ5yHMTcjdg5Y, 7 December 2026, 15:10 to 15:15 UTC). Merged into item/P-005 as b92d9822.*

Plain-English summary: The timeline shell now looks the way the frozen library draws it. "Today's home" is in the library's link blue in both themes and comes after the screen's content. Nothing is drawn above it yet, so on today's empty home it still shows near the top. The not-found line no longer puts placeholder words in quotation marks. Any id now follows the words, smaller and in grey. The frame, Back, the link and the not-found block all start 16 px from the screen edge. The empty page no longer scrolls up and down. A not-found line now survives a reload. One new thing to know about: because the line is saved on the device, a fresh open of the desk can bring back an old "Can't open that address" line (finding 6 below). That is not blocking.

Scope: I did not open the Builder's summaries (builder-shell-r1.md, builder-shell-r2.md), as my charter says. I judged from the diff 34672f2c..5fd66a2f, the rendered page, the design pack and the library. Per the Chief of Staff's rulings, I did not fail this piece on round 1's finding 3 (the empty landing), the dark selected tab, or the disabled Now button.

Evidence:
- 76 renders in all, with Playwright and Chromium at 360x740 and 414x896, light and dark, served from the worktree's src/public with the vt3 fixtures and tests/desk/fake-desk.mjs. `git status` stayed clean.
- 52 timeline renders: bare open, #/t/, #/t/needs, #/t/p/Service-Desk, and nine not-found addresses, two of them with a 120-character id. Files: /tmp/claude-0/s/954784658202/scratchpad/dr2/shots/ (styles and text in report.json there).
- 24 core renders: #/, #/p/Service-Desk and #/waiting, each opened directly and after first visiting a timeline place. Files: /tmp/claude-0/s/954784658202/scratchpad/dr2/core/.
- Scripts: /tmp/claude-0/s/954784658202/scratchpad/dr2/tools/shots2.mjs, probe2.mjs and bare2.mjs.

Round 1's findings, checked:

1. Round 1's finding 1 (TextButton colour): FIXED.
   - Computed colour is rgb(7,89,189), #0759bd, in light and rgb(108,180,255), #6cb4ff, in dark: the library's accent-text. Regular 17/22, no underline, which matches TextButton/README.md ("plain 17 regular words. Blue (accent-text)").
   - The fix is the selector at src/public/timeline.css:105 (specificity 0,3,2), which now beats sandbox.css:76.
   - Contrast: 6.18:1 on the light ground #f6f7fa and 9.61:1 on black. The focus ring shows on Tab (2px solid).
   - The box is 111x44 in every render.

2. Round 1's finding 2 (the link's place): FIXED, as the Chief of Staff ruled.
   - src/lib/tl-shell.js:75 pushes the link after the drawn screen (or the empty frame), as the last child of `.tl-frame`. The not-found block, when shown, comes first.
   - In the renders it sits at y=7 with no line and y=89 under a one-line block, because no screen is drawn yet.
   - The words "Today's home" are kept.

3. Round 1's finding 4 (placeholder words in quotes): FIXED.
   - src/public/lib/tl-address.js:132 now says "Can’t open that address: it names no project / event / sheet / record". :133 says "Can’t open that address: the desk has no such place", with the part as a grey id after it.
   - The project line is unchanged and was already a pass.
   - Event and sheet lines, checked by calling resolvePlace directly: "Can’t find that event in what the desk has read" + ev-9, and "Can’t find that card in what the desk has read" + c-1. The id is a separate grey span, not run into the words.
   - The id style is 400 13/18 text-2 (timeline.css:111), the library's `.code` (bundle.css:960, :1011, :1043).
   - Id contrast: 4.60:1 light (#6b6d71 on #faefed) and 5.35:1 dark (#98989f on #2e2223). Words: 14.94:1 and 13.74:1.
   - A 120-character id wraps inside the block (overflow-wrap: anywhere), with no sideways scroll.

4. Round 1's finding 5 (the 16 px edge): FIXED.
   - timeline.css:80 removes the body's gutter on timeline places, and :81 sets `.tl` margin to 0.
   - `.tl` measures x 0 to 360 and 0 to 414. Back, the link and the not-found block all sit at x=16 in all 52 renders, matching TopButton and the tokens' "16 is the screen margin".
   - On core screens the body padding is still 0 16px 96px, so the change does not leak.

5. Round 1's non-blocking findings:
   - 7 (vertical scroll on the empty page): FIXED. scrollHeight equals viewport height in all 52 renders (740 and 896).
   - 8 (line lost on reload): FIXED. #/t/p/No-Such then reload shows "Can’t find No-Such: it is not a project the desk reads" again (src/public/timeline.js:55). The line goes once the owner moves on: after #/t/needs then #/t/, and after a core screen then #/t/, home shows no line (sandbox.js:5534, timeline.js:86).
   - 9 (ids not in grey): FIXED (see item 3).
   - 11 (mixed apostrophes): FIXED. Every apostrophe the owner sees is now curly (tl-address.js:132-137; tl-shell.js:28).
   - 10 (Now drawn disabled at 35%, timeline.css:127): unchanged. It is carried to piece 10, as ruled.

Nothing new breaks:
- Core screens: #/, #/p/Service-Desk and #/waiting, opened directly or after a timeline place, are pixel-identical to the round-1 base 07a461ff in all 24 renders. The only differing pixels are the "checked N s ago" digits, bbox about (128,135)-(142,153). `tl-page` is off on every core render.
- Width (item 12): documentElement and body scrollWidth minus clientWidth is 0 in all 76 renders. No page errors.
- Targets (item 11): Back 44x44, tabs 74x54 and 68x54, Now 56x56, link 111x44.
- Contrast (items 10 and 25): measured above. The dark selected tab is unchanged from round 1. It goes to S-022 per the owner's answer and is not failed here.
- Tests:
  - tests/desk/s020-shell, ac81*, notify-ac74*, notify-ac75* and ac24*: 93 of 93 pass.
  - tests/acceptance/S-020/s020-j13-addresses: 15 of 18 pass. The 3 that fail (12, 15, 16) are sheets that open on a project, which later pieces build. They are not a design finding, but the Orchestrator should confirm they are expected to fail at this piece.

Findings:

6. Non-blocking (checklist A3, PROJECT.md intent "False alarms"; AC48 "until the owner moves on"). Because the line is now saved on the device (src/public/timeline.js:55), a fresh open shows a stale line.
   - Test: I opened #/t/zzz, closed the page, then opened the bare address in a new page. It landed on #/t/ with "Can’t open that address: the desk has no such place zzz", although the owner asked for nothing (bare2.mjs).
   - Cause: a bare open lands on #/t/ (sandbox.js:5433), the same address the line was kept on.
   - So an Home Screen open days later could greet the owner with an error they did not cause. AC10 (reload keeps the place) and AC48 do not say whether a new opening counts as moving on.
   - That reading is for the Orchestrator or the Definer, not me. It does not block this piece.

7. Non-blocking (A19). In the line's single text string, which the screen reader reads (tl-address.js:142), the id runs straight on after the words: "…the desk has no such place zzz", and for a non-timeline hash "…no such place #/x". On screen the grey span separates it (screenshot nf-bad-360-light.png). A listener hears no break.

8. Carried, not judged (round 1's finding 3; the Chief of Staff's ruling 3). A bare open still lands on an empty timeline home with no Needs-you badge and no PriorityList. The fixture's "1 needs you" is not shown there. This is recorded as a sequencing condition: M7 must not reach main through the Build gate until piece 9 draws them. Confirm it is on the gate's list.

Open questions:
- Should a fresh opening of the desk (not a reload) count as "moving on" for AC48's line? (Finding 6.)
- Are J13 acceptance cases 12, 15 and 16 expected to fail at piece C?
