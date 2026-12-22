Verdict: FAIL
Outcome: The draft deals with every round 3 fault, and its request arithmetic is right at today's commit. It still fails for four reasons: its way of spotting a rewritten main is wrong, the GitHub behaviour it relies on is checked on one file and two branch heads only (and the planned tests can't catch a difference), its first-open budget has room for only about 70 more record files, and its figures don't say what they count.

Scope note: I have no shell, so I didn't run `git show` on 225de94f or `gh`. I relied on the spec's Facts, the verdicts and the specs as written.

## Blocking findings

**B1. A rewritten main is not spotted correctly (AC4, locked-check item 2 "A rewritten main"). Route: Definer.**
- AC4 says that when main is rewritten, "the compare fails", and the kept commits, places and adding commits are then dropped.
- GitHub's `compare/<kept>...<new>` does not fail when the kept head is no longer reachable from main. While the old commit still exists it answers `diverged` (or `behind`) with counts. It answers 404 only if the old commit is gone. Facts line 178 shows a `diverged` answer from this same endpoint.
- Taken as written, a Builder would treat a `diverged` answer as a normal update. It would add the new commits and keep the commits that were removed, so wrong events are drawn (V9).
- The test case "the compare fails" also contradicts a fake built honestly from the clone, which would answer `diverged`.
- Fix: AC4 should treat only `ahead` (or `identical`) as an update, and any other status or a 404 as a rewrite. The test should say which answer the fake gives.

**B2. The GitHub behaviour relied on is barely checked, and the stated safety net can't work (Facts lines 171-178 and 195-198; brief item 3). Route: Definer, and the Chief of Staff if an experiment is registered.**
- One file read with `gh` and two branch heads are not enough.
  - The file checked, 482de75b, is the unusual case: a file added inside a merge commit. The common case was not checked with `gh`: a file added in an ordinary commit on a side branch and then merged.
  - The three histories longer than 100 commits were not checked, including whether GitHub gives a `Link` "last" page to jump to.
  - No `identical` or `ahead` compare answer was sampled.
  - Nothing was checked for the kept-head-to-new-head compare: going past 250 commits, the 300-file cap, or the rewrite case in B1.
  - Nothing was checked on whether the GraphQL branches query reports its own rate limit in `x-ratelimit-remaining`, separate from the REST one AC7's 500 floor reads.
- Known limits says "The locked checks compare them on the clone; a difference found in Build is a stop." That cannot happen. The fake GitHub answers path histories "as `git log <ref> -- <path>` gives it" (checks item 1), so it agrees with git by construction and can never show a difference.
- The check is cheap to do properly in Design, and should be done before the freeze or registered as an experiment:
  - Compare all 229 heads with `gh` against `merge-base --is-ancestor`'s 152 on main and 77 open (229 requests).
  - Read the path history with `gh` for a sample of each record class plus the 3 long files, against `git log`.
  - Record the results as Facts.
- As it stands, the template's "Known limits" line rests on platform behaviour that hasn't been verified.

**B3. The first-open budget is set at one commit with very little margin, and AC7 says nothing about growth (AC7; reading 6). Route: Definer, and the owner at the freeze.**
- I checked the arithmetic and it holds:
  - Page reads: 1,486 blobs + 1,099 history reads (1,550 − 454 + 3) + 47 commit pages + 229 compares + 3 branch pages + 33 runs-at-work reads = 2,897.
  - Adding the desk's own first read of 1,463 gives 4,360, which is "about 4,400".
  - About 2,900 units at 25 a call is about 115 calls, or about 20 cycles at 6 calls a cycle. That gives 22 + 20 = 42 minutes and about 290 calls, which matches.
- The margin is the problem:
  - The 4,500-in-any-60-minutes limit, and the 500 floor below the key's 5,000, leave about 140 requests to spare.
  - Each new record file costs 2 requests, so about 70 more record files use the margin up. On Service-Desk that is days to weeks.
  - The ledger's version blobs are not in the estimate either: 47 for Service-Desk, 43 for Personal-Org-Operating-Model (AC1).
- After that, the live first open hits the floor, waits for the hour's reset, and runs past "every part read within 60 minutes".
  - This is the same kind of fault as B-R3-1: a figure the project outgrows within weeks.
  - The 60-minute bound is also written as absolute, though the floor can legitimately make reads wait whenever anything else has used the key's hour.
- AC7 should give the cost per file and per 100 commits, the size at which a first open passes the hour, and what the page shows then (being read, across the reset). The owner should be asked to accept that.
- AC7's locked check pins everything to 131984fa, so it passes while the live page breaks.

**B4. AC7's figures don't say what they count, and the later-open figure doesn't fit the measured rate (AC7; brief items 2 and 6). Route: Definer.**
- "At most 10 GitHub requests in the first 5 minutes": the runs-at-work read is live on every poll (J15). The Reviewer measured 33 runs-at-work reads in 10 minutes (_reviewer-page-round3.md:36), which is about 16 in 5 minutes.
- So 10 is only consistent if answers of 304 (not modified) are left out of the count, or if the runs read is conditional. AC7 doesn't say whether 304s or GraphQL requests count toward any of its figures.
- The fake decrements its remaining count only for non-304 answers, yet the tests count "requests". The Check author can't lock these figures without that settled.
- The push formula `2 + 2k + m` also leaves out the tree read used when a compare lists 300 files, and the branches query.

## Not blocking (Definer unless named)

- **N1. AC2's "no branch unread longer than three read cycles".** Up to 229 compares at about 25 a call is 9 to 10 calls, more than one cycle's 6 blob calls. They also share those calls with about 115 blob and history calls. Say which reads go first (for example the 47 commit pages first, which make the compares unnecessary), or loosen the bound.
- **N2. AC3 says a part "ends in one of two ways", then lists three.** It also gives no end for a single record file whose history read keeps failing with an error other than a refusal. Under AC1 and AC6 that file keeps the whole list in "Checking" for good, against AC3's own "no part waits for good". Give it an end like AC2's three tries.
- **N3. A file removed and added again (J1 awkward cases).** The oldest commit in its path history is the first add, not the re-add. "The new history read replaces the kept one" doesn't say which adding commit J1 uses.
- **N4. AC10's "every part read" is not defined.** Does it mean the page's list parts, and does it apply when the page isn't shown? During a 42-minute first open, "Read <n> min ago" and S-020 AC14's Late banner ("no project has been read successfully for more than 4 minutes") then depend on that answer. The draft does not rule out a Late banner while the reads are going fine.
- **N5. Brief item 1 asks for a first draw time on a mid-range phone.** AC5 bounds opening from a kept read (1.5 s) and a push (no task over 500 ms). It sets no time or task bound for the first open's final full build, which round 3 measured at 3.2 s at 4× throttling.
- **N6. Check-author items.**
  - "Every part read, with no 'Checking' past AC7's 60 minutes, scaled by the pages" (capped read) is not a figure that can be locked. State it.
  - The fake must model the hourly reset (`x-ratelimit-reset`), or a test that hits the floor will hang.
  - J2's `requests: { <read kind>: n }` must list its keys (blob, history, commits, compare, branches, runs, head, tree) so that "no blob, history, commit-list or compare read" can be asserted without seeing the work.
  - "Never because a minute has passed" (AC5) needs its own case beside the 304 case.
- **N7. AC12 and AC6 overlap on the pill.** AC12 says "while the plan is unread it says 'Checking'", but AC6 keeps it at "Checking" until every part is read. Say that AC12 applies once every part is read.
- **N8. Things missing from the freeze list.**
  - The narrower reading of S-020 AC11 (:437), "never all at once on opening" read as what is drawn, is settled in AC5 but not listed in "How S-020:553 reads" for the freeze.
  - Open question 3 should give the owner the whole length: about 42 minutes of a page with no rows on a new device, not "about 20 minutes after the desk's own first read".
- **N9. Storage size is not measured.** It is about 1,550 records, 4,680 commits and the built list of about 6,000 events. If localStorage refuses that, every opening quietly goes back to first-open costs, which is the round 3 fault again. Ask for a test with a store of realistic size, or make IndexedDB the rule rather than the Builder's choice.

## Brief items
1. **The faults answered:** each has a criterion and a check that can be locked.
   - Records dated: AC1.
   - Branches without a cap: AC2 and AC3.
   - Reads kept on the device: AC4 and AC7.
   - Milestones never "Not begun" and never renumbered: AC6.
   - The phone time is only partly covered (N5).
2. **The budget:** the arithmetic is correct at 131984fa, and the words read more narrowly are named, apart from N8. But see B3 and B4.
3. **GitHub's behaviour:** not enough checked (B1, B2).
4. **The carried answers:**
   - AC8 and AC12 are put to the owner.
   - AC9 and AC11 agree with S-020 AC14 and AC16 and with S-023 AC14a and :107.
   - AC10 needs N4 settled.
5. **Design changes:** only AC6's two removals. "Checking for anything newer…" is in the library already (ProjectStates). No other screen, word or colour changes.
6. **Writing the checks without seeing the work:** possible once B4 and N6 are fixed.

## Files read
- /home/user/Service-Desk/docs/briefs/P-005-S-025-critic.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-025.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/_TEMPLATE.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/AGENTS.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-020.md (:437-448, :553-560, :1016, :1029)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-022.md (:69-70)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-023.md (:59-65, :107, :150)
- /home/user/Service-Desk/questions/P-005-piece10-stop.md
- /home/user/Service-Desk/reviews/S-020-pieces/_reviewer-page-round3.md
- /home/user/Service-Desk/reviews/S-020-pieces/_design-page-round3.md
- I searched the design library (docs/design/library/components/ProjectStates/) and found the phrase "Checking for anything newer".
- Not read: the round 1 and round 2 verdicts, S-024, the locked checks under tests/acceptance/, and the Builder's code at 225de94f (no shell for `git show`).
