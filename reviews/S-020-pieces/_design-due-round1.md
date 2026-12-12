Verdict: PASS
Outcome: I rendered all four things the brief asked for on home, at 360 and 414 px wide, in light and dark. Each one is drawn as the spec and the rulings say, nothing scrolls sideways, there are no page errors, and nothing that passed before fails now.

**In plain English.** I checked four things. When no read has ever worked, the first-open Late banner shows the owner's words exactly, in the same box, colour and place as the existing Late banner, and every project says "Checking <project>…". A project with an entry the desk can't date yet now shows "Checking Service-Desk…" and its entry is left out entirely: it isn't shown, ranked or counted in the sentence or the badge. Before this change the same entry was shown with "waiting since: not recorded". The selected tab in dark mode is now the lighter blue on its grey pill, and light mode is unchanged. On a project that first can't be shown and then can't be read, the warning block now gives the same time as the row above it. I found nothing blocking. There are three open questions for the Chief of Staff or the Definer, listed at the end.

**What I ran**
- **Renders.**
  - Playwright 1.63 with Chromium 158, deviceScaleFactor 1, at 360x740 and 414x896, light and dark. I rendered the real `timeline.js` → `deskWorld` → `createTimeline().view('#/t/')` path, on the page's own style.css, sandbox.css and timeline.css, with made-up desk states and read snapshots.
  - I rendered the same scenarios at a6b0fbf4 (taken with `git archive` into the scratchpad) and at 256d1c5f: 48 full-page captures plus 4 tab-bar crops at 3x.
  - I also rendered AC14a's banner on `#/t/needs` and on a project page, at 414 px in light and dark.
  - Scenarios:
    - `firstopen`: no read has ever worked, 5 min 30 s after opening.
    - `firstopen3`: the same, but 3 min after opening.
    - `firstkept`: one project read 5 minutes ago, so AC14's banner applies.
    - `undated`: Service-Desk holds a question with no adding commit read.
    - `dated`: the same question with its adding commit read.
    - `cantshowread`: read at 10:00, can't be shown at 10:02, can't be read from 10:04.
  - Harness, screenshots and the JSON report (text, computed styles, scrollWidth, errors): /tmp/claude-0/s/314175813734/scratchpad/dr/tools/ and /tmp/claude-0/s/314175813734/scratchpad/dr/shots/ (after-report.json, before-report.json, tabbar-*.png).
- **Tests.**
  - `node --test tests/desk/s020-home.test.mjs tests/desk/s023-s022-round.test.mjs`: 51 of 51 pass.
  - `S018_CLONES=/home/user node --test tests/acceptance/S-023/` at 256d1c5f: 525 tests, 247 pass, 198 fail, 80 skipped.
  - Compared by test name with the scratchpad's base-s023.tap (taken at a6b0fbf4), no test that passed fails now.
  - AC14a's first locked test (#519) failed before and passes now, and #520 passes. #441, AC14's live label, failed before and still fails.
- `cmp src/lib/tl-home.js src/public/lib/tl-home.js`: identical.
- `git status` in wt-review is clean; I wrote nothing in any checkout.
- **Known limit: fonts.** The timeline uses the system font stack (P-005-freeze ruling 2A). On Linux it falls back to another font, so I judged sizes, weights and colours from the computed styles, not from how the glyphs look.

**Findings, by what the brief asked**
1. **AC14a's first-open banner: holds.** The banner is drawn at `src/lib/tl-home.js:156-158`.
   - **Words.** The rendered text is exactly "Late: no read has worked in the 5 minutes since the desk opened. The desk reads every 2 minutes, so nothing here is known yet." That is specs/S-023.md:62 with <n> = 5 at 5 min 30 s.
   - **Same component as AC14's banner.** Both are `.tl-banner.late` with role=status, radius 12 px, margin 12/16/4 px, padding 14/16 px, text 15 px, and the lead in weight 600.
     - Light: lead #90600a (5.44:1), rest #6b6d71 (5.18:1), on #ffffff.
     - Dark: lead #fcca6f (11.19:1), rest #98989f (5.94:1), on #1c1c1e.
     - The `firstkept` capture of AC14's own banner computes the same values.
   - **Place.** First child of `.tl-home`, after the header and before the body, the same place as AC14's banner. It also shows on `#/t/needs` and on the project page.
   - **When it shows.** With a read kept from 5 minutes ago (`firstkept`), AC14's words show instead ("Late: the last read was 5 minutes ago … from 10:00 am"), never AC14a's.
   - **Projects.** Every project, the portfolio included, reads "Checking <project>…" (`tl-home.js:242-243`). This is CoS ruling 2.
   - Item 4 holds: nothing reads as quiet.
2. **"Checking <project>…" for a project with an undated entry: holds.** The code is `timeline.js:134-135` and `tl-home.js:243`.
   - In `undated`, Service-Desk reads "Checking Service-Desk…" (13 px, weight 400, #6b6d71 light / #98989f dark, pulsing dot; the pulse stops under reduced motion).
   - The undated question is not shown, not ranked and not counted: the sentence reads "1 thing needs you, in 1 project" and the badge reads 1.
   - Before the change the same entry was shown and counted, with "waiting since: not recorded".
   - With the adding commit read (`dated`), the entry shows "waiting 1 h 50 min", from its 08:15 adding time to the 10:05:30 view.
   - No "not recorded" due time and no guessed time appears anywhere. Items 4 and 5 hold.
3. **Dark selected tab: holds.** The rule is at `src/public/timeline.css:121-122`.
   - Dark computes rgb(108,180,255), which is #6cb4ff, on rgb(58,58,60), which is #3a3a3c. That is 5.19:1; before it was #0a6cff at 2.49:1.
   - Light is the same before and after: #0a6cff on #e7e9ed. The pill width (74 px), the filled `.on` icon and aria-current are unchanged.
   - The rule matches library 72's `bundle.css:121`. Crops: tabbar-after-dark.png and tabbar-before-dark.png.
4. **Can't show, then can't read: holds.** The code is `tl-home.js:423` and `:430`.
   - The row reads "As last read, at 10:00 am: the desk can't read Service-Desk now".
   - The block now reads "Can't read since 10:00 am … nothing from Service-Desk after 10:00 am shows". At a6b0fbf4 it said 10:02 am.
   - The row and the block agree, as follow-up 1 of piece 9 asked.
5. **Width and errors.** scrollWidth equals the viewport (360 or 414) in all 52 renders, with 0 page errors. Items 12 and 25 hold.

**Non-blocking follow-ups (they were there before this change)**
- **The sentence and badge don't say a project is still being read.** While a project is at "Checking", home's sentence (`tl-home.js:278-283`) and the badge (`:293-297`) count only what is known, and the sentence gives no "may hold more" line. A never-read project already behaved this way at a6b0fbf4. The change makes this state more common, and under CoS ruling 6 it can last a long time: a waiting deploy keeps Service-Desk at "Checking" until the deployments read is built.
- **Header pill.** The grey "This view cannot tell a stopped feed from a quiet one" pill wraps under the live label at 360 px (all scenarios, before and after).

**Open questions (for the Chief of Staff or the Definer, not findings)**
1. **The first open changes state at 4 minutes.** Under 4 minutes (`firstopen3`), every project shows S-020 AC16's "Can't read since 10:00 am" block, with Try again and Open on GitHub. Past 4 minutes the blocks give way to "Checking <project>…" and the Late banner. CoS ruling 2 says a first open with no read that has worked "shows Checking … not Can't read since". AC14a's "keeps its being-read state" sits inside its more-than-4-minutes condition. Which one governs the first 4 minutes?
2. **"Live" while a read isn't finished.** In `undated` the header says "Live · as of 10:04 am" and counts Service-Desk's 10:04 read, although AC3 calls that project's read not finished. Should the as-of time leave out unfinished reads?
3. **The block's "Can't read since" time.** With `keptAt` set, the block's "Can't read since" names the kept read's time (10:00), though a read did succeed at 10:02 and only couldn't be shown. That is what follow-up 1 asked for, and both times are real. Should AC16's wording be checked for this case?
