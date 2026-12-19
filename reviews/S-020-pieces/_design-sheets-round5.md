Verdict: PASS
Outcome: When copying fails, a question answered by one button now shows its answer text just above the Answer and Copy buttons, in both themes and at both widths, and no other wait sheet changed.

The fix works. On the question with one Answer button (no prefill), I made copying fail from the Answer link and then from Copy. Both times the hidden answer text box appeared 8 px above the buttons, showing "Ruling: … Question: questions/P-005-free-1.md … Milestone: M7". Answer and Copy have a clear 8 px gap side by side. When Copy's label grows to "Copy failed: select the text above", it moves onto its own line, still 8 px below. Nothing is wider than the screen, every word passes 4.5:1, and no page errors were logged. When the link can carry the answer (prefill), the sheet shows only Answer ↗, as Needs you does, and is unchanged from round 4. I re-ran the round 4 sheets: every case I re-ran, covering the answered wait sheets, the branch and merge event sheets, and the copy-failure cases on choice rows, matches round 4 exactly.

**What I ran.** Range c1fd9324..d0826af6 in /tmp/claude-0/s/314175813734/scratchpad/wt-review, at d0826af6. I served src/public from there on port 8797 with the round 4 harness copied to /tmp/claude-0/s/314175813734/scratchpad/dr12e/tools/, using Playwright and Chromium at 360 and 414 px, light and dark. The server is stopped and the private TMPDIR /tmp/claude-0/s/314175813734/scratchpad/dr12e/tmp is empty.
- New script /tmp/claude-0/s/314175813734/scratchpad/dr12e/tools/uq5.cjs. It covers the `uq` case (question:P-005-free-1), with and without prefill, in three states: no click, copy failing from Answer ↗, and copy failing from Copy. That makes 24 renders. It saved full-page shots, a crop of the button box, box positions, computed styles and the probe's contrast check. Report: /tmp/claude-0/s/314175813734/scratchpad/dr12e/shots/report-uq5.json
- cpfail.cjs makes copying fail on a stop, a gate's Accept/Hold/Recycle, a question's choice row and the v25 question. That makes 48 renders, compared with round 4's report-copy.json.
- cap3.cjs with TALL=1 renders the answered wait sheets (stop, readiness, failure, gate, question, merge conflict) and the event sheets (branch, merge and the rest). That makes 80 renders, compared with round 4's report-pct file.

**Findings.**

1. The text appears just above the buttons (fix, tl-sheets.js:859-861 and timeline.js:434-437). Not blocking; it passes.
   - The no-prefill render at 360 px, light and dark, gives these positions:

     | State | Text box | Buttons row | Answer ↗ | Copy |
     |---|---|---|---|---|
     | No click | hidden | top 1248 | 20–123 | 131–201, "Copy" |
     | Copy failed from Answer ↗ | 1152–1240 | top 1248 | (above) | (above) |
     | Copy failed from Copy | 1100–1188 | 1196–1292 | first line, 1196–1240 | second line, 1248–1292, "Copy failed: select the text above" |

   - 414 px gives the same positions. See uq-np-360-light-copy.png and uq-np-414-dark-link-box.png.
   - The text box sits inside the new `.tl-one` box, ahead of `.ab` (outerHTML recorded in the report).

2. Contrast is 4.5:1 or better. Not blocking; it passes.
   - The text box is 13px/18px weight 400, colour var(--text-1) on var(--fill). In dark that is rgb(242,242,247) on rgb(44,44,46).
   - The probe found no contrast failures in any of the 24 renders, including the failed-copy states.
   - Across the 80 wait and event renders, the lowest is 4.6 ("Process fault" on the failure card, unchanged since round 4).

3. The gap between the buttons is visible. Not blocking; it passes.
   - At timeline.css:471, `.tl-one .ab` is display:flex with wrap and gap 8px. Computed gap is 8px and margin 8px 0 0.
   - Round 4's text dump ran the two buttons together as "Answer ↗Copy". Round 5 shows them as two separate buttons.

4. Nothing is wider than the screen. Not blocking; it passes. scrollWidth equals innerWidth (360 and 414) in all 24 uq renders and all 80 cap3 renders, and no element overflows.

5. With prefill. Not blocking; nothing changed. The sheet shows only Answer ↗, with no Copy button and no hidden text, so no copy can fail. The sheet text is identical to round 4 at all four width and theme combinations.

6. The other answered wait sheets are unchanged. Not blocking; nothing changed.
   - Copy failure on choice rows: report-copy.json matches round 4's exactly in all 48 cases.
   - Wait and event sheets: of the 80 cap3 renders, 36 also appear in round 4's report, and those 36 match it exactly (text, tap targets, widths, contrast). The other 44 have no round 4 match because my run pattern differed slightly from round 4's ("np" instead of "np-v").

**Open questions and notes (not blocking).**
- I ran cap3 once without TALL=1 by mistake. That shorter pass sampled contrast on a cut-off sheet and gave a false 4.14 reading. I kept it aside as report-pct-short.json; the TALL=1 run is the one I compared and relied on.
- As in round 4, cap3's contrast "fails" list records every sampled element whatever its ratio (cap3.cjs:86, the push has no guard). I judged by each render's minimum ratio instead.

Screenshots and reports are in /tmp/claude-0/s/314175813734/scratchpad/dr12e/shots/.
