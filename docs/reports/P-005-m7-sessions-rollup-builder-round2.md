B5, the row key, the bell and the branch roll-up are done. `build/builder/S-020-sessions-rollup` is at **d7ad0d6f**, three commits on 9bc2d46d. The surface guard passes; nothing is pushed.

**34d6a774: B5 and N17**
- The cache key is now `desk-blobs-v10`, with v9 among the old keys. The new test (a kept v9 cache with no `written`) fails without the change.
- I measured it on S-025's fake GitHub at 131984fa:

| | Counted requests | Busiest minute |
|---|---|---|
| Today's first open (c0c964e4) | 3,389 | 153 |
| First open after the upgrade | not kept from the log | not kept from the log |
| Older desk on a v10 device (rollback) | 405 | 135 |
| Next open on v10 | 16 | 9 |

- **AC7:** the "Always" limits held in all four runs. On the upgrade run the list was drawn at once, and the desk's own re-read ended in minute 3. The old desk makes the same re-read on rollback, so its row is my best guide to the upgrade's cost.
- **Rollback:** the older desk opens at once with its list whole.
- **Row key:** a shown rolled row now carries `tl-ev <id>`. `dropGone` is not on my branch, so the test covers the key only. Focus through `dropGone` needs a check after the join.

**63fe3172: dead taps in the bell**
- The list and the bell now read one rule, `listedEvents` in `/tmp/claude-0/s/833008158648/scratchpad/b14/src/lib/sessionevents.js`.
- A handover stands where its path names the item, or where its adding commit or its session's commits touch a piece of work. In the second case it is marked "reconstructed". An open session's start is in neither the list nor the bell.
- **Real records of all three projects:** no entry of any kind is in the bell and missing from the list. Handovers listed: Service-Desk 117 of 118, Model-Lab 39 of 39.
- **In the browser:** I tapped both handover entries (parts 49 and 50) and 12 of the bell's 151 entries; every tap landed on its row.

**d7ad0d6f: a branch and its commit told once**
- An open branch's head commit rolls into the branch's row. Once the branch merges, the commit belongs to the merge alone. No new read, and no frozen join or locked test I ran forbids it.
- 102 commits roll this way on Service-Desk, 10 on Model-Lab and 5 on Personal-Org-Operating-Model.
- Two Service-Desk head commits keep their own rows. The rule leaves a commit alone when two branches stand at it, but I did not check that this is why.
- **Side effect:** two Model-Lab commits that name a milestone now sit in their branch's row at project level, because J1 gives a branch no milestone.

**Verified**
- Desk suite: 2,216 passed, 0 failed.
- The 28 locked files against the base: the only new red is still AC47, which the Check author is correcting. I did not run S-025's own test files.
- Undoing the cache key, the bell or the branch change fails its own test. I did not undo the row key on its own.
- Browser at 360 and 1280, light and dark: no overflow.

**For the Design reviewer:** a branch's line repeats its title just below it ("1 change: <the same title>"), as you worded it. A bare "1 change" would be shorter, but the RolledUp README asks for the plain words.

**Undone, needed outside, open questions:** nothing new.

