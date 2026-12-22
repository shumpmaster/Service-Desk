The joined list is ready for review on `build/builder/S-020-list`, head 82e3e5b4 (worktree /tmp/claude-0/s/833008158648/scratchpad/b16, not pushed). The desk suite has no failures. One more locked test is red than before: AC47, and it is red in the same way on builder-14's branch alone. Two of the Design reviewer's three points were not built, because the frozen records stand against them.

## Changed
**On `build/builder/S-020-marks-weights`, now e8049c2b, taken into the join**
- A card still waiting reads "Decided by: not decided yet".
- **The Reviewer's three findings are fixed:**
  - Line 2 (`Proxy:` or `Recorded:`) is never quoted.
  - "The owner's words, verbatim" is quoted only when the whole section is one quotation.
  - An author name that is no role gives "not recorded" as the writer, on the row and the sheet alike. No locked test holds the row to "Claude".

**On the join**
- **Joined:** marks and weights, builder-14's branch to d7ad0d6f, and the map branch at 89334f00. A waiting pull request is never rolled up.
- **Reopening a project (c24da2bc):** the desk kept only a scroll number, so any change in height above it put you on another row. The 20 px drift after a reload had the same cause.
  - It now keeps the row at the pointer.
  - Back, the tabs and a reload return to that row. A fresh opening of the desk starts at what waits on the owner, else at Now.
- **Rolled rows (4321b41f):** each shown row has its own key.
- **Merge weight (d7ce2949):** a merge into another branch takes the middle weight; one on main stays a turning point. Where the commits held don't show where a merge went, it keeps its weight. Lists already kept on a device are rebuilt once.

## Not built
- **"What it changed: not recorded" stays on the row.** The spec's AC55 list (specs/S-020.md, "Plain titles and outcomes") has the outcome line read "not recorded" until a record exists. The locked J17 test names the list's row as such a place.
- **Critic or reviewer: left as it is.**
  - The records settle it as the Critic: the dispatch log says so, and so does the spec's role rule for this project.
  - The Words sheet and KindRows v52 say a spec review is done by "the reviewer".
  - In my saved copy of both projects, no spec review names the reviewer as who acted; it is the Critic or "not recorded". So I could not reproduce the second name.

## Verified
- **Quotations, every decision record in both projects:**

| Project | Records | With the heading | Quoted |
|---|---|---|---|
| Service-Desk | 430 | 160 | 101 |
| Model-Lab | 67 | 65 | 32 |

  P-003-baseline-proof.md and owner-commit-links.md are no longer quoted.
- **Desk suite on 82e3e5b4:** 2,248 tests, 2,247 passed, 0 failed. I ran it whole, not in parallel parts.
- **Locked files it can reach:** 234 tests, 3 failing. AC53 and J17/AC55/AC52 were already red. AC47 is new with the roll-up, and its error message is identical on d7ad0d6f alone.
- **Tests shown to fail with the fix undone:** the section quotation, the writer, the row key and the merge weight. I did not do this for the reopening fix.
- **Focus through redraws:** on 82e3e5b4 at 414 wide, focus stayed on a shown rolled row through 130 one-second checks. Neither the row nor the pointer mark was lost.
- **Browser, on Model-Lab's real records:** the pill, the pointer mark, the map's turn at Ahead and the round button all worked with rolled lines and a handover card in the list.
  - 414 light was checked on the final head.
  - 360 light and 1280 dark, and the slide both ways at 360, were checked before the merge weight and builder-14's last two commits went in.
- **Landings:** on a handover card and on the row after it, exact at 360 and 1280, also after a reload. This was checked before the other branches were joined.
- **Guards:** surface_guard and scope pass on the join, and surface_guard on marks-weights. A trial merge with orch/P-005-merge-main (c042b4b2) is clean as text; I did not run it.

## Undone
- The map branch has a newer commit, fe27f91a. I left it out, since you said you would send its last one.
- The "Big moments" filter still includes every merge, not only those on main.
- Small flaw seen, not fixed: at 1280, a handover card's "Open in Claude" touches the "Read the handover" button.

## Needed outside my lane
AC47's locked check needs the Check author or a ruling, because rolled-up steps break the order it expects.

## Open questions
1. Should a spec review's checker read "the Critic" (log and role rule) or "the reviewer" (Words sheet)?
2. Should the empty "What it changed" line leave a commit's row? That needs a change to AC55 and its locked test.

Nothing here came from memory.

