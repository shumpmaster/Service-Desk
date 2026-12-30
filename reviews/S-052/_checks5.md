S-052's extras have run, and the push case needed a correction, now committed. The addition to the S-038 cases is written but unrun. My browser has stopped, and I've told a8bcb40fa12607f5e that it's free.

## S-052
**Commit:** `9da684ecc9ba67e42971b55745f5c6fc13dd348e` on `build/check-author/S-052` (worktree /tmp/claude-0/s/833008158648/scratchpad/ca52). It isn't pushed, and the surface guard is OK.

**What went wrong at c603f917:** on time, everything came out as meant. Read 6 seconds late, the push case went red even with the right stand-in.

**The cause was my stand-in, not the desk.** It marked the row as focusable from outside (`tabindex`). The desk's next redraw took that mark off, and the focus went with it. That redraw comes with a push, or by itself within about a minute.

**Please correct what I told you earlier,** that the desk drops the focus once a push lands. It doesn't when the mark stays on the row, so that point needs no place in part 2.

**What I changed:**
- The stand-in now keeps the mark.
- The push case reads the focus at rest, and again once the push has landed.
- A new fault, `focusundrawn`, is a desk that loses the mark at its next redraw.
- The README no longer blames the desk.

| Run after the correction | Result |
|---|---|
| All three files, `right` | pass: 12, 8 and 20 tests |
| Push case, `right`, three times on time and twice read late | pass |
| Push case with `focuslost`, `focusbody`, `focusgap`, `focusundrawn` | red, each for the focus |
| Press file with `focuslost` | 19 of 20 red; the green one only compares which steps came in |
| Press file with `focusundrawn` | green, as only the push case can show it |

After these runs I only moved `focusundrawn` to another group in the fault list; nothing reads the groups. I didn't rerun the other faults on the changed stand-in.

**For the Reviewer and the Builder:** the push case is stricter than the version that passed review round 2. The focus must still be on the row being read after the push has landed. I take that from AC2 and from J1's "a push landing as the line is tapped"; the plan doesn't say it in one sentence. A build that sets the `tabindex` outside its own drawing goes red, and there VoiceOver's place could be lost within a minute.

## S-038, written only
**Tip:** `2e7e845cac32cd0f24dc04eace12f46e0a3dbe2b` on `build/check-author/S-038-early-cases` (worktree /tmp/claude-0/s/833008158648/scratchpad/ca38b). It isn't pushed, and the surface guard is OK.

In `tests/acceptance/S-038/s038-again.test.mjs`, "Newest steps checked" must be gone from the page for as long as all steps are grey after a push. It must stand again once the next check has confirmed them. A planted fault leaves the words standing.

**One question:** "Older steps are still being checked" stands in the list at that day, and it also suggests the newer ones are checked. You named only the top line, so I ask nothing of this one. Should it go too?

I'm waiting for the commit with the Builder's mends to run the S-038 cases. `SECOND_READING` still has no number, so its one test will be red.

