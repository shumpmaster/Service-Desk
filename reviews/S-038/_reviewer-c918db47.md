Verdict: FAIL (cc6f9be8..orch/S-038, at c918db47 as merged in 48622462)

The mend does what L-0305 says, and your scan is at 0. But checked rows still change their number in two ways the rule doesn't know. One happens on real history, in the third project; I made the other on a made-up project. Service-Desk's sets can't be trusted to show either.

# The two faults

**1. A new ledger entry isn't seen at all, and it can part a card.**
- The phone doesn't build the ledger's entries. A new one is therefore no step for it, not even a grey one, so `unsettled` never has it (newest.js:121 and :132 pass the ledger over).
- The entry takes the time of the merge that brought it and stands just before that merge. The merge is checked under "heading 9". Once all is read, it stands alone and says "#9" itself.
- **On real history, the full reading compared every time:**

| Project | Moments (1 and 5 pushes) | Steps confirmed | Number wrong |
|---|---|---|---|
| Third project, from point 8 | 120 | 21,908 | **10 steps, at 10 moments** |
| Model-Lab, from point 31 | 190 | 131,650 | 0 |
| Service-Desk, from point 560 | 18 | 27,522 | 0 |

- In the third project it is 5 moments at each distance: points 8, 17, 22, 23 and 34 at 1 push, and 30 to 34 at 5. I looked at all ten; each time a new ledger entry stands right beside the row.
- **Mend:** the phone can see that the ledger changed. Let an unknown step of no pull request count as able to stand at the time of any newer commit that may have changed the ledger. The ledger's own history would give those times exactly and cost fewer rows.
- **Add** the third project's moments to the runs before the last verdict. The points are of Service-Desk only.

**2. A session's start whose part isn't sure can still move its neighbours' number.**
- The rule greys the start itself, but goes on treating it as standing where the phone put it. A start has no place of its own (`place` is null), and its time doesn't change, so `unsettled` leaves it out.
- **Made up, and it goes wrong with the rule on, both ways:** a start stands by its time between a pull request and its merge. A newer commit of that session names an old spec the phone lacks.

| Where the start stands | Merge on the way | Merge in full |
|---|---|---|
| In a milestone, then at the project's level | under the heading | "#993" on the row |
| At the project's level, then in a milestone | "#993" on the row | under the heading |

- `numbersMoved` finds it, so the sets would too if a point had it. I saw it at none.
- It isn't far-fetched: today 19 of Service-Desk's 203 starts and handovers, and 7 of Model-Lab's 57, change a number near them by where they stand.
- **Mend:** a grey start or handover counts as able to stand at its own time in any part. Lock this case and the ledger's.

# What you asked

| Question | Answer |
|---|---|
| The general rule | Right for steps the phone builds and that have a place. With it off, Model-Lab's 190 moments give 1,599 lines of moved numbers, with it on 0 |
| The older-steps line | Right. The rule allows for it at every place it could stand, so a little more is grey than needed, never less |
| Folded steps with their host | Right. See the scan |
| A start's or handover's own part | Right for the row itself; its neighbours are fault 2 |
| The wider comparison | Right: none, row, heading and which number, with the line and without, and the folded steps. It found both faults |
| The sheet's grey | Right by reading, and the desk's tests pass. Colours only, and it goes when all is read. "It took" and the count under "Rolled up" have that grey at all times, so there nothing shows they are unchecked, as the locked check's README says |

**Scan for folded steps under a grey host: 0 everywhere.**

| Project | Moments | Confirmed | Under a grey host |
|---|---|---|---|
| Model-Lab | 192 | 132,288 | 0 |
| Service-Desk | 134 | 209,245 | 0 |
| Third project | 120 | 21,908 | 0 |

**What the rule holds back, of what would else be confirmed:**

| Project | 1 push | 5 pushes |
|---|---|---|
| Service-Desk | 0.1% | 0.7% |
| Model-Lab | 1.8% | 8.4% |
| Third project | 11% | 27% |

The spec's bounds are for Service-Desk, so this breaks none. The owner should know it, though: on the small project the early check gives clearly less.

# Your list: what is now neither held nor named

- **Ledger entries beside a card** and **a start's neighbours:** the two faults.
- **The lines "some steps are still loading" in a list's first 300 steps:** they part a card just as the older-steps line did. `rowsNodes` puts them in, and neither the rule nor `numbersOf` knows them. By reading only. Hold it, or name it in L-0305.
- **"Its branch" and the checks on a pull request's sheet:** live from GitHub. Not a fault, but L-0305 doesn't name them.
- **The sessions sheet's lines on how many are at work and on handovers:** drawn in the grey at all times, so the same as "It took".
- Everything else on the list is held, grey, or named in L-0305 (6).

# Time in the worker

- **Not a plain square, but a product:** rows × unsure steps × the times each may have. A changed record whose time can't be told gets the times of all newer commits. With many of those and many commits it grows fast; a phone far behind is the bad case.
- The last loop draws the list anew each time a new step falls out. In the worst case that is once per such step; I didn't count the rounds.
- `besideOf` walks all commits once for each different first commit, and keeps the answer.
- **Measured, beside your runs, on this machine:**

| Service-Desk | Without the rule | With it |
|---|---|---|
| 1 to 5 pushes on | 20 to 40 ms | 80 to 160 ms |
| 20 pushes on | 20 to 39 ms | 139 to 236 ms |

- Model-Lab takes 43 to 82 ms, and the third project 21 to 33. It is in the worker, so the page doesn't stand still, but a slow phone will take several times as long. The timing parts must be run on this code.
- **Cheap to improve:** sort the unsure steps' times once and look only at those between two rows.

# Checked besides

- The surface guard is OK on the 5 commits, and names and trailers are right.
- s038-number: 8 of 8. s038-newest, s038-short, s038-sheets and s038-putright: 44 of 44.
- **f8c738a6** came while I was at it. It takes the ground from the session's tag while it is grey, for dark. Read, and right in form; s038-number (8 of 8) and s038-sheets (4 of 4) also pass on it. I didn't measure its contrast.

# Not checked

- s038-sheet in a browser, and the sheets by eye.
- The four sets, s038-newer, s038-meet and the 147 cases: yours are running. After a mend of these faults they must run again.
- The build's join: the joining tool isn't in my copy.
- Service-Desk's full comparison beyond 18 moments.

My worktree, copies and scripts are removed, and the repository is unchanged. I stopped one scan of my own by its process id, to put it in a better order.

# Open question

May a ledger entry's neighbours wait at every push that changes the ledger, or should the phone read the ledger's history for the exact times? The first is simpler and greys more. I'd measure the first on Service-Desk before choosing, as one bound is already missed there.

