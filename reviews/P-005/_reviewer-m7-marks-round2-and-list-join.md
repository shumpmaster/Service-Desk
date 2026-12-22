The marks and weights (A) pass. The join (B) fails on one case: after more than about 20 new rows, a reload does not return the owner to the row they left.

# (A) build/builder/S-020-marks-weights, fe833f8b..e8049c2b

Verdict: PASS
Outcome: The desk now quotes the owner only where a record holds their whole answer, and a commit's author name is no longer shown as a writer.

**Quotations.** I ran every decision, gate and stop event built from both projects' records on main in the shared clones, 493 in all.
- 129 are quoted: 98 in Service-Desk and 31 in Model-Lab.
- **Whole:** each quotation is everything in its "The owner's words, verbatim" section, up to the next heading.
- **That record's own answer:** I read all 129 beside their rulings, and each answers its own record.
- **Gone:** the five permission or unrelated quotes, the two that were cut short, and Q-026/stop-2's "Option 1". Line 2 is no longer read.
- Most quotations are the label of the option the owner tapped, which the records give as their words.

**Writers**
- "Claude" now reads "not recorded". Service-Desk's "not recorded" count rose by exactly those 27 merges, and Model-Lab's did not change, so no real role was lost.
- Every other writer is GitHub, the scheduler or a role on a roster.

**"Not decided yet"** shows only on a card still waiting. A settled record that names nobody still reads "not recorded".

**Tests:** both quotation cases and the writer have their own tests, and they pass.

**Open questions:** none.

---

# (B) The join, build/builder/S-020-list at 82e3e5b4

Verdict: FAIL
Outcome: The branches join with nothing lost, but a page reloaded after more than about 20 new rows shows a different row from the one the owner left.

## Must be fixed
**A kept row that is no longer drawn falls back to the pixel** (`land` and `putBack`, src/public/timeline.js). I ran the page's own code on a list of 300 rows, left at row 289:

| Before the reload | Row shown after it |
|---|---|
| 30 newer rows arrive; row 289 is still on the list | 319, thirty rows away |
| Row 289 is rolled into another row | 288, by the same pixel |
| Row 289 has gone, and 30 newer arrive | 319 |

- The page draws only the newest 20 rows, so row 289 is not there to return to, and the old scroll number is used instead.
- c24da2bc says the owner returns "to the exact row", "never to a pixel". AC10 and AC48 ask a reload to keep the place.
- **Fix:** where the kept row is on the list but not drawn, draw the page around it, as an old event's address already does. Where it is rolled up, go to the row that holds it. Where it is gone, go to its nearest neighbour in time. Add a test for each.

## What holds
**The merges**
- I compared all five with git's own automatic merge. Three needed hand-joining (9a3228fe, e42d065d, 82e3e5b4).
- In eventNode, tl-sheets and timeline.css, both sides' work is there: small line, tags, weights, quotations, rolled lines, session rows and the "written by" line. Only the replaced fold and its styles went.
- One addition is right: a pull request, or anything waiting on the owner, is never hidden in a rolled line.

**The reopening fix.** Undone, its test does fail ("AC10, AC48: the place kept is the row at the pointer…"). Undoing the kept row, the row keys or the merge weight each turns a test red too.

**4321b41f (row keys):** sound.

**d7ce2949 (merge weights)**
- No merge on main is quieter. I checked against git's own main line: 551 in Service-Desk and 125 in Model-Lab all stay turning points.
- 577 and 82 merges into other branches become quieter.
- From reading the code, the one rebuild uses records already on the device and asks GitHub for nothing.

**Tests**
- Desk timeline tests: 603, with 602 passing, none failing and one skipped. The build passes.
- Locked files this can reach, S-025's page and order files among them: five red. Four are on L-0126, and the fifth is AC47.
- No locked test, spec or governance file changed.

## Before the second merge
- **AC47** is red and not on L-0126. By L-0121 it blocks that merge until the owner rules.
- **The ledger is out of date.** The sessions work moves the device's record store to `desk-blobs-v10`, so every device reads its records again once. L-0125 names v9, so a new entry is needed.

## Not blocking
- Only a reload counts as "not a new opening" (`freshOpen`). Coming back with the browser's Back from another site in the same tab can therefore open the page afresh. The commit says Back keeps the place, so handle it or say so.

## Not covered
I did not judge this in a real browser, and I did not judge the map branch, which you said gets another round.

## Open questions
None beyond AC47.

I removed my worktrees and temporary files. Undoing the fixes was done only in my own throwaway copy. Nothing here came from memory.
