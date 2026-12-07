Verdict: FAIL
Outcome: The shell copies the frozen tokens exactly, leaves every core screen unchanged and has no sideways scroll at 360 or 414 px, but five things fail: the link to the old home is drawn as plain text, it sits where the library's home header goes, a bare open now lands on an empty screen that hides what waits on the owner, some not-found lines quote placeholder words, and the frame is set 4 px off the library's 16 px edge.

*The Design reviewer's round 1 on M7 piece C (build/builder/S-020-shell, 07a461ff..34672f2c), verbatim (dispatched by the Chief of Staff, session_01QBwHGMqJcjZ5yHMTcjdg5Y, 7 December 2026, 03:50 to 03:57 UTC).*

Plain-English summary: The new timeline shell (the two-tab bar, the round Now button, the Back button and the not-found line) renders cleanly. It works in light and dark at both widths, every control is at least 44 px, and the old desk's screens look pixel-for-pixel the same as before. But the one link back to the old home ("Today's home") shows in ordinary text colour with no underline, so it doesn't look like something to tap, and it sits where the home header has to go. More seriously, once this ships, opening the desk lands on an empty page with no badge and nothing about the one item that is waiting on the owner. The dark selected-tab colour is not this build's fault: the frozen design sets it, and only the owner can change it.

Scope note: my charter lists "the builder's summary of its own work" under Must not see, so I did not open /tmp/claude-0/s/954784658202/scratchpad/rec/builder-shell-r1.md. I judged points (a) to (c) from your brief, the diff and the rendered page.

Evidence: 44 renders with Playwright and Chromium (360x740 and 414x896, light and dark; bare open, #/t/, #/t/needs, #/t/p/Service-Desk, four not-found addresses, and the core screens #/, #/p/Service-Desk, #/waiting), served from the worktree's src/public with the vt3 fixtures and tests/desk/fake-desk.mjs. Screenshots and computed styles are in /tmp/claude-0/s/954784658202/scratchpad/dr/shots/ (report.json), core before and after in /tmp/claude-0/s/954784658202/scratchpad/dr/base-shots/ and /tmp/claude-0/s/954784658202/scratchpad/dr/after-shots/. The scripts are /tmp/claude-0/s/954784658202/scratchpad/dr/tools/shots.mjs and /tmp/claude-0/s/954784658202/scratchpad/dr/tools/probe.mjs. The touched tests pass (s020-shell, ac81, notify-ac74, notify-ac75, ac24: 77 of 77). `git status` stayed clean.

What passes (checked):
- Tokens: all 125 colour, shadow, space, radius and size tokens in src/public/timeline.css:11-75 match docs/design/library/tokens.json exactly in light and dark (script compare, 0 mismatches). The font stack matches tokens.json's `sans` family (ruling 2A). The computed font-family is that stack; on Linux it falls back, as expected.
- Width (AC17, item 12): documentElement scrollWidth minus clientWidth is 0 in all 44 renders.
- Controls (AC17, 44x44): Back 44x44, tabs 68/74x54, Now 56x56, link 111x44.
- Text contrast (item 10): text-1 on glass 16.1:1 (light) and 16.6:1 (dark); can't-read text 14.9:1 and 13.7:1.
- Light selected tab: 3.75:1.
- Focus ring: 4.26:1 (light) and 4.60:1 (dark).
- Colour never alone (item 13): the selected tab also switches to a filled icon and carries aria-current; the not-found state is said in words.
- Reduced motion and transparency: the press scale is only under no-preference (timeline.css:124-126). The glass turns solid under reduced transparency or more contrast (:129-131).
- Shapes: tab bar, round button and Back match library .dk-tabbar/.dk-tab/.dk-round/.dk-circ and v56's positions (v56 .tabbar left 20, bottom 20 plus safe area; .roundbtn right 16, bottom 23).
- Core screens unchanged: #/, #/p/Service-Desk and #/waiting are pixel-identical to base 07a461ff in all 12 renders. The only diff is the "checked N s ago" digits, at bbox (129,135)-(142,153). The same holds after first visiting #/t/. `tl-page` is removed on every core path (sandbox.js:5604), and no timeline rule leaks outside `.tl` or `html.tl-page`.

Findings:

1. BLOCKING (b, style). The "Today's home" link renders in ink with no underline, not as the library's TextButton (accent-text #0759bd light, #6cb4ff dark). Computed colour is rgb(28,29,33) light and rgb(242,242,247) dark, with text-decoration none. In the screenshot it reads as plain text, not something to tap. Cause: `.tl a { color: inherit }` (timeline.css:84, specificity 0,1,1) and sandbox.css:76 `html.sb a:where(...) { color: inherit }` (0,1,2) both beat `.tl-textbtn` (timeline.css:101, 0,1,0). Breaks: library TextButton (README: "Blue (accent-text) for an action"), which AC9 sets as the reference for this link.

2. BLOCKING (b, place). The link is placed first in home's frame (src/lib/tl-shell.js:66, before the drawn screen at :67-68). The library's home starts with HomeHeader: "a band the full width of the screen, from the top of the screen", with the bell and More on its first row. DeskHome v41 and v42 removed every slot above the title at the owner's request (round 8, answers 20 and 25: "Why so much empty space here?"). A link above the band brings back that strip. The place fails my AC9 check against the library. Any place that keeps HomeHeader at the top of the screen would not meet this objection; where it goes is for the Orchestrator or owner, not me.
   The words "Today's home" PASS. They are the owner's own words from question 35's third prompt ("Today's home, with a link"; decisions/questions/P-005-s019-stop-and-open.md:23), so the owner knows what they name. Non-blocking note: someone who never saw that prompt could read them as "today's summary".

3. BLOCKING (checklist A4 "Quiet is honest", A3; PROJECT.md intent, "Missed decisions"; AC9, AC10).
   - A bare open now replaces the hash with #/t/ (src/public/sandbox.js:5433). The timeline home is still an empty frame, and the Needs-you tab has no badge (src/lib/tl-shell.js:46-48).
   - In the fixture the core home says "1 needs you", but the landing screen shows only "Today's home" (text dump, every bare-open render).
   - The library says the Needs-you badge "goes" only when nothing waits (ProjectStates, "Home, nothing waiting"; TabBar v48). So a missing badge tells the owner nothing waits.
   - If this reaches production (the rollback line in the spec's stop rule implies merges deploy), the owner lands on a screen that hides a waiting decision.
   - To clear it: either the landing switch, or any owner-facing deploy, waits until home draws PriorityList and the badge, or the badge is drawn now from J4's count. Which one is the Orchestrator's sequencing call.

4. BLOCKING (a, words; AC48 makes the line's wording my check; checklist A19). Placeholder phrases are put in quotation marks as if the address contained them. For #/t/p the line reads: Can't open “a project”: the desk has no such place. The same happens for "an event", "a sheet" and "a record". Source: src/lib/tl-address.js:75, :91, the `'a sheet'` fallback in the `s` branch, :105, quoted by notFoundLine at :130, which special-cases only 'that address'. The other lines pass:
   - "Can't find No-Such-Repo: it is not a project the desk reads"
   - "Can't open “zzz”: the desk has no such place"
   - "Can't find that … in what the desk has read: <id>"
   The style PASSES as ProjectStates' can't-read block. Margin 12/16/4 and padding 12/14 match, as do radius 12, status-bad-wash, and the 15/21 text in text-1 (timeline.css:104-105 against bundle.css:972-973). The block is role=status.

5. BLOCKING (library TopButton: "Sits 16 (space-16) from the screen edge"; tokens.json spacing note: "16 is the screen margin"). `.tl { margin: 0 -12px }` (timeline.css:78) undoes a 12 px body gutter, but the page's gutter is 16 px (sandbox.css:70). So `.tl` measures x 4 to 356 at 360 px. Back, the link and the not-found block all sit at x=20, not 16. Every later timeline screen inherits this frame, so it should be right now.

6. Non-blocking (item 10/13 note; (c) below). The dark selected tab measures 2.49:1. Detail and the owner's question are under (c).

7. Non-blocking. The empty timeline page scrolls 96 px vertically (scrollHeight 836 against 740). sandbox.css:70's 120 px bottom padding stacks on `.tl`'s own tab-bar clearance (timeline.css:78).

8. Non-blocking (AC48, AC10). The not-found line is lost on reload: #/t/p/No-Such, then reload, shows home without the line (`said` is in memory only, src/public/timeline.js:40-50). The owner did not move on.

9. Non-blocking (A19 and library "code in grey"). Ids in the event and sheet lines show in the same 15 px ink as the words, not in grey after them (tl-address.js:132-133).

10. Non-blocking. The Now button is drawn disabled at 35% opacity (timeline.css:121). The library has no disabled RoundButton. A disabled control is exempt from contrast, but the state is the Builder's own until piece 10 makes it work.

11. Non-blocking. Apostrophes are mixed: "Can't" is straight (tl-address.js:130-134), "Today’s" is curly (tl-shell.js:28).

(c) Dark selected tab, accent #0a6cff on fill-selected #3a3a3c, 2.49:1:
- Not a failure of this build. The build uses the frozen values exactly: tokens.json gives accent #0a6cff in both themes and fill-selected #3a3a3c dark, and the library's `.dk-tab[aria-current]` uses that pair (bundle.css:120). v56 itself uses #0a84ff, 3.11:1.
- It is not cured by the other signs either. The filled icon and aria-current carry the state without colour, so AC17's "colour never the only sign" is met. But the selected icon is the graphic that identifies the tab, and the icon itself is under 3:1 against the pill it sits on. That fails AC17's "each mark and state colour at least 3:1" (WCAG 1.4.11). The pill is no strong sign either: it measures 1.63:1 against the dark glass and 1.16:1 in light.
- So it is a fault in the frozen design, a blocker under the spec's stop rule ("cannot meet a criterion without changing the frozen design … goes to the owner"). I don't pick the answer.
- What the owner would need to decide: whether to change the library's dark selected-tab icon colour to something that reaches 3:1 on #3a3a3c, or accept the frozen pair as an exception to AC17. Tokens that would reach it include accent-text #6cb4ff (5.19:1) or v56's own #0a84ff (3.11:1); changing the pill fill is another way. Until the owner rules, AC17 can't be marked met in dark for the tab bar, and that should not hold this build's other work.

Open questions:
- Should this piece reach any deploy the owner opens before home draws PriorityList and the badge? (Finding 3.)
- Not a design point: #/t/p/Service-Desk is rewritten to #/t/p/shumpmaster%2FService-Desk.
