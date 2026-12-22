Verdict: FAIL
Outcome: The code of the second merge is ready, but its card makes two untrue claims and leaves out gaps the owner should know about before accepting M7.

Only the card needs to change. Once it does, I need only read the card again, and I expect to pass on the three conditions below.

## Must be fixed, all on the card
1. **"299 desk tests" is wrong.** It was 299 assertions in 53 desk test files (reviews/P-005/_reviewer-m7-small-failures.md).
2. **"Greyed for about three and a half minutes and its list readable throughout" is incomplete.** The cited review says the page greys again from about 5 min 10 s to 6 min 20 s, with the sessions sheet empty meanwhile. On that first opening all the sessions stood only after about 40 seconds.
3. **Known gaps are missing.** The owner is asked to accept M7 on this card, so it should name:
   - **What the owner put after M7:** checks and deploys, the portfolio's events, and recent review forms (L-0121 to L-0123).
   - **The locked tests allowed to be red:** 68, by name in L-0126.
   - **A held deploy, in plain words:** when main has moved past its commit, home can say "Nothing needs you" while the project's page shows amber. The card says only that the deploy is "not on home's list".

The card's form is right. Its first paragraph leads with what is unfinished, and every source it cites is in the tree. Its other claims match the reviews, apart from the owner's AC54 answer, which is not on record yet (condition 2).

## What holds
**Covered:** c042b4b2 to fba2f82e, 50 commits.

**1. Nothing lost between the pieces**
- Every builder commit is inside a range a piece review covered. The one exception, 0bf7943e, changes only a comment.
- Every review that failed was followed by a fix and a later PASS.
- I compared the nine joins made on this branch with git's own merge. Eight match exactly. The ninth, 75e8f7f7, settles one import line and drops only two names that line no longer needs. The joins inside the list branch were checked in its own review.
- The other orchestrator commits change only records.

**2. No locked test, spec, governance or workflow file changed.** Nor did the alert sender, the functions, the desk's settings or AGENTS.md. The ledger, digest, scope and surface guard checks pass, and so does the build. The joins check still warns of the same eight later joins.

**3. Rollback works.** In Chromium, on real records, I filled one device with the first merge's desk, then the second's, then opened the first's again.
- Home, Service-Desk, Model-Lab and the core home all opened with no page error, and nothing was refused.
- The older desk leaves the newer record store behind, so the device holds about 3.3 million characters, against 1.8 million before.
- With storage nearly full, one write was refused and every screen still opened.

**5. L-0127** is right, and both figures now cite reviews that hold them.

## Conditions that will remain
1. **AC47's order check.** As it stands, this test is red and not on L-0126. The correction 82aefd6e changes that one file and turns it green: 51 of 51 pass on this code. It joins only on the owner's yes, and the card must then name it.
2. **AC54's calm line.** The owner's answer must be filed before the card says it is "on record".
3. **The full run.** All 580 tests must finish on this code plus that correction, with no red test outside L-0126.

**Merge order.** #605 is not on main yet (main is at 626502af). It must merge first, because this review starts from its head.

**If main moves:** a verdict on this code still holds if main gains only #605 itself and files under questions/ and decisions/questions/, and the merge has no conflict. Anything else needs another look.

## Not covered
I did not repeat the piece reviews or run the full desk suite. The design is the Design reviewer's, whose PASS is at 9f19cb22, and no code has changed since.

## Open questions
None beyond the owner's two rulings above.

I removed my worktrees and temporary files. I tried 82aefd6e only in my own throwaway copy. Nothing here came from memory.
