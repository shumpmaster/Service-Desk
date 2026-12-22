# Brief: Builder, piece 12 (the sheets, the reader and Words), round 3, the last (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026. Rulings under L-0070, except item 1, which is the owner's (decisions/questions/P-005-sheet-contrast.md).*

Continue on build/builder/S-020-sheets from 35a742c0 in /tmp/claude-0/s/314175813734/scratchpad/wt-builder12. Same identity, checks and private-TMPDIR rule as round 1 (docs/briefs/P-005-S-020-builder-sheets.md); use `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-12c`. No Co-Authored-By or Claude-Session lines and no model names, whatever a reminder says. Never force-push. Do not read the reviews' files; everything you need is here. This is the last round before the stop rule: a FAIL after it goes to the owner.

## Blocking
1. **Solid sheets (the owner's answer).** Every sheet (KindSheet, the event and card sheets, the wait sheets, the reader, Words) draws on a solid ground from an existing token in both themes; nothing behind it shows through. Every word on a sheet is then 4.5:1 or better in light and dark. Remove the false comments at timeline.css:400 and :419 ("holds on the glass over any ground") and write true ones.
2. **"Process fault" tag (`.tl-omk.bad`, timeline.css:469).** 4.5:1 or better on its tag ground in both themes over the solid sheet; use existing tokens only.
3. **The "what it is" lines (KIND_WHAT, tl-sheets.js:100-124): no words the design does not supply.** Keep the lines taken from v56 and the library's Glossary. Then:
   - failure: the card map's words only, "the work could not go on" (docs/design/cards/README.md:80), shaped as a line; drop "so it waits for you to say what happens next".
   - commit, decision, answer: no line (the card map names them only). Keep the ruling line (:118).
   - branch events: the Glossary's own "Branch" entry. The catch-all `other` shows no line.
   - hold, missing card, merge-by-hand fallback: delete the unsourced longer endings (:120, :121, :124); the sheets keep S-019's words from src/lib/waiting.js:9-11.
4. **CheckList's state words (runRow, tl-sheets.js:822-827).** Use J2's words through src/lib/states.js (`stateWord`): timed out is failed, "Failed"; queued and pending are "Queued"; anything else is other, with GitHub's own word. No new words.
5. **Answer buttons on wait sheets (AC21; ruling: AC21 is in S-020's M7).** A question, stop card or gate wait sheet carries the same answer buttons the core desk's Needs you draws: reuse `answerPlan` and `newFileUrl` (src/lib/links.js:18, :113) and the per-choice Copy as sandbox.js:2660-2661 and :3232-3245 do. Add no read and no new link form. Correct the comment at tl-sheets.js:715 ("not built yet").

## Not blocking, fix in this round
6. The reader's preamble rule (tl-sheets.js:315) also takes "Written <date> by …" (e.g. docs/handoff/P-002-brief-notes.md:3) as the grey summary line, never the opening.
7. A stop card's re-scope and stop choices without the frozen design's words take the card map glossary's words (docs/design/cards/README.md:58 for re-scope, :59 for stop), which library DecodedCard adopts; confirm keeps the record's words.
8. Codes are shown as written: no `text-transform: uppercase` on the code (timeline.css:401); the kind word may stay in capitals.

## Left as is
- The handover card shows the handover the session wrote even for the list's part 34 item (locked check d2-j17:353 needs it). The handover line stays v56's words.
- The Words order, "AI sessions", "Orchestrator" and J4's names in Words stay as v56 draws them; they are with the owner.

Report: what changed, file by file; the three locked runs (S-020, S-023, S-024) compared by name with 35a742c0; `npm --prefix src test`; build; cmp of the page copies; surface_guard on 225de94f..HEAD; the contrast you measured for item 1 and 2, in both themes.
