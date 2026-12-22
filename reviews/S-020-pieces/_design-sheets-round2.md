Verdict: FAIL
Outcome: Three of the four round 1 blockers and all three non-blocking findings are fixed, but grey words on the wait sheets still measure below 4.5:1, and the new commit adds words the frozen design does not supply: five kinds' "what it is" lines and four of CheckList's state words, which also contradict the frozen spec's J2.

**In plain English.** I re-rendered every view from round 1 at 360 and 414 px wide, in light and dark, and added a decision event, a research event and a pull request with named checks. The ? on home now sits in the label's row and covers nothing. The reader opens on the right paragraph. Stop card choices now read in plain words with the code in grey under them. Every sheet's top has its icon and a line saying what the kind is. A dotted word opens Words with its entry lit, and closing it returns you to where you were. The reader's back link names the sheet it came from and returns there. Three things still block:
- **Faint words.** Small grey words on the hold, merge and missing-card sheets fall below 4.5:1 wherever the card's dark buttons show through the see-through sheet. The red "Process fault" tag in dark now measures worse than it did in round 1.
- **Made-up "what it is" lines.** Some of these lines were written by the Builder. Neither v56 nor the library has them: commit, decision, answer, the catch-all line (which shows on branches), and half of the failure card's line.
- **Invented check words.** The pull request's checks use "Timed out", "Waiting", "Waiting for approval" and "Skipped". The frozen spec (J2) says "Failed", "Queued" and GitHub's own word.

## What I ran
- **Setup.** Checkout /tmp/claude-0/s/314175813734/scratchpad/wt-review at 35a742c0, src/public served on port 8771 (stopped after). The round 1 harness is copied to /tmp/claude-0/s/314175813734/scratchpad/dr12b/tools/, with Playwright and Chromium.
- **Added to the harness.** A pull request event carrying five sample runs through `runRow` (`pc=1`), and three views: ev-decision, ev-research, and reader-ho-opened.
- **Captures.** 41 views × 2 widths × 2 themes = 164, no page errors, document width equal to the viewport in all of them. They are in /tmp/claude-0/s/314175813734/scratchpad/dr12b/shots/, with dumps in report-vp.json, report-vp-evpr.json and report-pct-wmergewholdwmissingcardwcardPfailureevstop.json.
- **Contrast.** Measured from the pixels, as in round 1. I added the 10th-percentile and median ground, so one odd pixel cannot fail a word.
- **Other checks.**
  - q.cjs: the ? box against the no-check line.
  - esc.cjs: Escape, the close mark and the scrim on every sheet, plus reduced motion.
  - nav.cjs (new): record row to reader to ‹ back; dotted word to Words to close or Escape; home's ? to Words to close or Escape.
  - icons.cjs (new): each sheet's top line.
  - rr.mjs and rr2.mjs: `readRecord` over all 1,452 handoff, decision, review, queue and research records in /home/user/Service-Desk.
- **Tests.** `node --test tests/desk/s020-sheets.test.mjs tests/desk/s020-sheets-2.test.mjs`: 39 of 39 pass.
- **cmp.** tl-sheets.js, tl-page.js, tl-home.js and sessionevents.js are identical to their src/public/lib copies.
- **CSS.** The added lines use tokens only, with no hex or rgb.
- My TMPDIR was emptied after the run. I left the locked runs, the suite, the build, surface_guard and v3_checks to the Reviewer.

## Round 1 findings
**B1. Still blocks.** Grey words on the wait sheets are below 4.5:1 (Part A items 10 and 25; brief item 7, "over any ground").
- **What changed.** Every grey word now uses `--text-2-on-field` (timeline.css:401, :422, :427 and others). Over a plain page this passes: ev-stop at 414 px measures 5.78.
- **Where it fails.** Over the waiting card's dark buttons, blurred under the glass. Worst value first, with the median ground in brackets:
  - **Merge conflict sheet, light.** "Merge conflict" (`.kd`) 3.77 (4.23) at 360 and 4.01 (4.32) at 414. "P-005-merge-1" 3.86. "A merge to do by hand" (`.kl`) 4.31 to 4.43.
  - **Card file not found sheet, light.** "Card file not found" 4.01 (4.27) at 414; "status:P-007" 4.23.
  - **Hold card sheet.** "Hold card" 4.09 (4.70) and "P-005-hold-1" 4.01 (4.23) at 414 light; 4.31 to 4.38 in dark.
  - **Stop card event, 360 light.** "Stop card" 4.49.
  - **Dark.** "Merge conflict" 4.12 (4.51).
- **Evidence.** w-merge-P_005_merge_1-*.png and the crop z-w-merge-P_005_merge_1-414-light.png. The crop shows the blurred dark button directly behind "MERGE CONFLICT".
- **"Process fault" is worse than in round 1.** `.tl-omk.bad` (timeline.css:469, unchanged) on the translucent `--status-bad-tag-bg` measures 3.61 (3.73) at 414 dark and 3.85 (4.02) at 360 dark, on the failure card and the question (w-card-P_005_failure_4-*-dark, w-question-*-dark). Round 1 measured 4.42.
- **The CSS comments are false.** timeline.css:400 and :419 say text-2-on-field "holds on the glass over any ground". The measurements above show it does not.
- **Open question (round 1's question 2, still open).** Opaque glass or darker words? This is the owner's choice. I have not picked.

**B2. Fixed.** At 360 px the ? sits at 296–340 × 6–50 and the no-check line starts at y 51: no overlap in either theme (q.cjs; home-360-*.png). It now sits on the label's row, as v56 :8849-8850 places it (tl-home.js:318-322).

**B3. Fixed.**
- Handover part 48 now opens on "The desk runs model 3.10.1…" at 19 px. "Written by the Chief of Staff" moves to the grey top line (reader-ho-*.png).
- Across 1,452 records, every one headed "What this means for the owner/you" now opens on its plain paragraph.
- The 35 that still lead with their "Written by…" summary have no plain heading at all: their first headings are "Done in this session", "Done since part N" and the like (rr2.mjs). They take the summary and the grey line, as the library's RecordReader says.

**B4. Fixed.**
- Each choice shows v56's PWANS label in bold, then its consequence, then the code in grey: "Start a fresh spec, as a strike / A strike: … / re-specify" (w-card-P_005_stop_9-*.png).
- CHOICE_WORDS and GATE_WORDS (tl-sheets.js:625-634) match PWANS and PWGATE (v56 :8645-8654) word for word.

**N1. Fixed.** Every sheet's top has the kind's icon and the line on what the kind is (icons.cjs; tl-sheets.js:749-750 and :470-471). The words themselves are judged below.

**N2. Fixed.** From a stop card's record row, the reader's back reads "‹ Stop card" and returns to that sheet. From an event row it reads "‹ Spec review"; from Read the handover, "‹ Handover". Each returns where it came from (nav.cjs).

**N3. Fixed.**
- The dotted "Stop card" and "Readiness card" open Words with their entry lit (`.hit`) and scrolled into view (box 365–479 in a 740 px view).
- Close and Escape both return to the sheet. Home's ? opens Words with nothing lit and returns home (nav.cjs; nav-dot-*.png).

## The "what it is" words (KIND_WHAT, tl-sheets.js:100-122)
**From v56 word for word (no finding):**
- gate (:101): v56 :8807.
- Stop card and stop (:102, :110): v56 :10297 (`stop5.what`).
- Readiness card (:103): v56 :8821.
- question (:105): v56 :9380.
- deploy (:106): v56 :9392.
- pull request (:107): v56 :9571.

**From library 72's Glossary as built (no finding):**
- session start (:109): "Session names", word for word.
- review (:112): "Spec review, round", word for word.
- check (:111): "Automatic checks", without its last sentence.
- research (:113): the Glossary's "Researcher" ("Answers a research question, in a memo with its sources"), reordered.

**Sourced, but drawn somewhere else (non-blocking, open question):**
- handover (:108). The words are v56 :9401 word for word, but v56 draws them on the "Start the next session" ask, not on the handover card.
- merge event (:114). Put together from the Glossary's "Branch" ("once merged, it joins the main line") and "Pull request (PR)" ("once merged, it is part of it").

**New, with no source in v56, library 72 or the card map. Blocking, as the brief rules:**
- **Failure card (:104).** "the work could not go on" is the card map's name for it (docs/design/cards/README.md:80). "so it waits for you to say what happens next" is new. Rendered on w-card-P_005_failure_4.
- **commit (:115).** "A change saved to the project's files." Rendered on every commit sheet, Model-Lab and Personal-Org included. The card map names it only "A commit" (:86).
- **decision (:116).** "Your answer to a card, as recorded: what you chose and what it changed." It is also wrong where it shows: ev-decision opens decisions/questions/scrub-proof-schedule.md, a ruling on a question, not an answer to a card.
- **answer (:117).** "Your answer to a question, as recorded." It can be reached through `kindWhat`. The ruling line (:118) is near the card map's "Your ruling is recorded" (:81); I count that as sourced.
- **other (:119).** "A record the AI team keeps in the project." It shows on every branch event (ev-branch-*: "BRANCH / A record the AI team keeps in the project."), where the Glossary's own "Branch" entry would serve.

**Not drawn (non-blocking).** hold (:120), missing card (:121) and the merge-by-hand fallback (:124) are not shown on their sheets. Those sheets show S-019's own words from src/lib/waiting.js:9-11 ("A held loop", "A merge to do by hand", "A card that went missing"). The longer endings ("a loop that stopped and waits…", "…its file is not there", "the gate cannot merge it") have no design source. They are unreachable now, but would block if drawn.

## The three stop choices left without consequence words
No new words are added: each falls back to the record's own words, so none blocks. Whether to use the glossary's words for re-scope and stop is an open question for the Chief of Staff.
- **confirm.** v56 PWANS :8648 has "Offered once; it is expected to find the same faults again.", which is the worked example's own, and library 72 has no general line for it. It shows the record's words: "one focused check by the stage's checker, round set to 2 (offered once)."
- **re-scope.** v56 :8649 has "Nothing in the traced cause argues for it.", also the example's own. Library 72 does have general words: the card map glossary's "On a stop card: closes the work in the pipeline… the rules don't define it further" (docs/design/cards/README.md:58), which library DecodedCard/README.md:10 adopts ("re-scope and drop as the glossary says").
- **stop.** v56 :8652 has "The widget work ends here.", the example's own. The glossary gives "Stop: Ends a project on a readiness card" (README.md:59).

## New blocking finding
**CheckList state words that contradict J2** (frozen spec S-020 J2, specs/S-020.md:706; AC56, the run's "word as GitHub gives it (J2)"; library CheckList, "Passed, Running, Failed"; one name per thing, round 9 answer 13).
- **Where.** `runRow` (tl-sheets.js:822-827), new in this commit.
- **What it does.**
  - Maps `timed_out` to "Timed out"; J2 says failed, "Failed".
  - Maps queued and pending to "Waiting"; J2 says "Queued".
  - Maps `action_required` to "Waiting for approval" and `skipped` to "Skipped"; J2 says other, with GitHub's own word.
- **Where the desk already has the words.** src/lib/states.js:46-55 holds J2's words.
- **Evidence.** With five sample runs injected, the sheet reads "Desk build Timed out · PR body Waiting · Owner signal Waiting for approval · Scrub Skipped" (ev-pr-*.png, report-vp-evpr.json).
- **Data note.** The Service-Desk data has no pull request events, so on real data the section shows "Its checks are not read yet." The brief's item 6 asks for those words, so I accept them.

## Item 15 (answer buttons): the Builder's claim is only partly true
- **True.** AskSheets is built nowhere in src/: nothing matches. The timeline's Needs you (tl-home.js:348-349) draws "Decide what's next" or "Answer" and "Show on timeline". These open the sheet; they are not answer buttons.
- **Not true.** Answer buttons are built: the core desk's Needs you draws them, with `answerLink` (src/public/sandbox.js:2660-2661, AC80) and the per-choice Copy (:3232-3245). Behind them is the pure link builder `answerPlan` and `newFileUrl` (src/lib/links.js:18 and :113, J3/J7's GitHub new-file page).
- **Consequence.** The ruling's condition ("if not built anywhere, add nothing") is not met as written. Wait sheets still carry only Open on GitHub.
- **Open question for the Chief of Staff.** Should this piece reuse `answerPlan`, or is AC21 left to M8? I do not fail it on design grounds alone.

## Non-blocking
- **Reader top line.** It shows "who" without "when" on handover, decision and research records. Their events carry `recorded_at`/`occurred_at` "not recorded", which is the undated record rows S-025 covers. The code is right (tl-sheets.js:376-379).
- **Codes shown in capitals.** Codes in `.kd` are capitalised by `text-transform: uppercase` (for example "QUESTION:P-005-DUE-TEST-2", "PR:212"; timeline.css:401), so the code is not shown as written. This was already so in round 1.
- **The handover line.** v56's words, but from another sheet; see the handover entry above.

## Checklist items that hold
- **Item 6, every project:** Model-Lab and Personal-Org sheets render.
- **Item 11, tap targets:** every close mark is 44×44 and the ? is 44×44.
- **Item 12, width:** no sideways scroll in any of the 164 views.
- **Item 15, closing:** Escape, the close mark and the scrim close every sheet. The reader closes with Escape and ‹ back.
- **Item 24, reduced motion:** with reduce set, the reader's animation is `none` and nothing else animates.
- **Fonts:** `--font-sans` throughout.
- **Item 11 of the builder's brief, the kind words:** "Check" and "Decision" read as asked.

## Files
- The captures and the harness are in /tmp/claude-0/s/314175813734/scratchpad/dr12b/shots/ and /tmp/claude-0/s/314175813734/scratchpad/dr12b/tools/.
- The code: /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/tl-sheets.js and /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/public/timeline.css.
