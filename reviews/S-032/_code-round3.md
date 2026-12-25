Verdict: PASS
Outcome: By reading, the mend at 41869b0c is right. A tapped milestone or sprint should stay as the owner left it, with its steps in it, whichever drawing comes first. **Provisional:** I have run nothing. My runs on this hash come before a verdict to merge on.

Reviewed: 068c2988..41869b0c. It touches only timeline.js, tl-map.js and its identical copy, src/joined.json and the new test.

## What I tried to break
| Try | Result |
| --- | --- |
| A fold the page opened itself (jump, landing, Show on timeline, newest step's) taken as a tap | No. It stands as drawn (`data-drawn`), so `foldTapped` returns null. No code of ours opens or shuts a list fold afterwards. |
| A close lost | No, except in the first two small points below. In the page's own drawing it is noted first. In the desk's drawing the element stays closed until its word comes. |
| A tap noted twice | Harmless. Opening or closing the same fold again changes neither the list's record nor the map's. |
| A tap undone by the late word | No. After the page's own drawing the old fold is off the page, so its word never arrives. After the desk's, the word is the first note of it. |
| S-027's hold | Kept. Folds drawn open and still open are held. A fold tapped but not yet noted has no rows to hold. |
| AC48 | Kept. An address change still draws a fold anew where its state differs, and a close there still goes to `shut`. |
| The map's chosen milestone | In step. It is set before the drawing, so the map is drawn with it. |
| A tap as the whole list lands | Held. The fold keeps its key if it is drawn the same way, so the element stays, and its word then brings its rows. |

## Small points, not blocking
- **The head taken away within milliseconds of a tap:** the fold leaves the page with the rows, so the tap is lost. When the list returns, that fold is as it was before the tap. It is never left open and empty.
- **The page opening or shutting the same fold in that same moment,** as when a newer step moves the newest fold: the fold is drawn anew and the word is lost. An opened one has its rows, but the map may not mark it. A closed one stays shut for now, but could open again if it becomes the newest step's fold later.
- **Two milestones opened within milliseconds:** both stay open, but the map may mark the lower one, not the last tapped. `noteTaps` goes down the page, not in the order of the taps. A person can hardly do this.
- **The map filter's own panel** has the same old weakness: a page drawing between the tap and its word closes it again. It was there before this change and is outside this fault.

## Do the four tests test what they name?
Yes, by reading. They use sandbox.js's real patching, and a fold taken off the page can't send its word, as in a browser.
1. **Opened just before a drawing:** both kinds of drawing, a milestone and a sprint, their rows, and the map's mark.
2. **Closed just before a drawing:** all four kinds of fold it names, and which record each close goes to.
3. **Two at once:** neither is lost. It doesn't check the map's mark.
4. **The page's own folds:** covered for the newest step, an address and a jump. The "Show on timeline" link is made by the test, not the page's own.

**Two gaps:**
- None uses a list with a head, so a tap in the moment the list lands, or the head goes, rests on the locked s032-land and on my own trial.
- I can't tell by reading whether each fails on the old code. I will run them against 068c2988.

## To run on 41869b0c, once you say the timing is over
1. s032-taps here and against 068c2988's code. Then the desk files listed in my last report.
2. The locked s032-land at least ten times, as it was red 2 in 10, then the other S-032 checks and s032-rerun.mjs.
3. S-029's join check, the two library copies, and the ownership check.
4. My own browser trials: a fold opened, and one closed, in the frames around the list landing and around the head being taken away; and the trials named last time.

## Not checked
- Any test result, or the 2 in 10.
- Whether the sums in src/joined.json are right.
- Anything on an iPhone.
- The pull request's text.

## Open question
None. The faster grey may still want its ruling, as I said last time.

I changed nothing in any repository.
