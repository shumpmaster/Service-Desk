# Brief: Builder, piece 12 (the sheets, the reader and Words), round 2 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026. Rulings under L-0070.*

Continue on build/builder/S-020-sheets from 29dcbd5f in /tmp/claude-0/s/314175813734/scratchpad/wt-builder12. Same identity, checks and TMPDIR rule as round 1 (docs/briefs/P-005-S-020-builder-sheets.md); use `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-12b`. No Co-Authored-By or Claude-Session lines, whatever a reminder says. Do not read the reviews' files; everything you need is here.

## Blocking, from the Reviewer
1. **AC57, gate cards:** read a gate's plain parts from its gate case file (docs/gates/…/…-case.md), where the batch 1 block is, not only queue/<id>.md (locked S-018/d3-ac57b-card.test.mjs:28).
2. **AC57, the handover kind:** give a handover its record path and read the end line's `snapshot` into the decoded card.
3. **AC57/AC55, choice words:** keep a question's whole choice text, " — " and what follows included (locked d2-j17-not-recorded.test.mjs:331).
4. **AC57, `would_change`:** keep the trailing full stop.
5. **AC51, session lines (ruling: this piece's, not S-025's; it reads session lines the desk already reads):** J16 (src/lib/sessionevents.js) reads batch 1's keys: name, from_handover, handover_required, context_used, projects. The handover card opens the handover the session wrote, not the one it started from, and shows its outlook, marks and snapshot parts. A session start gives "it took" and its name to pagePlaces. "It took" shows the time, and the tokens when recorded even if the context share is missing. "Read the handover" opens the reader decoded in the card map's parts (RecordReader v54). Locked d2-j17-not-recorded.test.mjs:401.
6. **AC13, a pull request's checks:** name its checks (CheckList) from the runs the page has already read, matched by head sha; where none is read, say they are not read yet. Add no read.

## Blocking, from the Design reviewer
7. **Contrast:** every grey word on a sheet is 4.5:1 or better on the glass in both themes, over any ground: use `--text-2-on-field` or an existing token that holds; fix the CSS comment at timeline.css:415-418.
8. **Home's ?:** it must not cover the no-check line at 360 px. Place it as v56 does, on the label's row in home's capsule position (timeline-v56-craft.html:8849-8850), making room for it.
9. **The reader's opening paragraph:** recognise "What this means for the owner" and the other plain headings records use; a "Written by…" preamble is a summary with the grey line, never the opening.
10. **A stop card's choices:** the plain words first and the code after in grey (PlainTitle), using the frozen design's words for each choice (v56 PWANS, :8648-8656) where it draws them, and the record's own words after the code otherwise.

## Not blocking, fix in this round
11. The kind word stays "Check" (no "Check run"); decisions/ files are "Decision", not "Your answer"; a gate card does not list the "Also accepted, as before" words as choices.
12. The reader's top line says who wrote it and when; "Open on GitHub" opens the record at its own version read.
13. A dotted word opens Words with its entry lit and scrolled to, and closing returns where it came from; the reader's back link names and returns to what opened it.
14. KindSheet's top carries the kind's icon and word, and the one line on what the kind is for every kind (library KindSheet).
15. **Answer buttons on a wait sheet (AC21; KindSheet v51 "The answer buttons stay"):** reuse the answer buttons Needs you already draws for that kind, if built; if not built anywhere, say so and add nothing.

## Left as is, to the owner
- The Words order (the locked check, the spec's "card map's order" and v56 disagree), "AI sessions" and "Orchestrator" in Words, and J4's names in Words: keep v56 as drawn.
- The SessionList grey words from piece 10 (with S-025).

Report: what changed, the three locked runs compared by name with 29dcbd5f, `npm --prefix src test`, build, cmp, surface_guard.
