Verdict: FAIL

Outcome: S-026 carries out the owner's ruling faithfully and quotes S-025 correctly, but it repeats the fault it was written to fix. Its rule protects only part of what the desk still has to read. The "reserve" is defined as a blob for each record and a history for each path, counted from the tree. The desk's first read also makes other counted requests, and the build makes them after its required reads: J24's commit reads, deployments and their statuses, the pulls read (J12), the extras, and the optional records. So a desk built to S-026 can let the page read down to 500 plus a reserve that is too small. Its own remaining reads then take the key below 500, and S-025's locked floor case (`floorAll`) fails it. S-026 says that check "now follows from AC1 for any order AC1 allows". It does not. The stand-in proof cannot show this, because it models the desk's own read as a fixed count of plain reads, which makes its reserve exact. Route: Definer (plan round 2). If the fix changes S-025's floor-case wording rather than widening the reserve, it goes to the owner, by S-026's own stop rule.

## Findings, by brief item

### 1. Only the owner's rule, and correct quotes: mostly yes
- Every S-025 quote checks out word for word in specs/S-025.md: :67 (AC4, "whatever share of a cycle's calls the desk's own reads take first (AC7)"), :95 (AC7's four phrases), :96, :149, :190, :204, :237, :248, :250.
- **N1 (non-blocking). The raised floor is more than an order rule.** It changes AC7's figure from 500 to 500 plus the reserve. It also makes the page wait in cycles where the desk's reads are under way but none is due. That serves the owner's stated aim ("Needs you is never starved by the timeline"), and it only ever makes the page wait, never the desk. But the owner was offered "a one-clause spec change". Under the answer record, a PASS freezes the spec without the owner seeing it again. Route: Chief of Staff. The freeze record should say in plain words that the page now waits at 500 plus what the desk's own reads still need.

### 2. The Definer's reading: partly refuted (blocking, root of B1)
- **The rule matches the owner's words.** A per-cycle-only rule would leave starvation possible wherever the desk's reads are under way but its own rule spaces them out (retries, backoffs). The reserve closes that gap, and I do not count it as a widening (see N1).
- **B1. The desk cannot know the reserve, and the reserve as defined is too small.**
  - The definition lists only blobs and histories. The tree shows neither the cost of the desk's non-record reads nor a history's page count.
  - Line numbers below are at 225de94f; I read the worktree copy, which may have moved past it.
  - In the build, `missing()` (scheduler.js:1173) gives only the required blobs and histories, and those go first (1602-1614).
  - The rest of the desk's own first read rides the second loop (1618-1672): pulls, extras, deployments and their statuses, J24's first commit reads (1637-1639) and the optional records (1644-1645). All of it is made after the required reads, and all of it is counted on a first read against the fake.
  - So in the floor case, a page-first order (allowed above the raised floor: the page reads about 37 from 2,000) stops at 500 + R. The desk then spends R plus those other reads and ends below 500. `s025-lib.mjs`:135-136, under `floorAll` (`s025-reads.test.mjs`:117), fails it.
  - Known limits says "S-025's 500 floor covers" a reserve counted short. That holds for refusals only. The locked floor case forbids the desk's own reads below 500 at all, so the spec contradicts its own Checks bullet 2.
- **Testability.** On S-025's fake it is testable for the stand-in only, because `deskLeft` (s025-standin.mjs:39, :198) is an exact reserve. The proof will pass while a real desk built to the spec fails.
- **AC1's headline goes further than its rule delivers.** It says "never take its remaining below 500, because of the page's reads". Take the locked push-during-first-open case: key at 2,000, head moved at minute 10. Desk reads that come due at that move (the new tree, changed records) were not in the reserve when the page spent down to it. The desk then goes below 500 by that amount, partly because of the page's earlier reads. This does not fail the push-during case's lock: `s025-reads.test.mjs`:136 runs without `floorAll`, and nothing is refused. But AC1 claims it.
- **Fix, for the Definer.** One of:
  - (a) Make the reserve every counted request the desk's own reads under way still have to make, of every kind, with a stated margin for what the desk cannot count (multi-page histories, retries, reads that come due after a head move), and have the stand-in model the desk's reads outside the reserve.
  - (b) Narrow S-025's floor case from "no read, the desk's own included, below 500" to "no desk read refused". That changes S-025 item 2 beyond the words AC1 names, so it goes to the owner.

### 3. Can S-025's checks now prove both cases for every order S-026 allows?
- **Floor case: no.** The page-first-above-the-raised-floor order breaks `floorAll` for any desk whose own reads include counted requests outside the reserve, as the build's do (B1). Desk-first orders pass, as the README already reports for the `deskFirst` runs.
- **Refusals: answered.** Under AC1 the desk never spends past what is left above 500, so nothing reaches 0 before the reset, in either case. The old round's B2 (refused desk reads counted as done) no longer matters.
- **AC7's up to 30 a call, and the old B3: answered.** Before minute 10 the key stays at about 500 or more, so the minute-10 poll has room at any call size up to 30.
- **N2 (non-blocking).** AC1 is written per request ("the page's next request"), but the build sizes a call's page part before sending it (`pageDue(st, left)`, scheduler.js:1631). A call of up to 30 sized from the last remaining GitHub reported could overshoot the raised floor by up to 29. The rule should say the page's part of a call is sized to the room above the raised floor. AC1 also says the desk's reads "take the cycle's calls first", which is unclear where one call carries both kinds, as the build's optional loop does. Route: Definer.

### 4. Facts and evidence
- **Checked and correct:**
  - README.md:113;
  - `s025-reads.test.mjs`:117 (`runChecks(run, { floorAll: true })`);
  - `s025-lib.mjs`:134-136;
  - `s025-standin.mjs`:215 (`const deskTurn = o.deskFirst ? deskLeft > 0 : …`);
  - scheduler.js 1600-1631, 1697, 1711, 1252 (by grep and by reading; the line numbers match at the worktree's current head);
  - the S-025 lines above.
- **N3 (non-blocking).** The Fact "The built desk already makes its own required reads before the page's" is literally true, but it suggests the build already follows AC1. It does not. In each call of the second loop, `pageDue` takes room (1631) before the desk's own J24 commit reads and optional records (1637-1645). The Builder must reorder those under the raised floor. Route: Definer, to state it in the Facts or Risks, so the Builder's brief carries it.
- **N4 (minor).** The Fact citing reviews/S-025/_critic-checks-round1.md "section 3, B1" for "In 20 of its 40 runs the stand-in's own desk reads hit the rate limit and are refused" points to the wrong place. That sentence is in the Outcome paragraph (line 3), not in B1. Route: Definer.
- **Header.** `milestones: M7` follows the template, and every template section is present.

## Files read
- /tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-026-critic.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-def26/specs/S-026.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-def26/specs/S-025.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-def26/specs/_TEMPLATE.md
- /tmp/claude-0/s/314175813734/scratchpad/rec-floor.md (read in place of the owner's answer at 394a3220)
- /tmp/claude-0/s/314175813734/scratchpad/pending/reviews/S-025/_critic-checks-round1.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-025/s025-standin.mjs (whole); s025-lib.mjs:100-169; s025-reads.test.mjs:95-154; README.md:100-124 (worktree at 7f036c7f)
- /tmp/claude-0/s/314175813734/scratchpad/wt-builder10/src/lib/scheduler.js:1235-1264 and 1595-1729, plus greps (the worktree, which may be past 225de94f)

Not read: the Definer's return (excluded by the brief), and s025-order.test.mjs (taken from the README's account and the earlier Critic's). Nothing was run: no shell, no `git show`.

## Lines to quote whole in the record
- `Verdict: FAIL`
- S-026, Words: "**The desk's reserve** is the counted requests the desk's own reads under way still have to make: a blob for each record those reads need and do not hold, and a history for each path they read one for and have not read."
- S-026, The checks: "The floor case's rule that no read, the desk's own included, takes the remaining below 500, and that no read is refused, stands (S-025 item 2, the floor case, S-025:149), and now follows from AC1 for any order AC1 allows."
- S-026, Known limits: "a desk read whose cost the tree does not show (a history longer than one page, a retried read) can make it short by a few requests, which S-025's 500 floor covers"
- `s025-lib.mjs`:135-136: `const mine = floorAll || x.for === 'page';` and the line after it, which fails any such counted read that takes the remaining below `FLOOR`.
- scheduler.js:1625, as read in the worktree (the line may have moved since 225de94f): "Then the page's reads (S-020 piece 10), in what is left." (the desk's J24 commit reads and optional records are sized after `pageDue` at :1631-1645)
