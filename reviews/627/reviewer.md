Verdict: PASS
Outcome: S-031's code is ready as it stands at a46fe6fb. Every blocking point I raised is mended. The locked checks and the full desk run still have to come back green before it merges.

**What this covers.** The whole of src at a46fe6fb on build/builder/S-031, held against the frozen specs/S-031.md, L-0178, L-0179, L-0194, L-0195 and L-0196. I read it in four steps:

| Step | Then | Now |
| --- | --- | --- |
| The build, 5d22d34b | FAIL: unread pull requests said twice | Mended in c4e54043, with a desk test that counts it |
| The mend, c4e54043 | PASS | Stands |
| The arrow, the close button and the tag, 13a48271 | FAIL: s020-shell red | Mended in a46fe6fb |
| The last mend, a46fe6fb | | PASS |

There is no pull request yet, so no PR text was judged.

**The last mend**
- The close button's last two rules now start with `.tl`, as every rule does. Nothing else in src or tests/desk changed since 13a48271.
- In a browser, both close buttons are 44 by 44 with the same 30 px disc and 14 px cross, and both are open to a tap. A tap on the Needs you panel's still closes it.

**What held, over the four steps**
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
3. No desk test holds the filter dropping when the map first fails at another phase. The Check author has since added lines to s031-broken; I have not read whether they cover this.
4. The design library's pages that the plan names are not in this build. They should come with the pull request, from the library's owner.

**What I ran at a46fe6fb** (in a scratch copy, since deleted)
- s020-shell (18 pass), s028-float (11), s030-lanes (22) and s031-map (12).
- The join check passes. The two copies of the library code match, and the ownership check is OK.
- One short run in one browser, for the two close buttons.

**What I did not check**
- **The locked checks at this commit.** At 5d22d34b I ran three files: s031-fade, s031-checking and s031-broken. Four parts were red because of how the checks wait. Their author has mended them, and I have not run them since.
- **The glass and contrast files,** s031-map's and s031-screens' locked checks, and the full desk run.
- **Safari, an iPhone and VoiceOver.** The review rubric has lines for these.

**Open questions:** none.

