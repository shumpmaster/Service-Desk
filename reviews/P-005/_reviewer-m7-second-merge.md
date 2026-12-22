Verdict: PASS
Outcome: The second merge, which finishes the timeline's list and map, is ready on four conditions: the owner's two answers, one sentence on the card, and a clean end to the full test run.

**This pass counts only once all four conditions are met.** It does not say M7 is accepted. That is the owner's to decide after this merge (L-0124).

## Conditions
1. **The numbering test (AC47).** The owner says yes to the correction 82aefd6e, that answer is filed as decisions/questions/P-005-merge-numbers.md, and the correction then joins as that one file, unchanged.
2. **Home's calm line (AC54).** The owner's answer is filed before the card says it is "on record".
3. **One sentence on the card.** It says of the numbering test that "the corrected test is stricter". That is only half true: it is looser in one way and stricter in another. Replace those words with: "the corrected test lets a merge follow the commits folded into it, and newly checks that no event is numbered before an earlier one".
4. **The full run.** All 580 tests finish, with no red test outside L-0126. At my last look 570 were done, with 68 red, the same 68 as in the first merge's run. AC47's test is green there.

If either answer is not the one recommended, this verdict falls and the change needs a new review.

## What it covers
- c042b4b2, the head of pull request #605, to fba2f82e on orch/P-005-m7-second, and the card as drafted.
- **Merge order:** #605 goes into main first, because this review starts from its head.
- **If main moves:** this still holds if main gains only #605 and files under questions/ and decisions/questions/, and the merge has no conflict. Anything else needs another look.

## What it rests on
- **Nothing lost between the pieces.** Every builder commit is inside a range a piece review covered, except one that changes only a comment. Every failed review was followed by a fix and a later PASS. Eight of the nine joins made on this branch match git's own merge exactly, and the ninth settles one import line. I did not repeat the piece reviews.
- **Nothing changed that should not.** No locked test, spec, governance or workflow file changed. AC47's correction will be the one exception. The alert sender, the functions and the desk's settings did not change either.
- **The checks.** Ledger, digest, scope, surface guard and the build pass. The joins check warns only of the eight later joins L-0108 names.
- **Rollback.** In Chromium, on real records, the first merge's desk opened normally on a device the second had used, even with storage nearly full. The older desk leaves the newer record store behind, which takes up space but broke nothing.
- **AC47's correction.** I tried it on this code: 51 of 51 tests in that file pass.
- **L-0127.** Its figures match the two reviews it cites.
- **The full run.** It uses this same code with that correction added.
- **The card.** It opens with what is unfinished, and the three points from my last round are fixed. Every source it cites is in the tree except the record in condition 1. Beyond conditions 1 to 3, I found no untrue claim in it.
- **Design.** That is the Design reviewer's, whose PASS is at 9f19cb22. No code has changed since.

## What is left, not blocking this merge
- **The calm line** still can't say which AI sessions are at work or how many projects are quiet (AC54).
- **A held deploy:** when main has moved past its commit, home can say "Nothing needs you" while the project's page shows amber. Listing it on home is M8's work.
- **After M7, by the owner's rulings:** recent review forms, the portfolio's events, and checks, deploys and three smaller gaps (L-0121 to L-0123).
- **Small points:** those the card lists as left for later.
- **On a real phone:** the owner's own try. Everything here was seen in a desktop browser at phone width.

## Open questions
None beyond the two answers above.
