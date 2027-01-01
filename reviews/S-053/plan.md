Verdict: PASS
Outcome: The plan carries the owner's yes of 30 December (L-0295) into words that can be tested, names the older words and tests it changes, and asks the owner nothing new.

File: specs/S-053.md, draft 2 at e2ab7136, with one small addition of mine, below.

**Must-fix points:** none left.

**The addition, in AC1's second bullet (:16):** "Where the request fails after `app.js` has started, **or the server then says it has none,** the page asks at once." As written, only a failed request is covered. An answer of "none" that comes after `app.js` has started belongs to neither bullet clearly. With this in as written, I don't need to see it again.

**The rounds in brief**
1. **Draft 1: FAIL,** on two points of wording in AC1:
   - A list counted as "on its way" only until it arrived. If it came before `app.js` ran, the words asked for the worker's file early, which the locked check calls a fault.
   - No latest moment was set, so a build that asked very late would have met the words. A list that never answers wasn't mentioned.
2. **Draft 2: PASS.** Both are met:
   - A list that has arrived still counts as on its way. That ends only where none comes.
   - The page asks at the latest as the first rows are drawn, or 10 seconds after `app.js` started, whichever is first.
   - Also added: when the log's note may be taken away, and that a step put right moves to `put_right`; steps that can never be told apart keep the note; one second worker may ask again; the file failing to come; a rollback that covers all it must.

**The 10 seconds are better than what I proposed.** I would have let a silent list hold the file back until today's reading starts, up to 30 seconds. In normal use the first rows come well before the 10 seconds are up, so the time saved for them isn't touched. The number is chosen, not measured, and the plan says so.

**Against what the owner was told:** nothing in the plan goes beyond L-0295. The coordinator says the owner has also been told that some steps can never be told apart. I haven't seen that message.

**What stays unproven**
- **The 0.4 seconds saved.** They come from a test browser and a trial version. S-038's final timing decides.
- **Three cases have no check yet,** as the plan says (:61): a request that fails or breaks off, the latest moment, and the silent list. They must be written, and shown red on a wrong build, before the work is accepted.
- **That no other locked test must change.** The list was found by reading. One not named that turns red stops the work.

**For those who carry it out**
- Run tests/acceptance/S-029/s029-page.test.mjs:64-68 first. It should stay green, as it opens the home page.
- `app.js` may ask as soon as it runs, but that could put the file back in the first rows' way. The words allow it; only the timing would show it. So ask as the first rows are drawn, as the trial version did.
- What really holds the log's new field is the list in tests/acceptance/S-038/s038-set.mjs, as the S-018 check can't run yet.

**Not checked:** I read only and ran nothing. For this round I read the plan itself; the older plans, the early request's code and its checks I read in round 1. I haven't seen S-038's build or the trial version.

**D-050 flag:** I reviewed S-027, S-029, S-037 and S-038. The rule that all code files are asked for together was in plans I passed, and I never asked what the worker's file cost the first rows. The note for steps not yet told apart was one of my own terms, so I am not a neutral judge of AC2.

No fact here came from memory.

