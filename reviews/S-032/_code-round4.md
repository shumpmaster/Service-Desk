Verdict: PASS
Outcome: By reading, c556b875 is right: of all the files, the kept rows read only the plans, and I found nothing that would now show late or never. **This covers the code alone and is provisional; I have run nothing.** S-032 as a whole can't be accepted yet: by L-0201 Model-Lab misses its 5.5 seconds, which AC1 makes a stop until the owner answers.

Reviewed: 41869b0c..c556b875. It touches tl-page.js and its identical copy, src/joined.json, the handover note and one new test.

## What I tried to break
| Try | Result |
| --- | --- |
| Something else `listParts` reads from the files | None. `planNames`, `planMilestones` and `planOf` all take only `docs/projects/<name>.md`. The new comparison takes everything under `docs/projects/`, which is more, never less. |
| Specs' milestones, sprints, titles, sessions, handovers | They reach the rows through events, levels and sessions, each still compared as before. |
| Later work, cards, handovers, open sheets and readers | Drawn from the page's own files, which are always the newest. Ahead's kept drawing compares the files itself, so it is still made again. |
| A plan changed in place | Seen when a new set of files is handed in, because the texts are noted when the rows are made. Handing in the very same object again is not looked at, just as before. |
| A plan added, removed or renamed | The rows are made again. |
| A stale map after the grey ends | No. A newly built list brings a new events list, so nothing old is kept. If the list stays the same, the merges' lanes and drafts are part of the map's own comparison. |
| A stale filter count | No. Counts belong to the map, and are made again with it. |
| A stale fold | No. Open folds are worked out at each drawing and never kept with the rows. |
| Two projects sharing the kept work | No. It is kept per events list, and the project's name is compared too. |

**One thing I checked because this change could have exposed it:** the map's own comparison leaves out which merges went into another branch (`offMain`). That is safe, as `offMain` always comes with the same built list as the events.

## Findings, none in the code
1. **L-0200 doesn't name this third saving.** It allows dropping work "whose result is the same without it, and only that", then lists two things: a spec's header read once, and no search on a timeline page. This one fits the principle but isn't on the list. Add it to the ledger before the merge, and name it in the pull request.
2. **Model-Lab's limit is open (L-0201).** The median is 5.6 seconds against 5.5, with 12 of 17 openings over. The handover note now says so plainly. This change may alter that figure, so time this hash before the owner is asked, or tell them the figure is from 068c2988.

## Do the four tests test what they name?
Yes, by reading.
- The first checks that both the list and the map are the very same, while the page's files are the new ones.
- The others cover a plan changed, added, removed, renamed or changed in place, and new levels, sessions or events.
- **Not covered:** two projects, and the moment the grey ends. The code for the first is unchanged. The second rests on the locked S-030 and S-031 checks and on my own trial.

## To run on c556b875, once you say the machine is free
1. Desk tests, one at a time: s032-plans, s032-taps (also against 068c2988's code), s032-head, s027-weekly, s027-jumps, s018-events and s020-shell. Then the other S-025, S-027, S-030 and S-031 files, and the core's ac49, ac84, ac89 and ac91.
2. The locked S-032 checks, s032-land at least ten times, and s032-rerun.mjs (refuse, merges, checking, grey).
3. S-029's join check, the two library copies, and the ownership check.
4. My own trials:
   - rows and map with and without the kept work, over random orders of files on the real projects' lists
   - old and new eventbase.js on the same lists
   - a fold tapped around the list landing and around the head being taken away
   - core to timeline and back in a browser

## Not checked
- Any test result or timing.
- The commit's "6 times in one opening".
- Whether the sums in src/joined.json are right.
- Anything on an iPhone.
- The pull request's text, which must open with "What this means for you".

## Open question
- For the owner, through you: is Model-Lab's miss of about 0.1 second set aside for this build?

I changed nothing in any repository.
