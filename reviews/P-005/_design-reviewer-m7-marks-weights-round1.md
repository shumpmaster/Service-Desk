## marks and weights

build/builder/S-020-marks-weights at fe833f8b, against d18535ea. This return covers this piece only. **"Map at Ahead" (89334f00) is not judged yet; please send me on for it.**

In plain English: the list now has a clear loud and quiet. Decisions, gates, stops and merges stand out in bold, reviews sit in the middle, and commits fade to grey. Your own decisions say "Your decision", with your words quoted where the record gives them plainly. A pull request that waits on you now says so on its own row. What still dulls it is that every merge is as loud as a decision, and there are many more merges.

Verdict: PASS

Outcome: it can join the second merge; nothing here blocks it.

**What I ran**
- The desk in a browser at 360, 414 and 1280, light and dark, on the real records of Service-Desk, Model-Lab and the operating model.
- 517 to 626 rows opened per project, against v56 opened in the same browser.
- The three changed test files: 29 of 29 pass. The timeline's code files and states.js match their public copies.
- No page errors, and no sideways scroll at 360.

**What holds**
- **Three weights (EventWeight, AC4).** All three projects measure the same:

| Weight | Title | Icon |
|---|---|---|
| Turning point | 15 semibold, full ink | 18 |
| Review, branch and other kinds | 15 regular, full ink | 16 |
| Commit | 15 regular, grey | 16, no corner mark |

- **Sizes.** The library's text says a 17 title on turning points, but v56 as drawn measures 15 semibold. The builder followed v56, which is right.
- **One small line (v37).** It reads "Decision · Done · 5 Nov, 10:01 am · written by the Chief of Staff · 1.3.8". Grey states sit in it as plain words. Failed, Stalled and Waiting stay as tags before the title.
- **Whose decision (AC3, YoursMark).** I saw "Your decision", "Decided for you" and "Waiting for your decision", each in the approved words. The writer is named as "written by", never as the one who decided.
- **Quoted words (KindRows).** For example: You chose: "Carry on, yes". They showed on 4 of 13 of your decisions in Service-Desk, 10 of 13 in Model-Lab and 1 of 57 in the operating model. The code quotes only where the record holds a single clear quotation. That is honest, not a fault.
- **Sheets (AC3).** "Decided by: you · Record written by: the Chief of Staff" on decisions, and "Done by: … · Record written by: …" on reviews and pull requests.
- **AC8 on a list row.** The open pull request reads "Waiting for your decision", in amber and at turning-point weight. Its sheet says the same.
- **Research icon.** The tick now clears the magnifier's handle.
- **Contrast.** The lowest I measured is 4.67 to 1, on the "Your decision" tag in light.

**Does what matters stand out down a long list?** Yes, but less than it could. On a phone, bold titles are easy to pick out while scrolling. In the rows I opened:

| Project | Merges | Decisions, gates and stops |
|---|---|---|
| Service-Desk | 50 | 13 |
| Model-Lab | 78 | 13 |
| Operating model | 60 | 59 |

**Not blocking**
1. **Merges that are not to main are bold too.** EventWeight says "a merge to main". Model-Lab's "Merge main (#87, #114) into the held P-002 work" and "Merge build/definer/p002-fix-10…" are not that, yet weigh the same as your rulings. v56's code makes every merge heavy, so the builder copied the mockup faithfully. Giving merges into other branches the middle weight would do the most to make decisions stand out.
2. **A commit is quiet but not small.** EventWeight says "one quiet line". At 360 a commit is 120 high in the middle case, against about 131 for a turning point. The small line wraps, the title wraps, and "What it changed: not recorded" adds a line. Roll-up removes most commits, so look again once the two pieces are joined.
3. **The number often drops to a second line at 360,** because the usual writer is named on almost every row ("the scheduler"). EventWeight v36 drops the usual actor for its kind, and AC3 allows it, as long as an agent's own account still says so.
4. **One role, two names (AC53).** Failed spec reviews say "Done by: the Critic" when read from the dispatch log and "Done by: the reviewer" when read from a review file.
5. **Already there before this change:** some spec review rows have "not recorded" as their title. That is the recent review forms, which L-0121 puts after M7.

**One question for the joined tree, not for the owner yet:** the library says done decisions and stops read "Answered" (EventWeight v44), as v56 does. The frozen spec's J2 gives one word per state, so they read "Done". The spec outranks the library, so I did not count it against this change.

**Shots** are in /tmp/claude-0/s/833008158648/scratchpad/dr-mw-shots:
- a.png: decision rows in all three projects, and the waiting row
- b.png: 1280 wide, and the decision sheet
- f.png: a failed review, "Decided for you" and a gate
- l.png: long lists from Model-Lab and the operating model, with the research tick enlarged
- v56.png: the mockup

**Made-up parts:** pull request #9001, so the waiting row and its sheet are made up. Everything else is real records.

Nothing came from memory. I did not read the Builder's return, I changed nothing in the repository, and no browser of mine is left running.

