Verdict: FAIL
Outcome: Draft 3 fixes all three round 2 blocking findings and all five others. It fails on one narrow point that a one-sentence fix would close: the new locked case for a push during a first open assumes the page has started reading before minute 10, and the spec doesn't require that, so a correct build could fail the case.

Scope note: I have no shell, so I couldn't run git or gh. I couldn't diff draft 2 against draft 3 either, so brief item 4 is checked against the draft's own change note and the round 2 findings, not line by line.

## Blocking finding

**B1. The push-during-first-open case depends on when the page's first read happens, and no criterion fixes that (AC4 "A head move while the page's reads are under way"; locked-check item 2 "A push during a first open"; brief item 2). Route: Definer, then the Check author.**
- AC4 pins "every read … to the head it began at", and makes the compare from "the head its reads began at". It says nothing about a first open in which the page has not begun any read when the head moves.
- AC7 lets the desk's own reads and the page's reads share a cycle's 6 calls ("the desk's own and the page's together"). The desk's own first read alone is about 153 calls over 22 minutes. So a build that gives its first cycles to the desk's own read is correct, and may make no page call before minute 10.
- Such a build would start its commit list at ede68a51 and make one compare (ede68a51...131984fa). The locked case asserts "Every commit-list page asks `sha=e88db7f8…`; the two compares are e88db7f8...ede68a51 and ede68a51...131984fa". The correct build fails it.
- The reverse gap: if the page has read nothing before a move, the "no request made again" assertion has nothing to test. A build that drops its reads on a head move then passes that part.
- In practice the risk is low. The Builder's scheduler at 225de94f interleaves the two (the Reviewer saw 75 page calls in the first 10 minutes). But the check is locked against the spec, not that build.
- Fix, one sentence in AC4: a first open's page reads are pinned to main's head when the page is first shown (the head at `page_shown_at`), whether or not any of them has begun. The case then holds for any call order. It also catches a dropping build at both moves through the `sha=` and compare assertions. Another fix: key each move to J2's log (the first move after the call in which the page's first commit-list page answered) rather than to minute 10.

## Not blocking

**N1. "Made again" and the ledger's history read are open to two readings (the same case). Route: Check author, and the Definer if it needs a word.**
- The second move's range holds fd1bc131, so a correct build makes a new history read of docs/LEDGER.md at the new head (AC4: "The ledger, when the compare names it, gets one history read").
- If the ledger's history was read before the move and is logged as `history`, the assertion "no … history … request made before a move is made again" could flag it.
- Fix: define "made again" as the same path at the same sha, and log the ledger's history and version reads under J2's `ledger` kind.

**N2. A kept adding commit and the oldest commit from the new head can differ in a rare case (AC4 "changed: … its adding commit stays as kept"; Words, "A file's adding commit"). Route: Definer to say which wins; Check author to check the named ranges.**
- By default, `git log <ref> -- <path>` follows only the parent a merge matches for that path. If a merge in the range takes a side branch's version of a file that already existed, the oldest commit from the new head can be the side branch's add, not the kept one.
- The case "Once read, the adding commits … are a first open's at 131984fa", and the push and rewritten-main cases, would then fail a correct build.
- Fix: the Check author checks with git on the clone that no record file's oldest commit differs between the start and end of each locked range (e88db7f8, ede68a51, b9a001ee to 131984fa). The Definer says in AC4 or Known limits which value the page shows when they differ.
- Self-implication flag (D-050): the "stays as kept" rule was in draft 2's AC4, which I checked in round 2 without raising this.

**N3. "Each move adds at most AC7's push figure" names no baseline. Route: Check author.**
- Measure it against a first open at e88db7f8 with no move, in the same harness and floor setup. Against that baseline the figure can be locked: a changed file already read costs 1 more; one not yet read costs nothing more.

**N4. The freeze list. Route: Chief of Staff (freeze card); Definer if the spec should list them.**
- The two design removals are named in the header, AC6 and AC13. E3, which must run before Build and whose third or fourth outcome stops the work, is named in Known limits, the stop rule and "Starts". Neither appears in "How S-020:553 reads" or in "Open questions for the owner". The freeze card must put both to the owner.
- The header reads S-023:59 by AC6 and AC10, but no reading names it. It is barely a narrowing: S-023 AC3 covers the due-entry records, which belong to the desk's own read. Still, a line beside reading 10 would make the list complete.

**N5. The capped-read scratch commits. Route: Check author.**
- The 12,000 script commits should touch no record file. Otherwise path histories and first-open costs change beyond what the case means to test.
- With no record file touched, the cost is about 120 more commit pages: within 4,500 and within 60 minutes.

## Brief items
1. **Round 2 findings:**
   - B1 fixed in substance: reads pinned to a sha, no restart, the compare from the head the reads began at, and a locked case. The case needs B1 above.
   - B2 fixed: the limit is now an order J2's log can check call by call, and the capped read uses it too.
   - B3 fixed: Facts section 6 reads 47 pages (48 requests), the same set and order as `git rev-list 131984fa` (4,680). Check item 4 now repeats this in Build, and the stop rule names a difference there.
   - N1 fixed: ℓ = 1 + v, with a locked range holding 70007a08 and fd1bc131.
   - N2 fixed: a fourth "anything else" outcome, and the fake built only from E3's result.
   - N3 fixed: "one and a half to two weeks" throughout AC7, reading 9, Risks and open question 3.
   - N4 fixed: 818df643 with `per_page=100` gave 300 files and a `Link` header to page 19.
   - N5 fixed: Words says the branches query is the page's read, counted once.
2. **The push-during-first-open case:**
   - The 60-minute bound is right. It matches AC7. After the reset the page has about 4,500 of room against about 2,700 needed, about 18 to 20 cycles, so roughly three times the margin.
   - The bound alone cannot catch a dropping build: such a build loses at most the reads made before each move and still ends in time. The same holds for the second case (move at minute 10 alone).
   - A dropping build is caught by the `sha=e88db7f8`, compare-pair and no-repeat assertions, but only when the page has begun before each move (B1).
   - Arithmetic: 35 and 28 commits each cost ⌈n/100⌉ = 1. The 28 match the Facts' `behind 0 28` for 131984fa...131984fa~5.
3. **AC2's order:** it changes nothing AC6 or earlier specs promise.
   - On a first open AC6 draws no row until every part is read. On a later open it keeps the kept list whole. So the order of the header reads changes nothing drawn.
   - AC12 applies only once every part is read.
   - S-020:553's "core reads made first and never cut" concerns the call's core reads, not the order of the page's parts. No line of S-020, S-022 or S-023 I read orders the plan before the records.
   - The assertion covers `page` reads only, so header blobs the desk's own read already holds are not affected.
4. **Nothing else changed:** every change I can see traces to a round 2 finding: AC4's head-move bullet, AC2's order, Facts section 6, check item 4, ℓ, E3's fourth outcome, the growth wording, the 818df643 line, the Words line on branches, and the stop rule's two new conditions. Without a diff I cannot rule out other edits.
5. **The freeze list:**
   - Covered: the passages of S-020:553 and open question 30 that are read narrowly or sized (readings 1 to 7 and 9); S-020:437 (reading 8, AC5); S-020:440 (reading 10); the first-open wait on a new device (open question 3, Risks); the growth (reading 9, AC7, open question 3, Risks); AC8 and AC12 (open questions 1 and 2).
   - Not on the owner's list: the two design removals and E3. The S-023:59 reading is not among the readings either (N4).

## Files read
- /home/user/Service-Desk/docs/briefs/P-005-S-025-critic-3.md
- /home/user/Service-Desk/docs/briefs/P-005-S-025-critic.md
- /home/user/Service-Desk/docs/briefs/P-005-S-025-critic-2.md
- /home/user/Service-Desk/reviews/S-025/_plan-review-round1-critic.md
- /home/user/Service-Desk/reviews/S-025/_plan-review-round2-critic.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-025.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/_S-025-github-checks.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/experiments/P-005-E3.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-020.md (:436-448, :548-561)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-023.md (:57-64)
- I also searched specs/ for any rule that reads the plan before the records, and found none.
