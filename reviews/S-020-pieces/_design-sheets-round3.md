Verdict: FAIL
Outcome: The sheets are now solid and every word on them passes 4.5:1, but branch events still have no "what it is" line: the Glossary's "Branch" entry, which brief item 3 asked for on branch events, ended up on merge events instead.

**In plain English.** I re-rendered every view from round 2 at 360 and 414 px wide, in light and dark. I also added a wait sheet for each kind that takes an answer, with its buttons, plus a Copy that succeeds and a Copy that fails. Every sheet, the reader and Words now draw on a solid ground. Nothing behind them shows through, and every word on them measures 4.6:1 or better in both themes. That includes the red "Process fault" tag. Stop, readiness and failure cards, gates and questions now carry the same answer buttons as Needs you. On a project that can't prefill the answer, each choice has its own Copy. If the copy fails, the answer text appears for you to select. The "what it is" lines now use only words the design supplies. The pull request's check words are J2's. Codes show as written. One thing still blocks, and the fix is one line: a branch's sheet shows no line saying what a branch is, while the merge sheet shows the Branch definition instead. This is the last round, so this FAIL goes to the owner.

## What I ran
- **Setup.**
  - Checkout /tmp/claude-0/s/314175813734/scratchpad/wt-review at d7e93535, src/public served on port 8793 and stopped afterwards.
  - The round 2 harness was copied to /tmp/claude-0/s/314175813734/scratchpad/dr12c/tools/. It renders in Playwright and Chromium.
  - TMPDIR was /tmp/claude-0/s/314175813734/scratchpad/dr12c/tmp, emptied afterwards. The checkout is unchanged (`git status` is clean).
- **Added to the harness, for test pages only.**
  - `np=1` sets Service-Desk to `contentPrefill: false` and `webCommitsToDefault: false`, so Copy and the web-commit warning appear.
  - `v25=1` adds a question on the v2.5 project (Personal-Org), which offers Copy only.
  - New script cpfail.cjs makes the clipboard refuse (or accept) the copy, clicks Copy, and records the button's words, the revealed text and its contrast.
- **Captures.** 47 views × 2 widths × 2 themes = 188, with no page errors, and the document is never wider than the viewport. Copy: 4 sheets × 2 widths × 2 themes × (fail, ok) = 32. Everything is in /tmp/claude-0/s/314175813734/scratchpad/dr12c/shots/: report-pct.json and report-copy.json, with PNGs including cp-*-fail.png.
- **Contrast.** Measured from the pixels on a 2600 px tall viewport, so the whole sheet is in view. I hid the text, read the ground under each word, and kept the worst pixel.
- **Other checks.**
  - `node --test` on the three s020-sheets test files: 49 of 49 pass.
  - `cmp` of src/lib/tl-sheets.js and src/public/lib/tl-sheets.js: identical.
  - I checked the code's choice words against the card map's lines with a script.
  - The locked runs, the full suite, the build, surface_guard and v3_checks I left to the Reviewer.

## Findings

**B1 (blocking, brief item 3: "branch events: the Glossary's own 'Branch' entry").** Branch events show no line.
- `KIND_WHAT` (src/lib/tl-sheets.js:108-126) has no `branch` key, so `kindWhat('branch')` returns null.
- Branch events have `kind: 'branch'` (src/lib/events.js:300, :319). The sheet reads "BRANCH / orch/m3a-mockup 328" with no line (ev-branch-*.png).
- The Glossary's Branch words ("A separate line of work; once merged, it joins the main line.", tl-sheets.js:857) went to `merge` instead (tl-sheets.js:122). They render on the merge event sheet (ev-merge-*.png).
- The fix is a `branch:` entry with those words. Whether a merge keeps the Branch words is a separate question (N1).

**Item 1, solid sheets: passes.**
- `.tl-sheet` is on `var(--surface)` with no backdrop filter (timeline.css:398). It computes to rgb(255,255,255) in light and rgb(28,28,30) in dark, `backdrop-filter: none`.
- The reader is on `--ground` (timeline.css:487-488). Words and SessionList inherit `.tl-sheet`.
- **Lowest word on each kind of sheet, light / dark.**
  - Event sheets' grey words: 6.70 / 5.94 on the sheet; codes on fill 5.55 / 4.86.
  - Wait sheets: the lowest are "Late" at 4.67 and "Can't be undone" at 4.70 / 4.71.
  - Words sheet: 6.70 / 5.94.
  - Reader: 5.48 / 6.38 (handover), 6.18 / 7.33 (review).
  - Merge, hold and missing-card sheets, which failed in round 2 at 3.77 to 4.43: now 6.70 / 5.94.
- No word on any sheet is below 4.5.
- The new comments (timeline.css:400-403 and :423-426) match what I measured: 6.70, 5.55, 5.94, 4.86.
- What still falls below 4.5 is on home and the session item, under the floating tab bar's glass, not on a sheet. Round 2's report shows the same. The change does not touch it, so it is not a finding here.

**Item 2, "Process fault": passes.** 4.70 in light and 4.60 in dark, on failure, question and v2.5 question sheets at both widths. The comment says 4.63; my computed value from the tokens is 4.63, and the pixels read 4.60. It uses existing tokens only: a `--status-bad-tag-bg` wash over `--surface` (timeline.css:481).

**Item 3, the "what it is" lines (except B1): passes.**
- Failure: "What a failure card is: the work could not go on." (card map README.md:80).
- Commit, decision and answer show no line (ev-claude, ev-decision, ml-ev, po-ev). The ruling line is kept.
- `other` gives null.
- Hold, merge conflict and missing card show S-019's "A held loop", "A merge to do by hand" and "A card that went missing" (waiting.js:9-11).
- Research: "Answers a research question, in a memo with its sources.", the Glossary's Researcher entry.
- The others are unchanged and sourced, as in round 2.

**Item 4, CheckList: passes.** The pull request sheet reads "governance Passed · Desk build Failed · PR body Queued · Owner signal action_required · Scrub skipped". That is J2 through `runState` (tl-sheets.js:886-889, states.js:73-83): timed out is "Failed", queued is "Queued", anything else is GitHub's own word. No new words.

**Item 5, answer buttons (design side): passes.**
- **Where they appear.** Stop, readiness and failure cards, gates and questions carry them. Hold, merge, missing-card, pull request and deploy sheets carry only Open on GitHub.
- **Labels.** These are Needs you's (board.js:460, :475): "Answer: re-specify ↗", "Answer B ↗", and on a gate "Proceed", "Hold", "Kill". A v2.5 question gets Copy only, with aria "Copy: Answer".
- **Size.** Each button is 44 high.
- **Notes when the answer can't be prefilled.** With `np=1`, the web-commit warning and the copy note appear. Both are links.js's own words (webCommitsWarning, COPY_WORDS).
- **Copy.** A successful copy reads "Copied". A failed copy reads "Copy failed: select the text above" (sandbox.js:2066's own words), and shows the answer text, for example "Ruling: B / Question: questions/P-005-due-test-2.md", in a fill box just above the buttons. Every word on that box measures 4.5:1 or better, in both themes, and nothing is wider than the viewport. Whether this matches the core desk's behaviour in code I leave to the Reviewer.

**Item 7: passes.** Re-scope's consequence is README.md:60 word for word. Stop's is README.md:59 without its bracketed note; it renders on the readiness card as "Stop this project / Ends a project on a readiness card." Confirm keeps the record's words.

**Item 8: passes.** `.tl-sheet .kd .code { text-transform: none }` (timeline.css:406). Codes read "P-005-stop-9", "question:P-005-due-test-2", "pr:212" and "status:P-007". The kind word stays in capitals.

## Not blocking
- **N1.** The merge event now shows the Glossary's Branch entry word for word (tl-sheets.js:122). The words are sourced, but they define a branch, not a merge.
- **N2.** The gate sheet draws only the card's listed rulings (proceed, hold, kill). Needs you's `answerButtons` adds the standard four, recycle included (board.js:456; sandbox.js:589 `GATE_STANDARD_WORDS`). So a gate sheet can lack a "Recycle" button that Needs you shows. This is a question for the Reviewer or Chief of Staff under "the same answer buttons".
- **N3 (was already so before this change).** In the test data, a question's choice title carries its whole "— Brings: … Costs: …" text, and the gate's "proceed" repeats "Brings: the Build phase starts.". The diff does not touch either.

## Open questions
- B1's fix: does the merge event keep the Branch words, or get no line (N1)?
- Should recycle be offered on a gate wait sheet, as Needs you does (N2)?

## Files
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/tl-sheets.js (lines 108-126, 857)
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/public/timeline.css (lines 398-406, 423-426, 471-481)
- /tmp/claude-0/s/314175813734/scratchpad/dr12c/shots/ (ev-branch-*.png, ev-merge-*.png, cp-*.png, report-pct.json, report-copy.json)
- /tmp/claude-0/s/314175813734/scratchpad/dr12c/tools/ (cap3.cjs, cpfail.cjs, h.js)
