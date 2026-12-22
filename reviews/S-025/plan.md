Verdict: PASS
Outcome: Draft 5 answers round 4's blocking finding and its three notes, and I found no new fault where a correct build fails a locked check, a wrong build passes, or a meaning lacks the owner's approval.

Scope note: I have no shell, so I couldn't diff draft 4 against draft 5. Item 3 is checked against the draft's change note (S-025.md:9) and round 4's quotes, not line by line.

## Brief items

**1. Round 4's B1 is answered.**
- **The fix:** AC4's `ahead` bullet (S-025.md:68) now says the commit list "once a first open's reads are pinned, is read to its end at that first pinned head, whether its first page is asked before or after a compare", and each `ahead` compare's commits are joined to it. "Only the other reads begun after the compare, not the commit list, are made at the new head." That is round 4's fix, word for word in substance.
- **Floor case (two moves):**
  - Every commit-list page asks `sha=e88db7f8…`, whatever the order of calls.
  - The two compares stay e88db7f8...ede68a51 and ede68a51...131984fa, by the in-turn rule.
  - Each `ahead` compare means its start is an ancestor of its end. So rev-list e88db7f8 joined with both compares' commits is exactly `git rev-list 131984fa`, as the case asserts.
- **Second case (one move):** the same reasoning gives one compare and the list `git rev-list ede68a51`.
- **The build round 4 used as its example:** its first page call comes after minute 10, it compares first, and then it starts the list. It now asks `sha=e88db7f8…` and passes.
- **Adding commits read at a mixed set of heads:** they still match a first open's at 131984fa, by the Fact on the locked ranges (S-025.md:223).
- **Proof at locking:** the Check author must show both cases hold for any call order before locking, or stop back to the Definer (S-025.md:150, last sentence). The two orders round 4 raised are named: the page's first call before or after minute 10, and the compare before or after the list's first page.

**2. N1, N2 and N3 are answered and break nothing.**
- **N1:** answered.
  - Words, "A file's adding commit" (S-025.md:15), now gives the exception: the kept one wins.
  - Open question 6 (S-025.md:265) puts it to the owner in plain words.
  - The owner's freeze card, as quoted in my context, lists it as (6): "a device keeps a file's existing date; rarely, a new device could date it differently."
- **N2:** answered.
  - 818df643 is in the range check (S-025.md:151).
  - The Fact gives 2,794 files with 0 differing (S-025.md:223).
  - The 300-file case now asserts the adding commits are a first open's at 131984fa (S-025.md:154), and that is consistent with the Fact.
- **N3:** answered. "Each is compared with the one before it, in the order found" now sits in the general update bullet (S-025.md:60), so it covers later opens. No locked case changes because of it. The A, B, A edge case I accepted in round 4 is unchanged.

**3. Nothing else changed.** Every change I can see traces to round 4:
- the `ahead` bullet's clause;
- the proof-at-locking sentence and "or after either compare" in the case;
- the exception in Words;
- open question 6;
- N3's sentence in AC4;
- 818df643 in the range check and the Facts;
- the 300-file case's assertion on adding commits;
- the draft 5 change note.

I can't rule out other edits without a diff.

## Non-blocking findings

**N1. "First pinned head" is defined only for a first open (AC4 `ahead` bullet, S-025.md:68). Route: Definer, optional, at the next revision.**
- The clause names "a first open's" reads. But the "not the commit list" sentence that follows applies to a rewritten main's re-read too, where the list is pinned to the head at which the rewrite was found.
- The intended meaning, the list kept at whatever head the reads were pinned to, is clear enough. No locked case moves the head during a rewrite re-read.

**N2. The change note says "There is no fifth plan review" (S-025.md:9), yet this round 5 record exists for the freeze gate. Route: Definer or Orchestrator, a wording fix at freeze.**
- The change note could say that a review limited to draft 5's changes was held for the freeze gate (check_freeze), so the record and the spec agree.

## Files read
- /tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-025-critic-5.md
- /home/user/Service-Desk/reviews/S-025/_plan-review-round4-critic.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-025.md
