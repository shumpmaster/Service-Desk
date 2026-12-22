Verdict: PASS
Outcome: An event's address now shows its event on all three paths, ordinary polls leave the owner's folds alone, and every tap on "Earlier here" shows more rows.

Reviewed: build/builder/S-020-rows, 3cb38ad5..69192041 (one commit). I did not repeat the desk suite or the locked files. There is no PR body in this range.

- **B4: fixed on all three paths**, in Chromium on the real records.
  - Closing a sheet after a reload shows the event, and it is still there a minute later.
  - Going straight from the project page to the event's address shows it.
  - Going from the event page to its project page leaves the fold shut, no longer open and empty.
- **Ordinary polls: nothing is thrown away.** With a fold opened by the owner and focus on its heading, two polls later it was the same element, still open and focused, at the same scroll (1,615 px).
- **"N more steps" folds: the new key works.** I used made-up steps on real commits, because the real ones aren't among the newest rows. An address naming a rolled-up step now opens its fold, and leaving shuts it. At 3cb38ad5 it stayed shut. An unchanged redraw keeps the owner's open fold, focus and scroll.
- **N11: fixed.** Fold 3.3 with 8 and with 20 pages loaded, plus every other fold on both projects, gave no idle tap. No row was lost, doubled or counted twice.
- **N10: fixed.** Putting back the old map rule now fails one test, and removing the rule fails two.
- **Checks:** `s020-rows-2` 28 of 28, surface guard OK, build PASS.

**Not blocking**
- **N12. The steps fold's key has no test (src/lib/tl-page.js:1045).** I removed it and all 28 `s020-rows-2` tests still passed. One redraw test to and from a step's address would cover it.
- **N13. A new row can shut a steps fold the owner opened.** When a newer event moves the list along by one, the fold closes and focus drops to the page's body. 3cb38ad5 does the same, so this commit did not cause it. The likely cause is that event rows have no key of their own (src/lib/tl-page.js:1034), so the redraw matches them by position. Milestone folds stayed open in the same test.

**Open question:** the portfolio file dates from round 3 still need your answer. Nothing in this commit touches them.

My worktree is removed and no repository file changed. The probes `r4a.mjs`, `r4b.mjs` and `r4c.mjs` are in `/tmp/claude-0/s/833008158648/scratchpad/rv6-tmp`. Nothing here came from memory.

