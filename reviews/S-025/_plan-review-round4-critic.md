Verdict: FAIL
Outcome: Draft 4 fixes round 3's blocking finding where reads begin, but it still fails on a nearby gap: AC4 also says every read begun after an `ahead` compare is made at the new head, so a correct build that starts the commit list after minute 10 would fail the locked case's "every commit-list page asks `sha=e88db7f8…`".

Scope note: I have no shell, so I couldn't run git or gh, and I couldn't diff draft 3 against draft 4. Item 4 below is checked against the draft's change note and round 3's quotes, not line by line.

## Blocking finding

**B1. After a compare, the commit list may be read at the new head, and the locked case forbids that (AC4 "A head move while the page's reads are under way", the `ahead` bullet; check item 2 "A push during a first open" and its second case). Route: Definer, then the Check author. Self-implication flag (D-050): this finding implicates my round 3 check.**
- The new sentence pins a first open's reads to the head at `page_shown_at`, "whether or not any of the page's reads has begun". But the `ahead` bullet goes on: "Every read begun after it is made at the new head (the reads are pinned to it from then)".
- Round 3 found that a correct build may make no page call before minute 10 (AC7 lets the desk's own read take a cycle's calls first). AC2's order holds back only blob, history and ledger reads, so the compare can be that build's first page read.
- **Example:** at its first page call after minute 10, such a build compares e88db7f8...ede68a51 and gets `ahead`. The commit list then counts as a read begun after the compare, so the `ahead` bullet puts it at ede68a51. Its pages ask `sha=ede68a51…`.
- That build is correct by AC4's text, its total stays within AC7, and the commits it holds are the same in the end. But it fails the case's "Every commit-list page asks `sha=e88db7f8…`". It fails the second case (the head moved at minute 10 alone) the same way.
- "Beside the pinned list read to its end" doesn't settle it, because by then the list is pinned to the new head ("pinned to it from then").
- So the case still does not hold "for any order of the desk's own and the page's calls", as it claims. Round 3's B1 is fixed only for builds that begin the commit list before the first move.
- My round 3 check said the one-sentence fix would make the case hold for any call order. It missed the "begun after" sentence.
- **Fix (one clause in AC4):** the commit list, once a first open's reads are pinned, is read to its end at that first pinned head, whether begun before or after a compare. An `ahead` compare's commits join it, and only the other reads begun after the compare move to the new head.
- **Other fix (case side):** every commit-list page asks one sha, the pinned head or the head of the last `ahead` compare made before the list's first page. The list joined with the compares' commits must be `git rev-list 131984fa`'s.

## Not blocking

**N1. "The kept one wins" is not in Words and not on the freeze list (Words, "A file's adding commit"; AC4; Known limits). Route: Definer for a clause in Words; Chief of Staff for the freeze card.**
- Words still defines the adding commit as "the oldest commit in GitHub's history of that path from main's head". AC4 now shows the kept one when the two differ, and Known limits says two devices can then date a file differently.
- That choice decides what S-020 J1's "adding commit" means in a rare case, and it touches V9. Round 3 accepted it being named in Known limits, so it doesn't block. Still, the freeze card should state it in plain words, and Words should note the exception.

**N2. The 300-file push case's range isn't among the ranges checked for adding commits (check item 2, "Adding commits across the locked ranges"). Route: Check author.**
- Its start is not named, and neither the Fact nor the pre-lock check covers it.
- No harm today: the "A push" case asserts no adding commits. Name its start, or say that case asserts none.

**N3. The in-turn rule is limited to first opens (AC4). Route: Definer, optional.**
- It sits only in the bullet on a head move during a first open or a rewritten main's re-read. A later open whose page reads are waiting at the floor can also find several heads before its compare, and nothing says what it does. No locked case reaches it.

## Brief items
1. **Round 3 findings:**
   - **B1:** fixed in substance. A first open's reads are pinned to the head at `page_shown_at`, or the first head the poll reads after it. The case now says it holds for any call order. The new gap is B1 above.
   - **N1:** fixed. "Made again" means the same path, blob or commit-list page at the same sha, and the ledger's reads are J2's `ledger` kind.
   - **N2:** fixed. The kept commit wins (AC4, Known limits), and the Check author checks with git before locking (item 2).
   - **N3:** fixed. The baseline is a first open at e88db7f8 with no move, with the same harness, key, floor and reset.
   - **N4:** fixed. Open questions 4 (the two removals) and 5 (E3 before Build) are added, and reading 11 covers S-023:59.
   - **N5:** fixed. The 12,000 scratch commits touch no record file.
2. **Several new heads compared in turn:**
   - **It holds.** It is what keeps the floor case's two compares (e88db7f8...ede68a51 and ede68a51...131984fa) whether the page's compare or the poll comes first in the first cycle after the reset. The page's reads are held at the floor from about minute 10 until then, while the poll goes on. Without the rule, a build would make one compare, e88db7f8...131984fa, and fail the case. The fake never refuses at 0 remaining, so the poll keeps seeing ede68a51.
   - **Its cost** is at most the sum of each move's push figure, which is how the case measures it. One merged compare would cost less but fail the case.
   - **One edge case:** if main goes A, B, then back to A, the second compare answers `behind` and is taken as a rewrite, about 1,150 requests where one compare would say `identical`. It is rare and is read, never guessed. Acceptable.
   - It breaks nothing else I can find. (B1 is not caused by this rule.)
3. **The new Fact:**
   - It supports the case. Files read at e88db7f8 are covered by e88db7f8 against 131984fa. Files added in the first range and read at ede68a51 are covered by ede68a51 against 131984fa. The b9a001ee push case is covered by b9a001ee against 131984fa. So "the kept one wins" and "a first open's at 131984fa" give the same answer in every locked range.
   - The extra pair in check item 2 (e88db7f8 against ede68a51) is not needed for the end state, and does no harm.
   - It cannot test the rule itself, which Known limits says.
4. **Nothing else changed:**
   - Every change I can see traces to round 3: the pin sentence, the in-turn rule, "made again", the `ledger` kind, the baseline, the record-file limit on the scratch commits, the Fact, the range check, reading 11, open questions 4 and 5, Known limits, and the AC4 sentence on the kept commit.
   - experiments/P-005-E3.md reads as before. I can't rule out other edits without a diff.
5. **The freeze list:**
   - Readings 1 to 11 and open questions 1 to 5 now cover everything round 3 named.
   - The one meaning still not on it is N1 (the kept commit wins); I don't block on it.

## Files read
- /home/user/Service-Desk/docs/briefs/P-005-S-025-critic-4.md
- /home/user/Service-Desk/reviews/S-025/_plan-review-round3-critic.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-025.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/experiments/P-005-E3.md
