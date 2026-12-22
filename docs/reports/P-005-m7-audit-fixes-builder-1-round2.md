**Fix round done, plus the Reviewer's two items.** `build/builder/S-020-m7-audit` has two new commits on top of d7bb36b2: `5ccea57f` (your five items) and `f775b1db` (the Reviewer's two). Worktree: `/tmp/claude-0/s/833008158648/scratchpad/b1`. It is clean, and nothing is merged or pushed. I checked each claim you passed on, and all of them were true.

## 1. Changed

**`5ccea57f`, your five items**
- **Phase pill** (`src/lib/tl-page.js`):
  - The portfolio now says "No phases yet", or "No phases" where there is too little room. Its accessible name is "No phases yet: the phases".
  - The menu has v56's frozen line, "None on record yet. When the AI team files a plan for this project, its phases and gates show here."
  - **This changes the menu for every project with no plan, not just the portfolio.** They showed "When a plan is on record, its phases and gates show here." I updated the four desk test files that held the old words.
- **Lost place** (`src/public/sandbox.js`, `src/public/timeline.js`):
  - A timeline place now goes to its top before it is drawn, so the restored place stands. Core screens still open at the top.
  - I found and fixed two related faults:
    - A tap within 200 ms of scrolling saved the next page's scroll under the old address.
    - On a reload, a page still too short overwrote the kept place with 0.
- **Round Now button** (`src/lib/tl-shell.js`, `src/public/timeline.js`, `src/public/timeline.css`):
  - It is gone from home and Needs you. v56 draws it on home at 35% and disabled, but S-020 :752 says "No dead control ships", so I followed the spec.
  - It was dead on project pages too. There it now brings the Now line to the centre, as v56 does.
  - It is not drawn on the portfolio's page, which has no list to move.
- **Portfolio line:** "The desk keeps no list of the portfolio’s events." The bell's sentence is unchanged.
- **Dangling "·":** a waiting row's line no longer starts or ends with the dot (`src/lib/tl-home.js`, `src/public/timeline.css`).

**`f775b1db`, the Reviewer's two items**
- **Sessions sheet:** the portfolio's now says only "The desk reads no runs or session lines for the portfolio."
- **The portfolio's other sheets** (I opened every kind):
  - Ahead said the portfolio's records "hold none it can read", though the desk never looks. It now says "The desk reads no plan for the portfolio, so it shows none here rather than guess one." The "Once its plan is on record…" promise is gone.
  - About got the same correction (`src/lib/tl-ahead.js`).
  - The waiting-step sheets and the reader make no such claim.
- **Adapter:** `waiting` for home and Needs you is now read off the drawn rows. The code is in the new `tests/desk/S-018/drawn.mjs`, and the old function is removed from `src/lib/tl-home.js`.

## 2. Why
AC10, AC52, AC54, AC16, J15 and S-020 :752; the Design reviewer's round 1; the Reviewer's findings 3, 5 and 7.

## 3. Verified

| Check | Result |
|---|---|
| `npm --prefix src test` at f775b1db | 2028 tests: 2027 pass, 0 fail, 1 skipped, exit 0 |
| `npm --prefix src run build` | PASS, 58 page modules in step |
| `surface_guard.py diff --range origin/item/P-005..HEAD` | OK, 4 commits |
| `v3_checks.py scope --base origin/item/P-005` | OK |
| The six targeted locked files | 67 pass, 11 fail; the same 11 names as at d7bb36b2 |

- **Back in Chromium at 360:** I scrolled home and Needs you to 300, then left by a sheet, by a sheet tapped at once, and by the tabs. Back ended at 300 all six times. Four reloads of Needs you ended at 300. Core home and Waiting opened at 0. I ran this just before `5ccea57f`; only the portfolio's Now button changed after it.
- **The new scroll test** checks where the page ends. It fails when any one of the three scroll fixes is undone.
- **The adapter**, proved in a copy:

| Not drawn | Locked checks that fail |
|---|---|
| The rows | AC54 "while something waits", AC16 (failed read), J7 (stopped) |
| Needs you | Those three, plus AC54 "nothing waits" |
| Home | 9 checks, including the same four |

- **Shots at 360, 414 and 1280, light and dark:** no sideways scroll, page errors or low contrast.
  - The tool flagged 20 px high event titles on the Service-Desk page (1280) and the Personal-Org-Operating-Model page (all widths). They come from the scroll fix: the page now opens at its kept place, where one-line titles are in view. The rows themselves are unchanged.
  - Shots are in `/tmp/claude-0/s/833008158648/scratchpad/b2-shots`.

## 4. Undone
- The portfolio's pill menu still promises that phases will show once a plan is filed, and Ahead's heading still reads "No plan on record yet". Both are the design's own words, so I left them, but the desk reads no plan there.
- I ran only the six targeted locked files, not the whole locked suite.

## 5. Needed outside my surface
- **Merge with b6:** there is one conflict, the `tl-ahead.js` import line in `src/lib/tl-page.js`. Keep both `noListName` and `purposeOf`, plus b6's other imports, then run sync. b3, b5 and b7 merged cleanly in a trial; I did not try b4.
- **Reviews:** neither new commit has been reviewed. The Reviewer's PASS covers d7bb36b2 only.

## 6. Open questions
1. **Reopening a project:** its page now returns to where the owner last was, however they open it. Before, it always jumped to the top. A page with nothing kept still opens at the top. I read AC10 as asking for this, but the owner will notice it. Is it right for a project opened from home, or only for Back and reload?
2. **The portfolio's menu line:** should it be an exception and say the desk reads no plan for it? That would depart from the frozen line you asked for.

