Verdict: PASS
Outcome: Nothing in the design stands in the way of the second merge; before accepting M7, the owner still has the AC54 question to answer and the desk to try on their phone.

This is the Design review of M7's second merge: the changes from 75e8f7f7 to 9f19cb22, the head of orch/P-005-m7-second. The whole-desk audit of 75e8f7f7 failed on two narrow points: home's calm line, and a green dot beside "unknown". The dot is put right. The calm line now says only what the desk has read, but it still gives less than AC54's frozen words ask for, and only the owner can settle that. The other changes also hold: the colours of the other dots, where a tall handover lands, the return after a reload, the milestone chip, and the pill and map following the phase.

**What this covers and rests on**
- For the whole desk it rests on docs/design/audit-2026-12-22-m7-second.md.
- Items 3 to 6 were seen at 51c424c7. The only later code changes are the calm line's words and the held-run dot, both seen at 9f19cb22.
- I used real records from my own clones and Chromium, at 360, 414 and 1280 wide, light and dark. Not every check was repeated at every size.
- The seven changed desk test files pass at 9f19cb22 (149 passed, 0 failed). I did not run the full suite.

**Evidence**
1. **Calm line (AC54; checklist A4 and A5): honest, calm and plain, but not all AC54 asks for.**
   - With no run it reads: "Nothing needs you. Nothing waits on you in any of your 4 projects. Read just now, as of 4:58 am."
   - With one run it adds: "The pipeline is at work in Model-Lab: Orchestrator."
   - It calls no project quiet, and no longer says that each project's page tells what is at work (src/lib/tl-home.js, `calmNode`). Seen at all three widths, light and dark.
2. **Dots (AC5): PASS.**
   - At work now's dot is grey beside "unknown".
   - It is amber and still when every run is held for the owner, checked with motion on. With another run moving it is green and pulsing.
   - On a pull request's sheet, running and queued checks are grey, passed is green, failed is red, and a held deploy is amber with "Waiting on you". I measured those in light only.
   - Home's grey dot before the first read I checked in the code and its test, not on screen.
3. **Home's two-week strip (AC5): PASS, on the code and its test.** A waiting stop or gate is amber. No real record puts one inside the two weeks shown, so I have not seen it on screen.
4. **Tall handover and reload: PASS.**
   - At 360, three handovers land with their top at 298, just under the map's edge at 282. Tapping two of them in the bell does the same.
   - At 414 and 1280 they fit the window and are shown whole.
   - A reload returned to the same row in three deep tries. The test browser hides its own reload signal, so I supplied it.
   - I did not try a rolled-up row, or a row that has since gone.
5. **Milestone chip: PASS.** On Service-Desk the map card stays 216 high with M7 selected or not, and at all 20 phase and milestone headings. The chip covers no word.
6. **Pill and map (AC9): PASS.** Both matched the phase at 33 Service-Desk session rows, in phases 1 and 3, and at the three handovers opened. The other projects showed no session row inside a phase to test.

I found no tap area under 44 on eight screens, no page errors, and no sideways scroll on the screens where I measured it.

**Does anything still stand between the owner and accepting M7?** In the design, two things, and both are the owner's.
- **The AC54 question.** The frozen words ask home to say what the AI team is at work on and how many projects are quiet. The desk gives part of the first (runs on GitHub, not open AI sessions) and none of the second. The question is not in the tree at 9f19cb22, so it must be on record before the owner is asked to accept.
- **Their own try on the phone.** It should include one real reload partway down a project.

**What is left, none of it blocking**
- After M7, by the owner's rulings: recent review forms (L-0121), the portfolio's events (L-0122), and checks, deploys and three smaller gaps (L-0123).
- Smaller points are listed in the audit as able to wait.
- Never seen live: an open session placed in a project, the "Handover needed" flag, the Stopped banner, "no longer kept" and "Earlier this month".
- Home with a held deploy: in my test it stayed at "Checking Service-Desk…" and never said "Nothing needs you". My made-up run had no deployment record, which the desk needs to date the wait. So I have not seen home list a held deploy. This merge does not change that code.

**Made-up records:** all the calm-line and held-run shots (a clone with nothing waiting, plus invented runs), every workflow run, the unreadable Model-Lab, and pull request #9001. The landing, reload, chip and phase results come from real records, though #9001 is counted in the "3 things wait on you" they show.

Shots are in /tmp/claude-0/s/833008158648/scratchpad/dr-m4-shots (9f19cb22) and /tmp/claude-0/s/833008158648/scratchpad/dr-m3-shots (51c424c7). Nothing here came from memory. I opened no Builder's return for this merge, but one text search showed me a few single lines from older Builder reports about how deploys are dated. The point about the missing deployment record rests on the code (src/lib/tl-waiting.js, `deployDue`), not on those lines. I changed no file, commit or branch in any project repository or Builder's worktree, and left no browser running.

