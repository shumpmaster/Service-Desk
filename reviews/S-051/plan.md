Verdict: PASS
Outcome: The plan does what the owner chose in L-0288. It proves that only the notes go, it can be tested as written, and it names the older rules and the locked test it changes.

File: specs/S-051.md, draft 2 at 0b1955790b7a5a1c2162c79a68b3193108218ca0.

**Must-fix points:** none left.

**The rounds in brief**

1. **Draft 1: FAIL.** The design was right and small. Four points failed:
   - AC2's proof ignored spaces and line breaks, and would have passed with notes left in. No check could make it fail.
   - It promised that a changed note never changes a fingerprint. That is untrue when a note is added or removed.
   - Six rough rounds could have stopped a good change by chance.
   - "Won back" could be met by luck.
2. **Draft 2: PASS.** All four are met:
   - **The proof (AC2):** by letters and by reading, in a function of its own that must refuse four kinds of wrong pair. The join stops at a note without an end, at `/*` after a backslash, and at a note that alone keeps two parts apart. I searched the three files: the last two don't occur today.
   - **Fingerprints (AC2, J1):** only changing the words inside a note leaves them as they are.
   - **The rough look:** eight rounds, reported, and the work goes on unless S-049's rule calls it slower. At eight rounds that takes all eight being slower, which chance alone does about 1 time in 256. The rounds are never added to the final ones or run again for a better answer.
   - **"Won back" (AC4):** it now follows the bounds, with "can't tell" between.
   - Also added: that the tool gives no warning for the three files today, who writes the timing script, why the unfolded phone isn't timed, and what becomes of S-029's stand-in and its other words.

I found nothing wrong brought in by the mends.

**The question for the owner:** plain and whole. It says that the saving is already chosen, what is being asked, what it changes, and what happens if the check fails. Dropping the second question is right: L-0282 answers it. The coordinator says the owner has been told that the gain may be about half of 0.14 seconds. I haven't seen that message.

**What stays unproven**
- **How much time it saves.** 0.14 seconds is worked out from size, and the true gain may be nearer 0.07. The final 16 rounds may end in "can't tell" against 7366e81e.
- **What Cloudflare really sends.** The sizes assume its packing is as S-027 found it.
- **That the page looks the same on every screen.** The pictures cover four. The proof by letters covers the rest.
- **That no other locked test must change.** The list was found by reading. Any test not named that turns red stops the work.

**For those who carry it out**
- S-029's own suite runs again on this work, with no S029_DESK set.
- Each style file must keep at least one note in the repository, or a locked check of S-029 goes red. A short line in docs/handover/P-005/one-file.md would tell later Builders.
- The timing script and its rule are settled before anything is timed. "Can't tell" after 64 rounds is no pass and goes to the owner (L-0286).
- join.mjs is class R3, so the pull request needs the owner's approval too.
- S-029's Brief (:104) still says "four files". That is known and accepted as history.

**Not checked:** I read only and ran nothing. The sizes, the count of 323 notes, the trial of the joining tool and the earlier trial's 0.08 seconds are the plan's own figures.

**D-050 flag:** I passed S-027's and S-049's plans, and never asked there about the notes in the style files or their cost on a weak signal. This plan repairs something my own earlier checks missed.

No fact here came from memory.

