Verdict: PASS
Outcome: S-031's locked checks can stand at 7c0ad13f, as a whole set. My three must-fix points and all four can-waits are mended. In the other changes I found nothing that lets a wrong desk pass on a frozen promise, or fails a right build. One thing needs doing in S-032: its rerun of the greyed-map file no longer fits that file, and will turn red once the two meet (see "For S-032").

Base path: scratch/ca31/tests/acceptance/S-031/. I read only and ran nothing. For the page I read bu41/src/public, which now has the close button.

## Blocking
None.

## For S-032: its rerun wrapper clashes with the new s031-glass-grey
- s031-glass-grey.test.mjs:16 now begins a check, and frees it, for each of its four parts.
- The wrapper, ca32/tests/acceptance/S-032/s032-rerun-lib31.mjs:17, was made for one check. Its `free()` releases the held list (`w.free()`, then `listed.listed`).
- So the second part ("further up") finds that list no longer grey and throws "the setting: the page lost its grey…". `s032-rerun.mjs grey` would then be red on a right build.
- This is S-032's file to mend, not S-031's. The held list should stay held until the last part, or be held again for each one. I passed that wrapper at fd12d6d0, before this change.

## The six points

1. **"Can't read since…" and the four can-waits: all mended.**
   - The long form is asked at 390 px and the short one at 360 px (s031-checking:91). The stand-in shortens too (s031-standin:155).
   - The line is tapped, and About this project must open (s031-checking:96). The stand-in's line is now a link (:156).
   - The words and the red dot are measured on the glass, light and dark, with the dot's edge in `status-bad` (s031-glass-foot:22-24).
   - The can-waits: a grown line is found; a first open is looked at before the long words and every place is counted (s031-checking:52-53); the fade's allowance is capped at 150 ms (s031-fade:31); the time is compared with the last whole read (s031-checking:93).
2. **The filter case in s031-broken (:36-41): sound.**
   - AC8 asks for every row and for "The filter is off." Those words over a list still filtered would be untrue, so asking for both in one picture is fair.
   - bu41 does both in one step (timeline.js:1036-1040).
3. **Glass-grey and the slower clocks: nothing lost.**
   - If the read ends while a part is looked at, the case fails and says so (:16).
   - At the plan, too few looks also fail, so an early end of the 14 places can't pass quietly (:21, :24).
   - The same colours and figures are held as before.
4. **The close button (s031-map:58-61): it holds L-0196.** That covers its 44 px, its place while the panel scrolls, that it closes, and the focus afterwards. By reading, bu41 fits it (tl-map.js:691, :1261-1272; timeline.css:842).
5. **135% text (s031-checking:80-86): fair.** AC6 lets the line grow, and the check asks only that its words aren't covered and stay in the card. It fails if the text did not in fact grow.
6. **The finder and the colour reader: sound.**
   - The finder reaches higher only for words that end near the card's foot (s031-lib:75). At ordinary text size `fits` still holds them to the 44 px row.
   - I took "the shared colour reader" to be s031-card:21, which S-028's glass check also uses. It now reads `color(srgb …)` rightly.

## Can wait
1. **s031-checking:93** catches a time that moves on with each failed try. A desk that names the first failed read can still pass, when that read falls in the same minute as t1. L-0093 asks for the last whole read.
2. **README.md:19** doesn't list `data-phase` on the phase pill, which s031-broken:39 needs. The page has it today. Add it to the hooks, so a Builder doesn't rename it.
3. **s031-checking:52** runs at 5 times, so the long words come about 6 real seconds after the reading starts. A very busy machine could miss the first look, and the case then fails as "the setting". It is a false red, not a hole.
4. **s031-map:58-61** tries only the close button. L-0196 also says a tap outside and Escape close the panel as before, and I saw neither tried in the S-031 files I read this time.

Not checked: anything run; the older faults being rerun by their author; whether bu41 passes, or is the build's latest state; what the new faults do when run. With no Git, I compared with my last review and the text I read then, not with a diff. I did not reread s031-glass-lanes, -names, -icons, -pills, -casings or s031-screens, nor all of s031-fade. S-030's two mended files are not looked at yet.

D-050: this is partly my own earlier work. I passed S-031's plan, have now reviewed these checks four times, and proposed most of the mends in point 1. The S-032 wrapper is also one I passed.

