Verdict: PASS
Outcome: All four must-fixes are met, and I found nothing new that would harm the owner or the build. The 68 red tests are exactly the 68 on L-0126's list. Three small wording points can be settled at the freeze.

Paths are under scratch/d34/. I read only and ran nothing.

## The four must-fixes
1. **The waiting time: met (specs/S-034.md:26, :56).** It is asked for again whenever `updated_at` moves, and the last time stays until the new answer is in. The draft the desk never saw is a named case in J2.
2. **The `done` hole: met.** The exception is gone, along with its criterion and its status cases. The rule is now one line (:13), and its small cost is told (:15).
3. **Changed frozen sentences: met (:40-48).** S-020 J4 and J1, S-023 AC1 and AC3, S-026's list of reads and S-001's AC73 test are each named with their new words. The price of 2 matches the reads J2 describes.
4. **The owner's question: met (:95-105).** Option A says plainly that the timeline may say "Waiting on you" while a reviewer is still at work. It also says a notice may open the old desk for as long as no production deploy is approved, and what to do until then. Option B names the same two cautions. The question is fair.

## The S-025 run
The file shows 581 tests: 433 pass, 68 fail, 80 skipped. I matched every failing name to L-0126 (docs/LEDGER.md:1725):

| L-0126's group | On the list | Red in this run |
|---|---|---|
| M8's work | 31 | 31 |
| After graduation | 32 | 32 |
| Partly M8's | 2 | 2 |
| Expected | 3 | 3 |

None is off the list, and none on the list has turned green. So this run hides no newly broken test.

It doesn't cover the desk's new read, or S-027's and S-028's browser tests. The draft says so, and makes the browser tests the Builder's first step (:77-79, :93). That is enough for a plan.

## Can wait (wording, at the freeze)
1. **`changed_at` (:44).** S-020 J4 gives it as a time too, and it can't be known while the moves to ready aren't read. Add it beside `due_at` in that row. The locked reader refuses it for the same reason (tests/acceptance/S-020/d3-lib.mjs:120), so add it to the note for the Check author (:58).
2. **What a yes to B approves (:96, :104).** "Your yes also approves the changed words" fits A. Under B, only the S-001 rows about listing would change. Say so in a few words.
3. **Very long pull requests (:56).** With more than 200 events, a move to ready could sit on a middle page that is never read. The time would then be too early, or read as "never a draft". Treat it as "not read" when the pages in between are skipped and the last page shows no move.

## Not checked
- Anything on GitHub, including the 22 waits, the corrected "20 of the 22", and whether the key may read the events.
- The owner's quoted words in :6, which cite a session I can't open.
- That the trial copy held the changes the draft describes. I read its output only.
- The Builder's own tests.

**D-050:** I passed the plans of S-027 and S-028, whose browser tests this draft relies on by reading. The four must-fixes were my own findings, so this is also a check of my own round 1.

