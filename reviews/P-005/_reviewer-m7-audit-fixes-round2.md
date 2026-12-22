Verdict: PASS
Outcome: Back and reload now return the owner to where they were, the portfolio's sheets no longer claim things the desk never read, and the checks now fail if a waiting row on home or Needs you is not drawn.

This covers f775b1db (5ccea57f and f775b1db on top of d7bb36b2). I reached these findings without reading the Builder's return. Nothing was edited, and my worktrees are removed. My scripts and logs are in /tmp/claude-0/s/833008158648/scratchpad/rv-r.

**One thing to settle before M7's acceptance, not caused by this change:** opening an event's own address does not bring the list to that event, which AC48 asks for (finding 5).

## What I ran

| Check | Result |
|---|---|
| Build and desk suite at f775b1db | 2028 tests: 2027 pass, 0 fail, 1 skipped |
| Locked checks through S-024's runner, against d7bb36b2 | 533 tests: 360 pass, 93 fail, the same tests as before. Messages match except for stack-trace lines in two J5 failures. |
| `surface_guard.py` and `v3_checks.py scope`, d7bb36b2 to f775b1db | Both OK |
| Chromium at 360×740, plus one Now tap at 1280×800, on the audit harness's real records | 3 runs, no page errors |

I did not rerun S-025's page file.

**Reverting each change fails at least one test:**

| Change undone | Tests that fail |
|---|---|
| Scroll order in `sandbox.js` | 1 |
| Keeping the place on leaving | 1 |
| Guard for a page still too short | 1 |
| Now's tap | 1 |
| Portfolio sessions sheet | 1 |
| Now limited to project pages | 4 |

## Findings

**1. The scroll changes hold.** In Chromium:
- **Leaving fast:** I left home and Needs you about 60 ms after scrolling to 260, before the 200 ms save. Back returned to 260 on both. The sheet's own address kept 0, not 260.
- **Two quick moves in a row:** a project page left at 900, through Needs you to home, came back at 900. No place was saved under another address.
- **Reload while the page is still short:** left at 2604, it showed 0 at first, then returned to 2604 once the list was drawn. The kept value was not lost.
- **Core screens:** they still open at the top, including on Back. By code, only the timeline's branch of `nav.changed` changed (src/public/sandbox.js, about :4942). Going from the timeline to a core page and back kept 650.

**2. My earlier finding 7 is fixed for home and Needs you.** `waiting` is now read off the drawn rows (tests/desk/S-018/drawn.mjs). With the rows removed from Needs you, the locked AC54 (while something waits) and AC16 checks now fail. Non-blocking: a project page's `waiting` still comes from the model (`pageWaiting`, src/lib/tl-page.js).

**3. My earlier findings 3, 4 and 5 are fixed.** The portfolio's sessions sheet, About and Ahead now say the desk reads none of it, in the normal, still-reading and can't-read states. The pill says "No phases yet".
- Non-blocking: the pill's menu still says "When the AI team files a plan for this project, its phases and gates show here". That is v56's own line, but it won't be true of the portfolio until its events join after M7.

**4. The round Now button works, with three non-blocking gaps.**
- **It lands on the Now line, not on what waits.** FixedCentre's v34 and v36 lines (docs/design/library/components/FixedCentre/README.md) say a tap lands "with what waits on you" at the pointer. RoundButton's v53 line says it "still jumps to Now". The code only looks for the Now line (src/public/timeline.js:711). The Design reviewer should judge this.
- **The first tap lands slightly off.** From the top of a long page at 360, Now landed 25 px below the pointer (450 against 425), so the pointer marks the row above. A second tap was exact. At 1280 it was 56 px off.
- **On a short page still being read, a tap does nothing,** because there is nothing to scroll. The line is already in view.
- It is drawn only on project pages. Home, Needs you, the bell, Words and the portfolio have none.

**5. Non-blocking for this piece, but it breaks AC48: an event's address does not open at the event.**
- S-020:445 says opening the address opens "an event at the pointer (FixedCentre)".
- I opened a merge's address on Personal-Org-Operating-Model. The page stayed at 0, with the event 1034 px down, off the screen.
- I found no code that scrolls to an event when its address opens. This change did not cause it, since the page also ended at the top before.
- AC19 (:466) needs the same behaviour for Show on timeline, which today links only to the project's page. Please check whether another open piece covers both.

**6. Non-blocking: a kept place is a pixel position.** The list is oldest first and grows at the bottom, and earlier pages load at the top. After such a change the same number can land on a different row.

## Where a project opened afresh from home should start
**S-020's text does not say; the frozen design does, and neither says "where last left".**
- **AC10 (:436)** keeps the scroll "across a reload and across each read". It says home returns "as it was". It says nothing about re-entering a project from home. J13 (:717) says only that the scroll is kept on the device.
- **FixedCentre v34** says the project opens "with what waits on you … at the pointer".
- **v56 (timeline-v56-craft.html:10140)** says: "a planned project opens on its Now; a project with no plan has none, so it opens at the top of its list, oldest first".

**So the frozen answer is:**
- **Project with a plan:** on what waits on you, or on Now if nothing does.
- **Project with no plan:** at the top.
- **Reload, or Back from a sheet:** where the owner was.

**What is built:** a first visit opens at the top, and every later visit opens where it was last left, even when entered from home. I don't fail this piece for it, because the first-visit part was already so and S-020's own text is silent. It does depart from the frozen design. If you keep "where last left", that needs the owner's ruling. Building it as drawn does not.

## Checklist
- **Mechanism:** real, in the live desk and not only the adapter.
- **Test changes:** stronger. No locked file was touched.
- **New dependencies, permissions or network calls:** none.
- **Rulings:** `P-005-portfolio-page.md` is followed; the page says plainly that the desk keeps no list. Nothing here touches the red-checks rulings.
- **Surface:** clean.

## Open questions
1. Which piece owns finding 5 (AC48, and AC19's Show on timeline)? No M7 builder brief I searched clearly names it.
2. Should opening position and Now's landing be built as FixedCentre and v56 draw them, in one small piece with finding 5? All three need the same "bring this row to the pointer" step.

