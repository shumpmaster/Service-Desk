Verdict: PASS
Outcome: A list read whole stays on the screen while a later commit is read, it says it is still checking, and the put-back gives way to the owner. No blocking points; one small guard should go in before this joins next week's pull request.

This covers 8e804fe6 and 7d7b7254 over main 15c9e231.

## Does a list stay though it should go?

| Case | What happens |
|---|---|
| Withdrawn, refused, or named by the stop record | It goes. Taking a list away clears the mark this change relies on (`pageAsOf`), so an unfinished read under it is not drawn. |
| Unfinished read kept from before (L-0157) | Still never drawn. The desk tests for it pass. |
| **A read that became whole but was never built into a list** | **A gap, see point 1.** |
| Main rewritten under the phone's own list | The old list now stays while every record is read again. See point 2. |
| Another project opened meanwhile | Nothing crosses over. Each project has its own mark, and the row held back belongs to one address and is dropped at the next place drawn. |

**Told as current when it isn't? No.** While the next commit is read, the page's state is "checking" and the plan, records and branches count as unread. The list's time stays that of the last whole read.

## Should be mended, not blocking
1. **A half-read list can be built and drawn, and kept on the phone.**
   - It happens when the pull requests go unanswered until the phone's own read ends, and a new commit then arrives.
   - No list has been built by then, but the page may now draw. So `readPage` builds one from the part-read records.
   - I got this on the stand-in: 0 rows, then 28 rows with the new commit's records still out, then 30 once whole. By reading, the old code would have waited.
   - The rows said "checking" and none was untrue, but it is the kind of list L-0157 rules out.
   - A guard in `readPage` closes it: with no list built yet and the read not done, build nothing. Please add a desk test.

## Can wait
2. **Main rewritten.** On the stand-in, 27 rows of the old main stood for four minutes under "checking", until I let the read finish. On Service-Desk that read can take tens of minutes. A list kept from an earlier opening already did this, and it is very rare. The comment "Not covered: main rewritten…" should now name this case too.

## Does the put-back fight the owner? No, by reading and by the desk tests

| What the owner does | Result |
|---|---|
| Scroll, touch or key | The held row is dropped at once, also in the middle of a glide |
| Jump or round button | The landing goes first, and the held row is cleared before it |
| A fold | The tap drops the held row before the fold redraws |
| Typed words | The first key drops it |
| A tap inside a sheet | It stays, rightly: nothing on the page moved |

- **The browser's own shift** when the page gets shorter is not taken for the owner's hand, because the desk notes where the page stood after drawing.
- **7d7b7254 does what I asked.** Any scroll, touch or key ends the pull to a kept place, and the place then saved is the owner's own.
- **The map's height:** the change in `sandbox.js` is right. Markup that gives way to elements is now cleared and filled in one drawing. The core screens share this code, and there it can only fill sooner.

## For the joins that follow
- **S-028 changes the same lines.** Its rule that a tap on the bar or panel is no move of the owner's must come before the new line that drops the held row. The two new `deskY` notes need its `movedY` beside them; S-028 already has that.
- **S-029:** whichever merges second needs a new sync of `src/joined.json`.

## What I ran
- One at a time: `s027-read` 14, `s027-unfinished` 17 and `s020-rows-2` 35. All passed.
- One light trial, for points 1 and 2.
- The served `scheduler.js` equals its source.

## Not checked
- The 18,058 frames, S-027's twelve locked files and the whole desk suite. Those are the Builder's, and this pass rests on them.
- Any browser or iPhone. One case is worth a look there: Back to home while home is still short, where the browser may restore its own scroll at the same moment.
- The governance checks and the mend of Model-Lab's grey.

My copy is deleted, nothing of mine is running, and the repository is unchanged. Nothing here came from memory.

**Open questions:** none.
