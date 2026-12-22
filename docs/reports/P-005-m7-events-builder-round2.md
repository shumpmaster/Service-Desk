**Builder return: follow-up on pull requests' outcome sentences (findings A, B and C)**

**In plain English.** Nothing failed. Pull requests #599 and #523 now show what they bring instead of what failed, and no other real pull request's sentence changed. All the Reviewer's made-up examples from finding B now read correctly. Check 81 is still red, only for the row and short-card outcome lines that another builder has. Nothing here is irreversible.

New commit 8025248c on build/builder/S-020-events, on top of 7bd3c091. Not pushed. I checked each finding first, and all of B's examples failed on the old code as the Reviewer said.

## Changed, by file
- **src/lib/events.js**, with its copy in src/public/lib (`prOutcome` and its word lists only):
  - "Merging this…" and "This pull request…" sentences are no longer excused when their own verb is a failure: failed, was skipped, leaves, breaks. "This process failed" is no longer mistaken for one of them.
  - A failure after a colon is excused only when the part before it mentions a card, an answer or "your word".
  - "never" counts only in past forms.
  - "refused" and "not ready" are added.
  - "stopped … and now runs" is read as put right, not as a failure.
- **tests/desk/s020-run-session-outcome.test.mjs:** 13 more tests, covering #599, #523, finding B's bodies and two from finding C.

## Why
The Reviewer's findings A, B and C, as you asked. Three small things go beyond your summary:
- **"is the same fault" is added.** With "refused" alone, #523 only moved on to "It is the same fault as the gate Critic's…", which is still about the failure.
- **"Nothing failed. The second review did not happen."** (finding C) now steps over that second sentence. I did this by removing a special case, so the code is simpler.
- **"warns you when a check fails"** (finding C) no longer counts as a failure.

## Real bodies, before and after
I compared 94 distinct bodies: those in the locked cases, plus every merge commit whose body has a `## Purpose`. Two outcomes changed:

| PR | Was | Now | |
|---|---|---|---|
| #599 | "M7 is not ready: ten of the tests it owes still failed…" | "Four points need your word first: how to treat the failing tests…" | Better |
| #523 | "The pipeline refused to start the Critic…" | "This files the question of how to fix it for the Critic, the Builder and the design reviewer together…" | Better |

None is worse.

## Verified
- **New tests against 7bd3c091's code:** all 13 fail there, and all 23 in the file pass now.
- **Locked files that read outcomes** (S-018's d2-j17 and ac1-8, S-020's d2-j17 and ledger), under the S-025 runner's hooks: 45 tests, 3 red before and the same 3 after, with identical messages. The three are check 0, check 81, and the project with no plan.
- **Desk suite, once:** 2038 tests, 2038 pass, 0 fail, 0 skipped. S018_CLONES was set this time, so the earlier skip ran.
- **Other checks:** build PASS, surface_guard OK (2 commits), v3_checks scope OK.

## Undone
- From finding C, "crashed", "cut off", "could not run", "still missing" and "are red" are still not read as failures. You asked for a short list, and no real body I compared needed them.
- `trailerSessions` is untouched, as you asked.

## Needed outside my surface
None.

## Open questions
None new. It is still a guess from words, so a new way of phrasing a failure can slip through. It would then show a true sentence from the paragraph, just not the best one.

