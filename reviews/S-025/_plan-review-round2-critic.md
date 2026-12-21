Verdict: FAIL
Outcome: Draft 2 fixes all four round 1 blocking findings and all nine others, and its arithmetic holds; it still fails on three narrow points: a push during a long first open can stop that open from ever finishing, AC2's time limit for placing branches can't be written as a locked check, and the one GitHub list the new branch rule depends on was never checked against git.

Scope note: I have no shell, so I couldn't run `git show` or `gh`. I relied on the spec, the Facts file, E3 and my round 1 verdict.

## Blocking findings

**B1. A push during a device's first open may restart that open, so it may never finish (AC4, AC7 "the first open as a project grows", reading 9; brief item 3). Route: Definer, then the Check author.**
- AC4 says how a *kept* read catches up when main's head moves: one compare, then additions. It does not say what happens when the head moves while a first open is still reading.
- Facts line 217 records that the Builder's code at scheduler.js:686 "drops every page read when the head moves". Nothing in draft 2 tells the Builder to change that during a first open.
- The first-open length is now about 40 minutes, and past about 175 more record files it runs over an hour or more. Main moves many times a day while work is going on (327 commits in the week to 131984fa). If a moved head drops the reads, a first open that takes longer than the gap between pushes never ends. The page would say "Checking" for good, which is the B-R3-1 fault coming back.
- No locked check covers this. The first-open, floor and grown-project cases have no `head_moves`, and the push case starts from a kept store.
- Fix:
  - Pin every read in progress to the head it began at, and pin the commit list's pages to that sha, not to "main".
  - On a head move during a first open, bring the new head in by AC4's compare. Drop nothing already read unless the answer is not `ahead` or `identical`.
  - Add a locked case: a first open with a head move at minute 10, and again after the floor's reset, still reads every part within the stated bound.
- Self-implication flag (D-050): if draft 1 had the same gap, my round 1 check missed it.

**B2. AC2's limit for placing branches can't be locked as written (AC2 "Read order"; locked-check item 2 "Branches" and "A capped read"; brief items 2 and 5). Route: Definer.**
- AC2 states its limit as "every branch is placed in the first read cycle that ends with both lists read". That is always true, so it limits nothing.
- The check asks "by the end of the page's first read cycle", but nothing defines a page's first read cycle.
- AC7 lets the desk's own reads and the page's share a cycle's 6 calls ("the desk's own and the page's together"). Risks says the desk's own first read takes the first 22 minutes.
- In the cycle where the desk's own read finishes, the page may get only 1 or 2 calls, about 25 to 50 pages, short of 47. A correct build could then fail the locked check, or pass it only by luck of how the scheduler orders calls.
- AC2's sizes ("about 140 pages … up to about 14,000 commits", "about 29,000" in the second cycle) assume the page has all 6 calls.
- Fix: state the limit as an order that a log can check. For example: no record-file history or blob read for the page is made before the commit list and the branches pages are read to their end. Or define the page's first read cycle as the first cycle in which the page's reads hold all 6 calls. Then apply the same definition to "A capped read".

**B3. The commit list that now places every branch is the one GitHub behaviour not checked against git, and the check planned for Build tests the method draft 2 dropped (AC2, the definition "the commits main holds", Facts, checks item 4; brief items 2 and 4). Route: Definer, before the freeze.**
- Draft 2 places branches by `commits?sha=<main>` read to its end. Every Facts check of GitHub against git covers compares (230 heads, which AC2 no longer uses for branches) or path histories. None reads the commit list.
- The only support is indirect: the round 3 Reviewer counted 47 pages read, which fits 4,680 commits (all commits main holds) rather than the 1,074 on its first-parent line.
- Checks item 4's live check in Build compares "main with every branch head" against `merge-base --is-ancestor`. That still tests compare statuses, but not the list AC2 relies on, so a difference in that list would reach Build unseen.
- Fix:
  - Read the 47 pages with `gh` at 131984fa and compare them as a set with `git rev-list 131984fa` (4,680). Record the result in specs/_S-025-github-checks.md and the Facts.
  - Change item 4 to repeat that comparison in Build, alongside the path histories.
  - It costs about 47 requests.

## Not blocking (Definer unless named)

**N1. The push figure leaves out the ledger's history read and any extra versions.**
- `⌈n/100⌉ + t + 2k + m` counts the ledger once, as one of m.
- AC1 and S-022 tie each entry to the first version on the first-parent line. A push that brings several first-parent commits touching docs/LEDGER.md needs a read to find which ones did, plus one blob for each version.
- A locked case with n, k and m taken from `git diff --name-status` could then fail an honest build.
- Fix: count the ledger as 1 + (its first-parent versions in the range). Route: Definer, then the Check author.

**N2. E3's outcomes don't cover every result, and the fake assumes the answer.**
- No threshold covers an answer that names `graphql` while `graphql.used` doesn't move, or rounds that disagree with each other.
- Checks item 1 builds the fake on the first threshold's answer (`x-ratelimit-resource: graphql`) before E3 has run.
- Fix: add an "anything else goes to the Chief of Staff" outcome, and say the fake follows E3's result. Route: Definer, and the Check author.

**N3. The 175-file headroom is a little generous.**
- It leaves out the branches query repeated every 5 minutes during a 40-minute open, about 24 requests, which matters only if GraphQL counts in the REST hour. It also leaves out poll answers that are not 304.
- At 100 to 130 files a week, 175 files is about 1.3 to 1.8 weeks, not "about two weeks".
- Fix: say "one and a half to two weeks".

**N4. The 300-file cap was seen only without `per_page`.**
- The Facts show 300 files for 818df643 without `per_page`. With `per_page=100` they show only 244 files.
- AC4 asks with `per_page=100`. One more request at 818df643 would confirm the cap holds there.

**N5. AC7's later-open figure doesn't say whose read the branches query is.**
- It counts `⌈b/100⌉` branches pages for the page. J12's branches query is also part of the desk's own read "as built".
- Say whether it is the page's or the desk's own, so it isn't counted twice or missed.

## Brief items
1. **Round 1 findings:**
   - B1 fixed: AC4 treats only `ahead` and `identical` as an update; `diverged`, `behind` and 404 were seen live; three locked cases.
   - B2 fixed: 52 path histories, `rel="last"` on the 3 long files, every compare status and both size limits seen. The "Known limits" contradiction is gone. GraphQL is registered as E3. The new commit list is not covered (B3 here).
   - B3 fixed: growth costs, the size at which the hour is passed, the page's state across the reset, and a 600-file locked case are all stated. B1 here is the remaining gap.
   - B4 fixed: counted and issued requests are defined; 304s and GraphQL are placed; the later-open figure is 3 + ⌈b/100⌉ = 6; the push formula includes t and leaves out the branches.
   - N1: answered within the page's own reads, but not against the desk's own read (B2 here).
   - N2 to N9: fixed. N9 goes as far as a stand-in store allows; IndexedDB quota stays a stated known limit.
2. **The new branch choice:**
   - Cost: 1 request per 100 commits (47 pages), cheaper than 229 compares, and growing by about 3 requests a week.
   - Read order: stated.
   - AC2's limit: not lockable (B2), and the list itself is unverified (B3).
3. **Growth:**
   - Arithmetic checked: 4,500 − 4,150 = 350 spare, at 2 per file, gives 175 files. One extra read cycle per 75 files, so the request cap is reached first.
   - With B1 fixed, it is a slow first open that still ends: about one more hour for each further 4,500 requests (about 2,250 files), with the being-read state shown throughout and no Late banner. It does not become a lasting fault. The locked check at 131984fa stays green while live use grows, but the grown-project case locks how it degrades.
   - For the owner's freeze: in about 1.5 to 2 weeks of work at the recent pace, a new device's first open of Service-Desk's page passes an hour.
   - Without B1's fix, it can turn into "Checking" for good.
4. **Facts and E3:**
   - The Facts support AC1, AC3 and AC4, apart from B3 and N4.
   - E3 follows experiments/_REGISTRATION.md: hypothesis, method, measure, sample, exclusions, deciding threshold, holdout use, and a frozen line not yet set. Its outcomes are stated but not complete (N2).
5. **Counted and issued requests:**
   - Every AC7 figure can be locked through J2's log (`issued` per read kind, `counted` per call), except the push figure's ledger term (N1) and AC2's cycle limit (B2).
   - Arithmetic checked:
     - Page reads: 47 + 3 + 1,486 + 1,099 + 47 + 3 = 2,685, about 108 calls and 18 cycles. With the desk's own read: about 4,148 requests, about 261 calls, 40 minutes.
     - Model-Lab: about 730 requests. Personal-Org-Operating-Model: about 781.
     - Rewrite cost: about 1,146.

## Files read
- /home/user/Service-Desk/docs/briefs/P-005-S-025-critic-2.md
- /home/user/Service-Desk/docs/briefs/P-005-S-025-critic.md
- /home/user/Service-Desk/reviews/S-025/_plan-review-round1-critic.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-025.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/_S-025-github-checks.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/experiments/P-005-E3.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/experiments/_REGISTRATION.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/experiments/P-005-E2.md (for the form other experiments use)
- Not re-read this round: S-020, S-022, S-023, S-024, the round 3 verdicts, the stop card (all read in round 1), and the Builder's code (no shell).
