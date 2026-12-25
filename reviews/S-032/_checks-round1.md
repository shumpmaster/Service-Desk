Verdict: FAIL
Outcome: The set is broad and mostly sound, but seven points must be mended. Two would fail a right build, and five would let a wrong desk pass. In four of them the stand-in hides the fault by a choice of its own, as with S-031's casings.

Base for the checks: scratch/ca32/tests/acceptance/S-032/. The page code cited is main's, in scratch/join37/src/public/lib/. All of this is by reading; nothing was run.

## Must be mended

**1. The loading line must stand alone in its element, and nobody told the Builder (a right build fails).**
- s032-land.test.mjs:32 finds the line only in an element with no children (`!e.children.length`). The page's own way of drawing such a line is `<p><i class=spin></i>words</p>` (tl-page.js:1375, :1507).
- A build that follows the page fails with "no loading line can be brought to the pointer". s032-land.test.mjs:14 uses the same filter, so there `loading` is always empty and :25 proves nothing.
- The stand-in draws a bare `<p>` (s032-standin-page.mjs:56), and README.md:49 doesn't mention it.
- Mend: find the line by its words, as s032-world.mjs:49 already does.

**2. The filter check can't see the real filter (a wrong desk passes).**
- s032-front.test.mjs:23 looks for `button[aria-label^="Filter"]` or `[data-map-filter]`. The page's filter is a `<summary class="tl-fbtn" aria-label="Filter the map and the list">` (tl-map.js:598), and its box carries `data-k="tl-map-filter"`. So :27 reads 0 whether the filter is there or not.
- The stand-in draws a `<button>` (s032-standin-page.mjs:61), and README.md:51 says "a button".
- Mend: find it by its label on any element. Also require that it is found once the whole list is in, still greyed; S-031 AC6 has it there.

**3. Rows are compared before the desk's own reads are in (a right build can fail).**
- s032-front.test.mjs:27 reads the head's rows once, without waiting for what waits on the owner. :29 reads the whole list's rows later.
- Once those reads land, the page adds a waiting tag to the commit that filed a question, a hold or a missing card (tl-page.js:1173-1174, :1244-1250). The sample's commits of that kind (s027-projects.mjs:88-105) stand among the rows round P-002's card, so they are in the head.
- If the reads land between the two readings, `wrong()` says "told in another way". A busy machine makes that likelier. The stand-in never retags a row.
- Mend: wait until what waits is in, holds included, before the first reading.

**4. Nothing checks that the head's rows stay grey (a wrong desk passes).**
- `early()` (s032-world.mjs:32) looks at the grey once. The openings kept longest on a head alone, s032-ninety.test.mjs:20 and :23, don't hold the records back and never look at the grey again.
- A page that fetches the records beside a stalled list and then ungreys the unchecked rows passes. The fault `ungreys` is grey-less from the start, so it doesn't show this.
- Mend: in those two, go through `frames()` and allow no frame with rows and no grey before the list's file is in. Add that fault to the proof.

**5. "Mark as seen leaves it out" is not exercised on the real page (AC4).**
- s032-front.test.mjs:63 taps the button only if it is there. In this test no other project's list has been read. With no project counted, the page doesn't offer the button (tl-bell.js:416-421), so a right desk is never tapped.
- A bell that leaves Service-Desk out of its count but still marks it as seen passes. The stand-in always draws the button (s032-standin-page.mjs:75).
- Mend: put up Model-Lab's set and read its list first. Then require the button, tap it, and check that Model-Lab's look moved and Service-Desk's didn't.

**6. The floor of 20 rows is not held in the one case where it matters (AC2, J1).**
- s032-head.test.mjs:37, the newest merge with 2,000 steps, asks only that the folded steps are there and the head is under 200 KB. A head that counts folded steps, as README.md:57 allows, reaches 300 at that one row and may stop there.
- The opening's 20 are rows, not steps (tl-page.js:338). The stand-in keeps 20 by its own rule (s032-standin-head.mjs:34), and no fault removes it.
- Mend: ask for the newest 20 rows there, and add the fault.

**7. A job's proof that never compares lanes passes (AC3: "every row, fold, number and lane").**
- s032-hook.mjs:14 raises every number in the head at once, so a proof that looks only at the counts of steps finds it. The plan itself says lanes were never compared (specs/S-032.md:113).
- The proof's `false-lane` skips the comparison altogether (s032-standin-head.mjs:57), so it doesn't show this.
- Mend: have the README fix a name for the lanes' rows in the head, and put a fault in those alone. Do the same for the map's height if it is simple.

## Can wait

1. **J1's reruns.** The plan says S-027's refusal tests and S-030's and S-031's greyed-map checks "are run again on a list with a head". README.md:76-81 leaves them to a look by hand "or a check of the next plan". The next plan is too late: they are due before S-032's build is accepted.
2. s032-front.test.mjs:32 skips the lanes and the break without a word if the whole list's map has no marks. S-031 is merged first, so make that a failure.
3. s032-front.test.mjs:22 takes a mark's place from its first circle, the `.dot`. The page hides that for marks whose rows are in view (timeline.css:735), so the place reads as 0. It does no harm while no row in view has a mark; read `data-x` and `data-y` instead.
4. "Nothing here" said of what isn't read: s032-front.test.mjs:54 and s032-land.test.mjs:37 ask only that "still loading" is there. Add that "No AI session has worked here" and "No events yet" are not. Level headings are already covered by s032-front.test.mjs:30.
5. A row's colour and weight are not compared, only its words, number and place (s032-world.mjs:49). Comparing the row's classes, without `is-centre`, would hold them.
6. "Needs you, never from the file" is held on a head only by when its reads start (s032-front.test.mjs:65). Hold those reads back and check that the bar counts nothing.
7. s032-front.test.mjs:38 is an either-or that holds unless the page says "P-050-stop-1 is", the stand-in's wording. Use `o.lost === false` and "no line but the loading lines says still loading".
8. AC4's "its mark on the map" for a waiting step has no check, as README.md:69 openly says. Put it on the list for a look by hand.
9. AC2 has "the job's summary" say so. s032-file.mjs:17 also accepts a line that is only printed.
10. s032-head.test.mjs:38 counts 300 rows where README.md:57 counts steps. It is met only with the help of the rows round the waiting steps.
11. s032-wrong.test.mjs:57 allows 14 s at five times the speed, so 2.8 real seconds from the tap to the rows. Judging against when the rest came would stand a busy machine better.
12. s032-wrong.test.mjs:30 looks once, one real second after the head came. Going through the frames would also catch a head drawn later.

## Your other questions

- **"The newest 300 steps", folded ones counted.** The plan allows this reading, and AC1 all but forces it. By the README, 300 rows with their folded steps came to 182 KB, against AC1's 94 KB; the plan's 58 KB fits only the other reading. Point 6 is the gap it opens.
- **The 90 seconds.** Well held: rows go between 86 and 97 seconds, and the slow reading starts no sooner. The same request goes on and wins, and connection, hidden page and landing at the limit are each tried (s032-ninety.test.mjs:13-30).
- **Other words, another set, an older desk.** Held by the job, the weekly check, the five names and the page of 85c101a4 (s032-head.test.mjs:46-51, s032-weekly.test.mjs:50-52, s032-wrong.test.mjs:27-32, s032-older.test.mjs:15-20).
- **The README's names.** `headOf` in src/lib/ready-head.js, `data-head`, `data-map-break` and the wording are fair and within the plan. Points 1, 2 and 7 are what is missing.
- **With S-031 merged first.** I found nothing that breaks, but points 2 and can-waits 1 to 3 must be right by then. S-033's packed records don't disturb the holds: the test release carries only the two older files.

## Not checked

Nothing was run: no check, fault or measurement. I didn't check the README's figures and times, the measuring script beyond a read, S-031's page (not built), or the ledger outside L-0180 to L-0194.

D-050: I passed S-032's plan (draft 5), so J1's reruns and the lanes "not compared" were before me then. I also passed S-027's and S-030's locked checks, whose helpers these stand on. Weigh my view of those parts accordingly.
