Verdict: PASS
Outcome: All 63 sessions stand within a minute on a device that held v9, the bell and the list now agree, and an open branch and its newest commit are told once.

Reviewed: build/builder/S-020-sessions-rollup, 9bc2d46d..d7ad0d6f. I did not read the Builder's summary. B5 and N17's row key are fixed. N17's icon part waits for the join with the kind marks.

**1. First opening on a device that holds v9.** I filled a device with round 1's code, then opened this one, in Chromium on the four real clones. I counted every request, 304s included.

| | v9 device, first open at v10 | Same device, nothing dropped |
|---|---|---|
| First 5 minutes | 584 requests | 81 |
| Busiest minute | 230 | 21 |
| All 63 sessions stand | within 40 s, in the greyed list | within 30 s |
| Greyed state ends | 210 s | 40 s |

- **The extra** is 503 record texts for all four projects, read once. The next opening read none.
- **Against S-025 AC7:** far inside the first-open figures (4,500 requests, 60 minutes), and at most 16 desk calls in a minute.
- **AC7's "later open" line** allows the page no text reads. These 503 match what the desk's own record cache costs to refill, so I count them as the desk's own reads, not the page's. AC7 has no figure for a changed cache number.
- **For the owner:** the live desk is on v8. If both merges go live together, this is paid once, not twice.

**2. Bell and list: right.**
- With every event counted as new, the bell had 3,924, 689 and 605 entries on Service-Desk, Model-Lab and the operating model. None was missing from its list.
- Service-Desk lists 117 of 118 handovers: 116 by path and 1 reconstructed. Model-Lab lists 39 of 39: 23 by path and 16 reconstructed.
- Every reconstructed one rests on its own session's commits, and git confirms each touched a record there. None is misplaced.
- The one left out, `2026-11-13-P-003-outside-build-plan.md`, is in neither the list nor the bell.

**3. A branch's tip commit: one step only, on all three projects.**
- 102, 10 and 5 tips roll into their branch. No event is drawn twice and no number repeats.
- I acted out these cases on one real branch in each project:

| Case | Where the old tip goes |
|---|---|
| The branch moves | It leaves the list, and the new tip rolls in |
| The branch is deleted | Both leave the list |
| Two branches at one commit | Its own row, in neither |
| Merged, branch still listed or gone | Into the merge alone |
| Main moved straight to the tip | Its own row |

- This matches J1's `rolls_into` and J3's "inside the row that holds its host".

**Checks:** four desk test files, 63 of 63. Surface guard OK, build PASS. I did not run the locked files.

**Not blocking**
- **N18. On that one opening, the page greys again** from about 5 minutes 10 to 6 minutes 20. The list stays, but the sessions sheet empties meanwhile. Round 1's code does the same when its cache is dropped, so any new cache number brings it, not this change.

**Open questions:** none.

My worktree is removed and no repository file changed. The probes `s7.mjs` to `s9.mjs` and `s7.log` are in `/tmp/claude-0/s/833008158648/scratchpad/rv6-tmp`. Nothing here came from memory.

