Verdict: PASS
Outcome: At 7a7aa3f6 I found no new way to be stuck, and no row vanishes for a phone that never gave up on a file. The merge adds nothing of its own. One flicker remains, and only for a phone that did give up.

This is my verdict on c5a182ea and the merge. The one for the pull request waits for the locked results and GitHub's run.

## Your two questions
1. **Drawing without holding.** I switched the connection off and on, with a slow set and with a set that never came:

| The phone's own list | Offline | Back online | Ends |
|---|---|---|---|
| Never gave up | Drawn, grey | Stays drawn; no set asked for | As it always did |
| Gave up on a file | Drawn, grey | **Goes empty** until the set lands, or for 30 seconds | List drawn again |

   - **Not stuck:** the 30 seconds count only connected time, and a short drop does not start them again.
   - **A read never finished** is still not drawn, online or offline.
2. **The merge.** 7a7aa3f6 is exactly what Git makes of c5a182ea and 335fb680, file for file. Against main it brings the mend, its desk tests and the locked check only. The served copies of both modules match their sources.

## Can wait
- **The flicker on coming back online.** An owner reading that list offline sees it disappear when the connection returns, and again each time it drops and returns. Only a phone whose own read gave up, and which has not yet had a set, can meet it. Mend: once such a list is drawn in an opening, keep it, grey, until the set takes its place.

## Points from last round
- The offline list and the commit without a time are both mended.
- The code now says plainly that a rewritten main is not covered.

## The pull request's text
My six sentences stand. Replace the seventh with: "If your phone's own list is missing even one file, it waits up to 30 seconds for the ready-made list before it shows. With no connection it shows at once, in grey." Leave out the claim that it shows nothing offline.

## What I ran
- Six desk test files, one at a time: 51 passed, none failed. `s027-unfinished` is 15 of 15.
- The build passed.
- The connection trials above, on the real code in Node.

## Not checked
- The locked check: I read its text, not a result. It covers the owner's case, a read that gave up, one file never given, and no set to be had. By my reading it has no offline case, so the Builder's own test is the only one for that.
- Any browser or iPhone. I did not check whether the flicker loses the reader's place or closes an open card.

My copies are deleted and nothing of mine is running. Nothing here came from memory.

**Open questions:** none. For the pull request's verdict, send me the locked results with the commit they ran on, GitHub's run, and the text.

