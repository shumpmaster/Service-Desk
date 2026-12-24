Verdict: PASS
Outcome: S-031's code is ready as it stands at 5fa57408. The last change does what L-0197 asks: a lower lane's title gives up only what the top lane's number needs. Before it merges, the locked checks and the full desk run still have to come back green, and S-030's mended checks still have to come in.

**What this covers.** The whole of src at 5fa57408 on build/builder/S-031, held against the frozen specs/S-031.md, L-0178, L-0179 and L-0194 to L-0197. 5fa57408 adds only locked checks to 1c807126. This replaces the text in reviews/627/reviewer.md.

**How the code got here**

| Step | Then | Now |
| --- | --- | --- |
| The build, 5d22d34b | FAIL: unread pull requests said twice | Mended in c4e54043, with a desk test |
| The mend, c4e54043 | PASS | Stands |
| The arrow, the close button and the tag, 13a48271 | FAIL: s020-shell red | Mended in a46fe6fb |
| The last mend, a46fe6fb | PASS | Stands |
| The names, 1c807126 | | PASS |

**The names (L-0197)**

I tried `placeLabels` on 60,000 made-up maps, 360, 440 and 900 px wide. Where a point depends on what the top lane needs, I compared it with a separate working-out, on the maps with one top lane.
- **Only what is needed.** Where a title was cut for the top lane's number, 2 px more left to it would have left the number no room.
- **Nothing cut without need.** Where the number already had room, every lower title kept its width.
- **No number lost to a long title.** The top lane's name was hidden only where its number would not fit even with the lower titles cut to their own numbers.
- **Nothing touches.** Two names never came nearer than 7 px, and a top lane's name never came that near the arrow. No cut left either name narrower than its number.

I also scrolled the sample desk in a browser at the same three widths, about 400 places in all.
- Every name in sight kept its whole number.
- No top lane's name was hidden while a good part of its lane was in sight.
- The nearest two names were 10 px apart, and none touched the arrow.

The older desk test it changed (s020-map-3) is a fair change. The space before a number isn't drawn, so "PR #11" now fits in 40 px where it was cut before.

**What held in the earlier steps**
- **The buttons' fade,** what they do under a tap, and the keyboard's focus.
- **The greyed map** and its single draw at the end.
- **The plan's colours** while checking and after failed reads.
- **A map that can't be drawn,** with the filter dropped in the same picture.
- **The card's line.** In each case I tried where the project can't be read, the page says so.
- **The filter panel's close button,** and the milestone's tag on its row.
- **The trial page** is gone and the list trial is untouched. src/public/index.html is unchanged.

**Small points, not blocking**
1. On a computer, dragging the scrollbar draws the bar back but leaves the buttons. It is harmless.
2. After a double click on the filter panel's Close, the focus ends on the page, not on the filter's button.
3. No desk test holds the filter dropping when the map first fails at another phase. I have not read whether the locked checks now cover it.
4. The design library's pages that the plan names were not in the build I read. They should come with the pull request, from the library's owner.

**What I ran at 5fa57408** (in a scratch copy, since deleted)
- Eight desk test files, one at a time, all pass: s031-map, s030-lanes, s020-map, s020-map-2, s020-map-3, s020-ahead-map, s020-shell and s028-float.
- The join check passes. The two copies of the library code match, and the ownership check is OK.
- The two trials of the names above, with one browser.

**What I did not check**
- **S-030's locked checks.** L-0197 has their author change s030-lib.mjs and s030-names.test.mjs. That mend isn't in 5fa57408, so by L-0197 eight of their cases are still red here. They need a green run once it is in.
- **S-031's locked checks at this commit.** At 5d22d34b I ran s031-fade, s031-checking and s031-broken. Four parts were red because of how the checks wait. Their author has mended them, and I have not run them since. I have not run the glass and contrast files, s031-map's or s031-screens' locked checks.
- **The full desk run, Safari, an iPhone and VoiceOver.** The review rubric has lines for the phone.
- **The pull request's text.** This verdict is on the code alone.

**Open questions:** none.

