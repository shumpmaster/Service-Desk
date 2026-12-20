# Brief: Builder, piece 10 round 10: a later open keeps the kept read's time (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026, under L-0093 and L-0070.*

Round 9 (7abe5e29) passed the Design reviewer. The Reviewer passed B1, Q2, N1 and N3, but failed one case, which I rule blocking under L-0093's own words: "the kept read's time where this opening has not read it whole".

**B2.**
- The first opening reads everything, and its read is kept at 12:03 pm.
- Two hours later the page opens again. Main has moved to a 12:07 pm push, and the page's branches pages fail from minute 0.
- From minute 2 the page draws the kept list, greyed and without the push. Yet the block says "Can't read since 2:00 pm" and "nothing … after 2:00 pm shows", and the Now row says "Now · 2:00 pm".
- The same happens with no push: 2:00 pm, while the kept read is 12:03 pm.

The Reviewer found two causes:
1. **Already in round 8.** `savePage` overwrites the restored read's `keptAt` with this opening's desk read while `pageAsOf` is null (scheduler.js ~:686-687, `const at = st.pageAsOf != null ? st.pageAsOf : st.lastSuccessAt; … reader.setKeptAt(at)`). `pageReads.at` then falls back to it (~:936).
2. **New in round 9.** `st.pageAsOfVersion` starts undefined, so the first finished read sets `pageAsOf` to this opening's read even while failing (~:1869-1871).

**The fix.** Until this opening has read the list whole, the page's time is the kept read's time:
- `keptAt` is never moved to this opening's desk read;
- `pageAsOfVersion` is seeded from the restored version, so a held time moves only when a read in this opening changes the drawn list.

When this opening's read is whole, the time is that read's, as now. Add desk tests for:
- a later open with branches failing from minute 0, with and without a push on main: the time stays the kept 12:03 pm in the block, its second line and the Now row;
- the later open recovering: the time moves to this opening's read once the list is whole.

**N4: left as is, by my call.** After a compare adds a push, "Can't read since" names the newest read the drawn list holds (12:08 pm), not the time of the first failure. "Since" then means since the last read the page shows, and the second line stays true.

**N5 ("Checking Checking" in the pill): out of this round's scope.** I record it as a follow-up for the sweep (piece 15). Do not change it.

**Where, identity and runs.**
- Work in /tmp/claude-0/s/370755368728/scratchpad/wt-builder10 on build/builder/S-020-page (head 7abe5e29). item/P-005 is still at c6462c87, so no merge is needed unless it has moved.
- Commit with `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-10j` and `Spec: S-025`. End each message with ONE trailer paragraph: `Outcome:`, `Agent-Session:` and `Spec:` on consecutive lines. Never amend or force.
- Keep each src/lib file and its src/public/lib copy byte-identical.
- Run the locked runners at c6462c87 and your head, with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and TMPDIR under b10, emptied after each run. Compare the set of results per test name. Run S-025 in a job of its own, since it takes over an hour.
- Run the desk tests, the build, `cmp` and `surface_guard.py diff --range c6462c87..HEAD --branch build/builder/S-020-page`.

Do not read reviews/ or anything named *review*. Return the six-part contract.
