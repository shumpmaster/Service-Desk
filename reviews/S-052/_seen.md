# Where the lost steps were seen

The Check author's report of 29 December 2026, while S-049's checks were being mended, as handed over. Its section 3 is what S-052 mends.

The one-line change is ready: **b9abe897ea2d03f2905dcb2789256383534f12b6** on `build/check-author/S-049-moves`, one commit on 5304a5ce. The surface guard passes. It is not pushed, and it needs the owner's yes.

**The sentence for the owner:** "May one line of an older check change, so that it reads the number of events from a folded milestone's new wording? Everything it checks stays the same."

| What was red | Cause |
|---|---|
| s039-join-pushes, "a push whose steps all stand in a shut fold" | The test, which read the old words. Behind it was the page's 18 px, now mended |
| s039-join-pushes, "just as the grey ends" | Most likely the busy machine |
| s039-grey | An older fault of the page that shows on a busy machine, on main too |

## 1. The shut fold
- **The change:** the test found the count by the code "M2" just before it, which the folded line no longer shows. It now reads the line "34 events", which main and the new page both have.
- **74afc956:** all four parts green, twice.
- **Main 7366e81e:** all four green, twice.
- **10a749f0 and 5304a5ce:** red for the 18 px, once each. So the mend on 74afc956 is what turned it green.
- **With the fold made to come open, on 74afc956:** red, "the fold came open".

## 2. "Just as the grey ends"
I could not bring it back. It was green in every run that got that far: three by turns on 10a749f0 and three on main, three each on joined copies, and the later proofs. What failed in your run was its setting: the page without a ready-made list greyed once for two pushes. On a busy machine the two pushes can fall into one grey. I haven't seen that happen, so this is a likely cause, not a proven one.

## 3. s039-grey: an older fault, about the reach
**S-049 did not bring it in.** With joined copies and three other programs keeping the machine busy, the same two lines as yours came up once in three runs on 10a749f0, and once in three on main 7366e81e. Without that load it was green: six runs each, half of them on joined copies. It was also green in three runs each under load on copies not joined.

What the page from a ready-made list did, the same on both:
1. The first push greyed it, and the grey was still there when the second push came.
2. Then both pushes' steps came in one drawing. The list stayed at 20 rows where it should have had 22, so its oldest rows fell off.
3. One of those, pull request 716, was on the owner's screen and disappeared.

So there are two faults: the grey can stick until the next push, and **when several steps come in one drawing, the list can lose rows at its top.** Twelve pushes sent in pairs at set gaps, on a quiet machine, didn't bring it out on either commit.

I haven't run s039-grey on 74afc956, whose reach has changed since. I would not stop S-049 for this, as main has it too, but it deserves its own fix. Until then a red s039-grey on a busy machine can be this, so run it again alone.

## 4. The other older files
**No other file needs a change,** so the owner is asked only this, besides S-032's landing check.

- **S-018, S-019, S-020, S-023 and S-024:** no browser opens in them. I ran them all on 10a749f0 and on main, and every test gives the same result on both. The many reds in S-018 to S-020 are on main too.
- **S-021 and S-022:** they have no checks.
- **S-034 (phone) and S-040:** all green on 74afc956.
- **S-029, S-033, S-041 and S-047:** green in your own run. By reading, none taps a phase's or milestone's heading or reads a folded line's words.
- **S-009's s009-j7-baseline:** red in your list, with the same counts on main and on 74afc956.

**Before you merge:** 74afc956 doesn't have the timing commits yet (`build/check-author/S-049g`, 735f5d88). My scratch folder is removed.
