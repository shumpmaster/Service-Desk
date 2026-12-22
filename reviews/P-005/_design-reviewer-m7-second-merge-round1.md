Verdict: FAIL

This was the last look before M7's second merge, at 51c424c7. Five of the six changes do what they set out to do. The other, home's calm line, now contains one sentence that is not true. When nothing waits on the owner, home says "Each one's page says what the AI team is at work on." The portfolio is one of the four projects counted, and its page says "The desk reads no runs or session lines for the portfolio". The other pages can fall short too: an AI session that is open but not placed in a project appears on no page, and the page then says "no AI session here" (S-025 AC8). The rest of the calm line is honest, calm and plain. Taking that one sentence out in both forms ("Each one's" and "Its"), with its tests, is enough for this to become a PASS.

Outcome: Hold the second merge for one untrue sentence on home; everything else asked about in this look holds.

**What this covers and rests on**
- It covers the changes from 75e8f7f7 to 51c424c7. For the whole desk it rests on docs/design/audit-2026-12-22-m7-second.md, with home, Needs you, the bell, the words page, the portfolio and the project pages opened again.
- I used real records from my own clones and Chromium, at 360, 414 and 1280 wide, light and dark. Not every check was repeated at every size.
- The seven changed desk test files pass (148 passed, 0 failed). I did not run the full suite.

**Evidence, item by item**
1. **Calm line (AC54; checklist A4 and A5): FAIL.**
   - The sentence is at src/lib/tl-home.js:503. The portfolio's contrary words are at src/lib/tl-page.js:817, and I read both on screen.
   - It correctly names a run at work ("The pipeline is at work in Model-Lab: Orchestrator") and calls no project quiet.
   - The calm line did not show while a deploy was held for the owner.
   - Shots: calm-none, calm-one.
2. **Dots (AC5): PASS.**
   - The dot beside "unknown" is grey and still.
   - On a pull request's sheet, running and queued checks are grey, passed is green, failed is red, and a held deploy is amber with "Waiting on you". I measured these colours in light only.
   - The grey dot on home before the first read I checked in the code and its test, not on screen.
3. **Strip (AC5): PASS, on the code and its test.** A waiting stop or gate now uses the amber mark. No real record puts one inside the two weeks shown, so I have not seen it on screen.
4. **Tall handover and reload: PASS.**
   - At 360, parts 41, 49 and 50 land with their top at 298, just under the map's edge at 282. Tapping parts 49 and 50 in the bell does the same.
   - At 414 and 1280 the cards fit the window, so they are centred and whole.
   - A reload returned to the same row in three deep tries: two on Service-Desk, one on Model-Lab. The test browser hides its own reload signal, so I supplied it. The owner's phone try should include one real reload.
   - I did not try a rolled-up row, or a row that has since gone, on screen.
5. **Milestone chip: PASS.** On Service-Desk the map card stays 216 high with M7 selected or not, and at all 20 phase and milestone headings. The chip covers no word.
6. **Pill and map: PASS.** At 33 Service-Desk session rows (19 in phase 1, 14 in phase 3), both matched the phase. The three handovers opened also matched. The other projects showed no session row inside a phase to test.

I found no tap area under 44 on eight screens, no page errors, and no sideways scroll on the screens where I measured it.

**Does anything still stand between the owner and accepting M7?** One thing, apart from the AC54 question and their own try on the phone: the untrue sentence above. Once it is out, nothing in the design does. I found no written AC54 question in this tree, so it should be on record before the owner is asked to accept. It should say plainly that the frozen words ask for what the team is at work on and how many projects are quiet, and that the desk gives only part of the first and none of the second.

**What is left, none of it blocking**
- **New follow-up, there before this change:** when a project's only run is held for approval, its At work now dot is still green and moving, though AC5 makes waiting on the owner amber. AC49 does list waiting runs in that row. This is not recorded anywhere yet.
- **After M7, by the owner's rulings:** recent review forms (L-0121), the portfolio's events (L-0122), and checks, deploys and three smaller gaps (L-0123).
- **Smaller points:** listed as able to wait in the 22 December audit.
- **Never seen live:** an open session placed in a project, the "Handover needed" flag, the Stopped banner, "no longer kept" and "Earlier this month".

**Made-up records:** the calm-line shots (a clone with nothing waiting, plus invented runs), every workflow run, the unreadable Model-Lab, and pull request #9001. The landing, reload, chip and phase results come from real records, though #9001 is counted in the "3 things wait on you" they show.

Shots are in /tmp/claude-0/s/833008158648/scratchpad/dr-m3-shots. Nothing here came from memory. I did not read any Builder's return. I changed nothing in any repository and left no browser running.

