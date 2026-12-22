Outcome: Question 1 is (b): the test should not compare the Now row's time. Question 2 is (a): once question 1 is fixed, the test still fails at minute 1, and the frozen specs back the test's reading, so the build must keep the later open greyed until the page's first branches read has answered.

I edited and committed nothing. I read item/P-005 at 12ea1b75 in /tmp/claude-0/s/314175813734/scratchpad/wt-item, plus the Reviewer's round-5 verdict and its f1 probe output. I did not read src/, tests/desk/ or any Builder return. To answer question 2 by fact, I ran a probe from my scratch directory (/tmp/claude-0/s/314175813734/scratchpad/def-q/probe.mjs). It runs the locked b9aPush case unchanged and compares the rows with the Now row's time left out. The worktree is still clean.

## 1. The Now row's time: (b), the test contradicts the frozen spec

- **What the spec says.** S-025 AC5 (specs/S-025.md:75): "A minute's passing changes only the words that name times ('Read 1 min ago', 'Now · <time>')". So the time in the Now row is allowed to change while nothing else does.
- **What AC6 holds still.** AC6 (:89) holds only the rows' "kept numbers and states" until every part is read. Item 3 (:161) says the same: "the kept rows and numbers unchanged". A time word is neither a number nor a state.
- **What the test does.** `listKey` (tests/acceptance/S-025/s025-lib.mjs:273) compares the Now row's whole title. When the clock moves from 8:00 to 8:01 at minute 1, the test sees the list as "changed". It then requires minute 1 to equal the last view, which is the reported failure.
- **A correction to the brief.** AC11 (:105) sets the time in "Can't read since <time>", not the Now row's time. Which time the Now row shows is not this test's concern. AC5 only says it may move.
- **The change, in one sentence.** `listKey` should compare the Now row without the time after "Now ·" (by its item alone), so a time word's change is not counted as the list changing. This changes no spec's meaning.

## 2. When the greyed state ends on a later open: (a), the test holds and the work must change

**With question 1's change made, the test still fails.** I ran the locked b9aPush case unchanged, comparing the rows with the Now row's time left out:

| | Original `listKey` | With the change |
|---|---|---|
| Minute the rows change | 1 | 3 |
| Minute 3 equals the last view | no | yes |
| Minutes counted as unread | 0 | 0, 1, 2 |

- With the change, the "replaced whole, in one draw" part passes.
- The head and the last branches page have both answered by minute 2. The head moves at minute 2.
- The words in each minute:

| Minute | Greyed ("Checking") | "Not begun" and "No events yet" |
|---|---|---|
| 0 | yes | not drawn |
| 1 | no | drawn |
| 2 | yes | not drawn |
| 3 | no | drawn |

- So the test fails with two errors at minute 1: "Not begun" and "No events yet" drawn while a part is unread.
- At minute 1 the build has already ended the greyed state and drawn the kept list's own words. The page's branches pages (the GraphQL query, tagged as the page's read) only answer at minute 2, calls 5 to 7 in the Reviewer's f1 log.

**The frozen specs support the test's reading.**
- **The branches are one of the list's parts.** Words, "The page's list" (:19): its parts include "the branches with their places". The same paragraph says J12's branches query "is the page's read, not the desk's own".
- **The greyed state lasts until every part is read.** AC6 (:87, :89): "When any part of a project's list is unread", the later open shows the kept list greyed "until every part is read". :91 adds that while a part is unread, no milestone says "Not begun" or "No events yet".
- **A later open does read the branches again.** AC4 (:66): "The branches themselves are read as J12 reads them today". AC7 (:98): a later open with nothing changed makes "the branches pages, which are the page's read", in its first five minutes.
- **A confirmed head does not confirm the branches.** A kept "open" place holds only "until the branch's head changes" (:40), and only the branches read can show that. AC4 (:59), "A 304, or the kept head again, changes nothing and reads nothing more", covers what depends on main's head: the commits, records, ledger and compare. It does not cover the branches, because :66 and :98 say outright that they are read.
- **J1 counts the branches too.** J1's `unread` (:177) counts `branches` separately, as 0 only once read.

**What the build gets right, and what it does not.**
- **The as-of time is right as built.** AC10 (:104) counts only the desk's own read for the as-of time and says "The page's list parts are not among these parts". AC11 (:105) follows AC10. So the time may move once the head is confirmed at minute 0 or 1. The test does not check that time, and need not.
- **What must change** is the greyed state and the words withheld with it (AC6). They should end only once the opening's first branches read has answered, which is what `laterOpenUnread` holds.
- **One thing I could not check.** The fake's log shows a branches answer at minute 0 (call 2) that the build tags as the desk's own read. It does not count. The Words name J12's query, made among the page's reads, as the read of the branches.

**No owner choice is needed.**
- S-026 does not touch AC6.
- The owner's ruling "Correct the three" (decisions/questions/P-005-s025-checks-fix.md) approved the corrections that put this reading into the test.
- On the Check author's earlier open point (:89 against :91): the build already settles it in the way :91 asks. In the greyed minutes 0 and 2 it withholds "Not begun" and "No events yet" and keeps the rows and numbers. That is my reading as the author: the kept row keeps its number and state, and the two words are not drawn while a part is unread.

## Files
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/specs/S-025.md (:19, :40, :59, :66, :75, :87-91, :98, :104-105, :161-162, :177)
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/tests/acceptance/S-025/s025-lib.mjs (:267-295, :296-306)
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/tests/acceptance/S-025/s025-page.test.mjs (:39-45)
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/reviews/S-020-pieces/_reviewer-page-round5.md (:67-88)
- /tmp/claude-0/s/314175813734/scratchpad/rv10/out5/f1.txt (the Reviewer's log of reads by minute)
- /tmp/claude-0/s/314175813734/scratchpad/def-q/probe.mjs (my read-only probe)
