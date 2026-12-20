Verdict: FAIL
Outcome: Most of the round-1 fixes now render correctly, but three things don't: the new mark on a fold sits alone on its own line, the bell tells the owner to "Open a project to count it" for the portfolio (opening a project never counts it), and the group's count is drawn heavier than the mockup.

**Summary.** Most of round 1 is fixed and shows on screen. The bell's dot is ink (finding 1). Projects the bell hasn't counted are now named, and the "Checking" line that never ended is gone (finding 2). Group names are weight 600 (finding 3). Long entries fade out instead of ending in "…" (finding 4). The count line greys while the page is read, and a device that can't keep the last look says so on load, before any tap (finding 6). Three things still fail:
- On a milestone heading, the new mark sits alone on a line above "MILESTONE 2.1" instead of beside it.
- The sheet says "Not counted yet: portfolio. Open a project to count it." No action counts the portfolio, so this is what the bell will usually say once every other project has been opened.
- The number in each group's heading ("11 new") is drawn at weight 900. The mockup draws it at 600.

**What I ran**
- Checkout: /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell, at 45c59398.
- Copies: `cmp` of src/lib vs src/public/lib for tl-bell, tl-page and tl-home shows all three byte-identical.
- Tests: `npm --prefix src test` with S018_CLONES set to the fixed snapshot gives 1857 tests, 1857 pass, 0 fail.
- Renders: I used a scratch copy of tests/desk/S-018/view.mjs (/tmp/claude-0/s/370755368728/scratchpad/dr-bell/tools2/view-x.mjs) with one hook added, so that chosen projects are not counted, a list is kept from an earlier visit, or a project has its own last look. The adapter in the repo counts every project, so it cannot draw these states.
- Generators: tools2/gen3.mjs (the fixture is the levels case plus the other three projects of four-projects) and tools2/gen4.mjs (the q033 waiting case, for ProjectLine).
- Capture: tools2/cap2.cjs, Playwright with Chromium, 360×740 and 414×896, light and dark. It runs the page's own fade toggle (timeline.js:660), records loaded fonts, and dumps text, computed styles and contrast.
- Output: screenshots and report.json in /tmp/claude-0/s/370755368728/scratchpad/dr-bell/shots2/ and /tmp/claude-0/s/370755368728/scratchpad/dr-bell/shots3/; HTML in dr-bell/out2/ and dr-bell/out3/.
- 24 states × 4 captures: no sideways overflow, no page errors, no text under 4.5:1.
- The 46fa7c9a baseline worktree was made and then removed without being used: it has no bell, so I compared against my round-1 captures in dr-bell/shots/head instead. My temp folder is emptied.

**Blocking findings**

**1. The fold's new mark sits on a line of its own (round 1 finding 5 not met; part B item 26, the NewMark library card: the dot sits "before the fourth number of each row").**
- Where: src/lib/tl-page.js:651 puts `newDotNode()` as the first child of `summary.hd`. That summary is a wrapping flex row (timeline.css:336), and `.lv` takes `flex-basis: 100%` (timeline.css:337).
- What shows: the 7 px dot sits alone at x 30, y 275, on a line of its own above "MILESTONE 2.1" (y ~292). The `align-self: center` at timeline.css:533 has no effect there.
- Evidence: dr-bell/shots2/folddot-{360,414}-{light,dark}.png and page-new-360-light.png. Same at both widths and both themes.
- The counts now agree: one fold mark plus ten row dots against "11 new since you looked".

**2. "Open a project to count it" is offered for the portfolio, which nothing can count (L-0094, "with how to count it"; item 4; item 19).**
- Where: src/public/timeline.js:378 always gives the portfolio `events: null`, so it is always in `uncounted`. tl-bell.js:303 then always adds the sentence.
- What shows: once every other project has been opened, the sheet reads "Not counted yet: portfolio. Open a project to count it." The label reads "… Not counted yet: portfolio".
- Evidence: shots2/pf-only-bell-*.png and kept-quiet-bell-*.png.
- In the live desk this is the normal quiet state, because the portfolio is always uncounted. The bare "Nothing new" sheet can never appear there.
- Where the portfolio is listed with other projects ("Not counted yet: Model-Lab, portfolio. Open a project to count it."), the words follow the example in the option the owner picked. That case alone is not a finding. One fix covers both: say the portfolio has no list for the bell to count, and keep "Open a project to count it" for projects that have a page.

**3. The group count is drawn at weight 900 (part B item 27: weights only 400, 500 and 600; v56 timeline-v56-craft.html:3597 sets `.bl-gh span b { font: inherit }`, which gives 600).**
- Where: tl-bell.js:332 wraps the count in `span > b`. timeline.css:541 styles only the direct `b`, so the count's `b` takes the default `bolder` and computes to 900.
- Evidence: "11" at 13px/900 in report.json, un-new-bell-360-light and 414-dark.
- This was already there in round 1 and I missed it then. It is part of the same unmerged piece.

**Checks that pass (evidence in dr-bell/shots2/report.json unless noted)**
- **Finding 1, the bell's dot.** `.tl-bdot` uses `var(--ink-dot)`: rgb(58,59,64) light, rgb(209,209,214) dark (timeline.css:527, 33, 61).
- **Finding 2, uncounted projects.**
  - States rendered: uncounted with something new, uncounted with nothing new, all uncounted, first open with some uncounted.
  - The label names them, e.g. "New since you last looked: 11. Not counted yet: Model-Lab, Personal-Org-Operating-Model, portfolio".
  - ProjectLine reads "not counted yet" (shots3/pline-un-414-dark.png).
  - No "Checking …" line appears for a list nothing reads.
  - The bare "Nothing new" heading shows only when every project is counted (all-quiet-bell).
- **A kept list's age.**
  - In the sheet: "Counted from the list kept from an earlier visit, as read at 9:00 am." (12.5px, 5.94:1 dark).
  - In the quiet line: "(last 2 Dec, 7:33 pm; counted from the list kept …)".
  - On ProjectLine: "counted from the list kept from an earlier visit, as read at 6:00 pm" (12px, 5.55:1 light, 4.86:1 dark; shots3/pline-kept-360-light.png).
- **A counted project this device has never marked.** "Nothing to compare yet in Model-Lab, Personal-Org-Operating-Model, portfolio: Mark as seen starts it there." Label: "Nothing new in the projects compared. Nothing to compare yet: …" (fresh0-only-bell). ProjectLine words are "nothing to compare yet" (tl-bell.js:264, read only; not rendered, since my waiting case's one waiting project was never in that state).
- **First open.**
  - The sheet keeps Mark as seen (first-un-bell).
  - After the tap, only Service-Desk gets a time. The label then reads "Nothing new in the projects counted. Not counted yet: Model-Lab, Personal-Org-Operating-Model, portfolio" (first-un-seen-*), so the projects not counted kept no time.
- **Finding 3, group names.** "Service-Desk" is now 15px/600 (was 900 in round 1; dr-bell/shots/head/report.json).
- **Finding 4, the fade.** Entries are cut at 40 px with the mask gradient, as v56's `.bl-cut` draws it (timeline.css:552-556). 11 of 11 long entries carry `.cut` at 360 px, and no ellipsis is drawn (shots2/kept-new-bell-360-light-full.png).
- **Finding 6.**
  - The count line greys while the page is read: 4.84:1 light, 7.33:1 dark.
  - A store that can't be written says so on load: "Mark as seen can't be kept on this device…" with no button (unw-bell; timeline.js:529-530).
- **Items 10, 12 and 25.** Every text is at 4.5:1 or better in both themes, at both widths, with no sideways overflow.
- **Tokens.** The new CSS uses only tokens. The mask uses `var(--text-1)` as an opaque stop.
- **Item 5.** The alerts line still reads "not recorded".
- **Item 20.** Times are in America/Chicago.

**Left as built, per the brief (no finding):** the lone bell until More in piece 14; the order of groups.

**Non-blocking findings**
- The sheet at #/t/bell still opens over an empty frame (the shell draws only banners and the sheet). This was round-1 point 6d and was not in the Builder's brief.
- The page renders in the system font stack, with no web font loaded. This is the same as before this change.

**Open question (for the Chief of Staff; I did not pick a reading)**
L-0094 says "never 'Nothing new' while any project is uncounted", and the Builder's brief adds "(label, sheet heading, ProjectLine)". The build has two things that conflict with a word-for-word reading:
- It uses qualified forms: the label "Nothing new in the projects counted. Not counted yet: portfolio" and the sheet heading "Nothing new in the projects counted".
- A counted project's ProjectLine reads "nothing new" while another project is uncounted (shots3, w-un-quiet-home).

I judged these to meet the ruling's purpose, since the uncounted projects are named in the same line and ProjectLine speaks only for its own project. Read word for word, they break it. Because the portfolio is always uncounted, a word-for-word reading would ban "Nothing new" on the bell for good. If that reading is wanted, it is a question for the owner.

Nothing in this report came from memory.
