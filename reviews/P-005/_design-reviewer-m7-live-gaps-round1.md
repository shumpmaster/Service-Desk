## live-gaps

Verdict: FAIL
Outcome: Five of the six new pieces read well, but at 360 px the key breaks its first row in two, and closing the Words sheet opened from it drops the owner on home.

**What I ran**
- The difference 4680532f..5f1b356a: every file under src/lib and src/public/timeline.js and .css. I did not read the test files or run any tests.
- 5f1b356a rendered from a copy of my own, over my own clones, one browser at a time. Screens at 360, 414 and 1280, light and dark; I looked at a sample.

**Blocking**
1. **The key takes three rows at 360 px (AC4: "two rows, the seven GitHub kinds on the first").** The first row needs 334 px and has 320, so Deploy drops to a line of its own. At 414 and 1280 it is right. `src/public/timeline.css:346` says all seven stay on one row at a phone's width.
2. **The Words sheet opened from the key does not return to where it was opened.** Tapped on Service-Desk's page, its close mark goes to home (`#/t/`). The code's own rule is "it returns where it was opened from" (`src/public/timeline.js:958`), but the key's link is missing from the list of links that record it (`timeline.js:806`: dotted words, home's ?, the bell, `data-from`). The browser's Back does return to the same scroll.

**1. The key: place and look**
- **Look:** right by AC4 and ruling 2A. It has v56's kind marks, each with its name, 12 px words, one tap to the Words sheet, and a plain note. It sits 10 px left of the list's column (20 against 30 at 360). Not blocking.
- **Place:** the frozen words do not settle it. AC4 says only "in one tap from the timeline"; v56, KindRows and MapCard name no place.
- **For the owner to know:** one older record does name a place. The timeline basis the owner locked on 9 November (portfolio, `ideas/basis/TIMELINE-BASIS.md:35`) says "The key sits at the top and can be hidden". Its change log is still empty. On 15 November the owner said "The only thing I really want to keep is the different 7 constants" (`decisions/questions/P-005-design-round-2.md`, answer 9), which I read as dropping that layout. That reading is the owner's to confirm.
- **The one place I would choose:** straight after the At work now row and above the Ahead divider. That is where the events the key explains end. At the foot it comes after the whole plan, about 7,300 px down a 7,550 px page at 360. Not blocking.

**2. Home's strip (AC9):** passes.
- List held: the dots show, 60 or so for Service-Desk.
- List not held: no line and no dots, only the wait.
- Older list: the line stops at its read (Model-Lab's stops short of now).
- **Not blocking (checklist 4):** on a card with something waiting, the amber wait covers the whole line, so the gap cannot be seen and unread days look like quiet ones (`src/lib/tl-home.js:429-434`). It is still better than before, when no dots showed. I would file it with the strip gap already set for after M7.

**3. Rebuilt pull requests (AC2):** pass.
- PR #72 of the operating model is marked "reconstructed", and its sheet lists the merge commit it rests on.
- **Not blocking:** its sheet says "Its checks are not read yet", but the desk never reads this project's pull requests that way, so "yet" may never come.

**4. "Can't read Service-Desk's pull requests since 10:36 pm, so some may not show here.":** passes (AC16). It sits above what waits, and the 20 rows stay under it.

**5. "Not milestones yet":** passes. It draws the four real items (W1 to W4) as v56 does: name, grey code, what it is, its record.

**6. The reader (AC13):** passes. Build gate case 3 of P-005 and the operating model's old question Q-033 both open with their text and a named way back.

**Already on screen before this change, not blocking here, but fix before M7's acceptance**
- **The list's own kind marks are nearly invisible, and most kinds share one (AC4, "drawn with that kind's own icon").**
  - `src/public/sandbox.css:104` (`.ic { fill: none … }`) empties the row icons, leaving a faint hairline in light and dark. I confirmed the same at 4680532f.
  - `src/lib/tl-page.js:692` gives a mark only to commits, merges and sessions. Pull requests, branches, reviews, gates, decisions, research and stops all get the same small dot.
  - The new key makes this matter more: it explains marks the list does not draw. The map's stations do use them. I missed this in earlier rounds.

**Notes**
- **Made up:** pull request #9001 on home and in Service-Desk's waiting list, the failed read of the pull requests, and a clock moved on 1 and 6 days for the failed-read and older-list screens. Every other event, question and case came from the real records.
- Nothing came from memory. I did not read the Builder's return.
- I changed nothing in any repository; your `origin/main` is still 626502af. My copies are deleted, and no browser of mine is running.
