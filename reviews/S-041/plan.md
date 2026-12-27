Verdict: PASS
Outcome: The plan is right for its size and matches the version 2 the owner chose. I found nothing that fixes the old order elsewhere, and no locked test that must change.

File: /tmp/claude-0/s/833008158648/scratchpad/df41/specs/S-041.md

**Must-fix points:** none.

**What you asked**

1. **The facts hold.** On S-036's code the order is At work, icons, plan (tl-page.js:1751-1754). The two sentences are one text, drawn with a plan and while it is being read (tl-ahead.js:40, :530). The map stays on the plan below its heading (tl-map.js:1138-1141). The picture matches AC1 and AC2. I didn't measure the 860 and 874 px.

2. **Nothing else fixes the old order.**
   - S-020:435 says Now, At work now, "then Ahead". The move brings the page closer to that.
   - S-036:109 fixes the words of the icons' line, not its place.
   - In the library, only the AheadSection card holds the two sentences together.

3. **AC3 can be tested.** The marked row carries a class, so a check can read which one it is at the page's end. But "the plan's nearest row" should be named, or two people may expect different rows:
   - It is the row of the two buttons, "Change the order" and "Ask…" (`data-ahk="foot"`, tl-ahead.js:570), or the "No plan" card where there is no plan.
   - On a tall screen that row lies behind the map card, as the trial's page-end picture shows. So the owner sees the arrow beside the icons and no blue row. Say that this is meant, or the Design reviewer may call it a fault.

4. **The older tests are all there.** The three Builder tests named are the only ones I found on the sentences or the icons' place. In the locked tests:
   - s031-broken.test.mjs:11 looks only for the first sentence, which stays.
   - S-018's order check (d2-j3-screens.test.mjs:88) looks only at rows, and the icons are none.
   - The two tests to run first are the right ones.

5. **The moved sentence doesn't contradict the plan's last line.** One says no finish is estimated yet, the other that none is on record and how one is made. They repeat each other, no more.

**Lesser points**
- src/lib/tl-page.js:94 holds a second copy of the old two sentences, which I found used nowhere. Remove it in the same go, or it will mislead a later reader.
- The library's source file also holds them (docs/design/library/source/comps.py). Name it beside the card and its preview, or the next rebuild may bring the old text back.

**Not checked:** how it looks or behaves in a browser, and any test on branches other than S-036's and this one.

**D-050 flag:** I passed S-035's and S-036's plans earlier. S-035's rule for gaps between rows didn't say what happens below the last row. That is the hole J1 closes, and I didn't ask about it then.
