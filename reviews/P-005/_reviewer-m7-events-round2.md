Verdict: PASS
Outcome: #599, #523 and every made-up body in finding B now read right and no outcome the desk shows got worse, but one common phrasing, "It files one question: … failed …", is now skipped and should get a one-word fix.

**Reviewed:** 8025248c, one commit on 7bd3c091, in detached worktrees of my own, now removed.

## What I ran
- **Scope of the change:** only src/lib/events.js, its public copy (identical) and the builder's own test file changed. In events.js only `prOutcome`, its word lists and their comments changed. surface_guard and v3_checks scope are OK.
- **Builder's test file:** 23 of 23 pass at head. Against 7bd3c091's code, 13 of the 23 fail, all of them the new cases, so the new tests prove the change.
- **Locked files that read outcomes** (s018-ac1-8-event-record, s020-d2-j17-not-recorded): 25 tests, 2 red on both sides, with the same names and messages. The two red ones are the T11 rows test and the no-plan "not recorded" test.
- **Not run:** the desk suite, as you asked, and s025-page.

## Findings A and B: answered
- **#599** now gives "Four points need your word first…".
- **#523** now gives "This files the question of how to fix it…".
- All of finding B's bodies read right: the five "Merging this failed" kinds, the two colon ones and the two lost promises.

## Finding C: answered as far as a short list should
- "Refused", "warns you when a check fails" and "Nothing failed. The second review did not happen." now read right.
- "Crashed", "cut off", "could not run", "still missing" and "are red" are still shown as the outcome. I don't count these against it.

## Real bodies
I compared the same 421 bodies. 16 changed:
- **With `## Purpose` (81 entries, the only ones that can show an outcome):** only #599 and #523 changed, both for the better.
- **Without it (14 changed):** the desk shows "not recorded" for these before and after, so nothing on screen moves. Ten of them would read worse, which leads to finding E.

## Finding E, not blocking, new in this commit (src/lib/events.js, `ownWords` and `WHAT_IT_BRINGS`)
- "Nothing failed. It files one question: the plan failed its third review, so under the stop rule you decide…" now skips the ask and shows the next sentence, such as "I'm asking you in the session too." 7bd3c091 got it right.
- Seven real older bodies use this phrasing: #104, #106, #109, #153, #156, #170 and #172. #177, #288 and #320 lose a good sentence in a similar way, because of a "failed" or "failure" later in it.
- It doesn't block, because none of those ten can show an outcome. It could still come back: recent bodies open the same way (#532, "It files one card for you").
- "It files one card…" and "This files one question…" both read right. Only "It" with "question" falls through.
- **Fix:** add `questions?` to the words in `ownWords`, or let `WHAT_IT_BRINGS` start with "It". Add one test, using #172's opening.

## New phrasings I tried
- **Right:** "The review never passed.", "The bell was not counting two projects and now does.", "If a check fails you now get a card.", "Two cards failed their check: both are fixed."
- **Wrong, not blocking, and no real body I compared changed because of them:**
  - "The card fix is not finished: its review failed." is shown as the outcome, because any "card" or "answer" before a colon excuses the failure after it.
  - "The job never needed a key before, and now does." is skipped.

## Open question
Should finding E's one-word fix go in before this branch joins? I recommend yes. The change is small enough that the builder's own test file, plus a re-read of the real bodies, would be enough to check it.

