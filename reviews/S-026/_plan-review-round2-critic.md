Verdict: FAIL

Outcome: Draft 2 fixes most of what round 1 found. The reserve now covers every kind of read the desk's blob calls make, including the reads an answer will bring. The page's share is sized call by call, the build's wrong order is stated, and the margin of 100 is called a chosen figure. Two gaps and one unasked-for change remain, each a short fix.

- **B1, blocking.** The reserve still leaves out the desk's own reads that ride its once-a-minute poll call: J22's owner checks, the jobs part and the tree read. The poll calls still to come before the hour's reset are left out too. AC1 says the desk's own parts of a call are "already in its reserve", and for these that is false. Every poll's counted requests come out of the margin, and the spec never says so.
- **B2, blocking.** Raising the floor narrows S-025 in places AC1 does not name: S-025:97 and reading 9 (S-025:127), the "about 175 record files" of growth that the owner accepted at S-025's freeze. That goes beyond the owner's answer, which offered "a one-clause spec change". By S-026's own stop rule, it goes back to the owner.
- **Non-blocking.** On the locked checks:
  - As specified, the margin may never be tested: in neither locked case does the page reach the raised floor while the desk's first read is under way.
  - The S-025:96 figure of "about 4,400" is optimistic.

Routes: Definer (plan round 3, the last of three) for B1, B2's wording and N5 to N7; Chief of Staff for B2's question to the owner.

## Findings, by brief item

### 1. B1 and N1 to N4: answered, apart from one gap in the reserve
- **Round 1's B1: mostly answered.** AC1's Words now list:
  - the required and optional blobs and histories;
  - the pulls read, the extras, J24's commits reads (first, waiting and retried), and the deployments and their statuses;
  - the verdict, waited and staged-judgment phases;
  - the reads a due read's answer will make due.

  Each is priced at the build's budget cost. Checked in the worktree: `missing` :1173, `pullsDue` :1089, `extrasDue` :897, `commitsDue` :939, `deploysDue` :604, `verdictPhase` :1511, `waitedPhase` :1554, `jobsPhase` :1581, and the costs at :17, :68, :70, :71 and :74. All match. The desk can compute the reserve when the rule needs it, because it counts again after each poll answer and each call answer, before it sizes the next call.
- **B1 (round 2, blocking). The poll call's own counted reads are not in the reserve.** `cycle()` builds the poll body with the jobs part (`jobsDue`, :1689-1691) and J22's owner checks for up to 3 heads (`ownerChecksDue`, :1433, :1693-1694), and the poll reads the tree when the head has moved. Each of these is a counted request when GitHub answers 200: a first read with no ETag, a change, or an owner check retried after `FILES_RETRY_MS`. None of them is in AC1's list of kinds ("The kinds are: …"), and the margin's three named uses do not include them. The reserve counts only reads that are "due and not yet answered", so a poll still to come before the reset is never in it.
  - What can happen: the page spends down to 500 + reserve + 100. Then every later poll, of every project, takes its counted reads out of the margin until the reset.
  - Why the checks miss it: the fake answers "empty pull requests, deployments and runs at work" (S-025:139), and polls with ETags get 304s, so no locked case shows it.
  - Which reads these are: the poll carries the runs the desk watches and J22's owner checks, the kind of reads the owner's question was about.
  - Fix: count, at their worst counted cost, the poll call's own parts for each project up to the hour's reset. Or name them in the margin's uses and have the stand-in model them. Also correct "The desk's own parts are already in its reserve".
- **N1:** answered in the spec. The plain words now say the page waits at 500 plus what the desk's own reads still need, plus 100. Whether the freeze record carries this is the Chief of Staff's to confirm.
- **N2:** answered (see item 3).
- **N3:** answered. The new Fact "The build does not yet follow AC1" names :1631, :1637-1639, :1644-1645 and :1658-1660. All match the worktree.
- **N4:** answered ("the Outcome paragraph").

### 2. The margin of 100: called a chosen figure, but the proof may not test it (N5, non-blocking)
- The draft says it plainly: "It is a stated figure, not a measure" (Words, "The margin"), and again in Known limits.
- **N5.** The stand-in is asked to "read up to the margin beyond what it counted". "Up to" is met by a stand-in that reads 4 beyond its count. Two further problems:
  - **Neither locked key puts the margin at stake.** At 2,000 the page reads nothing before the reset (S-026's own Fact: 2,000 − 1,463 − 100 − 500 = −63). After the reset, the desk's first read is done. At 5,000 the margin matters only if a page-first order reaches the raised floor in the middle of the read, which depends on how the stand-in runs.
  - **The proof never holds the desk's own reads to 500.** It holds every run to S-025's "Always" rules (no refusals, and the page's own reads above 500), not to `floorAll`. `floorAll` is set only in s025-reads.test.mjs:117, which runs the build and not the stand-in.
  - **The reserve over-counts.** It prices a desk history at 2 and a commits read at 3 pages, but S-025 reading 2 (S-025:116) says a history costs one counted request. The desk read about 454 histories (S-025:122), so the reserve can be hundreds too high. That surplus can hide the 100 uncounted reads.

  So the claim "the proof cannot pass with an exact reserve a real desk lacks" does not yet follow. Fix, for the Definer to require:
  - hold every any-order run to `floorAll`;
  - add at least one key at which a page-first order reaches the raised floor while the desk's first read is under way (about 3,000 remaining, for example);
  - after that point, have the stand-in read the full 100 beyond what it counted, with the reserve priced as the desk prices it.

### 3. Sizing each call (N2): holds for every order and for several projects, with one leak (N6, non-blocking)
- **What holds:**
  - The page's part of a call is limited to the room above the raised floor.
  - With several projects, the page's parts of calls not yet answered are subtracted.
  - The desk's own parts go first in a call that carries both kinds.
  - When the room is 0 or less, the call carries no page part.
  - If two calls are under way at once, any double count of the desk's own parts errs on the safe side.
  - The poll call's page part (the runs at work) falls under "Before each call".
- **N6.** The page's part is "counted at the cost the call's budget gives each request". A call may send 30 requests but budgets 25 (S-020:553). Any page request that makes more counted requests than its budgeted cost can carry a call below the raised floor: a compare with more than one page is costed as 1 in `batches` (:136), and a history's further page is another. Each call in flight can overshoot by up to about 5. That does not build up, because the next call is sized from the new remaining, and it stays within the margin. Even so, the sentence "So a call of up to 30 issued requests cannot take the remaining below the raised floor" is not exact. Fix: price the page's part at the counted requests it can make at most, or name this leak among the margin's uses. Route: Definer.

### 4. The narrowing of S-025:96: it changes a frozen spec beyond the owner's answer (B2, blocking)
- **It is a change of meaning.** S-025:96's "so the page never waits at the floor" followed from 5,000 − 4,500 = 500. With the raised floor it holds only while the first open's counted requests, plus the reserve's over-count at that moment, plus 100, stay within 4,500. The owner was offered "Under the floor, each cycle serves the desk's own reads before the page's … Costs a one-clause spec change, a Critic check and a refreeze". The option said nothing about raising the floor or reducing the room for growth. Under the answer record, a PASS would freeze this without the owner seeing it.
- **The narrowing is also incomplete.** S-026 says every other word of S-025 stands, but two lines no longer fit:
  - S-025:97 still says the first open "passes 4,500 counted requests at about 175 record files more … Past that, the page's reads wait at the floor".
  - Reading 9 (S-025:127) still says "with about 175 record files to spare", and the owner accepted that at S-025's freeze ("Open questions", 3).

  At about 2 requests a record file, 100 fewer requests means about 50 fewer files: about 125 instead of 175.
- **"About 4,400" is optimistic.** The reserve prices reads at their worst case, histories at 2 against a real cost of 1. So while the desk's reads are under way, the page waits earlier than 4,400 suggests. In the build's order (the desk's required reads first) most of that over-count is gone before the page reads heavily, so at 131984fa the estimate of about 4,150 still passes. In page-first orders the limit can fall to about 4,000 or below. S-026's AC1 line hints at this ("with what the reserve counts beyond what the desk then makes"), but the plain words and The checks say "about 4,400 … throughout".
- **What it means for the owner, plainly:**
  - Today, a new device's first open of Service-Desk still never waits for GitHub's hourly reset.
  - The room before it starts waiting shrinks from about 350 requests to about 250, and less while the desk is still reading. That is about 125 more record files instead of 175: at the recent 100 to 130 files a week, about one week to one and a quarter weeks of work on main instead of one and a half to two.
  - After that, a first open waits an extra hour at a time, as S-025 already says.
- **Route:** the Definer names S-025:97 and :127 among the narrowed words and corrects the 4,400 wording. The Chief of Staff puts the shrunk room for growth to the owner (S-026's stop rule: "any change to S-025 beyond the words AC1 names").

### 5. Anything new beyond the owner's rule
- **N7 (non-blocking).** In Words, "What the desk's own reads still have to make": "Where the desk holds no pull requests for a project whose pulls read is due (a device's first open), the page's reads make no request in a call until that read has answered." Three problems:
  - The trigger is "holds no pull requests", which also matches every project with no open pull requests each time its pulls read falls due: daily and on each head move (`pullsDue`, :1094-1096). It is not limited to a first open.
  - It applies whatever the remaining is, even at 5,000.
  - It is not a wait for the raised floor, so it falls outside AC1's "The wait is the floor's", while S-025 AC7 says "Nothing else makes them idle".

  In practice it costs a call, not a cycle. Fix: tie it to a project whose pulls read has never answered, or price the unknown answer and let the raised floor do the waiting. Route: Definer.
- The raised floor and the margin are the new things round 1 already accepted as serving the owner's aim (N1). Nothing else was added: no screen, word, component, runner or path outside the areas touched.

## Files read
- /tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-026-critic-2.md
- /tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-026-critic.md
- /tmp/claude-0/s/314175813734/scratchpad/pending/reviews/S-026/_plan-review-round1-critic.md
- /tmp/claude-0/s/314175813734/scratchpad/rec-floor.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-def26/specs/S-026.md (whole; its header says "Draft 2". I could not confirm the worktree is at d5929027, because I ran no shell or `git show`)
- /tmp/claude-0/s/314175813734/scratchpad/wt-def26/specs/S-025.md:94-158, plus a grep for poll, counted and the figures
- /tmp/claude-0/s/314175813734/scratchpad/wt-builder10/src/lib/scheduler.js:10-79, 604-626, 680-728, 1089-1111, 1173-1192, 1433-1455, 1595-1734, plus greps (in the worktree, which may have moved past 225de94f; every line the draft cites matched)
- /tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-025/s025-order.test.mjs (whole); greps of s025-lib.mjs, s025-reads.test.mjs, s025-standin.mjs, s025-cases.mjs and s025-github.mjs

Not read: the Definer's return (excluded by the brief).

## Lines to quote whole in the record
- `Verdict: FAIL`
- S-026 AC1, "A call that carries both kinds": "The desk's own parts are already in its reserve, so the remaining after the call is still at or above 500 plus what the desk's own reads then have still to make plus the margin, unless reads came due that the desk had not counted."
- S-026 The checks: "Its reserve is counted as AC1's Words say, from what the stand-in holds, not given to it exactly, so the proof cannot pass with an exact reserve a real desk lacks."
- S-026 AC1, narrowing of S-025:96: "it now follows only for a first open whose counted requests in all, with what the reserve counts beyond what the desk then makes, stay within 4,500 less the margin, 4,400."
- S-025:127 (not narrowed by S-026): "holds at Service-Desk's size at 131984fa, with about 175 record files to spare."
- S-026 Words: "Where the desk holds no pull requests for a project whose pulls read is due (a device's first open), the page's reads make no request in a call until that read has answered."
