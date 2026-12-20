Verdict: PASS
Outcome: After the merge, the map card shows piece 14's summary line in the card's top row at the same height, hairline and type as round 3, and drops the line cleanly while a project is being read or can't be read; the open panel and focus still behave, and nothing blocks.

**In plain English:** once a project has been read, the card's first row is piece 14's line, for example "Build · 1 thing waits on you" with a chevron that opens About. It is 36 px tall, with the same thin rule under it as round 3, and the filter button sits 8 px below that rule. While the desk is still reading the project, or can't read it, the card shows no line. The block above the list says "Checking Service-Desk…" or "Can't read since 12:02 pm" once, and the filter button moves up to the top of the map frame. I drove the real desk code minute by minute, including a first open where the desk's own read was held back for 4–5 minutes. The line never said "nothing waits on you" before that read came back, and it never appeared twice. The filter panel still opens cleanly over the card's bottom edge. Tapping or pressing "Show all" when nothing is hidden now leaves the focus on "Show all".

## What I ran
All output is in /tmp/claude-0/s/370755368728/scratchpad/dr-map/r4/. The checkout at 1da5f394 is untouched (`git status` clean). I made no base worktree, because my part of the brief needs none; I compared against my round 3 numbers instead. I emptied the TMPDIRs (r4/tmp) after each run finished.

- **Fixture pages:** tools/gen6.mjs is round 3's gen4 plus these states: pl-cant-panel, pl-cant-fold, pl-cant-off, pl-quiet, pl-quiet-panel, pl-unfin (`unfinished: true`), om-cant, om-cant-panel and ml-cant.
- **Shots:** tools/cap4.cjs is cap.cjs plus top-row measures. It ran at 360×740 and 414×896, light and dark:
  - 17 closed-panel states at scroll 0;
  - 12 panel-open states at scrolls 0, 400 and 2000.
  - Result: sideways scroll 0, 0 page errors and 0 texts in the band below 4.5:1 across all of them.
- **Real desk:** tools/realdesk.mjs uses the real desk code (`createDesk`, `deskWorld`, `pageOf`, `pageNode`) with a fake clock and a mocked desk function. Seven variants:
  - `held`: the desk's own read held back until 4:30;
  - `heldpage`: the page's reads held to 3:30 and the desk's read to 5:30;
  - `pollfail`: the desk's read fails from the start;
  - `brfail`: only the page's branches fail, from the start;
  - `brlater`: the page's branches fail from minute 3;
  - `polllater`: the desk's read fails from minute 3;
  - `ok`: nothing held or failing.

  I rendered six of those minutes' HTML in Chromium (shots-real/).
- **Focus:** tools/focus4.cjs is round 3's focus.cjs, using the page's real redraw, plus a "Show all" tap and Enter with nothing hidden. It ran at 360 and 414, light and dark.
- **Edge cases:** tools/nomm.mjs checks when the card is drawn.
- **Tests:**
  - `node --test` on s020-map, s020-map-2, s020-map-3, s020-map-4 and s020-ahead: 51 pass, 0 fail.
  - `cmp` of tl-map.js, tl-page.js and tl-ahead.js in src/lib against src/public/lib: identical.

## Findings

**1. The top row with piece 14's line, at 360 and 414, light and dark (holds).**
- **Code:** the card draws `summaryNode(m)` only when `summaryShown(m)` (src/lib/tl-map.js:362 and :534). The card's CSS is at src/public/timeline.css:537. It wins over piece 14's general `a.tl-sum` rule (:637) because it is more specific.
- **Measured** (report-pl-page.json, every width and theme):
  - the line is 36 px tall at 12 px from the card's top;
  - `600 14px/18px`, ink (rgb(28,29,33) light, rgb(242,242,247) dark);
  - padding `0 2px 8px`, margin `0 0 4px`;
  - the rule under it is `1px solid` `--map-card-edge` (rgba(60,60,67,.14) light, rgba(255,255,255,.12) dark).
- **Same as round 3:** these are the values `.tl-psl` had. The only addition is piece 14's 12 px chevron at the right (318–330 px at 360; 372–384 at 414).
- **Filter button with the line:** it sits 56 px from the card's top (:573), 8 px under the rule, and the map frame starts at 52. This holds in all line states: pl-page, pl-quiet, pl-sel, pl-off, pl-none, om-page, ml-page and ex-page.
- **Filter button without the line** (`.tl-mc.noline .tl-mf`, :576): it sits 16 px from the card's top, level with the frame's top. A lane name still steps left of a wide button: in pl-cant-off, "3.2.1 Build the bell th…" sits clear of "1 branch hidden".
- **Visual check:** r4/montage-top.png.
- **Words:** the line reads "Build · 1 thing waits on you", "Discovery · nothing waits on you" (Model-Lab, the same phase as the page's phase pill, L-0097) and "Nothing waits on you" (the operating model, which has no plan). It fits on one line at 360 in every fixture.

**2. The card while checking and can't read (holds).**
- **Checking, on the real desk:** in `held`, `heldpage`, `pollfail` and `brfail`, before any list was read, every minute drew `tl-mc noline reading`: the grey stand-in map, no line, and "Checking Service-Desk…" said once under the band (shots-real/held-m2-*).
- **Can't read:** `polllater` from minute 3, `brlater` from minute 7 and `brfail` from minute 2 drew `tl-mc noline`. The block said "Can't read since 12:02 pm" (or 12:04 pm), or plain "Can't read" for `brfail`, which never read the list whole. The card showed no time of its own, so no second time can disagree (shots-real/polllater-m5-*).
- **Before the desk's first read:** no minute of any variant drew "nothing waits on you" before the desk's read came back. The script checked this as `nothingBeforeRead`, and it was false everywhere. The line first appears at `held` minute 5, the first minute after the held read came back at 4:30.
- **The fixture case in brief item 2:** `read` with ok and failed null and no `unfinished` (pl-checking) draws "Build · 1 thing waits on you". The real page always sets `unfinished` there: `pageOf` in src/public/timeline.js:436 sets `unfinished: hp.state === 'checking'`, and `homeModel` gives 'checking' while `ok` is null. So the fixture state never reaches the screen.
- **Never twice, never missing:** in every shot and every real minute there is 0 or 1 `a.tl-sum`. tools/nomm.mjs shows that `m.mm` is set even for a project with no events, so the page's own slot for the line (tl-page.js:884) is never used on a project page. Where `summaryShown` is true, the card always draws the line.
- **Folded card:** with the line, the line stays 36 px; while can't read, it is `folded noline` with only the fold row.

**3. The open panel over the card's edge (clean).**
- **States checked:** 12 panel-open states × 2 widths × 2 themes × 3 scrolls = 144 shots. The new ones are pl-cant-panel, om-cant-panel and pl-quiet-panel.
- **Probe:** round 3's foot3.py found 0 of 144 shots with a band strip over the panel.
- **Panel top:**
  - with the line, it starts at 210 px;
  - with no line, it starts at 170 px, because the button rises 40 px.
- **Panel bottom:**
  - at 360 it ends at 650, against the tab bar at 658;
  - at 414 it ends at 806 (804 for ml-panel), against 814.
- **Visual check:** r4/montage-panel.png.

**4. Focus after a tap (fixed).**
- **"Show all" with nothing hidden:** a mouse tap keeps the focus on the same `button[data-map-lanes=all]` element, and the panel stays open. Pressing Enter does the same, with a visible 2 px rgb(10,108,255) focus ring. This holds in all four width and theme runs (r4/focus/focus.json). The fix is `fill()` before the refocus, at src/lib/tl-map.js:790–792.
- **Switches, unchanged from round 3:** focus stays on the 3.1.1 and 3.1.2 switches after a tap, Space and Enter. The panel stays open, the button counts "1 branch hidden" or "2 branches hidden", and two redraws in one task leave 14 stations, 4 switch rows and 6 cut chips.
- **The line's tap:** it goes to About's address (`…/s/about/shumpmaster%2FService-Desk`). The one 404 in each run is my harness's `<base href>` loading the root, not the page.

**Non-blocking (left as is by the Chief of Staff, or not altered by this merge):**
- Choosing a cut still sends the focus to the page body ("tapCut: active body" in all four runs). This was recorded before this round.
- On the real desk's first minute in `ok`, `brlater` and `polllater`, the page is still reading its runs and sessions, but the desk's read and the list are back. The line already says "Build · nothing waits on you", and At work now says its own "Checking…". This is piece 14's `isChecking` rule (tl-ahead.js:187), unchanged by this merge, and within S-025 AC6 as piece 14 drew it. I note it, not re-judge it.
- The quiet dot is now grey (`--text-3`, piece 14's rule) where round 3's card used `--status-moving-dot`. The words carry the meaning (checklist item 13), and the dot follows piece 14's rule.

**Tokens and words:** the merge adds no colour literal to the card. The new CSS uses `--space-4`, `--space-8`, `--map-card-edge`, `--map-card-pad` and `--font-sans`. The only new words in the card are piece 14's.

## Open questions
None new. Round 3's two still stand: a name stepped left of the button sitting before its lane's first station, and focus after choosing a cut.

## Files
- Fixture shots and reports: /tmp/claude-0/s/370755368728/scratchpad/dr-map/r4/shots/ (report-pl-page.json, report-pl-panel.json)
- Real-desk HTML and shots: /tmp/claude-0/s/370755368728/scratchpad/dr-map/r4/real/ and /tmp/claude-0/s/370755368728/scratchpad/dr-map/r4/shots-real/ (report-held-m2.json)
- Focus results: /tmp/claude-0/s/370755368728/scratchpad/dr-map/r4/focus/focus.json
- Montages: /tmp/claude-0/s/370755368728/scratchpad/dr-map/r4/montage-top.png, /tmp/claude-0/s/370755368728/scratchpad/dr-map/r4/montage-panel.png, /tmp/claude-0/s/370755368728/scratchpad/dr-map/r4/montage-real.png
- Probe scripts: /tmp/claude-0/s/370755368728/scratchpad/dr-map/r4/tools/ (gen6.mjs, cap4.cjs, realdesk.mjs, focus4.cjs, nomm.mjs)

Nothing in this report comes from memory.
