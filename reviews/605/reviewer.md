Verdict: PASS
Outcome: The first merge of the timeline into main is ready, on one condition: the full test run now under way must finish with no red test outside the list in L-0126.

**The condition.** This pass does not count until that run has ended. It is running on 6bcd64a4, whose source, tests, plans and checks are identical to this commit's. All five of its parts must finish, 580 tests in all, and every red test must be on L-0126's list. When I last looked it had 35 red tests, all of them also red in the last full run, and no part had finished. A red test off the list, or a part that does not finish, makes this a FAIL.

**This does not say M7 is met.** By L-0124 the owner accepts M7 only after the second merge.

## What it covers
- 2a781c97 to bd3bbb17 on orch/P-005-merge-main, and the pull request's text as drafted.
- No code has changed since 3c341b86, which I reviewed in round 1. Since then only the ledger, its digest, and added reviews, returns, briefs and audits have changed.

## What it rests on
**The code (round 1, on 3c341b86)**
- The joins between the pieces lost nothing. The build passes, and nine desk test files on the joined parts gave 148 passes and no failures.
- Main's old desk opened normally on a device the new desk had filled, so a rollback works. That was a simulation, not a real phone.
- The alert sender's risk files are unchanged from main.
- Locked tests changed only by the two corrections the owner ruled for in L-0121, repeated in the S-018 and S-019 copies.
- I relied on the separate reviews of each piece and did not repeat them.

**The red tests (L-0126)**
- The list holds 68 names: 31 are M8's work, 32 are for after graduation, 2 are partly M8's and 3 are expected.
- It matches the 68 red tests of the last full run one for one, and none is owed by M7.
- The device log's four tests are now correctly named as M8's.
- The locked tests do not catch the six gaps the second audit found. A run that matches the list is therefore not proof that M7 is met.

**What the device keeps (L-0125).** It agrees with the code.

**The checks**
- On bd3bbb17: ledger, digest and surface guard pass. The scope check passed on a6f78762, and only a ledger line and a review record have changed since.
- The joins check warns of eight joins, exactly those L-0108 names as later milestones' work.
- The merge record check needs the owner to make the merge by hand, or the merge commit to carry an `Item:` trailer. My trial merge, which had neither, failed it.

**The pull request's text**
- It opens with a plain "What this means for you" paragraph that leads with what is unfinished.
- It names all six of the audit's items, and says that one, the corner mark, is now in.
- It names the research icon, the missing mark on a waiting pull request's row, the test edit made only in ec80a437, and the S-018 and S-019 repeats.
- Every file it cites is in the merge.

## Known gaps, not blocking this merge
- The unfinished items the pull request lists, for the second merge.
- Touch areas under 44 px (AC17) and the push motion when a project opens (AC9). Both are in docs/briefs/P-005-m7-ahead-map-builder.md, items 4 and 3. They must be done or ruled on before M7 is accepted.

## Open questions
None.
