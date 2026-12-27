Verdict: FAIL
Outcome: One must-fix remains, and one sentence mends it.

S-038 draft 2 (e1a7606f). One must-fix remains, and one sentence mends it. Eight of the nine points are really mended. Point 3 is mended for the fold's line, but a checked row can still show something else that is wrong, and the trial couldn't see it. After that sentence and one in the question, a short look is enough.

I read only and ran nothing. Base: /tmp/claude-0/s/833008158648/scratchpad/df36/. "Plan" is specs/S-038.md.

## Must fix

**Plan :31 and :55: what is compared is still narrower than what a row shows.** "Wrong" counts only "in anything AC3 compares", so a fault outside that list is confirmed and never counted. I found two such parts of a row. Neither is a field of the step:

- **A handover's row is drawn from its session.** It shows "It took", the outlook and its marks, the decoded lines and the session's name (src/lib/tl-sheets.js:710-742; src/lib/tl-page.js:1399-1407, :1417, :1427). Plan :31 compares the session only "for a session's start".
  - Example: a handover is filed and the list is made. Then the session's end line lands, with its times and snapshot. No field of the handover changes, but its row does.
- **Whether a merge went into main or into another branch.** This sets the row's weight (tl-page.js:1291), and with S-035 also its larger title and dark icon. The reader hands it out beside the steps, as `offMain`, because the step "has no field for it" (src/lib/eventreader.js:75-83).
  - It is likely to go wrong. Where the commits held don't reach back to the first one, the reader counts only the head of what a merge brought in (src/lib/pullcommits.js:11-13, :43). The new records never reach back that far. So the phone's own building can take a merge into another branch for one into main.

**Mend, at :31:** "Compared: everything the row shows, whether or not it is a field of the step: also the session behind a session's start or a handover, and whether a merge went into main. Not compared: its number, main's commit in its addresses, and the line of what is folded in it."
- :55 then follows by itself.
- Add both cases to J2, and have first step 1 list what a row draws from beside its step.

## Words before the owner

**The question, :160: "only those built from something it touches" isn't true.** By :37, all steps stay grey when the phone can't tell. The next sentences hint at it, but the owner would read "only" as a promise. It also leaves out what happens if a checked step is wrong, which S-037's question told him. I suggest:

> **A. Yes (recommended).** On a weak signal the newest steps should be checked in 20 to 25 seconds, not 45. After a change, usually only the steps it could affect stay grey, fewer than you approved. When the phone can't tell, all of them wait. In our tests, under half may be checked early at up to 3 moments in 30. If a checked step still proves wrong, the page puts it right and says so.
>
> *Cost:* a verdict, four merges and one preview deploy. We rework the code the whole timeline rests on, and first prove your lists stay the same. The line that says what a row holds inside it, such as "3 changes", stays grey to the end. One wrong step in our trials stops the work.

The rest of the question is true. B is fair, and the direction isn't asked again.

## The nine points

| Point | Mended? |
| --- | --- |
| 1. A touched note | Yes. Rule 3 (:33) makes the phone look everything up afresh, and every answer must be wholly here. My verdict example now stays grey, and it is in J2 |
| 2. Can't tell which keys | Yes (:37, :32, :39). All grey is back, a record that disappears counts, and the end of S-037:63 has a home |
| 3. What "wrong" means | **In part,** see above. The fold's line is settled |
| 4. The clock | Yes (:36) |
| 5. The marks' growth | Yes (:59, :132), and counted before anything is built |
| 6. The reader's time | Yes (:61). It can be judged |
| 7. Which limits | Yes (:14-22): numbers, history, and a tie passes |
| 8. The order of steps | Yes. The throwaway trial comes second, before the reader changes |
| 9. The question | Yes, but for the wording above |

All eight lesser points are taken in too. L-0235 agrees with "What leaves S-037" on every line.

## Your other questions
- **The fold's line:** no, it can't change on a checked row any more, since it isn't checked. The words for checks and deploys do show in it early. See "Can wait" 1.
- **The raised bound:** it keeps 15 and 30 within reach.
  - Today 90 KB costs about 0.6 seconds on weak, on top of 20 to 25.
  - In the year, 1.2 MB and 0.2 make 1.4, under the 1.5. If the days are busier, the records hold fewer of them, as S-037 allows.
  - The year's 200 leaves only 5 KB over the plan's own sum (45 and 150). First step 2 will show that early.
  - In the year the new records also share the line with a much longer list (S-037:57). No sum covers that, so the test on five times the history must be timed, not only sized.

## Can wait
1. **:35, the words for checks and deploys:** show one early only if the step it ran on is confirmed too, not just the row that step is folded into.
2. **:21, the share:** say that the fold's line, like the number, doesn't count against "confirmed". S-037:48 names only the number, and the check author would have to guess.
3. **:37, deleted branches:** the trial can't show how often they grey everything, since they aren't on record (:146). Let the list count as a source beside "the notes" and "GitHub's answer": S-036 puts the commits of open branches in it. Then report the all-grey openings weekly.
4. **S-035's card headings:** say that a heading loses its grey with its pull request's row.

## What could be cut
About 500 words, with no rule lost:
- **The locked checks' table (:87-96):** move it to the Check author's brief or README, and keep one line here. It is the largest saving.
- **:98** repeats S-036 and L-0234. One sentence would do.
- **:63-64, the reasons for 90, 200 and 0.1:** the Facts at :140 give the same sums. Keep one.
- **:66-67, how the points are drawn:** the seed rule and the 24 December exception must stay. The rest can go in the trial's own rule file, frozen before the draw.
- **:141 and :151** repeat first step 1 and AC5.

## Not checked
- The counts in the bounds' third column at 5 pushes. The plan says those results aren't on main.
- The number of free pushes (48), and that 4ac894ea is main's 1,160th.
- S-035's and S-036's code.

## D-050 flag
In round 1 I asked for sessions and the fold's line, and missed the handover's row and `offMain`. This finding corrects my own first list. I also passed S-037's AC3, which had the same gap.
