Verdict: PASS
Outcome: At b856f0da8198cc5f4b1244cc35b63bdc0cc1ec50, the repeated sentence at the plan's end is gone, and the older test is repaired without getting weaker. The two approved plans are frozen after their reviews, as the repository's rule asks. Testing found a fault in the desk: a row being read in the plan can jump. Main has it in the same measure, so this change isn't its cause. I have no must-fix.

**Reviewed:** 99db49d9..b856f0da, against L-0268 to L-0277, specs/S-041.md and S-030 AC3: the page's change, the two test changes, the library's card, the ledger, both frozen plans with their reviews, the draft S-048, the five pictures, the pull request's text and its test record.

**Must fix:** none.

**Mended since my first look at f149e534:** S-047 and S-049 had been frozen before the Critic's PASS was filed. They are frozen again after it, in d607526f and 239850bc, with every word unchanged. The branch's history was replaced once for this, with the owner's yes (L-0276). The code and the tests are the same as at f149e534; only records differ.

## The page's change (42c47f36): good
- The second sentence at the plan's end is gone, and the line above it stays. Nothing in the desk's code still uses it.
- The pointer at the page's end goes by the plan's two buttons, so it doesn't move. The gap to the icons is their own, as before.
- The library's card drops the sentence in its text, its preview and their source.

## The older test's repair (830ca8fa): good
- Both pictures are thrown away and taken again only if the page's scroll, its height or the map's place changed between them. After five tries the test is red with "the page never stood still".
- The contrast never decides that. How it is measured, and the limit of 4.5 to 1, are unchanged, so letters that are truly too pale still go red. The Check author planted such letters, and they did, also with the page moving.
- The check of the lines had the same gap and is mended in the same way.

## S-041's order test (4c52182b): good
It now wants the sentence nowhere, and the line above it whole, with nothing between it and the icons. The stand-in's five faults that this file should catch are caught.

## The records
- **The ledger:** the owner's words in L-0271 to L-0276 are quoted exactly, and the questions match what was asked in the session.
- **The plans:** the frozen texts are the ones approved, but for the status, the freeze note and the answers. The approved drafts, 3286967b and 5143ec83, are kept on the branch claude/happy-hypatia-m52noj.
- **Nothing private found** in the new text or in the five pictures. The picture files carry no hidden details.

## The two reds on a busy machine
Both came at a load of 14, and both files were then green three times on a quieter machine.

**s041-page, case 3: a real fault of the desk, not of this change (L-0277).**
- **Cause:** the desk holds the whole plan as one row, by its top. When a newer read takes a plan row away above the one being read, that one moves.
- **Not from this change:** I went through the Builder's frame records, and they give the same figures as the Builder's report:

| Where the pointer stood | Here | Main (99db49d9) | 8f426a02 |
|---|---|---|---|
| The plan's end | 20 px, 9 of 9 | 20 px, 8 of 8 | 20 px, 10 of 10 |
| Mid-plan | 107 px, 11 of 11 | 107 px, 10 of 10 | 107 px, 7 of 7 |

- **Why this can still merge:** the owner's desk has the fault already, and this makes it no worse. The pull request's text says so first.
- **The mend** comes in the next merge, with a check of its own. A trial of it held the row in 18 of 18 runs.
- **My miss:** I passed S-041 (#639) without seeing this case.

**s030-names, case 6: the busy machine, most likely.**
- The check needs five equal looks at the map in 15 seconds. In a busy run that was recorded, only three fitted.
- That record is of case 5, with the same words. Case 6 didn't go red again.
- It can't come from the removed sentence: that page has no plan, so the sentence never stood there. The repair isn't used in that case either.

## Not blocking
1. **Until the row's mend is in,** s041-page can go red now and then on any branch. The check must change too: at the page's end it measures Now, which should move there once the desk is right.
2. **L-0276 ends on 31 December,** and it carries a rule meant to last: no later pull request may merge with `spec_check frozen` red. Give that rule a line that doesn't end.
3. **The pictures' README** says that only "1 waits on you" is made up. Branch names such as "work/sample-631" in one picture look made up too.
4. **S-049 names lines in s030-names.test.mjs** as they stood before this repair. They have moved; S-049's Check author should go by the words.
5. **The same gap may be in other tests that read pictures.** The Check author lists eleven files, unchecked.

## What I ran

| Commit | Checks | Result |
|---|---|---|
| b856f0da | Governance checks from 99db49d9, the freeze gate among them | pass |
| b856f0da | The page joined again, against src/joined.json | same |
| b856f0da | Locked s041-order | 4 of 4 |
| b856f0da | Desk: s041-end 5, s027-read 16 | pass |
| f149e534, the same code and tests | s041-order with the stand-in: right, and with each of five faults | 4 of 4; red each time, as it should be |
| f149e534 | Desk: s020-ahead 21, s020-page-2 15, s029-join 8 | pass |

**From the logs of others at f149e534, read and not run by me**

| Checks | Result |
|---|---|
| tests/desk, whole | 2,746 passed, 0 failed, 4 skipped |
| s041-page, quieter machine | 6 of 6, three times |
| s030-names, quieter machine | 9 of 9, three times |
| s035-look | 12 of 12 |

**Not run by me:** any browser file, the whole desk suite, a real iPhone.

**The pull request's text** opens with a plain "What this means for you", and I found nothing untrue in it. It passes the repository's text check.

**Checklist:** docs/archive/OPERATING_MODEL_v2.5.1.md isn't in this repository, so I couldn't hold the change against §12 word for word.

## What it waits on
- GitHub's own checks on this commit, green. They were still running when I wrote this.

**Open questions:** none.
