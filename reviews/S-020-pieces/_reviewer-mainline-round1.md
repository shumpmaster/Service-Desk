*Recorded verbatim by the Orchestrator from the Reviewer's return on build/builder/S-020-mainline at 293af095, round 1 of the main-line review (briefs docs/briefs/P-005-S-020-mainline-review-1.md and before).*

Verdict: FAIL
Outcome: The fix dates the four record kinds by the main-line commit, as S-020:510 says, and changes nothing else in the locked runs, but kept reads are not invalidated even though the kept read's form changed (S-025 AC4), so a device holding an older kept read never shows any "A spec is frozen" event.

**What I ran** (in my own detached worktrees at 293af095, 3e1d743d and c1bfac45, with `S018_CLONES` set and a separate TMPDIR per run; all worktrees and temp dirs are now removed; outputs are in /tmp/claude-0/s/249873984055/scratchpad/rv-ml/out/)
- `npm --prefix src test` at 293af095: 1978 tests, 1977 pass, 0 fail, 1 skipped.
- Build: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp` of src/lib against src/public/lib for eventbase, recordevents, scheduler and model: all identical. github.js has no public copy.
- Surface guard:
  - c1bfac45..293af095 (the brief's range): FAIL, 6 violations. All six are orchestrator and check-author commits that came in through 293af095's second parent, and each is already on item/P-005 (`git merge-base --is-ancestor` confirmed).
  - 3e1d743d..293af095: OK (3 commits, 1 merge skipped).
  - c1bfac45..7d38cc38: OK (2 commits).
- Revert on a copy (lib files from 3e1d743d, tests from 293af095), tests/desk/s020-mainline.test.mjs: 7 of 8 fail. Test 2 ("a record added directly on the first-parent line") passes either way (see finding 5).
- Locked runners at 3e1d743d and 293af095, compared per test name and by failure message, normalised for paths and durations:
  - S-020: 518 tests, 333 pass, 106 fail, 79 skipped on both sides; 0 status changes, 0 message changes.
  - S-023: 525 tests, 347/98/80 on both sides; 0 changes.
  - S-024: 533 tests, 356/97/80 on both sides; 0 changes.
  - S-025, each in a job of its own: base 576 tests, 395 pass, 101 fail, 80 skipped (37 min); head 394 pass, 102 fail, 80 skipped (58 min, on a machine with load average near 21). The one status change is s025-reads.test.mjs "item 2, first open (AC1, J1)": pass becomes fail, at :77 (the test starts at :63). Its message lists exactly the 13 events below, which L-0102 expects. The other 100 failures have identical messages on both sides.
- Request counts in S-025, the same at base and head:
  - First open: 3364 counted, 2547 of them the page's, 225 calls. AC7 allows 4,500 and S-026 leaves 4,400 after the margin.
  - Push case b9a001ee→131984fa: 140 counted against the figure of 191.
  - S-026's margin and control runs print identical lines on both sides.
- The N3 first-open harness, run in memory against the head code (the harness file itself was not changed):
  - 4787 commits held, 1654 record files read.
  - Desk plus page requests: 1544+2542 at head against 1539+2547 at c1bfac45. Both total 4086; the split between desk and page differs by 5.
  - Events: 5938 at c1bfac45, 5951 at head on the same read. The 13 added are 8 of :151, 3 of :116 and 2 of :120. Examples: S-009 drafted 763f2a6f, frozen 1fbd30b1; S-014 b6dfb2c1 / 83102914; EXP-007 9c6b1be1. No event is gone. Among events present on both sides, only `number` (5111, the expected renumbering) and `rolls_into` (9 merge commit events now roll into the new rows) change. No `who`, mark or time changes, so the change to "Who decided" (b) through `mainLineIndex` moves nothing on Service-Desk.
- Item 12's case (S-024 cases/S-018/j1/S018-J1-experiment-checks-and-x.json) through both readers:
  - c1bfac45: 57c024b8, feab1573 and 23256968, plus 1fbd30b1 for :120.
  - Head: :120 1fbd30b1, :116 763f2a6f, :151 9c6b1be1, :148 81dee470 (orchestrator). This matches S-024:348-352 exactly. The locked test checks only counts, which is why it passes on both sides.
- Timing: the new placing walk costs 2 to 43 ms per read under load. The whole reader on the same read took 2.8 to 5.1 s on both sides, with too much noise to show a difference. I could not get a clean before/after figure on this loaded machine.

**Findings**

1. **Blocking.** src/lib/scheduler.js:2204 (`PAGE_STORE_VERSION = 1`, unchanged) together with keep() :2297 and restore :2262. The kept read's form gained `changes`. S-025 AC4 (specs/S-025.md:48-73) says: "The kept read moves to a new store name when its form changes, and the old one is deleted". The branch keeps v1.
   - What I saw: a v1 read with no `changes` restores as whole (`restore` true, `done` true), and its next plan holds only `branches`. No history read is ever made for a file whose adding commit is kept, so on that device every "A spec is frozen" event stays missing until main is rewritten.
   - That device's list and numbers also differ from a fresh device's, against S-020 AC47 (specs/S-020.md:444, "The same records always give the same numbers").
   - Fix: raise the version, in both copies.
2. **Not blocking.** scheduler.js:2237-2240 and :2560-2568. `histFirst` is not kept with the read. If a two-page spec history is interrupted between its pages (the device closes after page 1), page 2 is read with no `histFirst`, `changes` is never set, and the adding commit is then kept. That spec's frozen event is then lost on that device for good. This affects only specs with 101 to 200 commits.
3. **Departure (merge that lists the file added).** eventbase.js:250-256, used only when no main line is held. That never happens on the page, which always holds the head; it happens only in J1-form case reads. It is not in S-020:510's words: a merge listing a file as added can sit off main's first-parent line, for example on an item branch. But it gives exactly S-024:348-352's pinned commits. It goes beyond the Builder's brief. It is the Chief of Staff's to record and needs no owner Triage. Not blocking.
4. **Departure (frozen event dropped after an ahead push that changes the spec), needs Triage.** scheduler.js:2351-2353.
   - S-025 AC4 forbids the history read and AC1 forbids a guess, so the Builder's choice follows those words.
   - But it drops the event on any change to a frozen spec, including one that has nothing to do with the freeze. That conflicts with S-020 :120 (specs/S-020.md:606) and AC47 ("nothing else does" move numbers): the same records give different lists to a device that kept its read and a fresh device.
   - A narrower choice was open: keep the held history, and drop it only where the new change could alter the answer.
   - Nothing is affected today: S-009's and S-014's last main-line changes are their freeze commits.
   - Not blocking by itself, but it needs a ruling.
5. **Not blocking.** tests/desk/s020-mainline.test.mjs, test 2 (a record added directly on main) passes with the change reverted. The Builder's brief item 4 asked that each test fail. It is a sound guard, not a regression test.
6. **Departure (spec history past two pages gives no frozen event), not blocking.** This follows from S-025 AC1, which reads only the first and the `last` page; middle pages would cost requests outside AC7. On the three projects' mains, no frozen spec has more than 200 commits: Service-Desk's S-001 has 180 and is a draft, the others have 32 or fewer. It belongs in Known limits; Triage only if the owner wants it named.
7. **Not blocking.** All 13 new events show `who` "not recorded". Their placing merges carry no `Merged-By:` trailer and are not agent commits. This follows table rule (x) and J1's merge line, but it is visible on the page, so it is the Design reviewer's and owner's to judge.
8. **Not blocking.** The trailers on f4b90c88 and 7d38cc38 are as briefed: author `builder <builder@agents.invalid>`, then `Outcome:`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-1` and `Spec: S-020` on consecutive lines, with no co-author or model names. The merge commit 293af095 uses a bare `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf`, not the briefed `/builder-mainline-1`. The branch is pushed (origin matches 293af095).
9. **Checklist and PR body.** docs/archive/OPERATING_MODEL_v2.5.1.md (L-0112) is not in Service-Desk, as earlier reviews found (for example reviews/541/reviewer.md:6). I reviewed against AGENTS.md, CLAUDE.md and the brief. No pull request exists for build/builder/S-020-mainline (REST search by head returns none), so the "What this means for you" opening cannot be checked yet. It applies to the PR that carries this into item/P-005 or main.

**Open questions**
- Finding 4: should a push that changes a frozen spec leave its frozen event out until main is read again (as built), keep the held history and drop it only where the change could matter, or be accepted as a Known limit against S-020 AC47? This needs Triage.
- Finding 6: should "no frozen event for a spec whose history runs past two pages" be written into S-025's Known limits?
- Finding 7: is "not recorded" acceptable as `who` on the drafted, frozen and registered rows dated by GitHub merge commits, or should the pull request's merger be read?
- Should the reviewer instructions stop citing docs/archive/OPERATING_MODEL_v2.5.1.md and L-0112, which Service-Desk does not hold?

Nothing came from memory (the memory index held no notes), and I have nothing new to suggest saving.
