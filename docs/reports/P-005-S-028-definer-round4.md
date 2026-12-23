S-028 draft 4 is committed as `e810223f59ee4c9637285ae5e8362c21bf3b4747` on `build/definer/S-028`, not pushed and not frozen.

## The counts
A = red only while unanswered. B = every failed row is red. Rolled-up rows are left out.

| | Model-Lab | Personal-Org-Operating-Model | Service-Desk |
|---|---|---|---|
| Rows | 693 | 740 | 3,593 |
| Failed (red under B) | 46 | 108 | 140 |
| Answered by a later pass | 10 | 91 | 88 |
| **Stay red under A** | **36** | **17** | **52** |
| of which name no subject | 1 | 0 | 40 |
| of which did later pass, by the records | 15 | 7 | 17 |
| Most red in any 20 rows, B / A | 13 / 13 | 14 / 5 | 8 / 3 |
| Red in the newest 100, B / A | 0 / 0 | 16 / 5 | 0 / 0 |

- **A barely helps Model-Lab.** Most of its review rounds sit in one file, and the event gives a line number, not the round. Some files run newest first, so guessing the order could call a failure fixed when it isn't.
- **Hand check:** all 15 answered rows were right. Of the 15 unanswered, 12 have no later pass. The other 3 do, and stay red. I also read all 189 links by file name and saw no wrong one.
- **The 39 that did later pass** (15 + 7 + 17) come from reading the records, not a program, so that figure could be off by a few.

**It works on the phone with no new field, so S-027's version doesn't rise.** Working the answer out in the reader would cut the 105 red rows to 66 (21, 10 and 35). That needs a version rise, which means a workflow approval in each project. I left it out, as you preferred.

## Where I departed from the Critic's words
Have the next review look at these:
1. **"The same spec" links wrongly.** Service-Desk reviewed many changes under S-001. Matching on the spec alone would clear at least 7 failures with a different change's pass. I added that the stage or change must match too.
2. **"By round, then time" fails when a new draft restarts its rounds.** The plan now says by time, and by round within one draft.
3. **No `passed_later` field.** S-020 J1 and J3 gain nothing. The whole rule is in J2.
4. **Scrolling limit:** both passages are as given, except "The 5 in 100 is reported, not a limit." It pointed at a figure no longer in the plan, so it now reads "The share late with the glass on is reported, not a limit."

GitHub's own checks always stay red, because their records name a commit and not a pull request. None had failed in these lists.

## What else changed
- **The owner's question** is in "Open questions", in the Critic's words with these figures. The draft is written for A, and one line says what changes for B.
- **Glass:** the values matched round 3 already. I moved the line references to `987a30c3` and added the measured contrast for the tab bar and round button, so that point is closed.
- **The "can wait" points:** 1 and 3 to 6 are done. Point 7 needed no edit.
- **Point 2, S-027's locked tests:** I looked in the Check author's uncommitted folder. The tests I saw reach the waiting steps through one helper, `s027-steps.mjs`. The plan says that if the helper must change, its lines are named before the freeze.

## Before you go on
- **Commit the report first.** The draft cites `docs/reports/P-005-red-rows-count.md` by line number, so commit the text unchanged from `/tmp/claude-0/s/833008158648/scratchpad/red-rows-count.md`.
- **Checks:** facts passed on a copy marked frozen, with the report in place. After that I added one sentence to J2, not to the facts. Status, frozen specs, surface check and surface diff pass on the final text.
- **Merge:** I merged `claude/happy-hypatia-m52noj` into my branch to have the round 3 report and the review.
- **Count script:** I deleted it with my scratch folder. The report holds the full rule, and your `red.py` gives the B figures.
- **Length:** the plan grew from about 3,950 to 4,800 words, mostly J2's rule, the facts and the question.

