Verdict: PASS
Outcome: S-032 at e5748405 does what the plan asks, and I found no fault that should hold it. Four time limits are missed at this merge. The pull request says so, and only the owner's PASS can accept them. **One figure is still to come:** Service-Desk on a normal signal, on the finished code, with its newest steps sent first. It was running as I wrote this, so this verdict doesn't cover it. If its middle value is over a limit (rows 3.5 seconds, whole list 4, grey 20), the owner must be told before giving a verdict.

Reviewed: the merge line bc72bc91..e5748405, against specs/S-032.md and L-0198 to L-0203, with reviews/S-032/_red-runs.md and the pull request's text. This replaces my earlier verdicts. Later pushes are covered only if they change nothing outside reviews/ and the timing's figure in the text.

## The head
- **The code is the code I reviewed:** src/ and .github/ at e5748405 are the same as at 72e5caff. Only two files under tests/ differ: the corrected line in s027-jumps.test.mjs and its note in the README.
- **The merges I opened** (the six on the orchestrator's line) hold no change of their own.
- **Ownership:** each of the builder's six commits passes, and so does the Check author's 9723e8c2.
- **main has moved on** to cc2b10fd, which adds an owner verdict from an earlier pull request. It merges without a conflict.
- **GitHub's checks:** the tests pass. Governance is red only because the three verdict files for 628 are not there yet: this one, the design reviewer's and the owner's.

## The code
My seventh review (72e5caff) stands: 82 desk test files with 933 passes and no fails, the join check, the library copies, and trials of the last change. The browser trials are in my fifth review (c556b875). I ran nothing again for this verdict.

## The locked checks, from the builder's logs
All green on 72e5caff but two: the eight S-032 files, s032-land ten times more, three of the four reruns, and the S-027, S-030 and S-031 files. Two tests in those files are skipped, each with its reason written in the test. The two reds:

| Check | Cause | Judgement |
| --- | --- | --- |
| s027-jumps, the Close button | S-032 puts two hidden panels before the step's card. The old line tapped the first Close, hidden or not. | Corrected as L-0203 allows. The new line still fails if the card or its Close can't be seen. Green five of five on both versions. |
| s027-refuse on a list with a head, "read twice" | The test holds a call past the desk's own 30 seconds, then counts the retry. | A race in the test that main has too. It is not a fault in S-032. |

**_red-runs.md agrees with the logs.** I worked q.log out again:
- In all six red runs, three on each version, the second request starts before the page has taken the whole list.
- From the list's arrival to that moment is a median of 0.43 desk seconds on both versions.
- **I was wrong on one point:** I had supposed that drawing the head makes the list land later. These runs don't show it.
- Without the log it was red 2 of 5 on this build and 0 of 5 on main. The file rightly says the counts are too few to compare.

**L-0203 fits what was done.** It names the file, the line and the README, and its condition was met before the change. It reads "I do accept" as a yes to two questions, and the pull request says so, so the owner can correct that.

## The pull request's text
It opens with "What this means for you", names all four misses first, and tells the owner that a PASS accepts them. Its figures match the logs and the ledger. The three "exit" flags are false, as it says: the check finds "xit(" inside "exit(".

## Small points, none blocking
- **docs/handover/P-005/ready-made-lists.md, the Model-Lab line,** still says the owner's answer is "not given yet". L-0203 gives it. Correct it in the next change.
- **L-0203 sets aside Model-Lab's limit only.** Service-Desk's three misses, until its one-line change is in, rest on the owner's PASS alone. Put that in the ledger after the verdict.
- **s027-refuse can go red again by chance.** Until it is mended, a red "read twice" there should be checked against _red-runs.md, not just run again.
- **A record's card:** if its texts have failed three times and the phone then goes offline, it keeps "can't read this file right now". True, but it doesn't name the connection.

## Not checked
- Anything on an iPhone, and how it looks, which is the design reviewer's.
- First rows on a weak signal without a head, on the finished code. The text says that its 8.5 seconds is the version live now.
- The builder's browser runs, which I read in the logs and did not repeat.

## Open question
For the owner: do you accept the four missed limits for this merge?

I changed nothing.



---

## Added by the reviewer after the last timing (68a654fb)

**Yes, my PASS covers it, and I found nothing untrue in the text.**

- **The timing:** 16.5 is the middle of your five (15.6, 16.3, 16.5, 17.1, 18.4). Rows at 1.9 and the whole list at 3.6 are inside their limits too. The one opening at 4.1 doesn't matter, as AC1 goes by the middle of five. last.log is gone, so this rests on the figures you sent, not on a log I read. Please keep them in a filed note under reviews/.
- **"Service-Desk inside every limit … with its newest steps sent first"** may stay ticked. With the weak-signal runs in ab.log, all its AC1 limits are met on 72e5caff with a head. The three misses hold only until the one-line change is in, as the text says.
- **The 90 seconds:** the sentence is true, and it is within AC6 and L-0198.
  - AC6 counts from when "the head was drawn", and has the next newest set tried after a refusal. L-0198 says that set's head may still be drawn.
  - So several refusals in a row can keep heads up for longer than 90 seconds in all. But no list's unchecked rows stay longer than that, each list's head is drawn only once, and rows of a refused list go at once.
  - Once any head has stood its full 90 seconds, none is drawn again in that opening (src/lib/readyset.js:171, :218 and :234).

You can put this in place of my verdict's "one figure is still to come": it came, 16.5 of 20, inside the limit. The rest of the verdict stands, including the open question to the owner on the four missed limits.

I ran nothing heavy, and nothing of mine is running.

