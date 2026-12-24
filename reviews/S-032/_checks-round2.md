Verdict: FAIL
Outcome: One hole is left, in the check of a jump to an older step: a desk that ignores a tap passes it, and today's page ignores that tap on purpose. My seven points are mended, and so are can-waits 1 to 7 and 9 to 12. Leaving out the two refusal tests is allowed by S-032 as frozen. I found no clash with S-031 as built.

Read at ff4586d7 in scratch/ca32 (checks: tests/acceptance/S-032/). Page code: scratch/bu41/src/public (S-031's build). Everything here is by reading; nothing was run.

## Must fix

**The "tapped" check does not prove that a tap counts** (s032-front.test.mjs:45-47).
- **Frozen words:** AC4 (specs/S-032.md:51) says the older step's row takes the pointer when the list lands, "unless they have scrolled **or tapped**". S-027 AC10 (specs/S-027.md:79) said only "scrolled".
- **Today's page follows the old words.** In timeline.js:1373, while the row is not drawn yet, a `pointerdown` returns early and the landing goes on. The comment at :1361-1362 says "only a scroll does".
- **Why the check misses it.** It taps the first milestone's heading with Playwright's `.tap()`. The page stands at Now, with 20 rows of the list between, so that heading is off the screen. Playwright scrolls it into view first.
- The page takes that scroll for the owner's (:1127-1132, :1709) and ends the landing. The tap itself is never tried.
- **What gets through:** a Builder who leaves :1373 alone passes. The owner taps something, the whole list lands, and the page jumps to the old commit.
- **The stand-in hides it.** It counts any touch as a move (s032-standin-page.mjs:68). Its fault `grabs` ignores taps and scrolls together, so no fault ignores the tap alone.
- **The mend:**
  - Tap something already on the screen, outside any sheet, such as the plain part of a row in view.
  - Assert that the page's scroll is the same just before and just after the tap.
  - Then let the list land, and check the row as now.
  - Add a fault that ignores a tap but not a scroll.

## 1. My points

| Must-fix | Where it is mended |
| --- | --- |
| Loading line with a spinner in it | s032-world.mjs:49, :56 |
| Filter | s032-front:24, :28, :30 |
| Rows compared after the desk's own reads | s032-world:60; s032-front:28 |
| Grey held until the file is in | s032-world:62; s032-ninety; s032-wrong:46 |
| "Mark as seen" | s032-front:61-68 |
| 20 rows beside a merge of 2,000 steps | s032-head:39 |
| Lanes and height proven | s032-head:48-49 |

All eleven can-waits you named are mended too.

## 2. The stand-in against the page

Apart from the tap, I found nothing that lets a wrong desk pass or fails a right one. These agree:
- **"Needs you" label:** "Needs you, N waiting" comes only once every source is in (tl-home.js:317-322). It counts from the desk's own reads, so holding back the list's second part should not block it.
- **Filter:** its label is "Filter the map and the list" on the `summary` (tl-map.js:37, :650). Its panel's label does not start with "Filter".
- **Bell:** the label reads "New since you last looked: N", the button is a real one named "Mark as seen", and the groups carry the keys the check uses (tl-bell.js:254, :415, :442). With only a head, Service-Desk would be uncounted while Model-Lab still offers the button.
- **Rows:** the classes that change (`c-wait`, `turn`, `routine`) come from the record and from what waits, and that is settled before the comparison. `is-centre` is rightly left out. The long-text marks sit on inner elements, not on the row.
- **Map:** marks carry `data-n`, `data-x` and `data-y` (tl-map.js:532).

For the Builder, not a fault of the checks: while a ready-made list is greyed, the phase pill's menu holds no phases today (tl-page.js:994). AC4 asks for them, and s032-front:51-53 will rightly be red until that changes.

## 3. J1's reruns

**Is it S-032 as frozen? Yes.** specs/S-032.md:64, :76 and :77 let a head's rows show, greyed, and then go, when only the whole file can tell. Both tests left out are of that kind. The skip patterns match those two tests only. The other ten first-part refusals are known before a head may be drawn, and they still run.

**Does s032-wrong hold what replaces them?**
- **Wrong fingerprint: yes, in full** (s032-wrong:39-41). The rows go, the older set is drawn, and the refused head does not come back.
- **Cut short: not literally.** s032-wrong:42-44 zeroes 1,000 bytes near the end; nothing cuts a file short behind a good head. I do not make this a must-fix. J1's own case is "a good head on a file that then breaks", which this is. S-027's own run still holds a cut file without a head, and today both faults go through one check (readyset.js:202-204).

## 4. S-031 as built

- **Card height and slow or offline words:** the card's row and its words fit what S-032's checks look for.
- **Filter:** S-031's greyed-map checks look for it only after a full read or once the page is at rest. By then the rerun's head, there for about 60 ms, is gone.
- **S-030's merges:** they already allow for a greyed map with no filter.
- **s032-rerun-lib31.mjs:** it still covers what s031-glass-grey calls, in the S-031 checks I read (scratch/ca31).
- This branch holds no S-031 checks, so `checking` and `grey` can only run once S-031 is merged. The README says that `grey` has never been seen green.

## Can wait

1. Run s032-wrong:42 a second time with the file cut after its head, for example at 90% of its bytes. It is cheap while the file is open. Until then, README.md:79 ("s032-wrong holds the new ones") claims slightly too much.
2. That same test is named "the same" but does not check that the refused head stays away, as :40 does.
3. S-027's cut-short test also checks that the refusal is in the device's log. With a head, nothing does.
4. `everything()` taps the list's "Earlier" but not a fold's own "Earlier here" (`data-fold-earlier`, tl-page.js:1152). By my reading this does no harm on this sample. If a right build is red with rows missing inside a milestone, look there first.

## Not checked

- Nothing was run: not the checks, the faults, the reruns or the measuring script.
- I did not see Playwright scroll in a browser. It follows from how `.tap()` works and from the list's length.
- s032-measure.mjs, s032-measured.mjs and package.json were not opened.
- I did not look for older locked checks that expect the pill's menu to be empty on a greyed list.

**D-050 flag:** this touches my own earlier checks. I passed S-032's plan and S-027's and S-030's locked checks. I also reviewed these same checks once before, at 2eb831d6, and missed the tap hole then. A second reader for that one point would be fair.

Nothing here came from memory.

