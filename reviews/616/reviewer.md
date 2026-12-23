Verdict: PASS
Outcome: Waiting times count from main, a new phone keeps its rows, and a page of main's commits that fails is asked for once a cycle without either reader starving the other; this rests on the Builder's whole runs still under way.

This covers the code and tests of #616 at bbc2afc6 over main 1d9bd2bd. A later commit that changes more than review files is not covered. If the whole runs show a red check that main does not have, this pass falls.

**Blocking:** none.

## Correct in the body before it leaves draft
1. **"When GitHub refuses a list of pull requests, the page says so" is true but not new.**
   - Main's code already says it: this branch's own test of those words, `s020-pull-words`, passes on main (10 of 10). The Design reviewer saw the same on main.
   - The first paragraph says what the merge brings, so take the sentence out.
2. **The task "Know 'At work now' at the first look" says too much.**
   - That holds when the project's page is opened first. When home is opened first, the branch's own test allows up to about two minutes.
   - "Know 'At work now' sooner on a new phone" is true. The task's "no more calls to GitHub" is not something I measured again.

The other claims match the build report, the design review and the ledger: 292 of 292, about 6 minutes, over an hour, 6 days at worst, the board's different time, the grey list and the pulsing row. The body opens with the plain paragraph, and its live text equals the file I was given.

## f752ef74: the three questions
I compared it with a99b2bfd on a made-up line of about 900 commits. There were 18 cases: page 1, 3 or 5 failing for 8 minutes, and three patterns of random failures (40%). Each ran with the page first, home first, and home alone.

| Question | Answer |
|---|---|
| Is a failed page asked for twice in a cycle? | Never in the 18 cases. Before, up to 8 cycles in one case. |
| Can one reader starve the other? | Not in any case. Both finished in the same cycle GitHub answered, with the right time. |
| Is a page never asked for? | No. A failure is forgotten at the next cycle, and a page left to the other reader is asked for again if no answer comes. |
| Does "Can't read since" come too early? | With one page failing steadily, it came at the same moment as before: after three failed cycles, about 2 minutes, or 65 seconds with home first and the page opened 5 seconds later. |

- **One cost:** with random failures, 5 of the 9 cases took one to three minutes longer than before, since a failed page now gets one try a cycle, not two. In 3 of them "Can't read since" showed where it had not before. That is what S-025 AC3 asks for.
- **Small, can wait:** pages after a failed one can still be read again in the same cycle although they answered. That was so before too.
- **The locked AC3 check:** I ran that one check on both. It is red on a99b2bfd ("asked again within a read cycle after failing") and green on bbc2afc6.

## The other new commits
- **a99b2bfd: right.** Session files go first only when the phone holds a list. Without one, the specs keep their place, and a test holds that.
- **aedc63a4: right.** The ledger check names exactly the two new samples. It passes, and fails when I add any other file there. The Check author made it.

## What I ran
- One at a time, on a copy: `s023-waiting-since` 17, `s027-at-work` 5 and `s020-pull-words` 10, all passed. Also the ledger's file check, and the locked AC3 check above.
- The five served copies equal their sources. Commit authors and session lines are in order.
- On GitHub at bbc2afc6, `build` and `pr-body` pass. `governance` is red only because three verdicts are not filed yet: the Reviewer's, the Design reviewer's and the owner's.

## Not checked
- The whole locked runs, which are the Builder's and still under way.
- A browser, an iPhone or real GitHub. The Design reviewer's look was at a99b2bfd. f752ef74 changes no screen, only when pages are asked for.
- S-030's plan itself: only that it is filed as frozen and that nothing of it is built here.
- The scope guard on each branch by my own run.

My copies are deleted, nothing of mine is running, and the repository is unchanged. Nothing here came from memory.

**Open questions:** none.

