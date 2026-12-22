Verdict: FAIL
Outcome: Needs you and the clipped project name are right and honest, but the portfolio's phase pill now says "No phases" where the frozen spec says "No phases yet", a small wording fix.

All three faults from the audit are gone from the screen. Needs you shows home's own rows and count, and it never says nothing waits while a project is unread or can't be read. The portfolio page no longer claims to be checking for good. A long project name is cut inside its pill. One thing blocks: the fix gave the portfolio's phase pill its own words, against a line the spec froze. Separately, in a real browser, going Back to Needs you or home puts the owner at the top of the list, not where they were. That fault was there before this change, but a new test says it works.

## What I ran
- **Code:** my own detached worktree of d7bb36b2, now removed. `npm ci` and the build gave PASS. The two new test files gave 10 of 10 passing. I did not run the full desk suite, surface_guard or the locked checks; those are the Reviewer's.
- **Captures:** Chromium with the audit harness, at 360×740, 414×896 and 1280×800, light and dark.
  - Screens: home, Needs you (top, end and empty), the bell, and the Service-Desk, Personal-Org-Operating-Model and portfolio pages.
  - All 54 captures: 0 px sideways scroll, 0 page errors, 0 low-contrast text, 0 small targets.
- **Extra states in Chromium:** every project unread, Model-Lab failing, portfolio failing, every project failing until Late, a row's sheet opened and closed, Back, and reload. The Personal-Org-Operating-Model page was captured after its long read finished.
- **Where:** shots and dumps are in /tmp/claude-0/s/833008158648/scratchpad/dr-fix-shots. Scripts and logs are in /tmp/claude-0/s/833008158648/scratchpad/dr-fix-tools.
- **Limits:** the harness has no workflow runs and one made-up pull request (#9001, NOT real). The pack's `poom/` and `md-extremes/` fixtures were not rendered; I used the four real repositories' records.

## Blocking
**1. The portfolio's phase pill says "No phases", and its menu drops the frozen words** (pack items 2 and 26).
- **Where:** src/lib/tl-page.js:487, :705, :722 and :725, and its generated copy.
- **Seen:** pf-page-414-dark.png, pf-page-360-light.png, pf-phasemenu-360-light.png.
- **What it breaks:**
  - S-020 AC52 (specs/S-020.md:449): a project with no plan on record "shows "No phases yet" on its phase pill". AC55 (:452) gives the same words.
  - ProjectStates names the portfolio among these projects. Its pill says "No phases yet", shortened to "No phases" only where there is too little room. Its menu "says none is on record yet and that a plan's phases and gates will show there". v56 draws both (timeline-v56-craft.html:10128-10139).
- **Room is not the reason:** at 414 and 1280 the longer words fit. Personal-Org-Operating-Model, with a longer name, shows them (po-late-414-dark.png).
- **The page contradicts itself:** About this project, on the same page, says "No phases yet. When a plan is on record, its phases and gates show here." (pf-about-360-light.png).
- **What would pass:**
  - The pill uses the words and shortening every other project with no plan uses.
  - Its accessible name begins "No phases yet".
  - Its menu says the frozen line. The no-list sentence already stands on the page.
  - tests/desk/s020-m7-audit.test.mjs:36-39 currently locks the wrong words.

## What passes
- **Needs you with rows:** 3 rows on home and 3 here, with identical text and order. The sentence, heading and badge all say 3. Title, label, mark, sentence and card match v56 (needs-360-light.png against mock-v56-needs-light.png). M8's sections are left out with no hint of them, and the screen makes sense without them.
- **Needs you, empty (AC54):** "Nothing waits on you.", then "Waiting on you" with 0 over one line, no badge, and the tab's label "Needs you, nothing waiting".
- **Needs you, unread:** only "Checking <project>…" for each project, no 0, and the label "Needs you, not known yet" (needs-unread-360-*.png).
- **Needs you, can't read (AC16):** the rows stay, the sentence says the project "may hold more", and the block has Try again and Open on GitHub. When every read fails, the Late banner stands above it all.
- **Portfolio (B2):**
  - No "Checking" once home has read it, no skeleton map, and "Last moved 33 days ago. Read 4 min ago."
  - While home's own read is unfinished it says "Checking portfolio…", which is true.
  - When the read fails it says "Can't read since".
- **Long name (B3), measured on Personal-Org-Operating-Model:**

| Width | Name's visible width | Project pill ends | Phase pill starts |
|---|---|---|---|
| 360 | 107 of 228 px | 165 | 173 |
| 414 | 115 of 228 px | 173 | 181 |
| 1280 | whole | 679 | 687 |

  The accessible name stays whole.
- **Lowest text contrast in the six Needs you and portfolio dumps I read:** 4.86:1 in dark and 5.44:1 in light.

## Non-blocking
2. **Back loses the owner's place; fix before M7's acceptance.**
   - **What happens:** I scrolled Needs you to 300, tapped a row and went Back. The page was at 0, and the device's kept value was then overwritten with 0. Home does the same. A reload does keep 300.
   - **Cause:** src/public/sandbox.js:4942 calls `window.scrollTo(0, 0)` after the drawing has already put the place back. This change does not touch that file.
   - **What it touches:** AC10 ("returns home with its priority list as it was") and NeedsTab ("Desk returns home where it was").
   - **The new test misleads:** tests/desk/s020-needs.test.mjs:161 passes because it only checks that the scroll was asked for, not where the page ended.
3. **The dead Now button on Needs you.** It is drawn disabled at 35% opacity. v56 hides it there (see question 6). It was there before this change, so it is not a FAIL, but it fits the same fix round.
4. **"The portfolio isn't counted" can mislead on this page.** It sits directly under "Nothing waits on you", so it can read as if the portfolio's waiting steps are left out. They are counted (src/public/timeline.js:413-418). See question 1.
5. **Already there, not made worse:**
   - Rows end in a dangling "·" at 360.
   - The unreadable portfolio page shows a solid green dot beside "The pipeline: unknown" (pf-cant-360-dark.png).
   - The slim title bar on scroll is not built, on Needs you.

## Answers to the Builder's open questions
**First return (portfolio and long name)**
1. **The page line's wording:** open, a choice of build. L-0094 settles the principle for the bell only, and no frozen line gives the page's words. I recommend "The desk keeps no list of the portfolio's events.", because "isn't counted" is about the bell's count.
2. **The Builder's own words:**
   - **"No phases":** settled against it by AC52 and ProjectStates (finding 1).
   - **"Last moved … Read …":** AC14 (:440) settles the "Read … ago" part. "Last moved" is open, a choice of build, and it is fine: it is home's own fact.
   - **"The desk reads no runs or session lines for the portfolio":** no frozen line gives it. It is true and plain, so keep it. That the desk reads none at all is a matter of the plan's meaning, with question 3, since AC49 and J15 have each project's runs read.
3. **Removing the map card:** no frozen line allows a page without one. S-020:409 reads the portfolio "as any other connected project, its events and waiting steps included", and ProjectStates draws its page with a map and a list. Leaving the map out is the honest drawing while nothing is read, and I do not fail it. But keeping no portfolio list at all departs from the plan's meaning, and L-0094 records that for the bell only. The Chief of Staff should record the page's reading, or put it to the owner.

**Second return (Needs you)**

4. **The empty case's one line:** AC54 (:451) requires "one line saying so" but gives no words. Open, a choice of build. Home's words, naming the projects read and when, are right.
5. **An unread project beside quiet ones:** AC54 and ProjectStates settle this for home only. For Needs you it is open, a choice of build. Showing only "Checking <project>…" is honest, so keep it.
6. **The round Now button:** settled, hide it on Needs you. v56 does so at timeline-v56-craft.html:2926 (`html.ny-open :is(#roundbtn, …) { display: none !important; }`). The spec's risk line (specs/S-020.md:752) says "No dead control ships". It is written about home, where the same dead button also remains.
7. **Closing a sheet with its X:** no frozen line says where the X leads. J13 (:717) gives the sheet an address under its project, which explains today's behaviour, and v56 closes back onto Needs you. Open, a choice of build. Staying the same as home is acceptable now. Returning to where it was opened from, as Words, the bell and the reader already do, would be better on both screens together.

Nothing here came from memory.
