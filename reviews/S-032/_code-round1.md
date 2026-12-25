Verdict: FAIL
Outcome: The build does what the plan asks in nearly every place I read. Two promises are not kept. Unchecked rows can come back after their 90 seconds. And the weekly check stays silent when a long list goes up without its head because of a fault. Both look like small mends.

Reviewed: S-032 at 2344f7a1, against specs/S-032.md and L-0190 to L-0197. **I only read. I ran nothing, because of the timing run.** Clearing B1 and B2 is therefore not yet a PASS: the runs listed below come first.

## Must be mended

**B1. After the 90 seconds, another set's unchecked rows can be drawn, for 90 seconds more (AC6).**
- The plan says: "Unchecked rows stay 90 seconds at most … A head is drawn once for each set in an opening, so after that only the whole list, checked, may show." This sentence came from plan round 3, item 1: "The 90 seconds could start again."
- `endHead()` in src/lib/readyset.js clears `z.head`. If the request under way then fails, the next one in `go()` carries no commit, so it asks for the newest set.
- If the job has put up a newer set by then, `takeHead()` accepts its head. It checks only for a list, a head already drawn, a set already used and a refused set. `headAllowed` (src/lib/scheduler.js) doesn't stop it either while the slow reading is unfinished.
- The owner would see the rows go, the slow reading start, then unchecked rows again for up to 90 seconds. The slow reading's line is hidden meanwhile (`readsAll: … && !head`, scheduler.js:1670).
- The desk's own test (tests/desk/s032-head.test.mjs:171) and the locked one (s032-ninety, "drawn once for each set") try only the same set again.
- **Mend:** once a head's 90 seconds have run out, draw no head for the rest of that opening. A head after a refused file must stay allowed, since AC6 asks for the next newest set. Add a test with a second set.
- The other reading, "once for each set" alone, would let the 90 seconds repeat. If that is what's meant, it needs a ruling.

**B2. The weekly check can't report a head the job left out because of a fault (AC3).**
- The plan says the weekly comparison "reports one that should be there and isn't". The handover note says the same (docs/handover/P-005/ready-made-lists.md:89).
- `headFor()` returns `{ head: null, why }` when making the head fails or the job's own proof fails. `against()` (src/tools/ready-list.mjs:343) takes only `head` and drops `why`.
- src/tools/ready-weekly.mjs makes the set again with the same code, so it gets no head either. It uses neither the words nor anything else about it, finds no difference and says PASSED.
- So a lasting fault puts Service-Desk back to about 8.5 seconds and growing. The only sign is a line in the summary of a job that ended well.
- The locked weekly test removes the head from a finished file, so it doesn't see this case.
- **Mend:** the weekly check reports a list of 150 KB or more with no head, with the reason. "Even the smallest head passes 200 KB" is allowed by AC2, so that one can be a note. A list made by a job not moved yet must stay no difference (J1).

## The builder's five choices
1. **Ahead drawn under any greyed ready-made list: a fair reading.** AC4 says it is "All there" with a head, and AC5 says nothing moves when the whole list lands, so the whole list must draw it too. It also reaches lists that never had a head, which the plan doesn't name. Say so in the pull request.
2. **An older step's file opens as its card: a fair reading** of "Its card at once". It opens only once the desk has read main's list of files, so the "still loading" line may show first. A scroll or a tap before then stops the card from opening.
3. **The extra words: a fair reading.** They name the step and say it is still loading, and the offline forms match AC3's "haven't loaded".
4. **Nothing kept while only a head is drawn: in the plan** ("nothing is kept, as today"). The cost is small: if the slow reading had begun before a late head came, its new records aren't saved until the head goes.
5. **The job measures the 200 KB: in the plan.** The locked README has `headOf(list)` make a head of any list and leaves the limits to the maker. The job and `against()` both go through `headFor`.

## What held, by reading
- **A tap or scroll ending the landing:** both end it, and the step's row then takes nothing when it comes. The phase pill and the round button lie outside the excluded areas, so they count as taps.
- **Head replaced by the list:** one draw. The held row, folds and sheet go through the page's existing way of holding them. A "still loading" line at the pointer holds the nearest step below it.
- **A head from another commit than the list:** a head whose names differ from the answer's headers is not drawn. If its set is gone, the newest set's whole list replaces it, and no second head comes in between.
- **A cut-short file:** no line break means no head. A failed check takes the rows away and the next newest set is asked for, with 30 seconds of its own.
- **No head made:** the file is as before, the job ends well and its summary gives the reason.
- **90 seconds:** they run on with no connection and stop while the page is hidden.
- **.github, src/public/index.html and decisions:** untouched.
- **The trial's removal:** no reference to it is left outside reviews/.
- **src/lib and src/public/lib:** the nine changed files are identical. ready-head.js is only in src/lib, and the page doesn't load it.
- **src/joined.json:** only the entries for timeline.js's bundle and early.js changed. Whether the sums are right needs a run.

## Small points, not blocking
- **tests/desk/s032-head.test.mjs mostly tests what it names,** with two gaps:
  - "The proof finds each number in it that is wrong" raises numbers only. Wrong words in the head's facts (`names`, `on`, `unlisted`, `here`) are not tried.
  - It has no test of a tap or scroll ending the landing, or of the page staying still as the list lands. The locked s032-front and s032-land hold the older commit's row and a scroll. By their names and the parts I read, I saw none for a **tap** before the row comes. One is worth adding.
- **src/tools/ready-proof.mjs** compares only how many sessions `here` names, not which. The sessions drawn are compared by content on another line, so I see no fault that slips through.

## To run once the timing run is over
1. tests/desk/s032-head.test.mjs, and the S-027, S-030 and S-031 desk files, one at a time.
2. The locked S-032 checks, then s032-rerun.mjs (refuse, merges, checking, grey).
3. The join check, src/lib against src/public/lib, and the ownership check.
4. My own trials:
   - B1 with two sets
   - B2 with a head that fails the proof
   - a tap before an older step's row comes
   - a card open as the list lands

## Not checked
- Any test result, including the builder's own: I was given none.
- AC1's times and 94 KB, and AC2's year-long list.
- How long the job takes to make a head.
- How anything looks or moves in a browser or on an iPhone.
- The pull request's text, which I haven't seen. It must open with "What this means for you".

## Open question
- B1: is the limit 90 seconds for each opening, or for each set? I read the plan as each opening, except after a refused file.

I changed nothing in any repository.
