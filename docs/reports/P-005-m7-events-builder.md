**Builder return: a run's session and a pull request's outcome (P-005, S-020, M7)**

**In plain English.** Check 81 is still red, as expected: rows and short cards draw no outcome line yet, which is the next builder's work. Both faults in this brief are fixed. A pipeline run no longer claims the AI session behind the commit it ran on. Pull request #494 now shows "Merging this brings onto main the records of what did happen…". Check 1 is green, and nothing I ran turned red. Nothing here is irreversible.

Branch build/builder/S-020-events, one commit, 7bd3c091, in /tmp/claude-0/s/833008158648/scratchpad/b4. Not pushed.

## Changed, by file
- **src/lib/events.js**
  - Workflow runs, deploy runs, deployments, commit statuses and runs GitHub no longer keeps now give `session` "not recorded". `who`, `reconstructed` and `supported_by` are unchanged.
  - `prOutcome` is rewritten.
- **src/public/lib/events.js**: the generated copy, in step.
- **tests/desk/s020-run-session-outcome.test.mjs**: new, 10 tests.

## Why
**Session.** I confirmed the Reviewer's cause. AC13 and AC55 say a pipeline step's session is the batch 1 record for T3, and "not recorded" until that exists. The Reviewer named two places (:377, :421). Deployments (:401) and runs no longer kept (:443) had the same fault, so I fixed those too.

**Outcome.** The cause is slightly different from the brief's.
- #494's opening failure says "was not written … did not happen", with no "failed" or "skipped", so the old code missed it.
- It then took the real outcome sentence for the failure, because that sentence mentions reviews that "failed", and moved on one.

The new code passes over the paragraph's opening on what failed or was not done, then takes the next sentence. Three details:
- "Merging this brings…" and "This pull request files…" are never read as the failure.
- A failure word after a colon does not count ("One card to answer: when reads fail…").
- A paragraph wrapped over several lines is now read whole. Before, it was cut at the first line. The brief did not ask for this.

**`trailerSessions` (tl-page.js:617, untouched).** Its session count did not change in any locked case. What changes is "the last" session it names. I compared before and after over 159 locked cases, which hold 83 projects with a session on some event:
- In 15 it went from a check, drawn as "a commit by GitHub", to the real commit by the Chief of Staff.
- In 3 it still says "a commit by GitHub", because the newest event is a pull request: S018-D2-sprint, S018-J1-other-project-forms and S018-J1-pull-agent.
- For the next builder: have it take `last` from commits only, or from commits and merges whose writer is not GitHub.

## Pull requests whose outcome changes
I tried every real body in the locked cases, plus 69 bodies kept in merge commits since 30 November: 90 distinct bodies, 20 changed.

**In the locked cases (4):**

| PR | Now shows |
|---|---|
| #494 | "Merging this brings onto main the records of what did happen…" |
| #495 | "Merging this brings onto main the records of that work, and files your six open choices…" (was "The spec, its two reviews and the entry…") |
| #51, #483 | Sentence would change, but they have no `## Purpose`, so the desk shows "not recorded" either way |

**Bodies from merge commits (16):**
- **A failure or a later sentence was shown:** #539, #563, #564, #579, #580, #597.
- **Cut at a line wrap in the merge commit's copy:** #491, #494, #495, #496, #522, #523, #524, #528, #530, #574. GitHub's own bodies may not be wrapped, so the live desk may already have shown some of these whole.

**Still weak:**
- #523 gives "The pipeline refused to start the Critic…", which is itself a failure. The code does not read "refused" as one.
- #522 gives its opening "Two slips of mine…".
- #528 gives "These notes explain it in plain words."
- Several question cards give only "One card."

## Verified
- **Locked files:** 49 files under S-025's hooks, before and after, compared by test name and failure message. 505 tests; 94 red before, 93 after.
  - Check 1 went from red to green.
  - Check 81's message lost both of its #494 lines; what remains is the missing row and short-card places.
  - No other result or message changed.
- **S-025's page file:** 10 of 10 pass before and after.
- **Desk suite** (`npm --prefix src ci && npm --prefix src test`): 2025 tests, 2024 pass, 0 fail, 1 skipped. The skip is S-023's request count, because I did not set S018_CLONES for this run.
- **New tests with the fix reverted:** 6 of 10 fail. The other 4 pass on the old code too; they guard behaviour that must stay.
- `npm --prefix src run build`: PASS, 58 page modules in step.
- `surface_guard.py diff …`: "OK: 1 commit(s) … checked".
- `v3_checks.py scope --root . --base origin/item/P-005`: "OK: every spec-scoped commit stays inside its spec's Areas touched".

## Undone
- Check 81's second part (outcome lines on rows and short cards) belongs to the builder of tl-page.js.
- I did not run these locked files:
  - S-025's reads file: I stopped it because the shared machine was too slow. It checks which reads are made and the times drawn, and I found nothing in it about sessions or outcomes.
  - S-025's github, order and ranges files, the census, the ledger files and AC63. I judged that this change does not reach them.

## Needed outside my surface
None.

## Open questions
1. **How far should the desk guess at "failed or was skipped"?** The rule is settled, but it is free text, so the code matches words. I count "was not", "did not", "never" and "stopped" in a sentence's main clause, because locked #494 needs that kind of wording. I did not add "refused" or "slips". A longer word list would be guesswork.
2. **A paragraph that does not open with a failure but mentions one later.** I give its first sentence, because AGENTS.md §4 says the paragraph "starts with" what failed. The Reviewer should confirm that reading.

I used nothing from memory. My comparison logs are in the scratchpad as b4-*.tap and b4-suite.log.

