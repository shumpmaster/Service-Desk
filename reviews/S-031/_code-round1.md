Verdict: FAIL
Outcome: One small fault blocks it. When a ready-made list stays grey because the pull requests can't be read, the page says so twice, in two sentences that disagree. Everything else you asked me to press on holds.

**What this covers.** S-031's build at 5d22d34b, over its merge base e00cde06. I held it against the frozen specs/S-031.md, L-0178, L-0179, L-0194 and L-0195. There is no pull request yet, so no PR text was judged.

**Blocking**

**B1. The same failure is said twice (AC6: "The words are said once, inside the map's card").**
- **When:** a ready-made list is on the page and GitHub refuses the pull requests. It lasts as long as the refusal does.
- **In the card:** "As of 8:00 am. Can't read Service-Desk's pull requests since 8:00 am, so it stays grey."
- **Above the list, at the same time:** "Can't read Service-Desk's pull requests since 8:00 am, so some may not show here." This is an extra line over the list, and it gives a different consequence.
- **Before this build** only the first sentence was said, once. I ran both versions on the same page model. I also saw the two sentences through the desk's own reading, using s027-pulls' "refused" case, on a first and a second opening.
- **Cause:** `stateNode` in src/lib/tl-page.js used to return the checking line before it reached `pullsCantNode`. The checking line has moved into the card, so the second line now follows. Leaving `pullsCantNode` out while `m.asOf` is set would mend it. The copy in src/public/lib and src/joined.json change with it.
- **No check sees it.** The locked check for unread pull requests doesn't count how often it is said, and s027-pulls only looks for the first sentence. Please add a desk test with the mend.

**What held**
- **The fade (AC1 to AC3).**
  - Away, a tap at any button's place reaches the page beneath, a swipe there scrolls, and the bar takes the first touch.
  - The buttons go past 14 px. They come back at 6 px up, at the top, after 0.6 s, on a landing, and when something newly waits.
  - They don't follow the bar when it draws back on a scroll nobody made.
  - Behind a sheet or the panel they keep their state, and are shown when it closes.
- **Keyboard and screen reader.** With real Tab presses, an away pill or bell brings all the buttons back, and they stay while it has the focus. In Chromium, names and order stay the same while they are away, and opening the project pill works.
- **Checking (AC6).** The map stays, greyed by colour alone, and one draw ends the grey. The card's height and the row at the pointer don't move, in mid-page, at the top, folded, or with a filter on.
- **The plan's colours (AC7).** The tag, ring, gate and plan's map grey while checking. After failed reads they stay grey with "as last read" until a read works.
- **A broken map (AC8).** With each of the map's three functions made to throw, the list, plan, bar, panel and pills work, and the card says so once. A later fault keeps the card's height and the row. The filter is dropped and said to be.
- **The card line's order is safe.**
  - In each case I tried where the project can't be read, the block above the list says so, with Try again and Open on GitHub. That includes no connection, unread pull requests and a project never read.
  - One limit: that block scrolls away. In mid-page with no connection, the card gives only the list's time and "There is no connection". That is true, and the page is grey.
- **The trial page.** The map glass trial and its test are gone, and nothing in src or the desk tests points to them. The list trial is untouched.
- **The desk tests.** Each change I read follows from S-031 or L-0195. Two test pages now also keep unchanged parts, as the real page does.
- **Edges.** src/public/index.html is unchanged. The ownership check is OK, the two copies of the library code match, and the join check passes. After the merge of the locked checks, the Builder changed none of them.

**Small points, not blocking**
1. **"The filter is off." can be untrue for a moment.** If the map first fails as the pointer reaches another phase, `drawMap` in src/public/timeline.js replaces only the card. The list stays filtered until the next drawing. I found this by reading and on the page model. The sample desk has only one phase with events, so I couldn't show it in a browser.
2. **Dragging a computer's scrollbar** draws the bar back but leaves the buttons, because only touch, wheel and keys count as the owner's scroll. This is from reading the code. It is harmless.
3. **The design library's pages** that the plan names (MapCard, MapFilter, BranchMap and others) aren't in this build. They belong to the library's owner and should come with the pull request.

**What I ran** (in a scratch copy, since deleted)
- **Twelve desk test files,** one at a time: all pass.
- **Locked checks,** one browser at a time:

| File | Result | The reds |
| --- | --- | --- |
| s031-fade | 3 parts red with two pages at once | All 3 pass one page at a time. The Check author's unsaved copy already runs it that way |
| s031-checking | 12 of 13 parts pass | A first open: the check waits 20 s for words that come after 30 s |
| s031-broken | 5 of 8 parts pass | "The tab bar does not work", three times: the check taps before the bar is back from its own scroll |

The Check author's unsaved copy already mends the last two as well. I read those mends but did not run them, so those four parts still need a green run.

**What I did not check**
- The glass and contrast files, s031-map, s031-screens, and the full desk run.
- Safari, an iPhone, or VoiceOver itself. In Chromium a screen reader's press works while the buttons are away. The review rubric keeps a line for trying VoiceOver on the phone.

**Open questions:** none for the owner. After B1 is mended, I need to see only that change, its test and the new join sum.

