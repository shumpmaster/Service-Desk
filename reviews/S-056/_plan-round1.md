Verdict: FAIL

Outcome: S-056 draft 1 fails, on wording rather than the idea. Keeping the number and the heading grey to the end is sound, and it removes both faults the Reviewer found at c918db47. But taking the whole number out of AC3 leaves one real thing unchecked: which pull request a row belongs to. Some changed words and one check aren't named either. With the five changes below it passes. I'd need to see only those lines again. The owner's answer may stay open meanwhile.

File: specs/S-056.md at 64f9b15d

## Must change

**1. Which pull request a row belongs to would go uncompared (AC2, :18 and :20).**
- :20 says it is still compared "as a field of the step". There is no such field. `pullOf` (src/lib/pullof.js:28-35) works it out, and for a spec that came in with a merge it looks that merge up among the other steps (specs/S-035.md:19).
- What a step is compared by, `wordsOf` (src/lib/drawn.js:73-75), doesn't hold it. Today only `keepNumbers` guards it (newest.js:299 and :308, `all(e) !== some(e)`), and :48 removes that part.
- So a checked spec could say "#630" and end with no number or another one, and no check would see it. I found this by reading; I have no real case of it.

Put in AC2:

> "Two things are no longer compared: **where the number stands**, on the row or in a heading, and **whether a heading stands over the row, with its title and the card's shape**."
>
> "**Which pull request a row belongs to is still compared,** by the four rules of specs/S-035.md:16-19, also where that rests on another step, such as a merge. A step for which it isn't sure, or differs from the list's, stays grey. A wrong one counts under 'Wrong: 0'."

At :48, `keepNumbers` goes "but for two parts: where a session's start or handover stands, and which pull request a row belongs to". In "mechanism" and in the first row of the table, say "where the number stands", not "the number".

**2. The checks must keep that comparison (:39-40).** As listed, the number leaves both s038-number and s038-desk.mjs:36, so nothing holds it. Replace the two bullets with:

> "**s038-number.mjs and s038-number.test.mjs:** `moved` no longer compares whether the number stands on the row or in a heading, nor the heading's title. It still compares which number, or none, each checked row stands under. The planted faults change with it: a number that only moves is not found; another number, and one that comes or goes, are. One case is added: a spec whose pull request is known only through a merge that is still grey and changes. The folded steps stay."
>
> "**s038-desk.mjs:36** leaves the number out by its name in the page (`prn`), never by its form, so '#630' in a title is still compared."

The Builder's `numbersMoved` (tests/desk/S-038/history.mjs:155-166) needs the same change, so the four sets count a wrong pull request as wrong.

**3. A number that moves meets S-055 in two places.**
- S-055 AC1 finds the circle's place again "when the width or the text size changes". It doesn't say when a number comes or goes.
- S-055's check `movedErrs` (tests/acceptance/S-055/s055-circle.mjs:60) asks that a row's height, words and parts are the same half checked and at the end. A number that moves in between breaks that. S-056 names no S-055 file as changing or not.

Add to "What this changes":

> "**S-055 AC1** (specs/S-055.md:15, :17, :21): the circle's place is found again also when the number comes to the row or leaves it. 'No row's height, line breaks or words change' is said of the circle, not of a number that moves in the same draw. 'The grey stays as it is' holds but for AC1 here."

And to the locked files:

> "**S-055/s055-circle.mjs:60** leaves out a row whose number came or went between the two readings, and prints how many. Every other row is held as before."

**4. "Its part in the list" isn't clear (:20).** Write:

> "whether it is listed at all; and, for a session's start or handover, which phase, milestone or sprint it stands under, or none"

**5. AC3 is new in the approved words, but the table and the question don't name it (:23, :26-34, :74).** L-0305 itself says S-038 AC3 "names the row only", and the Chief of Staff decided that reading. Add a table row:

> "**S-038 AC3** (specs/S-038.md:33-34), which names the row only: an opened sheet too, by AC3 here"

As the owner is being asked now, add a sentence to his question:

> "In an opened step, what comes from other steps stays grey until then as well, as already built."

## What you asked
- **Links and titles:** a row's links and its own title are still compared. A heading's title is the pull request's own. It stays grey to the end, and that step's row is still compared. So a wrong title in a heading isn't shown as checked. Belonging is the only gap I found.
- **Changed words:** S-038:34, :39 and S-037:48, :69 are right. S-055 and the sheet are missing. The header says "extends S-035 and S-038"; it also changes S-037 and S-055.
- **Can a check be written?** Yes for AC1 and AC3, and for AC2 with changes 1, 2 and 4.
- **Older locked tests:** in tests/acceptance, only S-038's and S-055's files use the page's names for the number and the heading. s035-use.test.mjs:86-87 and s028-rows.test.mjs:179 don't ask for a plain number under grey, as far as I read. So "no older locked test changes" holds by reading, S-055 apart.

## Lesser
- **:44 is wrong about s038-agree.** It judges rows through s038-desk.mjs (s038-agree.test.mjs:30-31), so the number is in what it compares today. Move it to the list at :40. s038-early, s038-rename, s038-between and s038-part also use that reading.
- **:15 and :17:** "They all go plain together" isn't true of a heading's number, which is always grey. Add "but a heading's number".
- **:57, 96.0 to 99.0%** was measured at 8245010a, before L-0305's other rules greyed more steps. Say that it isn't this code's figure, and that the new run decides.
- **:6, "failed three reviews in a day"** has no citation. Cite three, or write what the table shows: one run stopped by a wrong number, and one failed review.
- **Contrast** of at least 4.5:1 stands only in the brief (:81). Put it in AC1.

## Known limits: honest, with two to add
- On a pull request's sheet, "Its branch" and the checks come live from GitHub and aren't grey (_reviewer-c918db47.md, "Your list").
- A card's shape may change with its heading.

## What stays unproven
- Whether S-038's bounds are met with this rule, and how many steps wait for their pull request. Only the new run shows it.
- How often a number is seen to move, and how that looks.

## Not checked
I only read, and ran nothing. I took o38 as the build you named and didn't confirm its commit. I didn't read s038-sheet.mjs or the long lines of the two READMEs.

## D-050 flag
I reviewed S-035, S-037, S-038 and S-055. I passed S-038 AC3's "everything the row shows" without seeing that the number rests on the row's neighbours. I also worded S-055's rule for the circle's place, and left out the case where a number moves. Weigh my reading of both with that in mind.

No fact here came from memory.

