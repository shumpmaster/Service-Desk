Verdict: PASS
Outcome: Every small word on the branch map is in a readable grey, no name stands without its line, and the filter's panel keeps its scroll while it is open.

**The panel's scroll**

This table is from reading the code, except the first row, which the new test also covers.

| Case | What happens |
|---|---|
| "List all", a switch, "Show all", or a page redraw while open | Scroll kept. It is put back before the screen is painted, after the panel has its rows and height. |
| Closed by its button, Escape or an outside tap | The kept place is forgotten once the map is next placed. A panel drawn anew then opens at its top. |
| List shorter while open (the map moves) | The browser limits the scroll, and the desk keeps that new place. |
| Tapping another milestone, or a link to another project | That tap closes the panel first, so nothing carries over. |
| Home by Back or a swipe, then the same project | The panel is still open there and comes back where it was. That is sensible. |

**Not blocking**
1. **One project's scroll can reach another.** The kept place does not say which project it belongs to. If two projects' panels were both left open by Back or a swipe, going straight from one to the other opens the second at the first's scroll. It is rare. Forgetting the place when `data-project` changes would mend it.
2. **Scrolling the list into another phase with the panel open** draws that phase's branches at the old scroll. This is harmless, but it is a different list at the same place.
3. **"Opened again it is at its top" is not really tested.** The test sets the scroll to 0 by hand, "as a browser leaves one that is not shown". Newer browsers may keep the scroll of a closed panel that is not drawn again. Either set it to 0 in `closed()`, or check it once in the test browser.
4. **Two parts can be undone with no test failing:** forgetting the place when the panel closes, and the focus coming back without scrolling. The first deserves a test, together with points 1 and 3.

**What else held**
- The name rule: a name goes exactly when its line's end passes the map's left edge, and it no longer takes room from the next name.
- The grey is the desk's existing one for small words. The dark theme's value matches what the test expects.
- The list's spacing is one line of padding.

**What I ran**
- s030-lanes (19 passed), s028-rows (5), s027-grey (7), four s020-map files (30) and s020-sweep-ahead (8).
- Undoing the name rule, the scroll's return or the scroll listener each fails a test.
- The served copy matches, the joined file rebuilt is identical, and the ownership check is OK.

---

**(2) S-032's trial page, 1aabc71e over ed5866c6**

Verdict: PASS
Outcome: The answer and all three tries stand in one small table, with the same figures as before.

**What held**
- The same five times and the number of pieces are shown for each try. "Not known" is still said where a time is missing.
- How a try is measured and how the answer is decided are untouched.
- The table is hidden until the first try is in, and emptied when it is run again. If a later try fails, the finished ones stay, as the cards did.
- "Keep this page open" and "Turn Wi-Fi off first" are still there, now first.

**Not blocking**
- In `list-trial.css`, the blank corner cell is given the 62-pixel width meant for the three tries. The rule `#tries tr:first-child th` outranks `#tries tr > :first-child`. The words' column may come out narrower than intended and wrap more. Use `th:not(:first-child)` in that rule, or confirm the Builder's screenshot at 393 by 660 is of this commit.

**What I ran**
- s032-list-trial (9 passed). The ownership check is OK.

---

**Not checked, for both:** no browser, phone or whole suite. So the one-screenshot claim, the spacing and the colours as seen are not confirmed by me.

**Open questions:** none.

My scratch copies are deleted and the repository is unchanged.
