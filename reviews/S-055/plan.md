Verdict: PASS

Outcome: S-055 draft 1 passes with four additions, to go in before the freeze. With these in as written, I don't need to see it again. Both halves match L-0297, except the place under the icon: the owner was neither shown nor told of it, and the plan doesn't say so.

File: specs/S-055.md at 35b5470b

## Must go in before the freeze

**1. One rule for the circle's place (AC1, :15 and :18).** "Just before the time" and "no 18 px free" can each be read two ways.
- Where the number and the time have both moved to a second line, the number stands at the left and the time at the right (src/public/timeline.css:483-490 in the build's tree, `.both`).
- One reader puts the circle left of the number, finds no room there and goes under the icon. Another puts it in the wide gap before the time.
- The plan also doesn't say what happens if there's no room under the icon.

Replace both bullets' rules with:

> "The circle's place is found on the row as it is drawn without it, and again when the width or the text size changes. (a) Where the pull request's number stands beside the time, with only the line's usual gap between them, the circle goes left of the number; otherwise left of the time. (b) That place is free when, on that same line, at least 18 px lie between it and whatever stands before it: a word, a tag, a number or the start of the words' column. (c) If it isn't free, or the row has no time, or words follow the time on its line, the circle stands under the row's icon, clear of the icon and its corner mark, and inside the row. (d) If it doesn't fit there either, the work stops and the row comes back with a picture."

I ask for (d) because a session's icon is 26 px, with 8 px above it (timeline.css:456, :473). A row of one line would have no 14 px left below it. I didn't establish whether such a row exists.

**2. Say that the place under the icon is new to the owner (:51 and :67).** He was told "the circle stands left of the time" (docs/LEDGER.md:4231), and the picture shows only that. By :18, a session's start or handover always takes the other place, so it isn't a rare case.

I read it as within what he approved. The circle, its meaning and the sentence stay true, and the fallback only avoids moving rows. So it needs no new question, but he must hear of it. Add to "Open questions":

> "The owner was told 'left of the time'. The place under the icon was not shown to him. With S-038's merge he gets a picture of it, light and dark, and the number of rows that take it at 390 px, and at 320 with large text, sessions counted apart. If at 390 px with normal text more than 1 in 10 of the other rows take it, he is asked before the merge."

The 1 in 10 is my proposal; the Definer may choose another number, but there should be one.

**3. The circle would blind a locked check (:37).** `__s038()` in tests/acceptance/S-038/s038-world.mjs:48 takes every `svg` and every filled ground in a row into its "look". s038-page.test.mjs:85 then asks that unchecked rows look different from how they look at the end. If the circle is drawn as either, that is always so, even if the grey were gone. "The grey stays as it is" (:22) would go untested. Add to :37:

> "In s038-world.mjs the look of a row leaves the circle out, wherever that look is compared, so the checks of the grey still judge the grey. The Check author shows it: a page with the circle and no grey turns s038-page.test.mjs:85 red. s038-grey.mjs keeps counting the circle: one left after the end is a fault. The circle has one name in the page, written in the README, by which the checks find it."

**4. What the year's miss covers (AC2, :25).** In the one timed opening, no step was confirmed before the whole list was in. S-037:57 has the head's steps compared with the head. A reader could call that a second miss that stops the work, or excuse a real fault in the order. Add:

> "That none was confirmed before the whole list was in, in that timing, is part of the same miss. The order itself (S-037 AC2, specs/S-037.md:57) still holds, and its locked check, s038-page.test.mjs:74, must pass."

## What you asked
- **More or less than he was told?** The circle, when it shows, the sentence, the merge, and the mend after S-052 with S-050 all match. "It isn't put off further without the owner" goes slightly beyond the ruling, in his favour. The fallback is the only real extra (addition 2).
- **"Takes no room" at 320 with large text:** testable. Draw the same page with and without the circle, and compare each row's height, line breaks and words. It covers rows only. The top line may grow, as :59 says; point to :59 from :17, so nobody tests the top line by this rule.
- **Does AC2 loosen only that one miss?** Yes, with addition 4. The 1.5 MB bound, the shares at 1 and 5 pushes, and S-054's limits still stop the work.
- **Locked files:** the old sentence stands in exactly the four files named, and nowhere else in this branch's tests. S-033/s033d-steady.test.mjs:19 and S-037/s037-page.test.mjs:11 look only for words that stay. s038-world.mjs changes by more than its sentence (addition 3).

## Lesser
- **Contrast under the icon:** icons fade to 55% while being checked (timeline.css:378). A circle drawn inside the icon's box would fade too, and probably fall under 3:1. Measure the 3:1 as finally drawn, in both places.
- **Browser list (:74):** add a row with a pull request's number on one line and on two, a merge with a corner mark, and each kind of row under the icon.
- **The guide, line 14,** also says "A step still grey among them". Change that with the sentence.
- **Two citations** need their underscore: `_design-browser-1.md` and `_year-ahead.md`.

## What stays unproven
- How many rows take the place under the icon, and how it looks: nobody has drawn it.
- Contrast on the blue row, cards and coloured rows; the plan says so itself.
- The year's figures rest on one opening.

## Not checked
I only read, and ran nothing. The stylesheet and page code came from a working tree of the S-038 build; I didn't confirm it is at 65e8f15c. I didn't open s038-early-cases.test.mjs, which isn't on this branch. For the older locked tests I searched for the old sentence and read the opening lines of the two you name; I didn't look for others that a new element in a row could upset.

## D-050 flag
This touches my own earlier checks. I passed "Those in grey are still being checked" in S-037 and S-038 without seeing that a checked commit's title is grey too. I also passed the year's 30 seconds, and reviewed S-035 and S-054. Weigh my reading of those with that in mind.

No fact here came from memory.

