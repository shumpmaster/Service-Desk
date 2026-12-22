# Brief: Builder, piece 12, round 5, limited by the owner's answer (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 19 December 2026, from the owner's answer "One more tiny round (Recommended)" (card questions/P-005-piece12-stop-2.md). One fix only; touch nothing else.*

Continue on build/builder/S-020-sheets from c1fd9324 in /tmp/claude-0/s/314175813734/scratchpad/wt-builder12. Same identity and rules as round 4 (/tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-020-builder-sheets-4.md); `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-12e`, `Spec: S-020`, and an `Outcome:` trailer (AGENTS.md:74; round 4's commit lacked one). Push normally; never force. Do not read the reviews' files.

**The fault.** The single "Answer ↗" button a question gets when Needs you answers it with one button (src/lib/tl-sheets.js:795, drawn at :859 outside the choices list, in no `<li>`): when its copy fails, the button reads "Copy failed: select the text above" but no text appears, because the click handler looks for the hidden answer text only inside the button's `<li>` (src/public/timeline.js:434). Make a failed copy, from the button or its Copy, reveal that answer's text just above it, exactly as the choice rows do, at both widths, with a visible gap between the Answer and Copy buttons. Add a desk test for it (failed copy on a single-button question reveals the text).

Report: what changed; the three locked runs compared by name with c1fd9324; `npm --prefix src test`; build; cmp; surface_guard on 225de94f..HEAD.
