Verdict: PASS
Outcome: The tap hole is closed, and a file cut short behind a good head is now held in full. This verdict is for S-032's whole set of locked checks at fd12d6d047ca81afa542bce0da7313d50b475b39. There are no must-fixes.

I read only what changed since ff4586d7, plus the page code it touches. The rest stands on scratch/rev/S-032-checks-2.md. Checks are in scratch/ca32/tests/acceptance/S-032/. Page code is S-031's build, scratch/bu41/src/public/. Nothing was run.

## The tapped check (s032-front.test.mjs:45-47; `tapHere`, s032-world.mjs:36-47)

- **It now proves the tap alone.** It taps by screen position, so Playwright scrolls nothing first. The scroll is read as the finger lands, and the check stops if it has changed or if no tap reached the page.
- **It catches today's behaviour.** While the step's row is not drawn, today's page passes over a `pointerdown` (timeline.js:1373). It would then jump to the old commit when the list lands, and the check would go red. A Builder can no longer leave that line alone.
- **A plain part of the page instead of a row is fine.** AC4 says "scrolled or tapped", with no limit to rows. The spot must be inside the project's page and away from links, buttons, sheets and the map.
- **Comparing where the rows stand is right,** and better than the scroll number I asked for. A line may go above the rows, and what the owner sees is whether the rows moved.
- **A right build should find a spot to tap.** At Now, the Now line and "At work now" together give well over the 57 px of plain height it needs. In this sample "At work now" should be no link, as the sample files no session lines (tl-page.js:1453-1455).
- **The fault `no-tap` is the right one.** It ignores a touch and still counts a scroll (s032-standin-page.mjs:68).

## The file that fails behind its head (s032-wrong.test.mjs:43-47)

- **Cut short:** the file ends at 90% of its bytes, and the check makes sure the cut falls after the head. This replaces the S-027 test the rerun leaves out, so README.md:79 is now true.
- **The refused head stays away:** for both the broken and the cut file, its rows may show once only. After 20 more seconds the older set must still be there.
- **The device's log:** there must be one "list" line, and it must name the refused set. That is the form today's desk writes (scheduler.js:1370-1376), so a right build is not asked for anything new.
- **The new faults fit:** `redraws` brings the refused head back, and `unlogged` leaves the refusal out of the log.

## Can wait

1. Still open from last time: `everything()` does not tap a fold's own "Earlier here" (tl-page.js:1152). By my reading this does no harm on this sample. If a right build is red with rows missing inside a milestone, look there first.
2. If the tap check stops with "nothing plain is on the screen to tap", that is the check's setting and not the desk. Look at what stands round the Now line then.

## Not checked

- I ran no checks, faults or reruns. The README's statement that each fault was run is the Check author's.
- I have not seen the tap find its spot on the real page. That is worked out from the page's code and styles.
- `checking` and `grey` in s032-rerun.mjs still wait for S-031 to be merged, and `grey` has never been seen green.
- I looked at no changes beyond those you named, and I have no Git to list them.

**D-050 flag:** this touches my own earlier checks. I passed S-032's plan and S-027's and S-030's locked checks. I have reviewed this set twice before, and I missed the tap hole the first time, at 2eb831d6. The new tap check follows my own proposal, so a second reader for that point would be fair.

Nothing here came from memory.

