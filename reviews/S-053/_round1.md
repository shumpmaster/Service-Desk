Verdict: FAIL
Outcome: The plan carries the owner's yes faithfully and names the right older words and tests. But AC1's own definition says the opposite of its locked check in one common case, and AC1 sets no latest moment for asking for the file. Both are mends of wording, given below.

File: specs/S-053.md, draft 1 at 9314d892. The owner's approval of the change itself: L-0295 (docs/LEDGER.md:4193-4207).

## Must fix

**1. "On its way" ends too soon (:11, :14-15).**
- The definition says a list is on its way "until it has arrived". AC1 then says that **everywhere else** the file is asked for early.
- So if the list has arrived but `app.js` isn't running yet, the words tell the early request's code to ask at once. The locked check calls exactly that a fault: "once the first part is in and app.js has not run" (tests/acceptance/S-027/s027-early.mjs:54).
- This isn't rare. The list and `app.js` share the line, and either may finish first.
- **Mend, in "Words":** "**A ready-made list is on its way** from the moment the early request has asked for one, and still counts as such once it has arrived. It ends only where none comes: the server has none, or the request fails or breaks off."

**2. AC1 gives no latest moment (:14).** "Once `app.js` runs" can be read as "at some time after". A build that asks only when the newest steps need checking, or never while the list stays silent, would meet the words. Two cases need an answer:
- **The list comes:** by when must the page have asked?
- **The list neither comes nor fails:** the page waits up to 30 seconds (S-027 AC5, specs/S-027.md:47). The Builder's trial version asks for the file only as today's reading then starts. The plan doesn't say so.
- **Mend, in AC1:** "The page asks for it at the latest as the first rows are drawn. Where the list gives no answer, it asks at the latest when today's reading starts (S-027 AC5). Where the request fails after `app.js` has started, the page asks at once." Add the silent list to J1's awkward cases, with a check. The Builder says that case was only read, not tested.

## What the owner was told
Compared with L-0295's "asked", I found nothing that needs a new question. Two things to mention in the report on S-038:
- Where a list gives no answer at all, the worker's file comes only after about 30 seconds. They were told "no cost seen", and this case was never timed.
- Some steps may stay "not told apart" for good, where the page lacks what it needs to settle them. They were told only of a page closed too early. The same field and the same count cover both.

## Conflicts with older plans
I found none that isn't named.
- **S-027 AC4, S-029 AC5 and S-027 AC9** are quoted rightly.
- **S-029 AC1** (:15), "no other code file", still holds.
- **S-037:** nothing in it speaks of when code files are asked for.
- **S-038:** its criteria stay. The weekly count of steps put right (:57) gets a second figure beside it, not another meaning.

## Older checks
By reading, I found none missing from the list. The nearest is tests/acceptance/S-029/s029-page.test.mjs:64-68, "all asked for together". It opens the home page, where the file is still asked for early, so it should stay green. **Run it first:** the Check author hasn't run it with this change.

The change to tests/acceptance/S-018/d3-j9-device-log.test.mjs proves little by itself: S-038's own notes say that check can't run until its adapter is mended (s038-set.mjs:53-54). What really holds the field is that file's list, so don't leave it out.

## Lesser
- **AC2 (:19), "taken away once that is settled":** add "and for no other reason; if it was wrong, it goes to `put_right`". Otherwise a build that drops the note when its second reading fails seems to pass.
- **AC1 (:16), "asked for once":** if the worker falls silent, the desk starts a second one and may ask again. Say "once as the page opens".
- **J1:** add the case where the file fails to come when the page asks for it. It is asked for later now, so the line may have dropped by then.
- **Tests of the Builder's own** need changing too, and are inside the areas touched: tests/desk/s027-loading, ready-quiet and ac91-glance-load, by the reports.
- **Rollback for AC1 alone (:60):** the line in index.html isn't enough. The early request's code and the changed locked tests must go back with it.

## What stays unproven
- **The 0.4 seconds:** from a test browser, on a trial version. The final timing decides.
- **The failed or broken-off request:** its check is still to be written, as the plan says (:56).

## Not checked
I read only and ran nothing. I read the plan, L-0295, the four papers named, the early request's code and the checks for it. I didn't see the Builder's trial version or S-038's build.

**D-050 flag:** I reviewed S-027, S-029, S-037 and S-038. The rule that all code files are asked for together was in plans I passed, and I never asked what the worker's file cost the first rows. The note for steps not yet told apart was one of my own terms, so I am not a neutral judge of AC2.

No fact here came from memory.

