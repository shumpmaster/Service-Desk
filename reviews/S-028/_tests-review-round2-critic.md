**Verdict: FAIL**

**Outcome:** All three round 1 must-fixes are met as I meant them. Four of the six loosened checks lose nothing that matters. The other two each take away a promise's only automatic check: the 10 px between stacked buttons, and the bar staying drawn back while the page glides after a flick. Both are small additions to the tests. The plan doesn't change, and nothing needs the owner.

I only read the files at e45139f6 and ran nothing. **D-050 flag:** the 320 to 360 px change follows my own round 1 note. I didn't see then that 320 px may have been the only width where the buttons stack. That miss is mine.

## Round 1 must-fixes: all met
1. **Round button:** found by its lasting mark, not its spoken name. Missing on a project's page, it now fails the glass, solid and contrast checks (s028-glass.test.mjs:17, :66, :86).
2. **100 and 600 ms:** each is held by the median of five openings, done once more if missed (s028-timing.test.mjs:10-17).
3. **All fourteen kinds** are now in the matrix (s028-rows.test.mjs:64).

## Must-fix

**1. s028-cards.test.mjs:63-75: "10 stacked" (AC1, specs/S-028.md:22) may never be measured.**
- Each card has two buttons. The approved mockup says that at 360 px they "still share a line" (needs-you-floating.html:179).
- The test asks for at least one pair side by side (:74), but never for a stacked pair. If none stack at 390 or 360, any stacked gap passes, 0 px included. README :86 lists the loss only as "buttons that break between 320 and 360 px".
- Fix: also require that at least one stacked pair was measured. If 360 px gives none, open the cards at 320 px only to force stacking. Judge only the 10 px and the touch areas there, and nothing else.

**2. s028-lib.mjs:65-66, :134-140: no check scrolls as a flick does.**
- Every check now reports a wheel turn with each step. After a flick, an iPhone sends only scrolling: no touch, no wheel. That is how the owner mostly scrolls.
- A desk that counts scrolling as the owner's only for a moment after a touch would pass everything, then bring the bar back mid-glide. README :39 nudges the Builder towards that shortcut. AC3 wants the bar drawn back until 0.6 s after scrolling stops.
- The README is open about this loss and puts it first on the iPhone list. That is still late to find it.
- Fix: add one check. One touch, then about 1.5 s of the desk's time of downward steps with no wheel or touch. The bar stays drawn back throughout, and comes back after the page stops. Add a matching fault to the proof. Leave every other scroll as it is.

## The other loosened checks: acceptable
- **The 30 px scroll, seen within half a second:** fine. The plan gives no time for drawing back, only the distance, and a 200 px threshold still fails. The bar's *return* is now held tighter than before, at 520 to 760 ms.
- **The bar's number, waiting up to 8 s:** fine. A number that never comes still fails.
- **Cards measured once still:** fine. The plan sets how they look, not how soon.
- **Handover rows, judged at both edges only:** fine. The row's own card covers the middle, and the other thirteen kinds are judged there.

## `ownscroll`: in the plan's words, not a new demand
- AC3 says "A read that changes nothing never moves it", and its table speaks of the owner's scrolling. The desk moving its own page as a read lands is neither.
- The Builder does need telling, and README :39 does so. Add how: S-027's code already notes where the desk itself put the page (`landedY` and `deskY`, src/public/timeline.js:986-1001). Using that is safer than timing touches, and it handles the glide too.

## Does anything lean on what changed in S-027?
I found nothing that does. The tests' folder now holds S-027's build, and the names they rely on are there: the round button's mark, "Back", "What the words mean", and `reading`. The scroll notes above are the same in that folder and in the bu27m build. The whole run on S-027's build is still the real proof.

## Can wait
- **s028-rows.test.mjs:24, :64:** a session's start that is `waiting on you` is expected to be amber. AC7 (:69) lists "session rows" as uncoloured, while J2 puts `waiting on you` first. J2's order is the right reading, and no such record exists today. Say so in one README line.
- **s028-count.test.mjs:52-53:** the title says "a read that changes nothing", but the check pushes a commit. Say "a read that brings nothing new that waits".
- **README :3** names reviews/S-028/tests-round1.md. The file there is `_tests-review-round1-critic.md`.

## Could not check
- Any result: the whole run on S-027's build, the fault pairs, or whether buttons stack at 360 px in this browser's font.
- The exact changes since round 1. I have no Git, so I relied on the README's list and on reading the files.
- Anything on an iPhone.

Once these two are in, a short check of the changed lines is enough. If the run on S-027's build changes any test, I should see those lines too.

