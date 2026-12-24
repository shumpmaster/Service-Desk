Verdict: PASS
Outcome: The branch map shows a line for each pull request of the phase, and it changes once, in the draw that ends the grey, however the pull requests' pages arrive.

S-030's build joined with #622, at 1dadd8d2 over 72f1afa5. Judged against S-030 (AC1 to AC7, J1, J2), and against S-027 AC2 where the two meet. This covers the code. The locked checks' full run on this commit, its opening times and the design library's text are still to come, and the pull request needs all three before it merges.

**Blocking findings:** none in the code.

**Where the two changes meet**

I drew the page each second, and at every redraw the desk asked for, for 200 seconds. The sample had a plan, 850 pull requests and a merge inside a pull request's branch.

| Case | What the map did |
|---|---|
| All three pages in at once | Whole from the first look |
| Page 3 refused once | Unchanged until the retry was in, then one change as the grey went |
| Main moves between two pages, so page 1 is read again | Unchanged through all four reads, then one change as the grey went |
| Main moves after the grey has gone | One change, with the newly merged pull request's line coming down to main |

- In every case the inner merge moved to its line, and a pull request read again showed its new state, in that same draw (AC2). None moved earlier.
- The map kept its height in all four. Growing by a row in that draw is covered by S-030's own tests, not by this trial.
- The join is clean: `scheduler.js` is exactly #622's, and the joined file rebuilt from this commit is identical.

**What else held**
- **Lanes (AC1, AC2).** In the new test, a made-up deployment, status or check of main stands on main's line. One of a pull request's own commit stands on that pull request's line.
- **Names (AC3, AC4).** The numbers and GitHub's words read at 4.5 to 1 or more on every ground the test works out, in light and dark. A name goes when its line has left the map.
- **The filter's panel (AC5).** Its scroll is kept while it is open, and forgotten when it closes or another project is shown. Each fails its test when undone.
- **The hand check and the notes (AC7).** Both now name the map and what it leaves out.
- **The locked checks' new slack.** The slowed parts of s027-set and s027-count still ask for the same behaviour, with more time to spare on a busy machine.

**Not blocking**
1. **"Never before the grey ends" has no failing test.** Letting inner merges move early leaves S-030's desk tests, s027-grey and s027-pulls all green. The locked checks' own notes say they can't see it either. A desk test like the trial above would hold it.
2. **A small one, from reading only:** GitHub's "draft" can arrive while the map is still greyed. It is a little longer than "open", so by rare chance it could need one more row before the grey ends.

**The list trial's page (S-032's first step)**
- It stands apart from the desk: none of it is in the joined code, and it changes nothing the desk does.
- Its table now has set widths, 68 px for each try and the rest for the rows' names. That mends the narrow column I found before.
- It reads the list three times, shows the times and answers yes or no. Its nine tests pass.
- It is not part of S-030, so the pull request must say it comes along, and why.

**What I ran**
- One file at a time, all passed: s030-lanes (21), s032-list-trial (9), four s020-map files (30), s027-pull-pages (17), s027-pulls (7), s027-grey (7), s027-unfinished (19) and s028-rows (5).
- The trial above, and six undoings: each fails a test.
- The served copies match the source. The ownership check is OK for all 41 commits.

**What I did not check**
- The locked checks and the whole suite on this commit, any browser, a phone or real GitHub.
- The opening times on this commit (AC6). The Builder's earlier figures put the branches' cost on Service-Desk at up to 0.4 seconds for the rows and 0.8 for the grey.
- The design library's text (BranchMap and the five others). It is not in this commit.

**Open questions:** none for the owner from this review.

---

**(1) The desk test for S-030 AC2: 04172da4 and 0ed69e87, over 1dadd8d2**

Verdict: PASS
Outcome: A test now fails if a merge inside a branch moves to its line before the grey ends.

- It covers the two hard cases: page 3 of the pull requests refused once, and main moving between two pages so that page 1 is read again. It reads the page each second and at every redraw the desk asks for.
- When I let the merge move early, both tests fail. As built, both pass, in about 9 seconds.
- Only tests changed. s027-pull-pages (17) and s027-pulls (7), which share the changed helper, still pass.
- This closes the first of the two non-blocking points in the S-030 verdict.

---

**(2) The map glass trial's page: 979e8a20 over 0ed69e87, the first step of S-031**

Verdict: PASS
Outcome: The page compares the map as glass and as solid on a made-up project, and touches nothing of the desk or the owner.

**What held**
- **Only the map's card differs.** The switch changes the card's ground and its blur, nothing else. The bar, the tab bar, the round button and the fading are the same in both, and four pieces blur with the glass on, as AC5 allows.
- **S-031's main values are used:** the veil at 40% in light and 50% in dark, 80% behind the top row, casings of 2.5 and 3 px, 26 px corners, the 44 and 22 px rows, and a fade of a quarter second with a 12 px slip.
- **It reads and keeps nothing.** All its records are made up, it asks for nothing but its own files, and what the desk would store stays in the page's memory. Links that would leave the trial are stopped. Nothing in the desk's pages names it, and it is not in the joined code.
- **It stops when left:** it has no timer of its own, and browsers pause its frame count while the page is hidden.
- **It asks about S-031's three risks:** the flash, the strip by the clock and the scrolling. It says that the recordings decide, not its own count.

**Mend before the owner tries it (small; neither blocks the merge)**
1. **The count can say "0.0 in 100 late" when the glass has halved the frames.** "Late" is measured against each run's own usual gap. In my trial a steady half rate gave 0, and so did every other frame coming late. Show the usual rate beside it ("60 frames a second"), and say so when the two versions differ. The recordings need the same care, since S-028's rule has the same gap.
2. **"The page was left, so this doesn't count" will hardly ever show.** It is only looked for in a drawn frame, and none is drawn while the page is hidden. Someone who scrolls for 7 seconds, leaves and comes back gets a figure as if nothing had happened. Listen for `visibilitychange`, as the list trial's page does.

**Only for the look**
- Now's mark lacks S-031's 1.5 px ring in the accent colour.
- The casing under an icon has a radius of 6.5 px and the icon's disc 10.5, so the glass can show through a disc's edge. S-031 says the casing makes the disc solid. This doesn't affect the scrolling test, but don't judge the marks' contrast from this page.

**What I ran:** s031-map-glass-trial (4 passed) and the count on four made-up runs. The ownership check is OK for both changes.

**What I did not check:** no browser and no phone. So the flash, the strip by the clock, the smoothness and the page's look are not confirmed by me.

**Open questions:** none.

**Added after the verdict, for 06949d3b and d365e70e over 979e8a20: PASS still stands.** All four points are mended. The page now says each version's usual frames a second, and says first which version drew fewer when the two are more than a tenth apart, so a glass map at half the rate no longer passes unnoticed. Leaving the page during a count now voids it. Now's mark has its ring, and the solid edge under an icon is as large as its disc. The chip beside "main", the Steps button and the clearer steps change nothing between the two versions: still only the map's card differs. The count's new words are true, with two limits. "At 60 frames a second" is the usual rate, not the average, so a run with many late frames drew fewer than that; the late figure beside it shows this. And the page can count only its own frames: an iPhone may stutter on the glass without the page noticing, so two equal results do not show that the glass is smooth. The page says so itself: "Your recordings decide." I ran its test file once (5 passed), and the ownership check is OK. No browser and no phone.

**Added after the verdict, for 25aad8c3, the build this pull request holds: PASS still stands.** I compared it with d365e70e, which holds everything I passed: S-030's build with its later test, and S-031's trial page. In `src/` and `tests/` the only difference is that the list trial's four files are gone: `list-trial.css`, `list-trial.html`, `list-trial.js` and `s032-list-trial.test.mjs`. Everything else there is the same, `src/joined.json` included, since the list trial was never part of the joined code. **What I wrote above about the list trial's page (S-032) no longer applies:** its section, its nine tests and the note that the pull request must name it. S-031's map glass trial page is still here, and what I wrote on it stands. The ownership check is OK for the 30 commits over #622. I ran no tests again, as no code or test I passed has changed.

**The list trial's page is back (S-032's first step), at 56458ede: PASS stands.** The owner has approved S-032 (L-0180), so my section "The list trial's page (S-032's first step)" applies again, and my later note that it no longer applied is withdrawn. In src/ and tests/, 56458ede differs from what I passed (0ed69e87 with S-031's trial page, d365e70e) in two files only: src/public/list-trial.js and its test. That is 92335a1f's change and nothing more. Main's #622 is merged in and changes nothing in the code I passed. The change follows the frozen plan. Yes needs all three tries to pass, and No needs all three to fail. Any other mix with a failed try says "Not clear yet. Tap Try it again", and the rest say "Too fast to tell". One odd try can therefore no longer give a No. A Yes can still mislead in one case, which the plan names: the first piece came long after the answer began. The page doesn't check that, so whoever reads the screenshot must compare "The answer began" with "First piece came" in all three tries, and count a late one as not clear. I ran the page's test file once at 56458ede: 10 of 10 pass (my section says nine; this change adds one). The text this pull request brings to main keeps all of #622's: the notes on how long the grey lasts and on the newest 300 pull requests are still there, and no line of the ledger is removed. I tried nothing on an iPhone.
