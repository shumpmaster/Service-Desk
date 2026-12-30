# B. S-052's two additions
Verdict: PASS

## Does the plan carry the focus after the push?
**Yes, for this case.**
- AC2 says the keyboard's or screen reader's place "goes to the row being read".
- J1 names "a push landing as the line is tapped" as a case where the tap must still work. A place that is gone by the time the page is at rest isn't there.
- The check asks no more than that: one press, one push that lands with it, then where the focus is. It names no way to build it.

**Two limits, so that nobody reads more into it:**
- It isn't a rule for every later push, nor for a focus the owner has moved.
- The plan doesn't say it in one sentence, so the Builder should hear of it now. In practice, the row must be drawn as focusable by the desk itself.

## Was the lost focus the stand-in's fault?
**Yes, that is shown.** I ran the push case four times on one copy of the desk:

| Stand-in | Result |
| --- | --- |
| `right`, the mark stays on the row | green |
| `focusundrawn`, the desk's redraw takes the mark off | red only after the push: "the focus is on nowhere" |
| `focuslost` | red after the press and after the push |
| `focusbody` | red after the press and after the push |

- The first two differ only in whether the mark (`tabindex`) survives a redraw. So the loss comes from the missing mark, not from the push.
- The desk's code agrees: its redraw takes off every attribute it didn't draw itself (src/public/sandbox.js:195-198). I found nothing there that takes the focus away otherwise.
- The earlier word that the desk drops the focus after a push can be withdrawn, and the README no longer says it.

## What else held up
- The focus must now be right at rest. Before, one picture with it right was enough. That is stricter, and right by AC2.
- The case stops as a wrong setting if the pushed step is drawn before the older ones came in. So it can't pass on the wrong order.

# What I ran
