S-052 part 1: the checks are finished and proven, and can be locked. My last program stopped at 08:46:21 UTC; since then I ran only light git commands.

**Commits** on build/check-author/S-052, not pushed; the surface guard is OK for both:
- 7d0c26f0b95bc47cef31e01b4d231c038b30ac74, the checks as first written
- 1a598c6252dc93bdfcb1951d551f283f617706fe, the last mends, the proof and your three readings

They touch only tests/acceptance/S-052/. No older check was changed, and I found none that must be.

**What this run showed**
- **The whole suite with the right stand-in:** green, all three files, 4 min 54 s with one browser.
- **S-035's look and length pair:** green on today's desk. The Builder must run it again on the built code.
- **The card case:** its first sample was wrong, so I mended it. It is now green with the line right, and red with "it stands inside a card" when the line is under the heading.
- **The seven faults left** (card, double, eager, blink, drifts, keyonly, nothingread): each turns its check red. In all, 37 faults have each been seen red. That includes the line with no mend, and corrects the "27" in my last report, which was miscounted.
- **"eager" is caught indirectly.** The check says steps came in before the pointer had reached the line; it doesn't name the early load.

**Your readings are in the README**
1. **No row being read:** I added a press of each control with the page in the plan below Now, beside the two at Now. All four want the page still to 2 px. The focus goes to the step that stood right under the line, or back to the list's button after that button. Without the mend both plan cases are red: the page jumps about 7,900 px. There is no case with nothing at all near the pointer, and the README says so.
2. **The step itself:** the element with `data-event`, at the pointer.
3. **Two earliest steps at one moment:** the line may stand above either, but there is exactly one.

**What I had read of the code:** the README names four samples for the Reviewer to look at first:
- the page opened again with the owner's milestone kept open
- the ten newer commits that make the list begin with a card
- the quiet Model-Lab
- the half-read list

**Which check covers what:** as in my last report, with AC2 now at 16 presses instead of 14. The README has the table.

**Can't be checked here**
- VoiceOver itself: once on a real iPhone after the deploy.
- "Every part folded" word for word, as the sample always has steps outside any milestone. A filter that leaves no step, and a list whose newest steps are all the owner's, stand in for it.
- A day heading, as the page drew none in these samples.

Part 2 has nothing written, as you asked. My scratch folder is removed.
