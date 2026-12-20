Verdict: PASS
Outcome: A branch pushed while a project's page is open now appears at the next 5-minute check without the list greying or flickering, and when only the page's own reads fail, the heading, the block's second line and the Now row all hold one still time; nothing blocks, but four points need a decision or follow-up.

**In plain English.** Both rounds do what the owner and the brief ask, on screen. While a project's page stays open, it checks the branches again every 5 minutes. A branch pushed at minute 6 showed at the minute-10 check, and the list stayed fully drawn the whole time. When only the page's own reads fail, "Can't read since 8:04 am", "So nothing from … after 8:04 am shows" and "Now · 8:04 am" keep that one time while the desk's own read goes on finishing every minute. That is the owner's ruling L-0093, "Hold the time still". The change touches no markup and no CSS, so sizes, contrast and width are what they were, and I measured them again at 360 and 414 px, light and dark. You asked about a first open where the list was never read: the moving time there is not truthful. It was the same before this change, so it does not block; it is open question 1 below.

**What I ran** (all outside the repository; I edited nothing in either checkout)
- I read the domain pack, the charter, the brief, the diffs of cecafeb6 and 82bb1e0a, and the ruling record L-0093 (docs/LEDGER.md:1221-1233 on item/P-005). The diffs change only src/public/lib/scheduler.js and src/lib/scheduler.js, which `cmp` shows are identical, plus two test files. I did not read the Builder's returns.
- A driver, /tmp/claude-0/s/370755368728/scratchpad/dr-page/tools/gen.mjs, runs the desk's real `createDesk` with a fake clock and a fake desk function, as tests/desk/s025-*.test.mjs do. Each minute it draws the project's page through `deskWorld`, `pageOf`, `pageNode` and `shellTree`. Four scenarios:
  - **rounds:** the list is whole; a branch is pushed at minute 6; 16 minutes.
  - **pagefail:** the branches pages fail from minute 5 while the desk's own read keeps finishing; 13 minutes.
  - **firstfail:** the branches pages fail from the first open; 10 minutes.
  - **deskfail:** the desk's own read fails from minute 5; 12 minutes.
- I ran each scenario at head (82bb1e0a) and at base (3fe8bd6c, a detached worktree in my folder, since removed), for Service-Desk (v3) and for Personal-Org-Operating-Model (v2.5, the long name).
- The capture script, /tmp/claude-0/s/370755368728/scratchpad/dr-page/tools/cap.cjs, uses Playwright and Chromium. It wraps the page the way sandbox.js and app.js do (html.sb.tl-page with style.css, sandbox.css and timeline.css) and takes 360×740 and 414×896, light and dark, full page. It dumps the rendered text, every text's size, weight, colour and contrast ratio, sideways overflow and page errors. Screenshots and report.json are in /tmp/claude-0/s/370755368728/scratchpad/dr-page/shots/ and its poom/ subfolder.
- `node --test tests/desk/s025-*.test.mjs` at head: 11 pass, 0 fail. The locked runs, build and surface guard are the Reviewer's part.
- TMPDIR (dr-page/tmp) is empty, the base worktree is removed, and the checkout is clean.

**Evidence by checklist item** (part A; part B does not apply, since the change carries out no new mockup frame)
- **Item 1, rulings (L-0093)**
  - pagefail at head, minutes 7 to 12: "Can't read since 8:04 am" | "So nothing from Service-Desk after 8:04 am shows" | "Now · 8:04 am Can't read". The desk's own read finished at 8:07, 8:08 … 8:12 all the while. POOM is the same.
  - Minutes 5 and 6 (the first two failed tries, before the block): "Now · 8:04 am". This confirms your call that the held time starts at the first failed try.
  - deskfail, where the desk's own read fails, is unchanged: "Can't read since 8:04 am", the desk's last finished read, as built.
  - Code: the pageAsOf gate is at scheduler.js:1865 and `failing` at scheduler.js:2576; the block takes its time from `keptAt`, which is `pg.listAt` while failing (timeline.js:417, tl-page.js:718-721).
- **Brief: no grey, no flicker, the new branch's row placed (rounds)**
  - `unread` was {plan:false, records:false, branches:false} at every minute from 0 to 15.
  - Branch rounds ran at minutes 0, 5, 10 and 15 (head); at base, only minute 0.
  - With times masked, the minute-to-minute HTML changes only at minute 1 (the first read finishing) and minute 10. Nothing changes at the rounds at minutes 5 and 15.
  - At minute 10 the rows "7 Branch · 8:06 am · the builder / A pushed branch" and "8 Commit · 8:06 am / A pushed branch" appear just above Now, in the page's existing order. Screenshots: rounds-m09-360-light.png and rounds-m10-360-light.png.
- **Item 5, no made-up figures:** every time shown comes from a real read. The exception is the first-open case in open question 1, which was there before the change.
- **Items 10 and 25, contrast:** the lowest ratio across all captures is 4.6:1, light, for the block's line "So nothing from …" (14px, #6b6d71 on #faefed). In dark it is 5.35. Other measurements:
  - Now row: 6.18 light, 9.61 dark.
  - "Can't read" after Now: 4.84 light, 7.33 dark.
  - The pipeline line: 5.55 light, 4.86 dark.
  - Row marks: 5.55 light, 4.86 dark.
  - No text is under 4.5:1 in any capture.
- **Items 12 and 6, width and every project:** sideways overflow is 0 in all 44 captures, including POOM's long name at 360. There were no page errors.
- **Items 8, 9 and 11:** no CSS or markup changed. The block heading is 600 16px, its second line 400 14px, and the buttons 600 15px at 44px high, the same as before.
- **Item 23, typeface:** the timeline uses the system font stack by the owner's ruling 2A (timeline.css:1-12). No web font loads on this page, as intended. On Linux the capture falls back to other fonts, so I judged structure and sizes, not glyphs.
- **Items 13, 14, 20 and 24:** no colour, motion or time-zone code changed. Times show in America/Chicago (8:04 am for 14:04Z).

**Findings (none blocking)**
1. **Open question: first open with no kept read.** The pack says to name this and ask, not pick. On a first open whose page-only reads fail before the list was ever read whole, the block reads "Can't read since 8:02 am", then 8:03 … 8:09, and "So nothing from Service-Desk after 8:09 am shows". The list itself shows only "Checking for anything newer…". This does not read truthfully: nothing has been read since the page opened, and the moving time repeats the "it just worked" pattern the owner ruled out in L-0093 (items 4 and 5). It is identical at base and head, so it was there before the change. tl-page.js:721 already has a wording with no time ("Can't read", with no "after <time>"). L-0093 names no time for this case, so whether its reasoning extends here is for the owner, or for your judgement of the ruling's reach. Evidence: firstfail-m09-360-dark.png; out/head/firstfail-m02..m09.html.
2. **Now row during the first two failed tries.** Added by this change, though no checklist item fails. At 8:05 and 8:06 the Now row reads "Now · 8:04 am — Nothing newer. Read just now." The title holds the list's time, but "Read just now" still counts from the desk's own read (tl-page.js:529-535), so the two disagree for up to two minutes. S-025 AC3 treats those tries as not yet "can't read", so item 4 does not fail. Name it to the Reviewer or the owner if the two should agree.
3. **The block's words when only the page's own reads fail.** Present before the change, but round 7 now makes it reachable over a whole list. The block says "What waits on you there: Unknown while the desk can't read it", and At work now says "The pipeline: unknown while the desk can't read <project>" beside a green dot. Yet the desk's own read, which supplies both what waits and the runs, is finishing. The page also still draws what waits below the block (tl-page.js:808; timeline.js:420), so a project with a wait would show "Unknown" and the wait together (items 3 and 5). L-0093 says "No other criterion changes", so this is a question, not a fix.
4. **Other notes, present before the change:**
   - A pushed branch's row carries the marks "Unknown · reconstructed · recorded at" (tl-page.js:137-145). A "recorded at" chip with no time is not plain words (item 19).
   - At 360 px, POOM's long name runs up to its chevron in the project pill (shots/poom/pagefail-m12-360-light.png), though there is no overflow (item 12).
5. **For the Reviewer, not design:** in 82bb1e0a, the doc comment for `branchesDue` now sits above the new `get failing()` (src/public/lib/scheduler.js:2615-2617, and the same in src/lib/scheduler.js).

Nothing I used came from memory, and there was nothing new worth saving.
