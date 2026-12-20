Verdict: PASS
Outcome: Every timeline screen draws without errors or sideways scroll at 360 and 414 px, light and dark. Readable words now meet 4.5:1 where the base failed, and the two low readings the branch calls artifacts are artifacts. Focus now returns after a cut, after "Show everything" and after Earlier (at the base it fell to the page's body). The restored paragraph spacing comes from timeline.css and matches v56 to within 2 px. The new words say what the records hold. Nothing blocks; there are four follow-ups.

In plain English: I opened the base (0786129a) and the head (88cc13f4) in Chromium on the page's real CSS (style.css, sandbox.css and timeline.css on `html.sb.tl-page`). Both drew the same Service-Desk records, which I read through the real desk code from the clone. Two more projects drew from made-up records: Model-Lab, and the operating model with no plan. I compared the two sides screen by screen. The head fixes what it claims to fix in what renders, and breaks nothing I could find. Four small points remain, listed below as non-blocking.

**What I ran** (all output under /tmp/claude-0/s/370755368728/scratchpad/sweep/design-r1/; I edited nothing in any repository)
- **Base worktree:** /tmp/claude-0/s/370755368728/scratchpad/dr-sweep-base at 0786129a, with `npm ci`. It is now removed.
- **Records:** tools/world.mjs, adapted from the sweep's look generator. It runs each side's own createDesk, api handle and deskWorld over a fake GitHub served from clones/Service-Desk, giving worlds/head.json and worlds/base.json (6172 events, 19 levels, read whole). worlds/w7-*.json hold round 7's three-project made-up world; the operating model's commits carry an Agent-Session trailer.
- **Screens:** tools/crawl.cjs with tools/look.html draws the worktree's own timeline.js. It covers 29 screens at 360×740 and 414×896, light and dark, at the top and one screen down. The screens are home, Needs you, the page, the filter, the lanes at the panel's rim, the phase menu, the bell by address and from the page, Ahead with order and ask, About, milestone sheets M7 and M4, a gate, three wait cards, merge, review, the checks list, the reader, sessions, handover, More and Words. For each shot it saves the screenshot, a glyph-free "ground" shot, the rendered text, each text's colour, size and weight, and each `<p>`'s margins. Shots are in head/ and base/, svg/{head,base}/ (rerun with SVG text cleared) and w7/{head,base}-*/.
- **Contrast:** tools/contrast.py measures each word against the pixels under it. It only counts text that is the topmost element on screen. Doubtful readings were cropped (crops/) and looked at.
- **Others:** tools/focus.cjs presses Enter on the controls. tools/probe.cjs reads computed values (the ask box's edge, the phase pill).
- **Results:** no page errors and 0 px sideways scroll on every head shot (head/summary.txt and w7 summary.txt). The 8 errors in head/crawl.log are all "no key": I found no key control to open, so I checked Words only.

**Findings against the brief**
1. **Contrast (pack item 10, item 25): passes.**
   - Base light `--text-2` #6b6d71 measured 4.08–4.47 (chips, codes, "No estimate yet", "What it is: not recorded"). Head takes `--text-2-on-field` (timeline.css:50) and none of these fall under 4.5.
   - Home's dark card name went from 3.65 at base to 14.28 at head (timeline.css:216).
   - The dark sheet's kind line went from 5.94 to 7.11 (timeline.css:450).
   - The ask box's edge (timeline.css:771) went from 1.47 to 3.96 in light and from 2.26 to 5.22 in dark.
   - "Decide what's next" reads 18.82:1 in clear view (svg/head/page-360-dark-0). It reads 1.44 only while it sits in the band's 16 px `::after` fade (svg/head/page-360-dark-1; crops/decide.png). That is a passing moment under the sticky header, not how the text is drawn: an artifact.
   - "where merged work lands" reads 4.93 in dark and 6.53 in light when fully in the panel (svg/head/lanes-360-dark-0.png). A lower reading comes only when part of it is clipped at the panel's rim: an artifact.
   - Every other low reading was text under the tab bar's glass, a sheet's rim or the band. I cropped each one.
2. **Spacing.** Every `<p>` margin that changed between base and head comes from timeline.css, not style.css:
   - `.tl-blsince` 0 0 4, `.tl-blquiet` and `.tl-blnot` 10 0 0;
   - `.tl-ah-p` 6 0 0, `.tl-ah-phh p` 2 0 0, `.tl-ah-foot` 10 0 0, `.tl-ah-gl` 8 0 0;
   - `.tl-fpanel p` 0 4, `.tl-nocheck` 4 0 0, `.tl-prl-sum`, `.tl-pline`.

   These match v56: `.bl-since`, `.bl-quiet`, the gap under `.ah-k`, and the `.ah-phh p` gap. Core screens drop `tl-page` (sandbox.js:5609), so the reset still holds there (sandbox.css:78).
3. **Words (AC55, AC56):**
   - The rendered text shows the new words: "Your answer brings: not recorded" on each waiting row; Earlier's "…, 6 new since you looked"; "Nothing open matches …", first in the list, saying "earlier than the list shows" or "folded milestones" as the case is; "When a plan is on record, its phases and gates show here."; "Reached · 22 Nov" with "No estimate yet" kept on the card.
   - "Checking Checking", "No plan yet", "Mockup only", "Other kinds of ask" and any search control appear on no screen.
   - Home now names Build, as the page does; base said Discovery (L-0097).
   - I matched every rendered line of 14 or more characters against v56 and v57. The only matches are the design's own words, the glossary, or Service-Desk's real records (words-in-mockups.txt).
4. **Focus** (`focus.cjs`, Enter key):
   - After a cut or the × ("Show everything"), focus goes to `summary.tl-fbtn`.
   - After Earlier, it stays on `[data-earlier]`.
   - At the base, all three dropped it to BODY.
5. **Kept as is:** at 360 px the phase pill shows "3" with aria-label "Phase 3, Build: go to a phase"; at 414 px it shows "3 Build". No web font is loaded, so the captures fall back to the system font (Inter or DejaVu on this Linux).

**Non-blocking follow-ups**
- **Tokens only.** Two new rules use raw colours, not tokens: timeline.css:216 (the dark sheen, `rgba(255,255,255,.09)…`) and timeline.css:450 (`#a7a7ad`). Both are v56's own values (v56 `--mc-sheen` and `--text-2` in its map), and the file already does the same at :246 and in the light sheen. No pack item or ruling breaks, but the brief's "Tokens only" does in its letter.
- **Plain words (pack item 19), tl-page.js:913–916 and :658.** The sessions sheet says "No session's own lines place it in Service-Desk, so none is listed here", yet 74 sessions' lines are read from Service-Desk (their `projects` reads "not recorded"). "a session of the scheduler" also joins "session" to the glossary's "automatic process". It is true to the records but hard to read.
- **Spacing within 2 px of v56:** `.tl-blnot` has 10 px above it where v56 `.bl-not` has 8. Between `.tl-ah-p` lines it is 6 where v56 is 8.
- **Already at the base:** "Waits on you here 3" reads 3.61 where the open filter panel's edge crosses it, at 360 dark.

**Open questions:** none.
