Verdict: PASS
Outcome: S-032's code at c556b875 does what the plan asks in everything I read and ran. On a slow line a long list's newest steps show first, greyed. The whole list then takes their place without losing a fold the owner has just tapped. **This is a verdict on the code only.** Before the merge, three things outside it are still needed: the builder's locked runs green on this hash, the times, and the owner's answer on Model-Lab (L-0201).

Reviewed: bc72bc91..c556b875, against specs/S-032.md and L-0190 to L-0201. This replaces my earlier verdicts.

## Findings
**None that blocks.** My first review's two faults are mended, and each has tests that pass:
- **B1:** once a head's 90 seconds have run out, no head is drawn again in that opening (L-0198).
- **B2:** the weekly check reports a list that should have a head and has none, with the reason. One left out for its size is only a note.

**Small points, no mend asked:**
- **A fold tapped just as a refused head is taken away loses that tap.** I saw it twice, with taps 9 and 14 ms before the rows went. When the next list came, the fold was as it was before the tap, never open and empty.
- **src/lib/eventbase.js could give the wrong one of two files for the same spec,** if a file were taken out of the same set of files and put back in place between two looks. My random trial found this case and no other. I found nothing in the desk that edits a set that way.

## The builder's choices
- **All five of the first build's choices** are in the plan or a fair reading of it. L-0198 settles that what lies ahead is drawn under every greyed list.
- **The three savings that shorten the grey** are now named in L-0200.

## What I ran, on c556b875
| Run | Result |
| --- | --- |
| 99 desk test files: S-018, S-020, S-025, S-027, S-029 to S-033, ac49, ac84, ac89 and ac91 | all pass, none red |
| The four tests skipped in that run, done again with the projects' clones | pass (the clones are older than today's main, and no pull requests were given) |
| The join check | PASS, all four sums |
| src/lib against src/public/lib | the shared files are identical |
| Ownership check | each of the builder's four commits is OK. Over the whole branch it names seven check-author commits, which came with the locked checks, as expected |
| .github and src/public/index.html | untouched |

**My own trials:**
- **The tap mend, in a browser:** a milestone tapped, and the page made to draw itself in the same moment.
  - On 068c2988 the tap was lost all four times: opened or closed, with the head or the whole list.
  - On c556b875 it held all four times, with the right rows, and the map marked the right milestone.
  - The builder's s032-taps tests also fail on 068c2988, three of four. The fourth is a guard and passes on both.
- **A tap around the list landing:** 24 openings, taps from 87 ms before to 161 ms after. Every fold stayed as left, and none was open and empty. The old code passed this trial too, so it shows no harm but does not prove the mend. The trial above does.
- **A tap around a refused head going:** 14 openings. In six of them the tap found a fold: the two lost taps above, and four later ones that held. No page errors.
- **Kept rows and map:** 720 random changes to the files over three projects' real lists, each compared with rows made afresh, and the map at every tenth. No difference.
- **Old and new eventbase.js:**
  - The real lists of three projects come out the same, byte for byte.
  - Over 344,000 questions on randomly changed files, the only differences were in the two-files case above.
- **Core to timeline and back, and a reload:** eight core screens measured the same before and after, and two of them after a reload. A timeline page held none of the parts that are no longer looked for. No page errors. None of these screens drew the old branch lines in my sample, so those rest on their desk tests.

## Not checked
- **The runs that are the builder's:** the eight S-032 files, s032-land ten times, s032-rerun, and the 33 S-027, S-030 and S-031 files. I have not seen their results.
- **All times and sizes,** AC1's and AC2's, and Service-Desk's 20 seconds on normal.
- **How it looks,** which is the design reviewer's, and anything on an iPhone.
- **The pull request's text.** It must open with "What this means for you", and by L-0200 say that the grey goes sooner, and why.

## Open question
- For the owner: is Model-Lab's miss set aside for this build (5.6 seconds against 5.5 on a weak signal, timed on 068c2988)? By AC1 it is a stop until answered.

I changed nothing tracked, and my scratch copies are deleted.
