Verdict: PASS
Outcome: The one-lane fault and the four smaller points are mended, and on Service-Desk's real list no mark changed its lane or its place.

This covers ab176bec over 40bdfc2e alone. With it, my blocking finding on S-030's code is closed. This is not yet the verdict on the pull request.

## Blocking findings
None.

## The real list, counted again (75d446e0)

| | 40bdfc2e | ab176bec |
|---|---|---|
| Marks | 2,504 | 2,504 |
| Commits and merges on the right lane, checked against git | 2,044 of 2,044 | 2,044 of 2,044 |
| Map height | 278 px | 278 px |

Between the two builds, **no mark moved**, either while the list is grey or after. Every cut counts the same. So the new rules for deployments, checks and statuses change nothing on Service-Desk's map today.

## The five mends
I undid each in a scratch copy to see whether a test fails.

| Mend | Right? | Undone, a test fails? |
|---|---|---|
| A lone branch's switch is shown | Yes | Yes |
| A deployment or check of a merge into main stays on main, a planned sprint's too | Yes, as AC1 says | Yes |
| A commit status goes on its commit's lane; one on a merge into main stays on main | Yes | Yes |
| The pointer stays in the new middle after a resize | Yes; the row is still held | Yes |
| "List all" is short again once the panel closes | Yes, by all four ways of closing | **In part** |

**The gap in the last one.** `closed()` does two things: it hides the switches on the page, and it sets `s.listed = false`. If only the second is removed, all 15 tests still pass, but the next redraw brings the whole list back. The build itself is right.

One line closes the gap, straight after "the short list again" in that test:

`q('[data-map-lanes]').click(); assert.equal(left(), 3, ...);`

With that line the build passes, and the fault is caught. It doesn't block; please add it with the next change to the file.

The note for S-031's Builder in `branch-map.md` is right about where the kept line is cleared and why.

## What I ran
All in scratch copies, one file at a time, now deleted. No browser and no suite.
- **Desk tests, all passing:** s030-lanes 15, s020-map 14, s020-map-2 9, s020-map-3 5, s027-jumps 19, s027-unfinished 19, s028-float 11.
- **The join:** a fresh one gives the same `src/joined.json`. The served copy of `tl-map.js` equals its source.
- **The surface guard** passes, and the commit has its trailers.

## Still needed before the pull request
- AC6's times, on a quiet machine.
- The locked S-030 and S-027 files on the final head. s030-switches and s030-room matter most, as this commit touches the panel and the pointer.
- s028-timing on f070f46a and on this build, to see whether the longer map slows the panel.
- The four corrections to the owner's draft from my first review.

## Open questions
None. My question for the Definer is answered: AC1 makes no exception for a planned sprint, and the build now follows it.
