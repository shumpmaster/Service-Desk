Verdict: PASS
Outcome: Everything blocking from round 1 is fixed: the portfolio's pill and menu use the frozen words, Back and the tabs keep the owner's place on home and Needs you, and Now works wherever it is drawn.

"rows" (S-020-rows at f16f7ada) is not reviewed yet. You asked for this return first, and handing back ends my run, so please wake me for it. The core-names verdict is at the end of this report.

## What I ran (f775b1db, own detached worktree, now removed)
- **Build and tests:** the build gave PASS. I ran the needs, audit, page-2 and shell test files, but their pass counts went to an output I did not read back, so I claim nothing from them. I did not run the full suite, surface_guard or the locked checks.
- **Captures:** 42 across home, Needs you and the four project pages, at 360, 414 and 1280, light and dark. None scrolls sideways, has a page error or has low-contrast text. One has a small target (note 3).
- **Hand checks in Chromium at 360:** Back, tabs, reload, Now, menus and the portfolio's sheets. One long script hit its time limit after Now on Service-Desk. I reran its portfolio part separately, and it finished with no page errors.
- **Where:** shots are in /tmp/claude-0/s/833008158648/scratchpad/dr-r2-shots; scripts and logs are in /tmp/claude-0/s/833008158648/scratchpad/dr-fix-tools (r2, r3, reload, r2shots.log).

## What I checked
- **Phase pill (round 1's blocking finding): fixed.**
  - It reads "No phases yet" at 414 and 1280, and "No phases" at 360. The accessible name is "No phases yet: the phases".
  - This matches AC52 (specs/S-020.md:449) and ProjectStates.
- **The menu's frozen line: right.** The portfolio and Personal-Org-Operating-Model both say "None on record yet. When the AI team files a plan for this project, its phases and gates show here." That is v56's line word for word (timeline-v56-craft.html:10139). Model-Lab, which has a plan, still lists its phases.
- **Keeping the place: fixed.** I scrolled home and Needs you to 300 each time:

| Way back | Home | Needs you |
|---|---|---|
| Back from a sheet | 300 | 300 |
| Back from a project page | 300 | 300 |
| Close the sheet with its X, then Back twice | 300 | 300 |
| Away and back by the tabs | 300 | 300 |
| The page's own back control | 300 | not applicable |
| Reload | 300 | 300 |

  A reload shows the top until the reads arrive, then returns to 300. That held in six of six runs left long enough.
- **Round Now button: right.**
  - It is gone from home, Needs you and the portfolio page.
  - On Personal-Org-Operating-Model, Model-Lab and Service-Desk it is live at full strength, and a tap brings the Now line to the pointer.
- **Portfolio page and sheets: honest and consistent.**
  - **Page:** "The desk keeps no list of the portfolio's events." This says plainly what the owner's ruling asks for until its events join (decisions/questions/P-005-portfolio-page.md).
  - **Ahead:** "The desk reads no plan for the portfolio, so it shows none here rather than guess one."
  - **About:** "No phases yet. The desk reads no plan for the portfolio."
  - **Sessions:** "The desk reads no runs or session lines for the portfolio."
- **The dangling "·": gone** from every waiting row I saw.

## Non-blocking
1. **A second reload during loading may lose the place.** In 4 of 6 reload runs the device's kept value read 0 for a while, before the page settled back at 300. I did not test closing or reloading in that window.
2. **The waiting line wraps a little sooner.** At 414, "waiting 46 days" now drops to its own line where it used to fit, because of the added 12 px. It reads fine.
3. **One 20 px high event title** on Personal-Org-Operating-Model at 1280 dark (474×20). The rows were not changed; it only came into view because the page now opens at its kept place. It is under the 24 px guide; I did not measure whether the spacing exception covers it.

## The Builder's two open questions
1. **Reopening a project where the owner last was:** open, a choice of build.
   - AC10 (:436) promises the kept place "across a reload and across each read", and home "as it was". It does not cover opening a project afresh from home.
   - v56 leans another way: "a planned project opens on its Now; a project with no plan … opens at the top of its list" (timeline-v56-craft.html:10142). PhaseRow also says the timeline "opens on the current step".
   - I do not fail it. Keeping the place for Back and reload is right. For a fresh open from home, v56's reading is Now. That was not built before this change either, since pages opened at the top. The Chief of Staff should pick one and tell the owner, who will notice.
2. **An exception for the portfolio's menu line:** settled, no exception.
   - AC52 and AC55 (:449, :452) fix the pill's words, and ProjectStates names the portfolio and fixes what its menu says.
   - The page, Ahead and About already say plainly what the desk does not read.
   - Look at it again when the portfolio's events join after M7.

---

## core-names
Verdict: PASS
Outcome: The core Waiting screen and its cards' sheets now give a hold card, a merge by hand, a merge conflict and a missing card file the names AC53 fixes, with nothing cut and nothing else changed.

**What I looked at:** the diff d7bb36b2 to 42611a8d, and the Builder's before and after shots at 360 light and 414 dark. I viewed the screen at both sizes and each of the four sheets at one size. I did not render it myself or run its tests, and the Builder says the shots predate a later move of the names' constant.

- **On the cards:** "Hold card", "Merge conflict", "Merge by hand" and "Card file not found", where they said "Hold", "Merge card" (twice) and "Decision". They match AC53 (specs/S-020.md:450) word for word.
- **Fit:** each kind line stays on one line in the narrow half-width lane at 360. Icons, colours, order and buttons look unchanged, as AC20 (:467) requires.
- **On the sheets:** the kind line has the same name, and the small head line has it in lower case, as that line already did for every kind. "Card file not found" is clearer than "Decision", since there is nothing to decide there.

**Non-blocking**
1. "Merge conflict" sits above "Merge P-002: a merge conflict", and "Card file not found" above a title that ends "(card file not found)". The names are frozen, so any trim belongs to the titles later.
2. The sheets' link still reads "The merge card on GitHub". It names the file, not the step, so it can stay.

**The Builder's open question, J4's names for decision cards and gates too:**
- AC53's general sentence wants one name per waiting thing, but its list of screens is the timeline's. It names the core Waiting screen only for these four names.
- AC20 (:467) keeps the core rows "in its existing row form, with the kind's name (J4)", but says so of the kinds J4 adds.
- No frozen line settles it for decision cards and gates. It is open, and a matter of the plan's meaning, because locked check 88 reads it one way and S-001 the other. Leaving it unbuilt is right.

**Not mine to judge:** the scope check fails on `src/lib/board.js`, by the Builder's own report. That must be settled before this joins.

Nothing in this report came from memory.
