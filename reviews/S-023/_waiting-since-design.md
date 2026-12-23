Verdict: PASS
Outcome: A question now shows only the time it reached main, never the branch's time first, and its row lands with no more movement than on today's desk; a new phone keeps its session rows, with one small follow-up on "At work now".

I read a99b2bfd in full and ran it on sample projects in Chromium, with main 69906540 beside it where noted. The desk's clock ran at 10 times speed, so the seconds below are desk seconds. S-025 ran beside me for part of the time and the machine's load was between 1.4 and 12.8, so treat times as rough.

**Blocking:** none.

**"Waiting since" (S-023 AC1 and AC3; S-027 AC2 and AC6; pack items 3, 4, 5, 15)**

| My point | What I saw |
|---|---|
| 1. A merged question lands with home open (branch commit 5 h old) | The branch goes straight to "waiting 1 min"; main says "waiting 5 h". There is one change of screen, and the row being read does not move, at the top or scrolled 700 px down. "Checking Service-Desk…" shows for about 3.5 s, the same as on main (3.3 to 3.6 s). |
| 2. The same on Needs you and the project's page | Needs you: no movement. Project page: the new row and count come in together. |
| 3. First open, main's commits held back | "So far" and the plus sign agree everywhere: "3+" on home, the tab and Needs you; "2+" on the project's own pill and heading. No branch time in any frame. |
| 4. The undated question is the only one | No number, no "0" and no "nothing waits on you" as the overall answer. The tab says "Needs you, not known yet". |
| 5. Main's commits refused | "Checking", then "Can't read since" after about 2 minutes, with the plus sign and a steady time. Rows kept from before say "As last read". Once reads work again, the right time shows. |
| 6. A phone with the kind of history main keeps today | An ordinary merged question shows the right time from the first frame. For a reopened one, see N2. |
| 8. Answered, then asked again with the desk open | The old 7 h never comes back; it lands at "1 min". A new phone agrees. |
| 9. Offline and back while undated | No wrong time. It lands correctly on return. |
| 10. The same question in several places | Home and the project page agree. The answer sheet gives no waiting time in what I read of it. |

**N2 does not block.** I reproduced it: a phone with a kept history says "waiting 2 days" for a reopened question where a new phone says "2 min". But no question or card file on main today, in Service-Desk, Model-Lab or Personal-Org-Operating-Model, was ever brought back, so nothing now waiting is affected. Please add this limit to L-0161, which names only a phone that was shut.

**A new phone, filled from a ready-made list**

- **Session rows:** they stay throughout. On main, both the session row and the handover row vanished for about 38 s in the same test. On the branch, neither left in any frame.
- **At work now, session files held or refused:** it says "Checking Service-Desk…", then "The pipeline: 1 run on GitHub · sessions: Checking Service-Desk…". Nobody is called at work or ended too early. It settles once the files are read.
- **Pull requests refused, no ready-made list or the phone's own list:** "Can't read Service-Desk's pull requests since 12:05 pm, so some may not show here." New steps do come. Main did the same in both of my runs.
- **Pull requests refused, with a ready-made list:** the sentence is "…so it stays grey", and **new steps do not come** until GitHub answers. Main does the same, and S-027 AC2 keeps the grey until pull requests are read. Any note to the owner should not promise new steps in this case.
- **Locked checks:** the six in `s027-gaps.test.mjs` on a pull request merged since the list was made pass on both.

**Non-blocking follow-ups**

- **F1, At work now can pulse with no words (item 4; S-025 AC6).**
  - It happens on a new phone with a ready-made list, pull requests refused and nothing running. The row shows only "At work now" with a pulsing grey dot, for as long as the refusal lasts; I watched 11 minutes.
  - Main shows "At work now · no AI session here" and a still ring.
  - The Now line just above says "Can't check for anything newer", so the pulse suggests a check that cannot finish.
  - The cause is `sessionsUnread` in `src/public/timeline.js`, which stays true while the list can't be rebuilt.
  - It does not block: it says nothing untrue, S-025 AC6 gives an unread part this look, and the page's other "Checking" marks already pulse there on main.
- **F2, the plus sign blinks off (S-027 AC6).** While main's commits stay refused, a new push turns "10 so far" with "Can't read since" into a plain "10" with "Checking", for about 3 s, then back. The rule is not new.
- **F3, "Can't read since" can say too little (item 4).** This is N1 from my reading report. On a first open the line says nothing *after* 12:02 shows, though older questions are missing too: 4 of 11 steps showed. It does add that what waits there is unknown.

**Not checked**

- A question ten pages back on main, the board's own time beside home's, and larger text.
- Real session files, real GitHub and an iPhone.
- A pull request row that was already in the ready-made list. My sample list held none; I read that code and ran only the locked checks above.
- "At work since" for an open session. S-025 AC8 leaves out a session not placed in the project, and mine was not.

**Open question for the owner, if the Chief of Staff agrees:** is it all right that the board shows an older waiting time than the new home for the same question? L-0161 accepts it, but he did not rule on it himself.

My browser is closed. I changed nothing in the repository. The code copies are deleted; the pictures and logs are in /tmp/claude-0/s/833008158648/scratchpad/dr23/out.
