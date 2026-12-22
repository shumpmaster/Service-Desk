Kind marks are ready for review: every event on a project's list now shows its own kind's icon, readable in light and dark. Branch build/builder/S-020-kind-marks, head da912cc8. This replaces d427f68b: I rebased my own two unpushed commits because the desk suite caught faults of mine. b13 already stands on da912cc8.

**Changed**
- a4858771, the icons:
  - Each row and each rolled-up step draws its kind's icon, with StatusMark's round mark on the corner. A row is only called by its kind in words, so the icons are hidden from screen readers.
  - Rows, map, sheets and any kindIcon caller (so the live-gaps key too) now draw from one source.
  - **That source's drawings changed too, so the map and sheets look different.** The shared set was v56's old stroked one (:3636-3648), which v56 replaces when it runs with Phosphor's (:4492-4493); KindRows names those. The Design reviewer should look at the map's stations and the sheets' top lines as well as the rows.
  - Two older tests that named the old icon class were updated (s020-joins, s020-page-3).
- da912cc8, N13 and N12:
  - Rows have a key, so a new event no longer shuts a steps fold. The key alone still lost the keyboard focus, so the timeline also takes out rows that have left the list before the redraw.
  - Both now have tests through sandbox.js's own redraw.

**Why it looks as it does**
- **No disc.** AC4 says "StatusMark's disc", but the owner's later choice (round 7, answer 10; LevelRails) and v56 as it runs draw thin icons with none. I followed the later one.
- **v56 gives no kind a plain dot in the list.** A routine event, a commit, gets its own smaller icon with no corner mark (EventWeight; v56 :1504).
- The emptied icons are fixed by giving rows their own class, so sandbox.css's `.ic` no longer reaches them. sandbox.css, sandbox.js and style.css are untouched.

**Verified**
- **Real records, 360, 414 and 1280, light and dark:** a sample of 449 rows and 64 steps, one or more of each kind and state the records hold. No height changed. Icon contrast is 6.25 or better, and corner marks 3.3 or better.
- **Real app, before and after:** scroll places, page heights, an old event's landing (0 px off the pointer), an earlier page, a tapped fold and the core home all came out the same.
- **N13 in Chrome:** before, the fold shut, focus went to the body and the row jumped 102 px. After, the fold and focus held, with 0 px moved.
- **Undo proofs:** nine undos, each caught by a test.
- **Desk suite on da912cc8:** 2,143 tests, 2,142 pass, 0 fail; I did not look up the one left over (skipped or to-do).
- **Locked files (no S-025):** 234 tests, 2 failing, the same two at e2585dc9: AC53 (one name per waiting thing) and J17/AC55/AC52.
- Surface and scope guards pass.

**Not seen on real records**
- Session start and handover rows (none are placed in a list today), pull requests and deploys. Made-up tests only.
- The corner mark covers the magnifier's handle on a research row, as I expect it does in v56 too; I did not compare that kind there.

**Undone**
- Turning points' titles are still not semibold. At 360, 7 of the 449 sample rows would grow, and this brief said rows must not. It is item 1 of the next brief.

**Needed outside**
- Merging with live-gaps, portfolio-waits and pull-words conflicts in the same files with or without this branch. S-020-actions, events and holds-up merge clean.

I am now on the marks and weights brief in b13.
