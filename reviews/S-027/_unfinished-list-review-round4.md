Verdict: PASS
Outcome: At a6a310c8 a gave-up list, once drawn, stays while the connection comes and goes, until the set takes its place. I found no case where that outlives its reason, and the set is still asked for.

This covers a6a310c8 and pull request #615's text. The verdict that goes on the pull request waits for the locked results and GitHub's run.

## Can the latch outlive its reason?

| Case | What happens | How I know |
|---|---|---|
| A read never finished | Never drawn, on or off line; the set takes over | Ran it |
| No set for good | The list stays; the set is still asked for | Ran it |
| Leaving for another project and coming back | The latch stays, and coming back asks for the set again. That is right: it is the same list | By reading |
| A withdrawal | The set's arrival clears the latch. If the set is then withdrawn, its rows go, and the phone's own list comes back after up to 30 seconds, or at once offline | By reading; my trial never reached the withdrawal |
| The phone's own read ends whole, or a set is in place | The latch no longer counts | By reading |

**It can't keep the set from being asked for.** The code that decides whether to ask doesn't look at the latch. In both runs where a set was there, both parts were asked for and drawn.

## Can wait
- The latch is set where the page's state is read, not where it is drawn. It does no harm today, but a later caller could set it without drawing anything.

## #615's text, at e5937a76
- **It is right and ready.** The opening is plain and my required sentences are in, some reworded with the same meaning. The offline sentence matches your correction ("Can't read" at Now). I take that wording from you and did not check it on a page.
- **The branch holds what it should:** a6a310c8, plus records only (ledger, digest, the owner's words and the reviews). Its three merges carry no change of their own.
- **One sentence in the ledger goes too far.** L-0158 says L-0157's cause "is confirmed on the owner's phone". The private tab shows only that something the phone kept was the cause. The pull request rightly says it is proved only when the phone shows Service-Desk whole. Please make L-0158 say "a kept list was the cause; which kind is not proved". It need not hold the merge.

## What I ran
- `s027-unfinished` 16 of 16 and `s027-pulls` 7 of 7, one at a time and at low priority. The first holds the Builder's test of the reader's place through five drops and returns.
- Four short trials of my own.

## Not checked
- The locked files, GitHub's run, any browser or iPhone.

## f9825cc3, the "Waiting since" mend: not judged yet
I stopped it for this. Two things so far:
- It merges cleanly with 7a7aa3f6 and with main. **It conflicts with S-028 (febcf365)** in `scheduler.js`, its served copy and `timeline.js`.
- **For the Builder to look at now:** Service-Desk's `queue/` holds 64 cards, the oldest 57 pages back in main. If answered cards count as waiting, a first visit could read all of main. I have not confirmed that they do.

My copies for this review are deleted. Two copies for f9825cc3 are still in `/dev/shm` (rvW and rvW0), and nothing of mine is running. Nothing here came from memory.

**Open questions:** none. For #615 send me the locked results with their commit, and GitHub's run. I take up f9825cc3 when you send me back to it.

