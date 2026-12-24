Verdict: FAIL
Outcome: What the owner sees is right on all the points you named. But two of the new style rules turn an older desk test red, and one prefix on each mends it.

**What this covers.** Only what changed in src and tests/desk from c4e54043 to 13a48271 on build/builder/S-031, held against S-031 AC4 and AC6 and L-0196. My PASS at c4e54043 stands for what it covered.

**Blocking**

**B1. tests/desk/s020-shell.test.mjs fails** (1 of its 18 tests, "AC17: the system font stack … every colour and shadow token").
- **Why:** that test requires every rule in src/public/timeline.css to start inside the timeline (`.tl` or `html.tl-page`). The close button's last two rules start with `:is(.tl-npanel, .tl-fpanel) .x`. Before this change they started with `.tl-npanel`.
- **Mend:** write `.tl` in front of both, as the rule above them already has. In my scratch copy that made s020-shell pass 18 of 18, and s030-lanes still passed. The join sum stays the same.
- Nothing on the page looks wrong because of it, but the full desk run would be red.

**What held**
- **The small arrow** is drawn in ink, light and dark. I read its colour; I did not measure its contrast on the glass.
- **The close button (L-0196),** at 390 by 844 in light and 360 by 640 in dark:
  - It is 44 by 44 and stays in the same place, open to a tap, when the panel is scrolled to its end.
  - A tap on it closes the panel, and the focus goes to the filter's button. Escape does the same.
  - A double tap on the filter's button leaves the panel open. A double click on the close button leaves it closed and opens nothing else.
  - A tap outside and picking a cut close it as before.
- **A drawing under the open panel.** I had the desk check and read again with the panel open. It stayed open, kept its scroll, and the focus stayed on Close.
- **The milestone's tag and "main".** The tag's foot meets the row's top exactly, with the row at 44, 66 and 88 px. "main" stays at the map's foot, right above the row.
- **Nothing moves at ordinary size.** The card stayed 344 px tall in every picture, through checking, no connection and the read that followed.
- **When the row grows** at larger text, the card grew from 344 to 366 and 388 px and came back. The row at the pointer stayed at the same height on the screen in every picture. I made the text larger with a style of my own, not with a phone's setting.
- **The older desk test** (s020-ahead-map) still guards the same thing: the tag adds nothing to the card's height. It now also accepts a tag pulled up by its own height, tied to the exact figures. That is a fair change, and the new test in s031-map holds the tag's place.
- **Edges.** The join check passes, the two copies of the library code match, and the ownership check is OK. Run with `--branch build/builder/S-031` it names the Check author's own commit, 10af8b75, which came in by the merge. That is expected.

**Small point, not blocking**
- After a double click on Close, the focus ends on the page and not on the filter's button, because the second click lands on what is beneath. Nothing opens. A single tap is right.

**What I ran** (in a scratch copy, since deleted)
- **Seven desk test files,** one at a time: s031-map, s030-lanes, s020-ahead-map, s020-map, s020-map-2 and s020-map-3 pass. s020-shell fails as above.
- **The join check,** the comparison of the two copies, and the ownership check.
- **Short runs of my own,** one browser at a time.

**What I did not check**
- s028-float, the other desk test that names the side panel, and the full desk run. The side panel's close button shares the changed rules, and I didn't look at it in a browser.
- The locked checks, Safari, an iPhone, and VoiceOver.

**Open questions:** none. After the mend I need to see only those two lines, with s020-shell and s028-float passing.

