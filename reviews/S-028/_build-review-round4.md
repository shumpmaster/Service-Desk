Verdict: PASS

Outcome: The bar no longer takes the page's own height notes for a move by the desk, so a glide keeps it drawn back. Nothing about whose scroll wins has changed. No blocking points.

This covers 0c3350d0 and 06aae194 by themselves, not S-028 as a whole.

## The glide (by reading, no browser)
**What changed:** one new note, `movedY`, which only the bar reads. It is set when the desk draws or moves the page, not when a height is noted. The rules for ending a landing, holding a row and spotting a running scroll still use `landedY` and `deskY`, as before.

| Way in | Does the hand win? |
|---|---|
| Jump, round button, event link | Yes. The first touch, wheel turn or scroll ends the landing, and the bar then follows the hand. The desk's later frames stop too. |
| Back to a project's page | Yes, the same. |
| Back to home or another page with a kept place | **Not always; main has this too.** See below. |
| Tap on the bar during a glide | Yes. While the panel is open the page's scroll is ignored, and closing starts from where the page stands. |
| Offline and back | Yes. It only draws again. A drawing during a glide can hide one scroll report from the bar, and the next one corrects it. |

**Main's fault on the way back:** when home is still too short for the kept place, each drawing scrolls to that place again, for a few drawings. A hand's scroll does not stop this, because `ownerMoved` acts only while a project's page is landing (`restorePlace`, the last `scrollTo`). On this branch the bar also comes back full at that moment. It belongs in the Builder's separate mend.

**Main's `hold` fault: neither better nor worse.** What `hold` decides from is set exactly as before. If it wrongly moves the page, the bar still ignores that move.

## Should be looked at, not blocking
1. **The browser's own shifts now count as the owner's scroll.**
   - When something above the reader grows and the browser moves the page to make up for it, the height note used to cover that. Now only `hold` does.
   - `hold` does not run on home, after a tap since the last drawing, or more than 2 seconds after a drawing on a page that is up to date.
   - There, a shift of over 14 px can draw the bar back for 0.6 s with nobody scrolling. S-028 AC3 says a read that changes nothing never moves it. Turning the phone may do the same.
   - Please try one case in the browser: at rest on home, and on a page after a tap, something above grows.
   - The bar's comment, "by the desk or the browser", is no longer true.
2. **A second tap on the closing shade now reaches the page.** For about 0.3 s, a double tap to close can open the row behind it. Before, the shade took it. Lifting only the bar above the fading shade would mend the lost tap without this.
3. **No desk test holds the glide.** The new test reads only the style rules. The locked check "through the glide after a flick" holds it, so please rerun that one.

## The rest
- **Round button: right.** `.tl button` was the stronger rule and removed its background. The new rule beats it, and the solid forms follow. The fault is on main too.
- **The 6 px gap: fine.** It is 1 px off the approved mockup. One line in the pull request is enough. That the longest name fits at 390 px is the Builder's figure.
- **06aae194: right.** The locked reader accepts words or no value at all, and refuses an empty one. Leaving it out hides nothing: the check that needs the line still fails without it.

## What I ran
One at a time, on 06aae194: `s028-float` 10, `s027-read` 13 and `s020-home` 33. All passed.

## Not checked
- Any browser or iPhone, the locked S-028 files, the whole desk suite, the build and the governance checks.
- The contrast of the round button's icon, now that it has real glass behind it (AC5's 4.5:1).

My copy is deleted, nothing of mine is running and the repository is unchanged. Nothing here came from memory.

**Open questions:** none new.

