Verdict: FAIL
Outcome: The page draws as the frozen design asks in most places, but in a real browser opening a folded milestone shows it empty and "Earlier" does nothing, Escape doesn't close the sessions sheet, and some new grey text is below 4.5:1, including every live project page's "Checking <project>…".

**In plain English.** I drew a project's page at 360 and 414 px wide, in light and dark. I used the real recent history of Service-Desk, Model-Lab and Personal-Org-Operating-Model, read by the desk's own event reader at this checkout. A lot holds up:
- Every phase is drawn with its milestones folded, and the fold holding the newest event starts open.
- A milestone's own id shows in grey after its name, and a standard milestone's id is hidden.
- Now reads "Now · as of <time>".
- The blue pointer stays fixed at the middle of the screen and the row it marks gets the light wash.
- At work now, its sheet of sessions, "Checking <project>…" and the can't-read block all draw.
- Nothing scrolls sideways, the page throws no errors, only tokens are used, and home looks exactly as it did before.

Four things block:
1. In the browser, opening a folded milestone shows an empty fold, and tapping "Earlier: … more events" does nothing. The code that redraws the page fails on every tap and hides the error.
2. Escape does not close the sessions sheet.
3. Two new grey lines, the earlier line and the rolled-up line, are 4.29:1 in light.
4. When a project is being read, the whole list is faded to 55%. That drops "Checking <project>…", Now and Ahead to between 2.1:1 and 3.6:1. At this commit every live project page is in this state.

Now is also drawn as a tinted block, which the library retired from a project's page.

**What I ran**
- **Renders.** Playwright with Chromium, deviceScaleFactor 1, at 360x740 and 414x896, light and dark. This is the real `createTimeline().view()` path from `src/public/timeline.js`, on style.css, sandbox.css and timeline.css.
  - Each project's page data (`world.pages`) is the output of `readTimeline` at 2a2109ac over that repository's origin/main: the last 200, 150 and 69 first-parent commits, its plans, specs and session lines.
  - Service-Desk: 487 events, 82 sessions, 15 level rows.
- **Scenarios.** 15, each at both widths and both themes, 60 captures in all:
  - Service-Desk with one waiting question;
  - every fold opened;
  - "Earlier" tapped;
  - the centre line at three scroll depths;
  - both pill menus;
  - At work with two runs at work;
  - the sessions sheet, with runs and quiet;
  - Model-Lab (no plan) and its phase menu;
  - Personal-Org-Operating-Model;
  - Checking (`world.pages` exactly as deskWorld makes it);
  - can't read;
  - home.
- **Also checked:** reduced motion, and Escape on the sheet.
- **Home before and after.** I rendered home at 69f0fa21 (git archive) and at 2a2109ac in 3 scenarios, light and dark. The screenshot and text hashes are identical.
- **Where the evidence is:**
  - Harness and data: /tmp/claude-0/s/314175813734/scratchpad/dr10/tools/
  - Screenshots and report.json (text, computed styles, scrollWidth, contrast per text node, errors): /tmp/claude-0/s/314175813734/scratchpad/dr10/shots/
- **Tests:**
  - `node --test tests/desk/s020-page.test.mjs tests/desk/s023-reads.test.mjs`: 22 of 22 pass.
  - `npm --prefix src test`: 1746 of 1746 pass.
  - `cmp` of src/lib and src/public/lib for tl-page, tl-home, tl-waiting, scheduler, events, eventreader and eventnumbers: all identical.
  - `git status` in wt-review is clean. I wrote nothing in any checkout.
- **Fonts.** The computed family is the system stack (P-005-freeze), so I judged sizes, weights and colours from computed styles.

**Blocking findings**
1. **Opening a fold and loading earlier pages are broken in the browser.** This fails AC11, TopPills ("folded unless opened") and LevelRails ("Nothing moves"), and through them part A item 1.
   - The cause is `src/public/timeline.js:235`: `old.replaceWith(domOf(api.view(location.hash, lastWorld).node))`. `view()` already returns a DOM node (`:340`, `node: domOf(tree)`), so `domOf` throws "Cannot convert undefined or null to object". The `catch` at `:236-238` hides it.
   - A folded row draws no children (`src/lib/tl-page.js:475`), so a tapped milestone opens empty. Measured: `2.1:open:0` children.
   - "Earlier: 180 more events, 13 Nov to 6 Dec" draws the same 74 rows before and after the tap. The scroll-up load (`:300-309`) uses the same path.
   - The rows show only when the next periodic redraw comes.
   - The tests read the model, not the DOM, so they don't catch this. I confirmed it with a copy of timeline.js outside the repository that logs the swallowed error.
2. **Escape doesn't close SessionList.** This fails item 15 and SessionList ("close mark, scrim and Escape close it").
   - `#/t/p/<repo>/s/sessions/<id>` plus Escape leaves the hash and the sheet unchanged.
   - sandbox.js's Escape handler (`:5691-5697`) acts only on `nav.route.sheet`, which is null for timeline addresses (`:4792`). tl-page and timeline.js add no handler of their own.
   - The close mark (44x44) and the scrim do close it.
3. **Contrast of new grey text on `--fill`.** This fails item 10, light theme.
   - `.tl-earlier` (`timeline.css`, the `html.tl-page .tl .tl-earlier` rule) and `.tl-rolled > summary` use `--text-2` #6b6d71 on `--fill` #eae9ee: 4.29:1.
   - The library's `--text-2-on-field` token exists for words on a field.
   - Dark passes.
4. **The Checking state fades text below 4.5:1.** This fails item 10, and ProjectStates ("Text 4.5:1 or better").
   - The rule is `.tl-pp.reading .tl-list { opacity: .55; }`.
   - Measured at 360 light: "Now · as of 10:04 am" 2.39:1, "Checking for anything newer…" 2.27:1, "Checking Service-Desk…" in At work 2.28:1, "Ahead" and its line 2.14:1.
   - Dark: 2.49 to 3.35:1.
   - The mockup's being-read state greys only the icons and tags to .55 and sets text to `--text-2` (timeline-v56-craft.html:3191-3192).
   - deskWorld gives every page `events: null` (`timeline.js:129`, `:153`), so on the live desk at this commit every project page shows this state.
5. **Now is drawn as a NowBlock.** This fails item 1 against P-005-freeze, library 72.
   - `.tl-now` is a filled `--now-block` box in `--now-text`.
   - NowBlock's README says "v36: retired from a project's page".
   - ProjectStates and the mockup end the list with a hairline line instead: blue dot, "Now · <time>" in blue, then "Nothing newer. Read 1 min ago." (timeline-v56-craft.html:3183-3185, :10080).

**What holds (evidence in report.json)**
- **Folds.** Milestones are folded, and the one holding the newest event (3.2, M7) starts open. Every fold opens natively, but empty (finding 1).
- **"Open folds".** This is the checks adapter's tap (tests/desk/S-018/view.mjs:163). The design draws no such control, and the page adds none.
- **Earlier line.** One line before the list, for example "Earlier: 109 more events, 1 to 12 Nov" on Model-Lab. It reads "Earlier this month" only when the project is quiet and every hidden event falls in the current month (`tl-page.js:388`).
- **Milestone names.** For example "The records can carry the timeline M6", with the code at 13/400 `--text-2`. Standard milestones show their plain name and no id (PlainTitle).
- **Levels.** PHASE 22/700, MILESTONE 17/600, labels 11/600 caps, event titles 15, details 13, numbers 12, all as LevelRails and the tokens ramp say.
- **Now.** "Now · as of 10:04 am", with "Nothing newer · read just now", "Checking for anything newer…" or "Can't read".
- **Centre line.** The pointer is `position: fixed` at x=4, y=innerHeight/2 (370 and 448), in `--accent-select`, at every scroll depth. The row it crosses gets `--accent-tint`; the transition is 0s under reduced motion.
- **At work now.** The green moving dot (still under reduced motion), "Deploy to production · waiting since 9:40 am" and "Orchestrator · in progress since 10:01 am".
- **Unread runs.** At work reads "Checking Service-Desk…", never "no AI session here".
- **Can't read.** "The pipeline: unknown while the desk can't read Service-Desk".
- **Sessions sheet.** Head, "None at work here now · newest first · as of 10:04 am", The pipeline, Handover needed, a 44x44 close mark and a scrim.
- **Checking.** "Checking Service-Desk…" above the list, and nothing drawn as quiet or "nothing waiting" (item 4).
- **Ahead.** The small-caps divider with its dotted rule.
- **Other items:**
  - Item 12: scrollWidth equals the viewport in all 60 captures.
  - 0 page errors.
  - Items 13 and 14: no new colour meanings, no vermilion.
  - Item 20: times are Chicago.
  - Item 24: reduced motion is respected.
- **Tokens only.** Every colour in the new CSS is a `var(--…)`, and all 42 tokens are defined. There are no raw hex or rgb values.

**Not blocking (fix or confirm)**
- **Pill height.** TopPills v34 says 38 high, but the computed height is 44: `min-height: var(--size-hit)` overrides `height: 38px`.
- **Narrow screens.** At 360 the project pill cuts "Service-D…" while the phase pill keeps "No phases yet" and its ring. TopPills v45 (below 370, the phase pill shows ring and number alone) and ProjectStates ("No phases", never cut) aren't applied.
- **Phase pill and list disagree.** The phase pill reads "No phases yet" while the list draws four phases. The pill takes home's phase (`timeline.js` pageOf, `phase: hp.phase`), which is null unless the model is v3. Worth confirming on the live desk.
- **Ahead's line is shortened.** It drops "No rough finish is estimated yet; when your Chief of Staff makes one, it is an expectation, never a deadline" (AheadSection).
- **Off-ramp weights.** `.tl-state`, `.tl-mark` and `.tl-flag` are weight 500. The tokens ramp is 400, 600 and 700; the library's own bundle.css uses 500 in places too.

**Open questions (for the Reviewer or the Chief of Staff, not findings)**
1. **"No AI session here" when sessions are open.** With real Service-Desk records, 7 session lines hold a start and no end, but none is placed in the project: 0 starts are reconstructed, and no session names its projects. So the page reads "At work now · no AI session here" and "No AI session has worked here in the records read".
   - AC49 names "session lines on the main branch [that] hold a start and no end" with no placement condition. The build requires AC51's placement (`tl-page.js:302-303`).
   - My read uses first-parent commits only, so the desk's own read may place more. Which reading governs? If it's AC49, item 5 is at stake.
2. **No list on the live desk yet.** On the live desk no project page can show its list until the reads fill `world.pages`. Is that intended for this round?
