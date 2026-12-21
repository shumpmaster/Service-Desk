Verdict: PASS
Outcome: Home now reads the open project item's passed-gate rulings in the desk's own first read, so it says Build for Service-Desk from the start; every check I ran agrees with the base except where the fix was meant to change things, and no criterion is crossed.

**What I ran** (on the shared checkout /tmp/claude-0/s/249873984055/scratchpad/wt-rev-home at 3d4a762f, which I did not change and which is still clean. I used my own base worktree at 09c02d91 and my own revert worktree. Each run had its own TMPDIR. I emptied the TMPDIRs and removed both worktrees once every run had ended. I did not read the Builder's return.)
- Unit suite, `npm --prefix src test` at head: 1970 tests, 1969 pass, 0 fail, 1 skipped (s020-first-open, which needs the clones; I ran it separately, below).
- Build: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp`: src/lib/model.js and src/public/lib/model.js are identical. So are tl-home.js and its public copy, which model.js now imports.
- `surface_guard.py diff --range 09c02d91..3d4a762f --branch build/builder/S-020-home-phase`: `OK: 1 commit(s) ... checked`, exit 0.
- Reverting the change: in a copy at 3d4a762f I put back the base's two model.js files. s020-home-phase-reads.test.mjs then fails 3 of its 4 tests (tests 3, 4 and 6). Test 5, the case with no open project item, passes, as it should. fake-dom.test.mjs passes 2 of 2 either way. At head, all 6 pass.
- s020-first-open.test.mjs with `S018_CLONES`:
  - Base: the desk's first read makes 1516 requests over 159 calls in 23 min, and home's phase before the page's read is `Discovery`.
  - Head: 1521 requests, still 159 calls and 23 min, and home says `Build` before the page's read. The page's label is Build at 3 on both sides.
  - The page's own blob reads fall from 996 to 991, so desk and page together make the same number of requests on both sides (3977).
- Locked runners at both sides, compared by test name and status, and by the full text of each failure (durations and paths taken out):
  - S-020: 518 tests, 330 pass, 109 fail, 79 skipped on both sides. Identical apart from one Node-internal stack frame, which is timing.
  - S-023: 525 tests, 344 pass, 101 fail, 80 skipped on both sides. Identical.
  - S-024: 533 tests, 353 pass, 100 fail, 80 skipped on both sides. Identical.
  - S-025 (its own job, about 47 min a side): 576 tests, 392 pass, 104 fail, 80 skipped on both sides. Every status and failure message is identical. Only three diagnostic lines differ:
    - The later open with a push (R.b9aPush): base "the rows change at minute 3; minutes held unread: 2"; head "minute 4; minutes held unread: 2, 3".
    - First open: 3364 counted, 225 calls and every part read at minute 25 on both sides. The page's own share is 2552 at base and 2547 at head.
    - b9a001ee to 131984fa: base 138 counted for the page, head 140, against a figure of 191.
  - These S-025 tests pass on both sides: 549 (AC6, later open), 554 to 556 (AC9, AC10, AC11), 560 (AC7 first open: 30 a call, 6 blob calls a cycle, 4,500 in all), 564 and 565 (push during a first open), 569 (push figure), 546 (S-026's any-order proof).
- Author and trailers:
  - Author and committer are both `builder <builder@agents.invalid>`. The commit's one parent is 09c02d91.
  - One trailer paragraph: `Outcome:`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-home-1`, `Spec: S-020`. This is the form the earlier builder commits use.
  - No co-author line and no model name.

**Evidence per item**
1. The ruling ("Fix home's reading (Recommended)", recorded at /tmp/claude-0/s/249873984055/scratchpad/home-phase-ruling.md; ledger L-0099 on origin/item/P-005, docs/LEDGER.md:1318-1322) is carried out as written:
   - src/lib/model.js:315-325 picks the open item with tl-home.js's own `phaseOf` (src/lib/tl-home.js:173-190). It then adds `decisions/<item>/{dor,criteria,launch}-<n>.md` as required reads. The `-notes` files and stop rulings are left out (the regex at model.js:323, and the test).
   - On Service-Desk at 131984fa that is exactly 5 files (dor-2, dor-3, criteria-8, criteria-9, criteria-12), matching the 5 extra requests. Their first lines give Build under phaseOf's `proceed` rule.
   - The ruling's "read once" holds: each blob is read once per sha and kept in the desk's blob cache.
   - timeline.js's hand-over to the page's label is unchanged (it is not in the diff).
2. S-020 AC52: home's phase now matches the page's pill from the first read (see the first-open run above). Nothing else on home is in the diff.
3. S-025 AC5, AC7 and S-026's reserve:
   - The first open stays at 3364 counted, far under 4,500 (and 4,400 less the margin). Calls and minutes are unchanged.
   - Blob calls a cycle stay within 6 (test 560 passes).
   - The push stays within its figure: 140 of 191.
   - S-026's bound and any-order proof pass. The reserve takes 5 more blobs at price 1, and only on a first read.
4. The one-minute-later finish: it is in the later open with a push (R.b9aPush). The kept list stays greyed for one more minute, minute 3 as well as minute 2. AC6 allows that: its test 549 passes, the rows are replaced whole and no "Not begun" or "No events yet" appears. No S-025 or S-026 criterion bounds that minute other than "every part read within 60 minutes". So it is within every criterion.
5. Required against optional, and a required read that fails:
   - Required is the right choice. As an optional read the project would count as read before the rulings arrived, and home would show the wrong phase in between, which is the very fault the owner ruled on.
   - Since the cost is zero extra calls and zero extra minutes, nothing is held back.
   - Failing reads: these are blob reads by sha, the same kind as the status, card and raised-answer blobs that are already required, so they bring no new kind of failure. A malformed ruling cannot fail the read: parseAnswer (src/lib/records.js:219-223) returns null and never throws.
   - So S-020 AC14 and AC16 and S-025 AC9 to AC11 behave as before. Their tests (S-025 554 to 556; S-020's home tests) give the same results on both sides. I find this acceptable.
6. The PR body's "What this means for you" opening: not applicable. No pull request exists for this branch (`gh api repos/shumpmaster/Service-Desk/pulls?head=shumpmaster:build/builder/S-020-home-phase&state=all` returns nothing). It has to be checked on the pull request that later takes item/P-005 to main.
7. The checklist my instructions name, docs/archive/OPERATING_MODEL_v2.5.1.md §12 (L-0112), is not in Service-Desk. This is known, for example docs/handoff/2026-11-30-chief-of-staff-p005-25.md:60 and reviews/541/reviewer.md:6. I reviewed against the brief, AGENTS.md and CLAUDE.md's landing steps instead.

**Findings** (none blocking)
- N1 (not blocking), src/lib/model.js:323: the gate list `dor|criteria|launch` is written out again rather than taken from tl-home.js's `PHASE_GATES` (src/lib/tl-home.js:166, which is not exported). If either list changes on its own, home would read different rulings from the ones phaseOf counts. Exporting it and building the regex from it would close that.
- N2 (not blocking), src/lib/model.js:913 and :805: the rulings read now also reach `answeredCards` and a waiting card's verdict. For an old answered card of the open item, these now show the ruling's word where they showed null before. This is more accurate, and no unit or locked test changed result, but it is a second effect the commit message does not mention.
- N3 (not blocking): in the b9a001ee to 131984fa push, the page's count rises from 138 to 140, still within 191. That is odd when the desk now reads the rulings for the page. I did not trace the cause. It may be one more minute of the page's reads, which matches the minute-4 finish.
- N4 (not blocking): the commit cites decisions/questions/P-005-home-phase.md. That file is not on item/P-005 yet: it is on #575's branch (ec98520e), and L-0099 cites it. It needs #575 to land for the citation to resolve.
- Also (not a finding): item/P-005 has moved on to 2188963d (L-0099, L-0100; only docs/LEDGER.md and the digests changed). None of those files are touched by the branch.

**Open questions**
1. Should `PHASE_GATES` be exported and shared (N1) now, or left for a later round?
2. Is the +2 page requests in the push case (N3) worth tracing before the merge to main, or is being within the figure enough?
3. Should the Reviewer's charter point at AGENTS.md rather than the missing v2.5.1 checklist? That would end the recurring L-0112 note.

Memory: no stored notes bore on this task, and nothing new is proposed for saving.
