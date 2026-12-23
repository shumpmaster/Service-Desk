Verdict: PASS
Outcome: The plan under Now stays, greyed, while a later commit is read, and a redraw no longer takes the keyboard's focus from anything that stays. No blocking points; one line of the kept plan can be untrue for a moment after a gate is ruled, and should be mended.

I judged **0fe9c192 and bd8e55fb** on build/builder/P-005-ahead over e83c8e02. By reading only: I started nothing.

## Blocking findings
None.

## Should be mended, not blocking
1. **A gate you have just ruled can read "Not reached" in the kept plan.**
   - The plan and the phase come from the last whole read. The rows of what waits on the owner come from the newest one, which usually lands first.
   - So once the commit that rules a gate has been read for the waiting rows, the kept plan loses its "Yours · open". It then says "next gate … Not reached" until the page's own read ends.
   - Neither read said that, and the old code showed no plan here. It is greyed and usually short, but it lasts as long as the page's read does.
   - *Fix:* keep the waiting rows of the last whole read with its files, or leave the gate's state words out while the kept plan is drawn. Please add a desk test: a gate open, then a commit that rules it, with the page's read held back.

## Redrawing (`morphChildren`), shared with the core screens

| Case | Finding |
|---|---|
| Final order | The same as before in every case: which old element meets which new one is worked out exactly as it was. |
| More moves than before? | No. Elements that keep their order are no longer moved at all. |
| Two with the same key | As before: the first is kept, any other is drawn new or taken out. |
| No key | As before: matched in turn, by kind. |
| Elements a script put in | As before: taken out unless they match. The bell's lines and the carried card are put right after the redraw, as now. |
| The focused element goes | Its focus is lost, as before. I found no handler for lost focus that could redraw in the middle. |
| Kept elements that change places | They can still lose focus, as before. Not made worse. |

## The kept plan

| Case | Finding |
|---|---|
| Told as current? | No, but for point 1. The page says "Checking", the plan is greyed, and the gate and rings lose their colours. After failing reads each milestone and gate says "as last read". The phase pill, its menu and the map are unchanged. |
| List withdrawn or refused | The plan goes with it: taking a list away changes its number, and the plan is tied to that number. **No test holds this.** |
| A ready-made list takes the place of the phone's own | The older plan is dropped, for the same reason. |
| Another project, or a new opening | Nothing crosses over: it is kept by project, and only for this opening. |
| First opening, or a list kept from an earlier one | No plan is drawn, as before. |
| The new commit removes a milestone | It stays, greyed, until the read ends, then goes. |
| Both served files | `tl-ahead.js` and `tl-page.js` equal their sources. |

## Actions begun from the greyed plan
- **Nothing is sent anywhere.** "File the question" only says it can't be recorded yet. "Record the order" is kept on this phone alone.
- **An order that names a removed milestone** is harmless: the unknown one is left out, and new ones go at the end.
- **A milestone's sheet** opens from the same old plan, so the two agree. But the sheet itself has no sign that it is still being checked. The list's own sheets are the same. That can wait.
- **If the new commit removes the whole plan,** the wish sheet closes and the typed words are no longer shown. Very rare, and as before.

## What I would run, once you say
1. `s027-ahead`, and again with each mend taken out, to see the right tests fail.
2. My case for point 1: a gate ruled while the page's read is held back.
3. A list withdrawn, and one refused, while a kept plan is on the screen.
4. A comparison of the old and new redraw on many random lists: same final order, never more moves. It needs no browser and takes seconds.
5. The desk tests that touch the shared redraw and Ahead, one at a time.

From the Builder, on the final head:
- the whole desk suite
- S-027's locked files with s027-place
- the locked checks of S-018, S-020 and S-025, since the core screens share the redraw and S-025 AC6 says what may show while reading

From the Design reviewer: the Launch gate and wish sheet cases again, and the contrast of the greyed plan in light and dark.

## Not checked
- Anything by running, any browser or phone. The new tests' results are the Builder's word.
- F3, the small jump at the very top, is not part of this change.

**For the pull request:** its text, as mended after the Design reviewer's note, may still name Ahead and its sheet as to come. Change that if this joins #617. The verdicts already filed cover e83c8e02, not these two commits.

GitHub's build has since passed on e83c8e02. Governance fails there; I did not read its log, but the verdicts were not filed yet at that commit.

The repository is unchanged and nothing of mine is running.

**Open questions:** none for the owner.
