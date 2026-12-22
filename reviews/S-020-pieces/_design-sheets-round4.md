Verdict: FAIL
Outcome: Both fixes work on every sheet the brief names, but the commit adds a new single "Answer" button for questions without lettered options, and when its copy fails, the sheet says "select the text above" with no text shown.

**In plain English.** I re-rendered the wait sheets that take an answer and the branch and merge event sheets, at 360 and 414 px wide, in light and dark. The sheets were the gate (now with its four rulings), the question, and the stop, readiness and failure cards. Both fixes work:
- A branch's sheet now shows the Glossary's line, "A separate line of work; once merged, it joins the main line."
- A merge's sheet shows no line.
- The gate now offers Proceed, Hold, Recycle and Kill.
- A failed Copy of Hold shows `Reason:` in the revealed text, and Recycle shows `Into:` and `Reason:`. A question's revealed text carries its Milestone, "Question, as put" and "Options, as put".

Every word measures 4.6:1 or better, nothing is wider than the screen, and every button is 44 px tall.

The commit also adds something new for the case where Needs you answers a question with one button because its options aren't lettered: the timeline now shows that one "Answer ↗" button too. Before this commit such a question had no button. If the repository can't prefill the answer and the copy fails, the button reads "Copy failed: select the text above", but no text appears, so you can't get the answer from this sheet. This FAIL goes to the owner, as the brief says. The fix looks small.

## What I ran
- **Setup.**
  - Checkout /tmp/claude-0/s/314175813734/scratchpad/wt-review at c1fd9324; src/public served on port 8796, stopped afterwards.
  - Round 3's harness copied to /tmp/claude-0/s/314175813734/scratchpad/dr12d/tools/ (Playwright with Chromium).
  - TMPDIR /tmp/claude-0/s/314175813734/scratchpad/dr12d/tmp, emptied afterwards. The checkout is unchanged (`git status` clean).
- **cap3.cjs, with a 2600 px tall viewport for contrast.**
  - 28 views × 2 widths × 2 themes = 112. They cover the `w-*`, `wait-*` and no-prefill (`np=1`) sheets for the stop, readiness, failure, gate, question, hold, merge, missing-card, pull request and deploy entries, the v2.5 question, and the branch and merge events.
  - Report: /tmp/claude-0/s/314175813734/scratchpad/dr12d/shots/report-pct-wwaitnpvevbranchevmerge.json.
- **cpfail.cjs.** Copy forced to fail and to succeed: stop, gate Proceed, gate Hold, gate Recycle, question B and the v2.5 question, × 2 widths × 2 themes. Report: report-copy.json.
- **uq.cjs (new).** I added a test-only `uq=1` case to the harness's h.js: a v3 question whose file has no lettered OPTIONS. It was rendered with and without `np=1`, in both themes and widths. With `np=1`, the link and then the Copy were clicked with a failing clipboard. Report: report-uq.json.
- **Comparison.** I compared every sheet's text and buttons with round 3's capture (dr12c/shots/report-pct.json).
- **Tests and cmp.**
  - `node --test tests/desk/s020-sheets*.test.mjs`: 54 of 54 pass.
  - `cmp` of src/lib/tl-sheets.js and src/public/lib/tl-sheets.js: identical.
  - The locked runs, the full suite, the build, surface_guard and the orchestrator answer check are left to the Reviewer.

## Findings

**B1 (blocking: checklist item 17 "Answering"; AC17 as changed by P-001-audit-copy.md, "the text one tap down"; L-0070, Copy behaves as the core desk's).** A failed copy on the new single "Answer ↗" button tells you to select text that is never shown.
- **The new button.** src/lib/tl-sheets.js:795 adds a null-key button when Needs you answers a question with one button. :859 draws it outside the choices list, so it is in no `<li>`.
- **Why nothing shows.** The click handler looks for the hidden answer text only inside the button's `<li>` (src/public/timeline.js:434). The text box sits next to the button, so it never finds it.
- **What I saw.** In uq-np-*-copy, at both widths and in both themes, the Copy button reads "Copy failed: select the text above" and the text stays hidden. The hidden text is "Ruling: / Question: questions/P-005-free-1.md / Milestone: M7". A failed copy from the link reveals nothing either.
- **Screenshot.** /tmp/claude-0/s/314175813734/scratchpad/dr12d/shots/uq-np-360-light-copy.png.
- **Needs you's own behaviour.** Needs you keeps this text in the sheet's fold (sandbox.js:3236-3245).
- **Scope.** Round 3 drew no button here, so this is new with this commit.

**Fix 2, the Branch line: passes.**
- `KIND_WHAT.branch` holds the Glossary's words (tl-sheets.js:124).
- ev-branch-*.png reads "BRANCH / A separate line of work; once merged, it joins the main line. / orch/m3a-mockup 328".
- ev-merge-*.png has no line ("MERGE / Merge orch/exp-008-run-notes: day-2 check 769").

**Fix 1, the gate's choices: passes.**
- The gate sheet's buttons are Proceed, Hold, Recycle, Kill, each 44 px tall (`gateRulings`, tl-sheets.js:732).
- Recycle's row uses the design's words, "Send it back to an earlier phase", with "Brings/Asks of you: not recorded", the same as the Hold and Kill rows.
- None of the "Also accepted, as before" words appear.
- **What Copy copies.**
  - Hold: "Decision: hold / Reason: "
  - Recycle: "Decision: recycle / Into: / Reason: "
  - Question B: "Ruling: B / Question: … / Milestone: M7 / Question, as put: … / Options, as put: A…C"
  - Stop: "Decision: re-specify"
  - v2.5 question: "Ruling: A", copy only, as before.
- A failed copy reveals the text in its box at both widths and in both themes (cp-*-fail.png).
- **Cause note.** On the no-prefill stop, readiness, failure and question sheets, the note's words changed from links.js COPY_WORDS to boxPlan's: "Too long to prefill, or this repository takes no prefilled content: the button copies the text and opens the page with only the file name." Those are Needs you's words (sandbox.js:690, :697). The statement is true on the timeline, because the answer link carries `data-copy` (timeline.js:428-438). On gate sheets it now sits under the last choice (np-wait-P_005_dor_4-*-foot.png).

**Items 10, 11 and 12 (contrast, tap targets, width): pass.**
- **Contrast.** No word is below 4.5:1 on any of the 112 views. The lowest is "Process fault" at 4.6 (failure sheet, 360 dark), as in round 3. The revealed copy box measures #1C1D21 on #EAE9EE (light) and #F2F2F7 on #2C2C2E (dark), and the probe found no text under 4.5:1.
- **Width.** The page is never wider than the viewport, and nothing inside a sheet scrolls sideways.
- **Errors.** No page errors.
- **Tap targets.** Every answer, Copy and Close control is 44 px tall.

**Nothing else changed visibly.** Against round 3, the only differences are the Recycle row and the cause note's words. The hold, merge, missing-card, pull request and deploy sheets are unchanged.

## Not blocking
- **N1.** In the B1 view (uq-np-360-light-copy.png), the "Answer ↗" button and the "Copy" button stack with almost no gap, and directly under the web-commit warning. The fix for B1 may settle this too.
- **N2 (was already so before this change).** The gate's proceed row still shows "Brings: the Build phase starts." twice (round 3's N3).

## Open questions
- Where should a single-button question's answer text go when the copy fails: in its own box revealed on failure, as the choice rows do, or in a fold, as Needs you does?

## Files
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/tl-sheets.js (lines 124, 732, 795, 859)
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/public/timeline.js (lines 428-438)
- /tmp/claude-0/s/314175813734/scratchpad/dr12d/shots/ (uq-np-*-copy.png, ev-branch-*.png, ev-merge-*.png, np-wait-P_005_dor_4-*.png, cp-ghold-*.png, cp-grecycle-*.png, report-pct-wwaitnpvevbranchevmerge.json, report-copy.json, report-uq.json)
- /tmp/claude-0/s/314175813734/scratchpad/dr12d/tools/ (cap3.cjs, cpfail.cjs, uq.cjs, h.js with the `uq=1` case)
