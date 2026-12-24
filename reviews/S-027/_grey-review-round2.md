Verdict: PASS
Outcome: A stop record GitHub refuses or can't give now costs Service-Desk's other reads nothing, and the list still stays grey. No blocking points; one GitHub never answers can still take its call down with it.

I judged **3768463e**, which is the branch's head, and only what changed since 8ce945cf. By reading only: I started no tests.

## Can the page item still harm its call?

| Case | Finding |
|---|---|
| Not found, server error, connection lost | No. The item is answered as failed, the call goes on, and it still counts as good. |
| Rate limit, or a refused key (401) | It stops the call, as any read does. Right: the others would be refused too. |
| Size | No. The item counts as one of the 25, it goes only into a call with room, and it goes last, so no other answer moves. |
| The hour's floor | Right. It rides only where the page's own reads have room above it. |
| **Never answered** | **Yes, see point 1.** |

## Your other points
- **Asked for more than once a check?**
  - Once answered, given or not, it waits for the next check.
  - It is asked for a second time, alone, only where the call ended before it was reached. So twice at most, and the second only if a call is left.
- **The kept call:** still one call a minute while the record fails, but only if every first call is full or the hour is near its floor. Otherwise nothing is kept back.
- **The stand-in:** it now matches the real function. A failed blob lets the reads already begun finish and empties the later ones. A failed page item empties only itself. It covers neither a rate limit nor a record that never answers.
- **Never "not stopped":** unchanged. A record not had counts as failed, and the grey needs one that is read.
- **Served `scheduler.js`:** equal to its source.

## Should be mended, not blocking
1. **A record GitHub never answers takes the whole call with it, now also one with needed reads.**
   - The desk's function sets no time limit on a single read. The phone gives up on the call after 30 seconds, and everything in it is lost.
   - Needed calls are looked at first, so the record goes into one of those whenever it has room. If that call is lost, Service-Desk's read fails for that check, and the same can happen a minute later.
   - It takes one file hanging while the rest answer, so it is rare. But your own comment gives this as the reason it goes alone on Service-Desk's page.
   - Two small changes would close it: choose a call without needed reads first, and after a call carrying it got no answer, ask for it alone at the next check.

## What I would still want to run
1. My 16 cases again (2, 30, 80 and 200 questions; record given or failing; page first or home first), above all 200 with the record failing.
2. `s027-grey` and `s023-waiting-since`, one at a time.
3. A record that never answers: how long Service-Desk's questions wait, before and after point 1.
4. A rate limit on the record alone: the desk waits as long as GitHub asks and the grey stays.

From the Builder: S-027's locked files, AC8's limits among them, and the whole desk suite, on the final head.

## Not checked
- Anything by running, a browser or phone, the build and the governance checks. The new test's result is the Builder's word.

The repository is unchanged, nothing of mine is running, and nothing here came from memory.

**Open questions:** none.
