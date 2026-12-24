Verdict: PASS
Outcome: The kept plan now takes its records and what waited on the owner from the same whole read, so a gate just ruled no longer reads "Not reached". No blocking points; one small mend for a page with two open gates of the same kind.

I judged **9ffe7ef1** on build/builder/P-005-ahead, only what changed since bd8e55fb. By reading only: I started nothing.

## Blocking findings
None.

## Should be mended, not blocking
1. **With two gates of the same kind open, the kept plan may name the other one.**
   - The plan's gate row takes the first open gate of its kind. The live page looks through the waiting rows in ranked order; the kept rows are stored before they are ranked.
   - So with two launch gates open, the row can change its title and link when a commit lands, and change back afterwards. The row the owner is reading would change under them.
   - It needs two cards of one kind in one project, so it is rare.
   - *Fix:* store the kept rows in ranked order, as the page gets them. Add a second launch gate to the new gate test.

## What held

| Point | Finding |
|---|---|
| A gate just ruled | Mended. The records and waiting rows are kept together, and replaced together at each drawing where the page is whole. |
| Rows of a newer commit kept with an older plan? | No. When a new commit is seen, the page stops counting as whole at the same moment the waiting rows can change. |
| Home still reading when the page is whole | The rows kept are those the page itself was showing then, "so far" included. The next whole drawing replaces them. |
| Another project | Only that project's rows are kept. |
| A list taken away | Records and rows go together. The new tests hold it for a withdrawn list and for a refused one. |
| Tapping the kept gate after it is ruled | Its sheet comes from the newest rows, so it opens as done, not as still waiting. |
| The test of the old and new redraw | A fair test: its copy of the old code matches the real one at e83c8e02. It compares the same final order, the same elements and never more moves, on one level of children. |
| Served files | `tl-ahead.js` and `tl-page.js` equal their sources. |

**One limit of the withdrawn and refused tests:** they force the page to say "checking" on a confirmed ready-made list, which the real desk does not do there. They do show that the kept plan goes with its list, which is what I asked for.

## The limit you accept
**I don't object.** Home's count is the newest truth. The greyed plan says what was last read, under "Checking", and its sheet opens as done. After failed reads the plan says "as last read". Name it in the pull request in one plain line, since the owner will meet it right after ruling a gate.

## What must run before its pull request
Beyond the whole desk suite, S-027's locked files with s027-place, and those of S-018, S-020 and S-025:
1. **`s027-ahead` alone, once as it is and once with each mend taken out.** The gate, withdrawn, refused, focus and redraw tests should each fail without theirs.
2. **The two-gates case** from point 1, after its mend.
3. **The core screens in a browser,** as they share the redraw: a card carried on the board while a refresh lands; typing in a sheet's box; an open fold; the scroll inside a sheet. Each must survive a redraw that takes a line out above it. The 20,000 lists cover order and moves, not these.
4. **The Design reviewer's cases again:** the Launch gate and the wish sheet while a commit lands, and the greyed plan's contrast in light and dark. Add the buttons under it, which I did not see greyed.
5. **AC1's measure on Service-Desk, on the final joined code.** It was near its limit (16.8 s, 18.6 at the slowest), and this change adds work to each drawing. I expect no real difference.
6. **GitHub's build and governance on the final head,** joined with #617 as it then stands. #617's head is now 92e7787f; this branch starts at e83c8e02.

I would do 1 and 2 myself when you say, one process and no browser.

## Not checked
- Anything by running. The new tests' results are the Builder's word.
- #617's commits after e83c8e02.

The repository is unchanged and nothing of mine is running.

**Open questions:** none for the owner.
