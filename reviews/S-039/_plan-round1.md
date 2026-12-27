FAIL

Two must-fix points, both in AC1, both small. The cause of each fault is right, AC2 is sound, and leaving out the third is fair. S-039 draft 1 (e8b20ba9), read against /tmp/claude-0/s/833008158648/scratchpad/bu51 (d1733ebf). I read only and ran nothing.

## Must fix

**1. A second difference between the two pages isn't named, and AC1's measure depends on it** (specs/S-039.md:16, :39).
- The plan gives one cause, `sure`. But a page with a ready-made list also asks GitHub in another order after each push, not only at its opening.
  - `opening` is true whenever a comparison with main is waiting (src/lib/scheduler.js:4205).
  - So the page's comparison goes in a call of its own, ahead of the desk's reads (:1290-1313, :1605, :2790). Without a ready-made list it shares the desk's first call (:2812).
- The trace shows this. In d10.txt, without a set, both comparisons are held at the same moment, and "Can't read since 12:03 pm" comes about 30 s later. With a set, the second comparison goes out 30 s after the first, and "Can't read since" never shows in 45 s. Line :38 of the plan reports only the missing grey.
- What goes wrong:
  - With only `sure` mended, the "slow" words should come at the same time. "Can't read since" would come about 30 s later, or later still.
  - The grey may last one round trip longer, which can use up the half second. This is my reading, not a measurement.
  - On a stand-in GitHub that answers at once, the half second would pass and show nothing.
- Mend: name this second cause, then choose one.
  - (a) Once the list is confirmed, its comparison rides with the desk's reads as on the other page. The separate call stays for the first grey (S-027 AC4).
  - (b) Keep the order, and write into AC1 how much later the failure words and the end of the grey may come.
  - Either way, say which GitHub delays the half second is measured with. S-027's 200, 400 and 600 ms would do.

**2. "The same as the page without a ready-made list" (:16) contradicts "the desk's other reads never bring it back" (:19), and the mechanism as worded (:5) breaks :19.** The page without a set does grey for the desk's other reads, in two ways:
- **`unfinished`,** from what waits elsewhere (src/public/timeline.js:808, :844). Today `sure` holds it off at :914.
- **A rebuild.** `whole` is false while a list is being rebuilt (:754). The list's key holds the session files the desk has read so far (:526-528). So a session file that lands after the first grey starts a rebuild. If the greying simply follows `whole`, the grey returns within the same opening. Today `sure` hides that.

As written, a builder can meet :16 or :19, not both, and a check can't tell which is right. Mend:
- Say that :19 wins over :16.
- Say what greys a confirmed list: main, its branches or its pull requests not read to the newest, or the rebuild those bring. A rebuild that only the desk's other reads bring does not.
- Say what must not change: `sureOf`, and `sure` as :914 reads it. Only what `unread` takes at :761 changes. If `sure` itself went false:
  - the words would become "As of …, checking for anything newer" instead of "Checking Service-Desk…" (scheduler.js:1728);
  - the first-grey call rules would come back (:1282, :1320, :1615).
- Add to J1's awkward cases: a session file read just after the first grey ends.

## Lesser points

1. **The wash: better never to take it off.** "Marked again after every drawing" (:5) takes the class off, then puts it back in the next frame.
   - A drawing made inside a frame could leave one picture without it, and the 200 ms fade can start. AC2's "every picture" and :23 would catch both.
   - The surer mend is for the new drawing to carry the mark already, or to mark again in the same step as the drawing. src/public/sandbox.js isn't in the areas touched (:29), so say it is done from timeline.js, or add the file.
   - Don't widen the observer to attributes: it would react to its own marks.
2. **:47 is too narrow.** src/lib/eventnumbers.js:119-121 also catches records that name that same milestone, not only those with none. The sprint is matched by the pull request's address and its commits' fingerprints too (src/lib/eventreader.js:42-54).
3. **The left-out third can happen unseen.** Nothing stops a pull request from writing its own number into its plan before it merges. The weekly comparison wouldn't show it if it uses the same reader. One line is enough: who looks, or a check that names any plan holding a sprint whose merge is main's head.
4. **Tell the owner one thing.** "None" (:61) is right as a question. But an open page will now grey briefly at each push, and when a branch or pull request changes, which it doesn't do today. Add a "to know" line.
5. **:18 covers only a check that finds nothing moved.** Say in half a sentence that a moved branch or pull request, with main still, may grey as on the other page. J1 lists the case, but AC1 doesn't answer it.
6. **The trace isn't in the repository** (:38). File it with the locked checks, or the main evidence goes with the scratchpad.

## Your five questions

1. **First fault.**
   - The cause is right but incomplete (must-fix 1).
   - The first grey ends as soon as today if only `unread` changes: `sure` first becomes true at the moment `whole` does (timeline.js:755).
   - The log line isn't rewritten, because it stops once `sure` is noted (scheduler.js:1439). The save is unaffected while `set.sure` stays true (:848).
   - An idle page has nothing to flicker for once every read is in. The risk is just after opening (must-fix 2). First step 2 is the right safeguard; have it start at the first grey's end, not later.
2. **The wash.**
   - While a finger scrolls, the scroll handler marks the row anyway (timeline.js:1837).
   - Two redraws at once are harmless: marking twice gives the same row, and it clears any other (:1574-1575).
   - The cost is one measuring of the rows drawn, as each scroll step already does. It should be small, but I didn't measure it.
3. **The third.** The argument is good enough for the past. It can happen next month (lesser 3), but would right itself at the next push.
4. **Words and locked tests.**
   - The quotes from S-025:87 and :89, S-031:167-169, S-028:74 and FixedCentre/README.md:6 are there and say what the plan claims.
   - I found no locked test that needs a confirmed ready-made list to stay ungreyed after a push. s027-refuse:116-119 comes nearest, but its list is the desk's own read. s027-stop:36-41 pushes after confirming and never asks about grey.
   - I read the likeliest S-027, S-031 and S-033 files, not every one.
   - If must-fix 1 is mended by (a), s027-limits.test.mjs (12 calls a minute) and s027-grey.test.mjs are the ones to watch.
5. **Size.** Yes: two criteria and one join. With (b), scheduler.js may not need touching at all. With (a), it does.

## Not checked
- The Git claims: 1,376 commits, ten sprints, and `git show 68e3865d`.
- The traces themselves, any timing, and S-028's, S-030's, S-032's and S-035's locked tests line by line.

## D-050 flag
I passed S-027's and S-031's plans and checks earlier. None of them asked what a confirmed ready-made list does at a later push, so this fault passed my own review.

