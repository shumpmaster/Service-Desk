Verdict: FAIL
Outcome: The glass is the approved one and the page can do no harm I could find. But the two screen recordings, which are the plan's real scrolling measure, do not cover the same stretch of the list. Fix that before the owner spends time on them.

The rest is close to ready. The owner can get through the five parts alone, and the low-sitting pieces in the pictures come from the photograph, not the page. I read the code at 3480e904 and made one short browser run, in Chromium on sample data. I did not use an iPhone.

## Blocking

**B1. The glass and solid recordings scroll different stretches.** (AC8, specs/S-028.md: "10 seconds' steady scrolling through the same stretch of Service-Desk's list"; :145 asks for that limit.)

I pressed "Scroll with glass", then "Scroll with solid", as part 5 tells the owner to:

| | Glass, first | Solid, second |
|---|---|---|
| Rows drawn at the start | 20 | 39 |
| Loads earlier rows while recording | Yes, 19 more | No |
| Path | Down to about 5,500 px, then back up | Down only, to 6,732 px, past the last rows |
| Share of time the bar is drawn back, with no blur | 59% | 77% |

- **Why:** the page works out its start and end once (src/public/glass-trial.js:196-199), then jumps to the top of the list. That jump sets off the desk's own "load earlier rows" (src/public/timeline.js:1570). The list grows, so the next recording gets a different start or end.
- **Why it matters:** the glass recording also carries the work of drawing the new rows. A late frame there could be blamed on the glass, or a real difference hidden. The owner might then choose a plainer glass on a false figure.
- **Part 2 is exposed too:** it uses the same code, with the end fixed before the rows load. I did not run it.
- **What a fix must show:** both recordings start and end on the same rows, in the same direction, with no rows loading in either, whichever is pressed first.

## Your questions

**Is it the approved glass? Yes.** I compared computed styles with the mockup, in light and dark. Tint, sheen, blur, rim, inner edge and shadow match on the bar, panel, tab bar and round button. Nothing around those four has opacity, a filter, a mask or a clip.

**Are the pieces 30 to 60 px low a fault? No, it is the photograph.** On every frame I sampled while it scrolled, the top row, tab bar and round button were laid out at exactly 0, 762 and 765 px. My own picture, taken mid-scroll, still showed them about 64 px low. The top row, map card, note and buttons all shift together, which fits a picture taken a few frames behind the scroll. Safari could still behave differently, and the recordings would show that.

**Will the owner get through it alone? Yes, with N1 fixed.** The steps are in order, the words are plain, and answers survive a trip to Settings in the same tab.

**Does it ask for more than the plan needs? A little.** The model, iOS version and two recordings are required by AC8. Part 2's 45 seconds are not; the page itself calls it "a first look". Yet "Done" will not appear without it.

**Does it answer everything in :145?**

| Asked | Answered? |
|---|---|
| Safari draws the blur | Partly; see N2 |
| Panel's glass whole, no flash or blank, ten times | Yes, by the owner's eye |
| Reduce Transparency | Yes, by the owner's eye, with no "right" answer hinted |
| Increase Contrast | Yes, by eye and by the page |
| AC8's scrolling limit | **Not reliably; see B1** |
| Coloured rows counted | Yes. The rule matches AC7 and J2, leaves out `owner-verdict`, and counts rolled-up rows apart |

**Can it do harm? I found no way.**
- **Live desk:** on any address but the preview or a local machine, it stops before loading the desk's code and says "This page works on the preview only."
- **Network:** the trial's own code makes no request. The desk underneath makes its usual reads. In my run every request went to the local test server.
- **Stores:** it only reads the desk's kept list. Its one write is its answers, in the tab's session storage.
- **The desk underneath is real:** on the preview it keeps its usual notes on that device, and its buttons still work while the panel is closed, as on any preview visit.

## Not blocking, worth fixing in the same pass
- **N1. The flash question has its buttons the other way round** (glass-trial.js:27). It reads No, Yes; the other three read Yes, No. Someone tapping down the column would answer the most important question wrongly. The summary shows a "Yes" there in red, which may catch it.
- **N2. One blur question covers four pieces.** The owner answers with the panel open, so a tab bar or round button with no blur could be missed. "Safari takes the blur" in part 4 only means Safari accepts the setting, not that it drew it. Ask about the bar, tab bar and round button with the panel closed.
- **N3. Part 5 does not say where to send things.** Please also check that the owner's channel accepts two uncut iPhone videos. I could not check that.
- **N4. The top row is not quite AC8's.** The project and phase pills have the tint and shadow but not the approved rim, and the bell still looks plain. :145 does not ask about the top row, so this is for the real build, unless the owner is told to judge it.
- **N5. The drawn-back bar under more contrast.** The mockup turns that thin line to full text colour (:176); the trial leaves it paler.

## What I could not check
- Anything in Safari: the blur itself, flashing, the two settings, and real frame times.
- The page behind the preview's sign-in.

I changed nothing in the repository, and my scratch folder is deleted. The Builder's pictures are untouched.
