**Verdict: FAIL**

**Outcome:** The tests are close: three must-fixes, all in the tests, none in the spec. One would stop the build. The glass checks look for the round button by its old name, which S-027 changes, so a correct S-028 can't pass them. The other two let through something the spec forbids. The older lines are changed only as approved. Neither of the author's two gaps needs the owner's decision. He should be told about the icons' halo.

I read only and ran nothing. **D-050 flag:** I passed S-028's plan and S-027's locked tests, so where I rely on those I am leaning on my own earlier checks.

## Must-fix

**1. The round button is looked for by a name S-027 removes: s028-glass.test.mjs:17.**
- The line finds it with `/^Now$/` on its spoken name. That is today's name (ca28 src/lib/tl-shell.js:30).
- S-027 AC11 renames it "Go to now". S-027's locked test demands that name (s027-now.test.mjs:34), and its build in bu27j already has it (tl-shell.js:30).
- On top of S-027:
  - both AC8 glass checks fail at :60 with "the round button was found nowhere";
  - the contrast check (:63) and the solid check (:83) skip the button without saying so.
- The proof missed it because it runs over today's desk.
- Fix: find it by `[data-k="tl-round-now"]`, the hook S-027's README keeps and :97 already uses. Make :63 and :83 fail when it is missing on a project's page.
- Then run the proof once on top of S-027's build. That is the only way to find another clash like this one.

**2. The 100 and 600 ms limits pass on one lucky try: s028-timing.test.mjs:10, :15.**
- The test takes the best of up to 24 openings, and the two limits can be met by different openings. A panel that is too slow 23 times in 24 passes. AC4 (:48) says it does this, not that it once did.
- Fix: open it five times and hold the median of each limit. If that fails, repeat the five once, and tell the reader to rerun the part on a quiet machine. S-027 AC1 also uses the median of five, on a machine doing nothing else.

**3. Two of the fourteen kinds are left out unannounced: s028-rows.test.mjs:63.**
- J2 (:138) names "each of J1's fourteen kinds with `failed`", and AC7 (:68) names `session start` and `handover` as uncoloured. The test drops both, yet its title says "every kind in every state". README's "Not covered" doesn't mention it.
- A build that turned a failed handover red would pass.
- Fix: add both kinds, with `failed` at least. If they can't be drawn that way, correct the title and say why in the README.

## What you asked me to look hardest at

**The icon rule is a fair reading, not a way round.**
- S-020 AC17 asks for 3:1 "against its background". What touches the icon's edge is its background, and an outline that is really drawn there counts. Every pixel around the icon is tested, the worst one decides, and words get no such allowance.
- **Tell the owner, without asking for a ruling.** The halo is a small visible addition to a look he approved without it. The spec's Facts (:150) give 9.4:1 and 6.2:1 for the Needs you icon, and 10.2:1 and 7.0:1 for the round button's. Those were measured on the mockup's own pages. Over the real "Change the order" button the plain glass gives only 2.1:1 to 2.6:1 (test README :40). He should see the halo on the preview.

**Colour rows under rule C are right**, apart from must-fix 3.
- Only a failed check or deploy turns red.
- `owner-verdict` never does: alone, with its words, or with an error.
- `owner-questions` with an error does turn red, and so does a check that only mentions `owner-verdict`.
- A failed check stays red after a later pass, and a waiting step is amber.

**The dialog at the tap (s028-panel.test.mjs:80-83) is good enough, but can be sharper.**
- It allows 200 ms on one try. That catches the approved 280 ms slide, but a panel that stayed a dialog through a slide shorter than 200 ms would pass. A busy machine could also fail a correct build.
- Better: no dialog by the second frame drawn after the tap, whatever the clock says.

**Other checks bound to time.** These can fail on a busy machine:
- "full" within 500 ms at the page's top, tried once (s028-bar.test.mjs:86);
- the 1.5-second "gone" checks.

README :14 tells the reader to rerun a part alone before believing a failure, which is enough.

## The author's two gaps

- **Home's "?" button: no decision needed.** AC8 says anything that floats takes the one glass "or is named below as not", and "?" is not named as an exception. It stands in home's top row beside the bell, so it takes the top row's treatment: same glass, no blur. Tell the owner in one line, tell the Builder in the README, and add it to the glass test.
- **Which words lead when a line has both passed checks and "2 more steps": no decision needed.** Keep today's order, checks first. The README should add that if one of the "more steps" failed, the line must still say so. "2 of 2 checks passed" must not hide a failed review.

## Older lines

- The words test at :30, :43 and :61 changes as S-028 and L-0139 say. The rule for a gate's line (:55) stands.
- The ledger test gains only 41, 54 and 72, as L-0140 approves.
- I saw no other change in the lines I read.

## Can wait (cheap to do in the same round)

- **s028-bar.test.mjs:71:** nothing limits "past 14 px" from above, so a bar that drew back only after 200 px would pass. Add: a scroll of about 30 px draws it back. This is the first one to do.
- **s028-bar.test.mjs:75:** 0.6 s passes anywhere from 0.4 to 1.3 s, on any one of four tries.
- **s028-home.test.mjs:29:** focus may go to the bar, but AC5 says it stays inside the panel.
- **s028-count.test.mjs:33:** the panel's heading may read "105", but AC4 says the same form as the badge, "99+".
- **s028-cards.test.mjs:63:** buttons are measured at 320 px. The spec's narrowest width is 360.
- **s028-rows.test.mjs:** add an `owner-verdict` that is `waiting on you`, which should be amber.
- **README, "What the checks read":** add that icons must be drawn in `currentColor`, since the icon check recolours them that way. Also list today's names the tests rely on: `.tl-tabbar`, `.tl-mc`, `.tl-pill.proj`, `[data-row]` and `[data-k="tl-round-now"]`.

With must-fix 1 done and that README list added, a Builder can build from the spec and the README on top of S-027.

## Could not check

- Whether any test passes or fails, the proof's results, and the 2.1:1, 2.6:1 and 3.7:1 figures. I ran nothing.
- The exact changes in e5214b16 and 30995891: I have no Git, so I read the files as they stand.
- Anything on an iPhone.

