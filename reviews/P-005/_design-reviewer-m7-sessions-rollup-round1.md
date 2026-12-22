## sessions and roll-up

build/builder/S-020-sessions-rollup at 9bc2d46d, against c0c964e4. You asked for each piece as it is done, so this return covers the first only. **"Marks and weights" (fe833f8b) and "map at Ahead" (89334f00) are not judged yet.** I have only read the marks and weights diff. Please send me on for those two.

In plain English: the list reads far more like a story now. A merge says "29 changes · Show" instead of 29 rows. A session's start and its handover stand in the list, and the sessions sheet and "The last:" line fill in. Two things still get in the way, and both were there before this change. The newest session and its handover are listed in the bell, but tapping them goes nowhere. A branch not yet merged is still told twice, once as a branch and once as its commit.

Verdict: PASS

Outcome: it can join the second merge, but M7 should not be accepted until the bell's two dead taps are fixed.

**What I ran**
- The desk in a browser at 360, 414 and 1280, light and dark, on the real records of Service-Desk, Model-Lab and the operating model.
- The change's own test files: 40 of 40 pass. The timeline's code files match their public copies.
- No page errors, and no sideways scroll at 360.

**What holds**
- **Commits roll up (AC4, RolledUp).** With the same number of "Earlier" pages loaded on Service-Desk, commits standing alone fell from 348 of 496 rows to 149 of 512.
- **The words match the library:** "43 changes", or "1 change: " and its plain words. The line is a grey capsule, at least 44 high.
- **Show and Hide.**
  - Show brings back the newest 20 in place, with "Show 23 more steps" above them.
  - The line did not move on screen when opened or hidden, and the button kept the focus.
  - The rows stayed open after a rolled row's sheet was opened and closed.
- **A rolled row's sheet** opens on that commit, with its session and record. The merge's own sheet has a "Rolled up" part listing the same steps.
- **The start's row (AC51)** has its name, "Set out to:", the session id in grey and, in Model-Lab, "reconstructed". It is about 200 high in the middle case and 284 at most.
- **The sessions sheet** lists 63 sessions for Service-Desk and 8 for Model-Lab, newest first. "At work now" names the last one.
- **The bell (AC50)** says "1 commit rolled up" on merges, and shows starts and handovers as entries. Tapping part 49's handover, or a merge with rolled commits, lands on its row.

**Fix before M7 is accepted; not blocking this join, because c0c964e4 does the same**
1. **Two dead taps in the bell (AC50, "a tap lands on the event in its project").**
   - With the last look set to 19 December, the bell lists the start of session_01QBwHGKFNPTY6QySCjruJAp and handover part 50. Tapping either opens the top of the project page, with no row marked and no message. For the start, waiting 20 seconds changed nothing.
   - Cause: that session has no end line, so src/lib/sessionevents.js does not place it in the project (the comment above `mineC`). src/lib/tl-page.js:189 then drops both rows, but the bell still lists and counts them.
   - Either the bell should follow the list's rule, or the list should show them. The missing handover is the latest one, the one the owner is most likely to want.
2. **Branch and commit told twice (AC4, "roll up into the step they serve").** On opening Service-Desk, 9 of the first 20 rows repeat the title just above them: a branch, then its one commit. Over 512 rows, 66 of the 149 commits left repeat a branch's title. Another 74 are "Orchestrator run … status, dispatch log" lines. L-0123 already puts unmerged branches' separate commits after M7, but the repeat is worth a small fix: roll the tip commit into its branch row.

**Can wait**
- **Handover card length.** It is 415 to 731 high on a 740-high phone, so one card can fill the screen. AC51 asks for the full card in the list, so this is not a fault. v56 draws the five lines from short versions, and the records have none.
- **Older handovers.** 24 of the 38 handovers I listed say "not recorded" on all five lines. The two older files I opened do not use those headings, so the words are honest but take a lot of room.
- **Landing on a tall handover.** At 360, the tapped card is centred, so its kind and the start of its title sit under the map card (AC50).
- **Outlook and marks** showed on no handover card I saw. The code draws them only where a session recorded them (tl-sheets.js:616).

**Not checked**
- Show and Hide in the operating model: my script's tap did not go through. The same control worked in both other projects.
- Whether the choice survives a page reload. The library asks only that it lasts as the list redraws, and it does.

**Shots** are in /tmp/claude-0/s/833008158648/scratchpad/dr-sr-shots:
- c.png: Show and Hide, and a rolled row's sheet
- b2.png: a start and handover cards
- d.png: the bell, the sessions sheet and a merge's sheet
- e.png: bell taps, one landing and one going nowhere

**Made-up parts:** pull request #9001, which appears among the waiting rows, and the bell's last-look time, which I set back to 19 December. Everything else is real records.

Nothing came from memory. I did not read the Builder's return, and I changed nothing in the repository. A browser is still running from scratchpad/ram-tools; it is not mine, so I left it.

