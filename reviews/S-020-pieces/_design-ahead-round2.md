Verdict: PASS
Outcome: All three of my blocking findings from round 1 are fixed and hold in renders at 360, 380 and 414 px, light and dark, and in a real browser through the desk's own redraw; what remains are small gaps that block nothing.

**In plain English.** The summary line now shows words on a 360 px phone in every state. On the real Service-Desk records the line, About and Ahead now agree with the pill: "Build · 2 things wait on you", "Build, the rest", "Launch gate · Your next gate". An open Change the order or Ask sheet now stays open through the desk's redraws, with its moves, its typed words and its cursor kept. All text reads at 4.5:1 or better. Nothing scrolls sideways. Every new CSS value is a token. One new problem came in with this round's fixes: with the "Other milestones in the plan" heading gone, a milestone left over from an earlier phase now draws under Launch, as if it were part of it. None of the three projects' real records cause this today, so I list it as non-blocking. It should still be fixed before the next change to Ahead.

**What I ran** (nothing in the repository was edited; /tmp/claude-0/s/370755368728/scratchpad/wt-rev-ahead is clean at 98c2cacb; my TMPDIR /tmp/claude-0/s/370755368728/scratchpad/dr-ahead/tmp is empty; none of my processes are still running; I made no base worktree, since the locked runs belong to the Reviewer's part):
- **Crafted renders** (/tmp/claude-0/s/370755368728/scratchpad/dr-ahead/tools/gen2.mjs: pageModel → pageNode → shellTree at the head, with the real plan files from the clone snapshot). Sheets were opened through the model's own `view.ahead`, not by editing the DOM. The cases:
  - Service-Desk, with home's phase set to Discovery to test the pill: page, About, order sheet, order with moves, Ask with typed words, can't read, can't read with About, checking, checking with About, desk read unfinished with About, can't show.
  - Model-Lab: quiet, with an open Build gate, and can't read.
  - Personal-Org-Operating-Model, which has no plan: page, Ask for its plan, About.
  - An extremes project: page, order sheet, can't read.
  - The summary line alone in all 8 states, as the map card would call it.
- **Captures** (tools/cap2.cjs): Playwright and Chromium at 360×740, 380×780 and 414×896, light and dark. That is 126 renders, with rendered text and computed styles in /tmp/claude-0/s/370755368728/scratchpad/dr-ahead/shots2/report-sd-page.json. Crops are in dr-ahead/crops2/.
- **Real page** (tools/real.mjs): the locked S-025 runner, Service-Desk at 131984fa, 65 minutes, S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones. The output is in dr-ahead/out2/real-last.json.
- **Real browser, real redraw** (tools/bro.cjs): the head's own timeline.js and createTimeline running in Chromium. I used real taps, typing and Escape. Redraws were patched on by sandbox.js's morph, which is unchanged in 59151802..98c2cacb (copy in tools/morph.js). The log is in this report; screenshots are shots2/bro-*.png.
- **Tests:** `node --test tests/desk/s020-ahead.test.mjs` passed 17 of 17.
- **Tokens:** `git diff cee6618f..98c2cacb -- src/public/timeline.css` adds no hex, rgb or hsl value.

**Round 1 points, checked**

1. **B1, the summary line was empty below 380 px: fixed.**
   - In all 126 renders, `.tl-sum .l` has words: 284×20 at 360, 304×20 at 380, 338×20 at 414.
   - On its own, the line reads at 360 px:
     - "Checking Service-Desk…"
     - "Can't read since 7:40 am"
     - "Can't show this project"
     - "Build · 2 things wait on you"
     - "Design · nothing waits on you"
     - "Nothing waits on you"
     - a long project name, which wraps to 2 lines and is never cut.
   - At 380 and above, the long forms add "· tap for what to do". The fix is the `two` class (tl-ahead.js:217-224, timeline.css:531-532).
   - On the page the line draws only in the phase state (tl-page.js:847). In the Checking, can't-read and can't-show states, ProjectStates' block says it once, as S-025 AC6 asks.
2. **B2, the line and Ahead contradicted the pill: fixed.**
   - pagePhaseOf (tl-ahead.js:188-189) is used everywhere in this piece. timeline.js no longer passes home's phase.
   - Real page: pill "Build", line "Build · 2 things wait on you", "Build, the rest · Before the Launch gate", "Launch gate · Your next gate · … · Not reached".
   - Crafted Service-Desk, with home set to Discovery: pill Build, line "Build · 1 thing waits on you", M7 "In progress · waits on you", About "Build · Now".
   - In the browser, with home set to Discovery, the line read "Design · nothing waits on you", the pill's phase.
3. **B3, a redraw closed Ahead's sheets: fixed.** The Chromium log, condensed:
   - order open, one move, then 2 redraws: open, scrim on, ids M3,M2, focus kept on the move button, Ahead not yet marked "Changed".
   - Escape, then a redraw: closed, ids back to M2,M3.
   - Ask typed, caret moved to 29, then 2 redraws: open, text kept, focus in the box, caret still 29. Typing after the redraw inserts at the caret.
   - File the question, then a redraw: "This can't be recorded yet…" stays.
   - Closing by the close mark or the scrim, then a redraw: stays closed.
   - Record the order: "Changed · not recorded" shows.
   - No page errors.

**Round 1 non-blocking points**
- **Done:**
  - Sizes: rings 18, Gauge 34, "What it delivers" and "Done when" 14/19, "No estimate yet" 12/18, card heads 12/16, Not milestones yet 15/20, codes 13/18 (timeline.css:543-579).
  - The next gate: 1.5 px `--accent` edge and a `text-2` line (:565-567).
  - Milestones to come sit in a rounded hairline box (:538).
  - Change the order and Ask are stacked, full width (:581).
  - Ahead's sheets now close with the same close icon as the other sheets, a 22 px icon in a 44×44 button.
  - The order sheet numbers from 2 and says "<the milestone in progress> is in progress and stays first".
  - The "batch 1 / T31" words and "docs/projects/…, section 3" are gone from body text. Plan paths now come after the words as small grey codes.
  - "· as last read" shows on Ahead's states while the desk can't read the project.
- **Called by the Chief of Staff:** moves across phases are kept as v56 draws them. That matches v56, so I do not raise it again.

**About, with Checking said once.**
- With the list unread, About's sheet says "Checking Service-Desk…" once, under What waits on you, and draws no phase list.
- Behind the scrim, the page's own ProjectStates line also says it. That gives 2 on the whole screen (report: sd-checking-about, sd-unfinished-about).
- I read the sheet as its own screen, as S-025 AC6 treats the sessions sheet ("its own screen and keeps its one line"), so this is not a finding. If the Chief of Staff reads AC6 more strictly, this is the place to look.

**Blocking findings:** none.

**Non-blocking findings**
1. **A leftover milestone draws as if it were part of Launch** (checklist A5, no state that isn't true; added by this round). src/lib/tl-ahead.js:483 now draws the loose milestones with no heading, directly after the last phase. On crafted Service-Desk, M6 is a Design milestone with no events, and P-005.md:72 marks it "phase: Design". It sits after "Launch · After the Launch gate" and Launch's standard steps, as "Planned" (crops2/sd-page-414-dark-2.png). The real records at 131984fa don't cause this, because M6 has begun there. The extremes, Model-Lab and Personal-Org-Operating-Model renders don't either. Fix: name the group in plain words, or draw it under the phase it belongs to.
2. **A milestone already reached shows as Planned** (A5; I flagged this in round 1 and it is now more visible). planOf (tl-ahead.js:127-138) ignores "· reached:". With B2 fixed, P-003's M4 ("reached: 2026-11-22") draws under "Build, the rest" as Planned whenever it has no row in the list (crops2/sd-page-360-light-0.png). On the real page it has a row, so it is not drawn.
3. **About while checking says "Checking Service-Desk…" above a wait it already knows** ("Hold the time still?", from the desk's own read). Both are true, but together they read a little oddly. My question: should the rows wait until the line clears?
4. **About while the desk can't read the project** still shows "Build · Now" in its phase list without "as last read" (shots2/sd-cant-about-380-dark-vp.png). Ahead's milestone states do say it.
5. **A full reload loses an open Ahead sheet and its draft.** They live only in the page's in-memory view state, which the Chief of Staff's brief allowed. The desk's own redraws keep them. The other sheets live in the address, so they survive a reload.
6. **Typed Ask words survive closing and reopening.** This matches how the words box behaves elsewhere. I note it for the Reviewer's "what closing clears" check. Moves not yet recorded and the said lines do clear on close.
7. **Focus after Record the order:** after recording and closing, focus goes to the page body, not back to the Change the order button (timeline.js:394: the redraw path skips `ahFrom.focus()`).

**Checks that hold**
- No sideways scroll and no page errors in any of the 126 renders.
- No text below 4.5:1; the lowest is 4.50.
- Blue appears only on "Now" and "Your next gate".
- Tap targets are 44 px: buttons, the up and down buttons, the close marks.
- The no-plan page shows "No plan on record yet" and "Ask for its plan to be shown here". No example words from the mockup appear.

**Open question:** none for the owner. Finding 1 is the Chief of Staff's call: fix it now, or carry it to the next change to Ahead.

Memory: I used none; nothing new to save.
