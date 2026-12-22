The timeline's list now shows which events matter most, whose decision each one was, and who wrote its record. It is finished on `build/builder/S-020-marks-weights`, head **fe833f8b**, in `/tmp/claude-0/s/833008158648/scratchpad/b13`. The combined branch is merged in at d18535ea. Nothing is pushed.

## Changed
- **Three weights (AC4).** Sizes follow v56, with no disc.
  - Stops, decisions, gates, merges and anything waiting on the owner have a semibold title and more room.
  - Commits are one quiet grey line. Everything else sits between the two.
- **The small line.** Kind, plain state, time, writer and number now share one line. Only a state that needs a look (failed, stopped, stalled) is still a tag, above the title.
- **Whose decision (AC3).**
  - Decisions, gates, stops and answers read "Your decision", "Decided for you", "Waiting for your decision", or "Who decided: not recorded". A waiting gate's sheet reads "Your decision to make".
  - The mark comes from the "Who decided" rule the reader already applies. The Chief of Staff shows only as "written by".
- **The owner's words.** They are quoted after "You chose:", v56's later wording. This happens only where the record gives one whole quotation: 137 of 428 decision records in Service-Desk and 31 of 66 in Model-Lab.
- **Who wrote the record (AC3).** Every event sheet, handover card and answered step whose answer event has been read says, for example, "Decided by: you · Record written by: the Chief of Staff". An unknown one reads "not recorded".
- **"Waiting on you" (AC8)** replaces "Yours · waiting".
- **Your point 2, research.** The corner mark on that kind sits 3 px further right and 4 px lower than v56 draws it. The magnifier's handle now shows whole.
- **Your point 3, AC8 and ruling 37.** A pull request or deploy on the waiting list says so on its own row and sheet, with the waiting mark.

## Why
The audit found every event weighed the same, and an owner's ruling read as if the Chief of Staff had made it.

## Verified
- **Locked files:** 234 tests, 2 failing, the same two by name as at d18535ea (AC53; J17/AC55/AC52). S-025's files were not run.
- **Desk suite:** 2,223 tests, 2,222 pass, none fail. That run was at 61860c76. After the last small wording commit I re-ran only the timeline's desk tests: 556 tests, 555 pass, none fail.
- **New tests:** 8, in `tests/desk/s020-marks-weights.test.mjs`. Ten undos each made one fail. The waiting pull request row has a test but no undo.
- **Browser, on real records:**
  - 449 rows at 360, 414 and 1280, light and dark, with no sideways scroll. Rows are 17 to 30 px shorter on average. Some grew: 52 of 449 at 360, 63 at 414, 6 at 1280.
  - The lowest text contrast I measured, at 360, is 4.67:1.
  - An old event's address still lands on it, and a tapped fold stays put.
  - The core home screen is unchanged; I did not check the other core screens. The pull request I looked at was made up.
- **Guards:** the write-lane, scope and build checks pass. The branch merges cleanly with the combined branch at bd3bbb17.

## Undone
- Several-part answers are not quoted, because picking them apart would be a guess.
- Rolled-up steps, session rows and the map are untouched. A waiting pull request that is rolled into another row does not show its mark.

## Needed outside my part
- **Joining builder-14's branch** (`build/builder/S-020-sessions-rollup`). It conflicts with mine in `tl-page.js`, `tl-sheets.js` and `timeline.css`; it already conflicts with the combined branch in `tl-page.js`. Keep both sides of `eventNode`: my small line, tags and weights, and its rolled lines.
- **A fault that was there before.** In my test app, reopening a project does not rest on the Now line: it sits well above the pointer. d18535ea does the same, by more. I did not trace the cause, and it could be my test's clock. Someone should check it on the preview.

## Open questions
1. **"Answered" or "Done"?** The library (EventWeight v44) says a finished stop or decision reads "Answered". J3's locked tests hold a row to its event's own word, "Done". I built "Answered", 15 locked tests failed, and I put "Done" back. Which gives way?
2. **"Decided by: not recorded"** is what the Records part says on a card still waiting. That is true, but "not decided yet" would be clearer. The frozen words don't cover it.

Nothing here came from memory.

