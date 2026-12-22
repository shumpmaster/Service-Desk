Verdict: PASS
Outcome: Pipeline steps no longer borrow a commit's session, and pull requests' outcomes read better on every real body that changed, but two real pull requests still show a failure as their outcome and one older false line about "a commit by GitHub" remains.

**Reviewed:** build/builder/S-020-events, 2a781c97..7bd3c091, in detached worktrees of my own, now removed. There is no pull request body to judge yet.

## What I ran
- **Locked files:** the 49 locked files the change can reach (S-018, S-020, S-023, S-024; not census, ledger, ac63 or s025-*), under the runner's hooks, at base and head.
  - 505 tests each side, red 94 at base and 93 at head. Nothing went green to red.
  - The run's session test (red check 1) went green.
  - The T11 test (red check 81) is still red, but its #494 lines are gone. What I saw left is "`places` does not give the place row outcome…".
  - The other message differences I saw were stack-trace order only.
- **s025-page:** I did not re-run it. The builder's own result files show 10 tests, none red, on both sides.
- **Desk suite at head:** 2025 tests, 2024 pass, 0 fail, 1 skipped. My first try hit my own 580-second limit, so this is a second start.
- **Other checks:** surface_guard OK, v3_checks scope OK, build check in step, and the two copies of events.js identical.
- **New tests against the base code:** 6 of 10 fail, covering the session fix, #494, #495, #539, #563 and #496. The other 4 pass either way, so they guard but don't prove the fix.

## 1. Sessions: holds
- I read 159 locked cases at base and head. No event other than a check or a deploy lost its session, and no field changed except session and outcome.
- Commits, merges, pull requests, branches and record events keep theirs. "Who acted" on a run still comes from its commit, marked reconstructed.
- This matches AC13 and AC55. The run's sheet already read "Run" and "not recorded" (src/lib/tl-sheets.js, `sessionLinkOf`), so what the owner sees there is unchanged.

## 2. `prOutcome`: better on real bodies, but the word list leaks
I compared base and head on 421 bodies, from the locked cases and all merge commits. 81 of those entries carry `## Purpose`, the only ones that can show an outcome; a few are the same pull request twice. 20 of the 81 changed, and I found none made worse. #494, #495, #491, #539, #564, #580 and #600 now read correctly. The wrapped-line fix is real: #496, #522, #524, #530 and #574 were cut off mid-sentence before.

**Finding A, not blocking: two real pull requests show a failure as their outcome** (src/lib/events.js, `FAILED_OR_SKIPPED`, `NOT_DONE`).
- **#599** now shows "M7 is not ready: ten of the tests it owes still failed when a reviewer sorted them…". The new "only before a colon" rule lets it through. Base showed "Nothing here is irreversible.", also wrong. The right sentence is "Four points need your word first…".
- **#523** now shows "The pipeline refused to start the Critic…", because "refused" is not in the list. Base showed "The build has not started.", also a failure.
- I don't block on this: each is a true sentence from the paragraph, no failure is hidden, and base was wrong on both.

**Finding B, not blocking: made-up bodies that base read correctly and head does not.**
- **`WHAT_IT_BRINGS` exempts real failures.** These are now shown as the outcome: "Merging this failed twice on a conflict.", "Merging this was skipped yesterday.", "This process failed twice." ("process" matches `[a-z]+s`), "This pull request leaves two tests failing." and "This change breaks one locked test, which still fails." The code comment that such a sentence "is never the failure itself" is wrong for these.
- **The colon rule** lets through "One thing is not done: the review was skipped." and "The build is blocked: a review failed."
- **`NOT_DONE` hides good outcomes.** "The desk never shows an old time as new." is passed over for "Nothing is irreversible.", because `never [a-z]+` also matches a promise in the present tense. "The timer stopped too early and now runs on." is lost the same way.

**Finding C, not blocking: wrong before and after.**
- "Refused", "crashed", "cut off", "could not run", "still missing" and "are red" are not recognised as failures.
- "The bell now warns you when a check fails." is still skipped as if it were a failure.
- After "Nothing failed.", the sentence "The second review did not happen." is shown as the outcome.

**Is the word list a fair reading of T11?** Yes in intent: "was not written" and "did not happen" are what §4 means by failed or skipped. It is a guess from words, though, and can't be exact.

**Suggested small fix, before the merge if a builder is in the file anyway:**
- Apply `WHAT_IT_BRINGS` only when the verb is not itself a failure.
- Excuse a failure after a colon only when the part before it is an ask or an answer ("One card…", "Your answer…").
- Limit `never` to past forms.
- Add "refused" and "not ready".
- Pin #599 and #523 as tests.

**Is the first sentence right when the paragraph opens with no failure and mentions one later?** Yes. AGENTS.md §4 says the paragraph starts with anything that failed, so a later mention is not the opening. The old rule gave "Nothing here is irreversible." for #600 and dropped the real outcome. The cost is that a writer who puts a real failure second won't have it stepped over. The outcome is then still a true sentence, and the body remains the place to read the failure.

## 3. "The last: a commit by GitHub": false when shown, but older than this piece
**Finding D, not blocking for this piece; should be fixed in M7** (src/lib/tl-page.js:617-632, used at :660 and :930).
- `trailerSessions` takes the newest event of any kind that carries a session, and the words then call it "a commit by" that event's writer. When the newest is a pull request being opened, the page names a commit that doesn't exist, by GitHub, which made none.
- It shows only where no session is placed in the project. Personal-Org-Operating-Model keeps no session lines, so its live page can show it.
- This piece reduces the fault. Running the page's code over the S-018 cases, the sessions sheet said "the newest of their commits is by GitHub" in 18 cases at base and 2 at head: S018-D2-sprint, and S018-J1-other-project-forms for Personal-Org-Operating-Model (30 Nov, 6:07 am; really the Orchestrator's session opening a pull request).
- None of the other five builder branches (m7-audit, holds-up, actions, rows, core-names) fixes it. m7-audit changes nearby lines, for the portfolio only.
- **Fix:** take the "last" from `commit` events, plus merges an agent signed, and keep counting sessions from all events.

## Open questions
1. Who takes finding D? This piece's brief leaves tl-page.js to "the builder after you", and no M7 builder brief names it.
2. Should findings A and B be fixed before M7 merges, or listed as a known limit? I recommend fixing them now, since #599 shows this happens in current bodies.

