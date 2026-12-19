Verdict: PASS
Outcome: S-025's locked checks can be locked. A Builder's desk that keeps S-025's plain 500 floor now fails the floor case, the push-during-first-open case and the grown case. The proof shows that the stand-in as built passes the new bound and a plain-500 desk fails it. The wording fix, S25-2, S25-3 and N3 are done as the brief ruled. No earlier runner's totals moved. The ruling on S25-9 keeps S-026's meaning and does not need the owner.

## In plain words
In round 2 a desk could skip the 100-request margin the owner paid for and still pass every case. That gap is closed. A new check reads the test GitHub's own log. It fails any call in which the page's reads take more than the hour's remaining, as last reported before that call, less 600. 600 is the lowest the raised floor can be. It cannot fail a desk built to S-026: the reserve always holds the margin, so the raised floor is never below 600.

The check author tried the new check against a stand-in desk that keeps the old 500 floor. That desk passes the old "nothing below 500, nothing refused" rule but fails the new bound, at minute 12, in both the floor case and the push case. The proper stand-in passes both. So do all 72 any-order runs and their baselines, and both margin runs.

One thing the check cannot see: whether the desk counts the reads it still owes into its reserve, or only the margin. The README says so, and says that the proof and the reviewers carry that part.

## The ruling under L-0070 (S25-9): it keeps S-026's meaning, so it does not go to the owner
- **The words support it.** S-026 AC1 sizes the page's part "before each call", as "at most the room above the raised floor, that is the remaining less the raised floor …". Its Words define the remaining only as what GitHub "has reported … for the current hour", and "after a reset it is the new hour's first report". When nothing has been reported, the room cannot be shown to cover even one request. AC1 then says "the call carries no page's part".
- **Any other reading breaks AC1.** Guessing a fresh 5,000 would break AC1's promise whenever the key is already low.
- **The stand-in already follows it.** At s025-standin.mjs:194, `room()` is `-Infinity` while `rem == null`. So the proof never relied on a looser reading.
- **The cost is small.** At most the page's runs at work wait for the next minute's poll call: one minute of At work now on an open. No screen, word or room the owner approved changes. No locked case times At work now at minute 0; AC8 checks only the last view.
- **It also covers the reset.** raisedFloorErrors reads each call against the latest hour that has reported before the call. A call made after a reset but before the new hour has reported is held to the old hour's lowest figure. That is the same reading, and it is consistent.

## Findings, by brief item

### 1. F1 is answered
- **The bound is in every case the brief names** (s025-lib.mjs:155-183):
  - floor case: s025-reads.test.mjs:138-139, with `floorAll`
  - push during a first open, and its baseline: :158-159, both now with `floorAll` and the bound
  - grown case: :308-309
  - every proof run and baseline: s025-order.test.mjs:80-81
  - margin runs: :148
- **A plain-500 desk fails it** (order.txt:82-85):
  - floor case: `floorAll` passes but the bound fails at call 115, minute 12: 25 page requests against 617 reported (bound 17). Lowest remaining 500.
  - push case: fails the same way, 612 reported (bound 12).
  - the stand-in as built: passes both checks, lowest remaining 600.
  - The test at s025-order.test.mjs:170-190 fails if the plain-500 desk fails `floorAll`, so the bound is the check that catches it.
- **The fake's log fields are read soundly** (s025-github.mjs:183-184, 390, 415-442, 448):
  - `call_began` is the log's length when the call was marked.
  - `hour` is counted up in `rollHour` before the entry is recorded.
  - 304 and failed answers carry `remaining`. GraphQL answers carry none, so they are ignored as reports but their page requests still count against the bound, which is the cautious way.
- **Overlapping calls do not break it.** The fake keeps one current call, so overlapping calls merge into the call marked last. Requests from the earlier call that are sent after that mark are then judged against a lower or equal figure, which only makes the bound stricter. A desk built to AC1 still passes, because AC1 subtracts the page parts already in flight.
- **Minor, no route needed:** the README (S25-9) should say a desk should mark each call when it sizes it, not later. If a counted answer to a margin-type request (a poll part with an ETag that answers 200) arrives between the sizing and the mark, it could fail a correct desk by that many requests. This cannot happen on the fake, where those parts answer 304.

### 2. Wording, S25-2, S25-3 and N3: done
- **Wording:** README:112-114 and s025-order.test.mjs:12-15 now describe both branches, which match s025-standin.mjs:414-425.
- **S25-2:** README:150, a hand check named in the reviewers' briefs.
- **S25-3:** README:108 and :151, the two cases not written and held for the Definer.
- **N3:** s025-github.mjs:227-233 and :321, now tested at s025-github.test.mjs:72-76. Test 536 passes.

### 3. What the bound cannot see: named
README:97 and S25-9 (:157) say the bound does not hold the reserve's priced part, and that the proof and the reviewers carry it. In the proof, the reserve is counted from what the stand-in holds and never handed in, and the margin runs end at exactly 500 (101 requests beyond the margin give 499).

Route: Chief of Staff. Put this line into the Reviewer's brief for the Builder's piece: a desk whose reserve is the margin alone passes every locked case on the fake.

### 4. Locked files and earlier runners: pass, as far as I could check without a shell
- The S-020, S-023 and S-024 runners give the same totals before and after: 518/234/205, 525/247/198 and 533/255/198 (tests/pass/fail).
- S-025 went from 574 to 575 tests (267 to 268 passing), the one new test being the bound test.
- S-025's only failures are the "does not exist yet" cases (for example test 562) and the E3 test (542).
- I could not diff against dfc02d51. The Orchestrator's `surface_guard` run must confirm that nothing under S-018 to S-024 changed.

## Not blocking. Route: Chief of Staff, into the Builder's and Reviewer's briefs
- **A risk for the Builder in the older test environments.** The fakes of S-018 to S-024 never send `x-ratelimit-*` headers (only S-025's files contain them). If the Builder reads S25-9 as "no page request until a remaining is reported" with no exception, then in those runs the page's reads, the runs at work among them, are never sent. Any locked S-020 to S-024 test that needs them would turn red. The Builder must keep S-025's rule (nothing before the hour's first report) without starving reads where no report ever comes. The Reviewer should confirm that the S-020 to S-024 totals do not move.

## Self-implication flag (D-050)
The bound and its wording for concurrent calls ("the lowest remaining reported on answers that arrived before the call began") were my own proposal in round 2 (F1). S25-9, the failure of a call made before any report, follows from that proposal. So this check judges a rule I wrote. The round 2 flag on my S-026 plan review (reviews/S-026/plan.md) still stands for F1's origin.

## Lines to quote whole
- s025-lib.mjs:179: `else if (c.page > r.low - RAISED_FLOOR_LEAST) e.push(...)` (RAISED_FLOOR_LEAST = FLOOR + 100, :155)
- s025-reads.test.mjs:158: `const errs = [...runChecks(run, { floorAll: true }), ...runChecks(base, { floorAll: true }).map((x) => `baseline: ${x}`)];`

## Files read
- /tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-025-critic-checks-3.md
- /tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-025-check-author-3.md
- /tmp/claude-0/s/314175813734/scratchpad/pending/reviews/S-025/_critic-checks-round2.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/specs/S-026.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/tests/acceptance/S-025/README.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/tests/acceptance/S-025/s025-lib.mjs (lines 100-210)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/tests/acceptance/S-025/s025-github.mjs (lines 160-451)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/tests/acceptance/S-025/s025-order.test.mjs
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/tests/acceptance/S-025/s025-reads.test.mjs (lines 128-167 and 300-322)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/tests/acceptance/S-025/s025-standin.mjs (lines 190-197 and 400-430, plus searches)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/tests/acceptance/S-025/s025-github.test.mjs (by search)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/tests/ (searched for `x-ratelimit-remaining`)
- /tmp/claude-0/s/314175813734/scratchpad/ca25c/order.txt
- /tmp/claude-0/s/314175813734/scratchpad/ca25c/before/*.tap and /tmp/claude-0/s/314175813734/scratchpad/ca25c/after/*.tap (totals, S-025's own test lines, and test 562's failure)

Not read: the Check author's return, which the brief excludes, and /tmp/claude-0/s/314175813734/scratchpad/ca25c/msg.txt, which looks like the writer's own summary. I also did not read s025-ranges.test.mjs, s025-git.mjs, s025-cases.mjs, s025-page.test.mjs or run.cjs this round.
