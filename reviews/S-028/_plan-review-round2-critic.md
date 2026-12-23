Verdict: FAIL

Outcome: One more wording pass closes it; the design does not change. J2's rule contradicts itself and the count, and in one case on file (S-016) it can call a failure answered that isn't. The owner's question also has two untrue phrases. My other round 1 points are closed. The Definer's reports stayed closed. **D-050:** points 2 and 3 correct wording that I supplied in round 1.

## The four departures
1. **Stage or change must match too: right.** It corrects my "same spec" wording.
2. **Time, then round within one draft: right in principle.** But a file's time is when it was first added, not when its verdict was written (must-fix 1).
3. **No new field: workable, and S-027's version stays.** But it changes S-020 J3, unlisted (must-fix 4), and leaves 39 later-passed rows red. A reader's field would leave 66 red, not 105 (count report :19, :38).
4. **"Reported, not a limit": right.**

## Must fix

**1. J2's order can give a false "answered", and does not match the count (specs/S-028.md:126, :129-130)**
- **The cause:** `plan.md` and pull-request verdict files are rewritten each round. Their event takes its state from the current text but its time from the commit that first added the file (src/lib/recordevents.js:626-661; eventbase.js:295-299).
- **False "answered":** reviews/S-016/plan.md now says FAIL, while `_plan-review-round1.md` and `-round2.md` beside it say PASS. If those were set aside after plan.md was first added, they look later, and an old pass clears the current failure.
- **False red:** a `plan.md` that now passes can look earlier than the failures it answers. J2 requires a later time. The count's rule 4 (:28) does not, so the owner's 52, 36 and 17 rest on a different rule.

Replace :130 with:

> "**A spec's `reviews/S-<n>/plan.md` holds its latest round,** whatever its event's time, which is when the file was first added. If it passed, it answers every failed round of that spec's own review kept in the same folder with the same `piece`, in a file of its own or in one file of several rounds; no later time is needed. If it failed, nothing answers it. In the same way, a failure in a pull request's verdict file with no round in its name is never answered. Any other rounds kept in one file stay red: the `id` gives a round's line, and some files run newest first."

At :126, after "matches it on all of these", add "(but for `plan.md`, below)". Add S-016's case to :132. Then rerun the count and correct :150, :151 and :172 if it moves.

**2. J2 is not exact enough for two people working apart (:127-128)**
- **Kind:** it is "read from `title`", but the title of `plan.md`, a pull request's verdict file or a source check is the file's own heading, not a fixed phrase (recordevents.js:637, :657, :722).
- **Left open:** what counts as a round (`-source-check-2`, `r1`, `confirm`), whether words are also taken out of the folder's name, and what a summing-up line in reviews/20/ is compared with.

Add after :128:

> "Kind is read from the title where the reader gives a fixed one ('The spec fails its review'), and otherwise from the file's path. Any kind not named above stays red. Words are taken out whole, between hyphens and underscores, and from the file's name only. **The count's own list settles any doubt:** every failed row at the three commits it used, with the `id` of the pass that answers it or 'none', is committed as a test case before the freeze. The Check author and the Builder both work to it. Where these words and that list differ, work stops."

If the counting script did any of this differently, change the words to match it.

**3. AC7 promises what J2 rules out (:65, :131)**

AC7 links a "named check of the same pull request". J2 never links GitHub's checks, because their records name no pull request. In :65, replace "on the same spec, question, or named check of the same pull request" with:

> "on the same spec or question, or by the same named reviewer on the same pull request"

Then add: "GitHub's own checks stay red."

**4. A frozen join changes, unlisted (:108)**

S-020 J3 (specs/S-020.md:707) says the screens draw "mark, colour and word by `state`" and "work out no field". Under A, the phone works out the row's colour from other records. Replace "**J1** and **J3** gain no field." with:

> "**J1** gains no field. **J3** (:707), 'colour … by `state`' and 'They work out no field', gains one exception: a failed row's colour also depends on whether a later pass is among the records held, worked out by J2's rule. Its mark, word and tag still come from `state` alone."

**5. The owner's question (:171-173)**

It is short, and B is put fairly. Two phrases under A are untrue. "No later pass on record" is wrong for about 39 rows whose pass is on record. "The desk can't tell" is true only of today's list. It also omits that A barely helps Model-Lab's worst stretch, which stays at 13 of 20. Replace A with:

> "**A (recommended):** a failed row loses its red once the desk can match it to a later pass of the same thing. It keeps its small red "Failed" tag. Where the desk can't match one, the row stays red. That leaves 52 red on Service-Desk, 36 on Model-Lab and 17 on Personal-Org-Operating-Model. About 39 of those 105 did later pass, but today's list doesn't show the link; adding it later would take an approval from you in each project. Model-Lab changes least: its busiest 20 rows still hold 13 red."

Make the same change at :65: "only while no later pass of the same thing is on record" becomes "only while J2's rule finds no later pass of the same thing".

## Can wait
1. :118: S-027's step helper is still unsettled. By the spec's own words it must be named before the freeze, so treat it as a condition of freezing.
2. :151: say that the 15 were a random sample, and that all 189 links were read by file name only.
3. A review whose heading names a different spec from its folder is filed under the folder by J2. Put one in the test if the records hold one.
4. The mockup at 987a30c3: I matched the main line numbers and the glass values to the copy in Service-Desk's folder.

## Could not check
- I ran no Git or tests. I have not confirmed the commit ids, or when S-016's files were added, so its false "answered" follows from the code and the files' verdicts; I have not seen it happen.
- I did not recount any rows or open any of the 189 links.
- s027-steps.mjs: I found no copy in the scratchpad.
- Anything on a real iPhone. Nothing here came from memory notes.

