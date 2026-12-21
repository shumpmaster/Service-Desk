Verdict: FAIL
Outcome: The new sheets, the reader, the handover card, the session item and the Words sheet all render, close properly and fit both widths in both themes, but four things the owner would see block: grey words on the sheets fall below 4.5:1, home's new ? button covers part of a sentence at 360 px, the reader puts the wrong paragraph first on most handovers, and a stop card's choices show their code instead of plain words.

**In plain English.** I checked every view piece 12 adds, at 360 and 414 px wide, in light and dark, on the real Service-Desk, Model-Lab and Personal-Org-Operating-Model data. Everything opens, and each sheet closes with Escape, its close mark and a tap outside. Reduced motion stops the reader's slide. Nothing scrolls sideways and there are no page errors. Four problems block:
- **Grey words are too faint.** The small grey words on the sheets (the kind word, codes, dates) measure below 4.5:1. Because the sheet is see-through, it is worse where dark buttons sit underneath.
- **The ? button covers text.** At 360 px it sits on top of the line "This view cannot tell a stopped feed from a quiet one".
- **The reader leads with the wrong paragraph.** On most Service-Desk handovers it shows the "Written by…" line first, in large text, and pushes the real plain-English paragraph down into a section.
- **Stop cards show codes, not words.** Each choice reads as its code twice ("re-specify / re-specify") instead of plain words.

**Is the ? button new?** No. The frozen design draws its place: v56 puts it in home's capsule (docs/design/mockups/timeline-v56-craft.html:2795 and :8849-8850), and library Glossary/README.md:5 says it opens from "a ? in home's capsule". The built home has no capsule yet (no bell or More), so the ? sits alone at that corner. It does not block for being new; it blocks for covering text (B2).

## What I ran
- **Setup.** Playwright and Chromium against the checkout at 29dcbd5f, serving src/public on port 8771 (stopped after). I reused the dr10c harness copied to /tmp/claude-0/s/314175813734/scratchpad/dr12/tools/, with g-*.json read live from the repository copies. I added two scenarios to that harness:
  - `waits`: one sample of each waiting kind, injected as J4 entries with record text (stop, readiness, failure, gate, question, hold, merge, missing card, pull request, deploy).
  - `sesitem`: three session starts marked reconstructed. The real data has no placed session start, so none draws on the page.
- **Captures.** 34 views × 2 widths × 2 themes, in /tmp/claude-0/s/314175813734/scratchpad/dr12/shots/ (each sheet also scrolled to its foot, `*-foot.png`). The dumps (rendered text, sizes and weights, tap targets, page width) are in report-homewordsevclaude.json and report-vp-wmergewholdwgatewcardPfailurewquestionevclaudehandoverseslistwords.json.
- **Contrast.** I measured contrast from the pixels: text hidden, ground sampled behind each word, at both phone viewports and also at 2600 px tall.
- **Other checks.**
  - Escape, close mark and scrim on each kind of sheet: esc.cjs.
  - The ? button's box against the no-check line: q.cjs.
  - The session item and SessionList opened on it: ses.cjs.
- **Tests.** `node --test tests/desk/s020-sheets.test.mjs`: 22 of 22 pass. `cmp` of tl-sheets.js, tl-page.js and tl-home.js with their src/public/lib copies: identical. The added CSS uses tokens only (no hex or rgb in the added lines).
- I left the Reviewer's runs to the Reviewer (the locked runs, the full suite, the build, surface_guard, v3_checks).

## Blocking findings
**B1. Grey words under 4.5:1 on every new sheet** (Part A items 10 and 25; the brief's "every word 4.5:1 or better"; library RecordReader, "text 4.5:1 or better")
- **Where.** `.tl-sheet .kd` (timeline.css:400), `.tl-sheet .by` (:403), the new `.tl-sheet .code` (:420) and `.tl-sheet .kl` (:422) set `--text-2` on the glass `--surface-sheet` (#fafafda8 light) over `--scrim`.
- **Light, with plain page underneath.** The ground measures (237,238,242), giving 4.47:1. That is also the worked value from the tokens: sheet 66% over the scrim-dimmed ground gives about #eeeef1.
- **Light, worse grounds.**
  - Over the waiting card's dark buttons: "Merge conflict" 2.94, "P-005-merge-1" 2.92, "A merge to do by hand" 3.43, "Hold card" 3.51 (w-merge…-360-light, w-hold…-360-light).
  - On event sheets: "329" 3.53 and "Unknown · 18 Oct" 3.58 (ev-claude-360-light), "Handover · Chief of Staff" 4.28 (handover-360-light).
- **Dark.** "Merge conflict" and "P-005-merge-1" 4.12 (w-merge…-360-dark); "Process fault" (`.tl-omk.bad`) 4.42 (w-card…failure_4-414-dark).
- The CSS comment at timeline.css:415-418 claims 4.5:1 for text-2 on surface-sheet. That holds only for the opaque value.
- Dark event and reader views pass (4.84 or better), and the reader passes in light (4.84).

**B2. Home's ? covers the no-check line at 360 px** (Part A item 10: words hidden; frozen v56 puts the ? inside the capsule on the label's row, :8849-8850)
- **Where.** `a.tl-qbtn` (timeline.css:493, absolute, 44×44 at 300–344 × 12–56) sits over the line's first row of text (27–326 × 37–53).
- **What shows.** "quiet" is partly under a 38%-white button (zoomed crop: z-home-360-light.png). At 414 px it clears by 1 px.
- **How often.** The line shows whenever no outside check exists (tl-home.js:137), which is the normal state now.

**B3. The reader's opening paragraph is the wrong one on most handovers** (AC13, "RecordReader: its opening paragraph first"; library RecordReader/README.md, "The opening paragraph first, in larger text … its summary goes first and a grey line says so"; Part A item 19)
- **Cause.** `readRecord` (tl-sheets.js:257) looks only for `What this means for you|In plain words|The ask`. Service-Desk's main branch has 34 records headed `## What this means for the owner` and 14 headed `…for you`.
- **What shows.** On those 34 (handover part 48 among them) the "Written by the Chief of Staff (session_…). Follows part 47…" preamble is set at 19 px as the opening. The plain paragraph is demoted to a section (reader-ho-360-dark.png).
- **The grey line is missing too.** No "This record opens with no plain paragraph" line shows, because the preamble is taken as the opening rather than as a summary.

**B4. A decision card's choices read as their code twice** (AC53 PlainTitle, "the plain words first, the code after them in grey"; Part A item 19; v56 draws plain labels with the key beneath, PWANS at :8648-8656)
- **Cause.** For the queue-card form "- `re-specify` — …" (every real queue card), `choicesOf` (tl-sheets.js:464-467) sets label = key. The card then shows "re-specify" bold with "re-specify" in grey under it, and likewise for criteria-wrong, confirm and drop (w-card-P_005_stop_9-*.png; text dump in the report).
- **Open question.** Should the plain label come from the design's fixed words (v56 PWANS) or from a record? That is a spec question, but the drawn result fails PlainTitle either way.

## Non-blocking findings
- **N1. KindSheet's top lacks the kind's icon, and the six kinds lack the one line on what the kind is.** Event and wait sheets show only the word in small caps. References: library KindSheet/README.md, "Top: the kind's icon and word" and v44 "a line on what each kind is"; v56 :8807-8821 (gate, stop, readiness) and :9380 (question); AC57 names that one shape. Only hold, merge and missing card get a line (`.kl`).
- **N2. The reader's back link always returns to the project page.** It reads "‹ Service-Desk", never the sheet that opened it (library RecordReader, "‹ back … names where it came from … and returns there"). See readerNode's `back` in tl-page.js `overlayOf`.
- **N3. A dotted kind word on a wait sheet does not light its entry, and closing returns home.** It opens Words with nothing lit, and its close goes to `#/t/` rather than back to the sheet (library Glossary/README.md:5, "that entry is lit and scrolled to"; tl-sheets.js:530 and timeline.js `words:`).
- **N4. Pre-existing, from piece 10: the SessionList sheet's grey words in light** measure 4.39 to 4.47 ("No session here has ended", "None at work here…", seslist-360-light). This is the same cause as B1 but on a screen that existed before; file it as a follow-up.

## Checklist items that hold
- **Item 6, every project.** Sheets on Model-Lab and Personal-Org render (ml-ev-*, po-ev-*). The md-extremes fixture was not rendered: there is still no browser path for it.
- **Item 11, tap targets.** Every close is 44×44; ? 44×44; record rows have min-height 44.
- **Item 12, width.** Document width equals the viewport in all 136 captures, and no sheet scrolls sideways.
- **Item 13, colour alone.** Every colour has its word: "Can't be undone" and the marks are words.
- **Item 15, closing.** Escape, close mark and scrim each close every sheet. The reader has no visible scrim, since it covers the screen as RecordReader draws; Escape and ‹ back close it. Words returns to `#/t/`.
- **Item 24, reduced motion.** With reduce set, the reader's animation is `none`, and no other new element animates.
- **Item 25, dark theme.** Covered under B1.
- **Fonts.** Every font set is `var(--font-sans)`, which resolves to the system stack, as on the rest of the timeline.
- **The Words sheet.** Its entries and order match v56 B3 (:12019-12048) as drawn.
- **SessionList from a session start.** It opens with that session ringed in `--accent` and `aria-current`; the ring measures 3.05:1 on dark glass and 4.56:1 on light.

## Open questions
1. **Answer buttons.** Wait sheets carry no answer buttons, only Open on GitHub (KindSheet v51, "The answer buttons stay"; Part A item 17). Is answering a later piece (M8)? If not, this blocks.
2. **B1 and the frozen library.** The library's own glass sheet (66%) with `text-2` gives about 4.47:1 in light over plain ground. If the frozen v56 sheets carry the same pair, the owner may need to choose between the glass and the 4.5:1 rule. I have not picked a side; the build can meet 4.5:1 with an existing token such as `--text-2-on-field`, already used at timeline.css:432.
