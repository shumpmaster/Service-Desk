S-052 part 1's checks are run and committed, and all three files pass with the right stand-in. The Reviewer's five points are in, and I corrected two of my checks along the way. The Reviewer should look at those two before the checks are locked.

- **Commit:** `d867bfb0397920b60060654310d86f89ddff6dc1` on `build/check-author/S-052`, in `/tmp/claude-0/s/833008158648/scratchpad/ca52`. It isn't pushed.
- **Surface guard:** OK. Only `tests/acceptance/S-052/` changed, and no older locked check was touched.
- **Programs:** the last one stopped at 09:19 UTC, and my scratch folder is gone.

**Your four steps**

| Step | Result |
|---|---|
| 1. The new cases, right stand-in | Older step folded into a later row: green at once. Only steps with no time drawn: green after correction 1 below |
| 2. The faults | `folded`, `astray` and `timeless` are each red in the case meant for them. `always` is red in the no-time case too |
| 3. `nomend` on the press file | Every press of the gap line is red, by touch, key and script. The list's button is red in all five script cases, and green by touch and key |
| 4. All three files, right stand-in | The first run had one red, correction 2 below. The rerun after it was all green, in 361 s |

The key case with the list's button off the screen fits its setting. The new rule on parts and order in time is green on every press.

I didn't rerun the other 34 faults after these changes, only `focusgap` and `focusbody`, which are still red. S-035's checks weren't rerun either.

**What I corrected**
1. **Only steps with no time drawn:** my sample was wrong. Rows that stand on no branch of the filter stay drawn when every branch is filtered out. The sample now has newer pull requests, and those rows lose their time.
2. **A push as the line is pressed:** this went red once, with the machine at a load of about 8.
   - **Cause:** if the push is drawn before the check reads the focus, the desk's redraw has already dropped it. I showed this by reading later: the old check went red, and the corrected one stayed green.
   - **Now:** in this case alone, the press must put the focus right in at least one picture. All other presses are judged as before.

**For you to decide: the focus after a push.** With the stand-in over today's desk, the focus was lost in all three openings where I looked after a push had landed. A keyboard or VoiceOver user would probably lose their place then. The plan doesn't mention it, so no check asks for it, and the README lists it as unchecked. If it should be fixed, it needs a line in a plan, perhaps part 2's, which is about new steps landing.

