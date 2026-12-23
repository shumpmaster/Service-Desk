Verdict: FAIL, for commit 02f84d11 (build/builder/S-027-jumps, base a1728229). Two small gaps against frozen S-027. The jumps themselves are sound.

**Outcome:** I could not make two different steps land in the wrong place, or in the same place without the page saying so. Two things need fixing before the pull request:
- Some ways of scrolling do not count as the owner scrolling.
- The design library still describes the old landing.

02f84d11 is already merged into the joined branch (c6d05bf1), so fix both there.

## Must fix before the PR

**1. The pointer can be taken from an owner who has scrolled (AC10).** AC10 says the row takes the pointer "unless the owner has scrolled since".
- **Cause:** `ownerMoved` in src/public/timeline.js hears only `wheel`, `touchmove`, `pointerdown` and `keydown`. While the row is not drawn yet, it ignores `pointerdown` too.
- **Shown in the browser:** with no list yet, I closed the step's card, moved the page 180 points by script (a scroll with no wheel or touch event), then let the list in. The row took the pointer.
- **Who it reaches, from the code, not tried on a device:** dragging a scrollbar, tapping the iPhone's status bar to go to the top, and screen-reader scrolling.
- **Possible fix:** the page's `scroll` listener already tells the desk's own scrolls apart by `landedY`. Counting any other scroll as the owner's while a landing waits should do it. Take care that a redraw changing the page's height is not counted.
- The locked test does not catch this, because it sends touch events.

**2. The design library is unchanged.** S-027 line 104 lists "The design library: RoundButton and FixedCentre, for AC11" among what changes, and docs/design/library/** is in the Builder's lane.
- The commit touches nothing there.
- FixedCentre's README (v34 and v36) still says the page and the round button land on what waits.
- RoundButton's preview still has the name "Now", not "Go to now".

## Should fix (not blocking)

**3. A filter is taken off without a word.** I set "Research", went home and tapped Show on timeline for a question. The row landed correctly, but the filter was back to everything and nothing on the page said so. Taking it off is right, since the row would otherwise be hidden, and the spec is silent on it. One short line would do. No desk test covers this.

**4. The no-row line can name the wrong step, in a rare case.** This is from reading the code; I did not reproduce it.
- When a whole list lacks an event, `stepAt` returns the first waiting step with that event, and `view` then overwrites the step that was tapped.
- Two questions filed in one commit could therefore show the other one's name.
- I found no real case. Keep the tapped step when its event matches.

## What held

| Point | Result |
|---|---|
| Two steps, one place | Only when one commit filed both. The row then says "Filed here, and waiting on you:" and names both. It does not say which was tapped. This will be common: 101 commits in Service-Desk and 20 in Model-Lab filed two or more question or status files. |
| The step's event is really in the list | Checked on the published lists (7,830 and 2,126 events). All 738 of 808 Service-Desk files and 131 of 133 Model-Lab files whose filing commit my lookup found have a row. My lookup found no commit for the other 72, whose files are no longer at that path. |
| No row | A deploy opens at Now with a line naming it. The portfolio's locked test passes. |
| No list yet | The right card opens. Close, a tap outside it and Back all behave, and the row takes the pointer afterwards. |
| Commit not read yet | The step is held back from the waiting list until its record is read, so it is not wrongly called "no row". |
| Shared card-kind rule | The old and new kind rule agree on all 66 card files in the three repositories' histories. No existing event changes kind. |
| Three older desk tests | None loosened. They follow AC11 and the new name, and the "or at the top of the page" escape is gone, so they are stricter. |
| Lane and copies | The surface guard passes, and the served copies of the seven changed src/lib files match. |

## Tests I ran, one file at a time

- **Desk:** s027-jumps 16/16, s020-rows-2 34/34, s020-shell 18/18, s020-needs 8/8.
- **Locked s027-now:** 4/4.
- **Locked s027-jumps:** 10 of 15 in the full run. Tests 13, 14 and 15 were red as expected. Tests 7 and 10 were red too: the list was still being read after 12 seconds, with the machine's load near 30. Those two then passed 3 times out of 3 on their own, so I read them as load, not a fault. Run the file again on a quiet machine for the PR.

## 576 against 580

**576 is right. 580 counted four tests twice.** No test is missing.

The L-0126 run was split into five parts (scratchpad/final/run.sh), which add up to 533 + 25 + 11 + 7 + 4 = 580. Parts c and d chose tests from s025-reads.test.mjs by name, and their patterns overlap. That file has 18 tests, but the parts ran 22. The four run twice are:
1. "item 2, first open (AC1, J1): every record file's events carry its adding commit's time and writer…"
2. "item 2, a later open with the kept read, nothing changed…"
3. "item 2, a push while the page is shown (b9a001ee to 131984fa…)"
4. "item 2, a push from a kept store at 818df643 to 131984fa…"

All four passed both times, so L-0126's 68 red tests stand. Only its "(580 tests)" is wrong, and the ledger should get a correcting entry.

## What I could not check

- The greyed list: the row staying put when newer events join, a tap or scroll while greyed, and a step newer than the list. These need the other half. From the code, a tap does release the pointer once the row is drawn.
- A real iPhone, a real scrollbar drag or a screen reader.
- Personal-Org-Operating-Model's list against its real steps.
- The whole older suites, as you asked. I did not find the Builder's own 576 log; the figure follows from the counts above.
- There is no pull request yet, so its opening paragraph is unreviewed.

## Open question

Should the row also mark which of two questions filed together was tapped? The spec does not ask for it.

I left the bu27j worktree as it was and removed my scratch folder. I stopped one process, a slow search of my own.

