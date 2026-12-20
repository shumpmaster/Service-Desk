Verdict: FAIL
Outcome: Round 7 works and round 8 holds the time still once the list has been read whole, but on a first open whose list was never read whole, the page-only "Can't read since" time still moves every minute, which is the fault the owner ruled out in L-0093.

## What I ran
- Checkout /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page, detached at 82bb1e0a. Base worktree at 3fe8bd6c in /tmp/claude-0/s/370755368728/scratchpad/rv-page/base; I removed it at the end (`git worktree remove`) and the checkout is clean.
- Settings for every locked run: `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`, `TMPDIR=/tmp/claude-0/s/370755368728/scratchpad/rv-page/tmp`. The folder was emptied after each run and is empty now (0 entries).
- One process-level note: my first combined head-and-base job hit the 2-hour background limit while the base S-025 run was going. All four head results were already complete. I re-ran the four base runners in two later jobs, and those finished normally.
- Locked runners, compared by test name (name and ok/not ok, skips normalised):

| Runner | Tests | Pass | Fail | Skip | Base and head by name |
|---|---|---|---|---|---|
| S-025 | 576 | 390 | 106 | 80 | identical |
| S-024 | 533 | 348 | 105 | 80 | identical |
| S-023 | 525 | 339 | 106 | 80 | identical |
| S-020 | 518 | 325 | 114 | 79 | identical |

  Nothing went from pass to fail, and nothing went from fail to pass. The failures are the same environmental set at both commits.
- `npm --prefix src test` at head: 1845 tests, 1845 pass, 0 fail. This includes s025-branch-rounds and s025-cant-read-since.
- `npm --prefix src run build`: "build: PASS (3 connected projects; 55 page modules in step)", exit 0.
- `cmp` of every src/lib file with its src/public/lib copy: no differences.
- `python3 governance/checks/surface_guard.py diff --range 3fe8bd6c..82bb1e0a --branch build/builder/S-020-page`: "OK: 4 commit(s) … checked (2 merge(s) skipped, 0 exempt, 0 human)", exit 0.
- Commits cecafeb6 and 82bb1e0a are by builder, and each has Outcome, Agent-Session (builder-10g and builder-10h) and `Spec: S-025`. They have no co-author lines and no model names.
- Reproductions: inline `node --input-type=module -e` scripts that drive the real createDesk, deskWorld, pageOf and pageNode minute by minute with the round-8 test's mocks (no file written). I ran each against head, and some against base as well.

## Round 7: later branches rounds (AC2, AC4, AC6, AC7)
- **Rounds every 5 minutes.** On a shown page whose list is whole, over 16 minutes, branches were read at minutes 0, 5, 10 and 15 at head. At base they were read at minute 0 only, which confirms the fault and the fix. The second round is at minute 5, so AC7's later-open "first 5 minutes (minutes 0 to 4)" still holds one branches read.
- **How the round is gated.** scheduler.js:703-704 adds `st.pageWanted && st.page.branchesDue`. `branchesDue` (:2617) uses the same `readAt`/`BRANCH_ROUND_MS` test as the planner (:2359). `readAt` is the round's start (:2487). Rounds go through `pagePart`'s `room()`, so they are within AC7's reserve and floor exactly as the first round is (:851-853).
- **A failed round.** A failed later round is retried each cycle, as AC3 says. In the reproduction: 0, 5, 6, 7, 8, ….
- **The list never greys.** `branchesChecked` is never cleared (:2488), and the Builder's test asserts `unread` stays all false for every minute after the list is whole. Passes.
- **N1, non-blocking.** "Rounds stop when the page is not shown" holds only per opening. `st.pageWanted` is set at :949 and nothing ever clears it; the only caller is timeline.js:398 `shown`. So a page the owner opened and then left keeps a branches round every 5 minutes until the tab is hidden or the desk stops (`isVisible`, :1884). The comment at scheduler.js:702-703 ("a page no longer shown makes no further round") and cecafeb6's message say more than the code does. This matches J12 at 225de94f (`pageDue` was gated on the same sticky `pageWanted`) and the Builder brief's "(as now)", so it is not a regression. It costs at most 12 branches requests an hour for each page visited.

## Round 8: L-0093 with AC3, AC10, AC11
**After the list has been read whole: correct.** scheduler.js:1865 now skips moving `pageAsOf` while `failing` (:2576: any `list:`, `branches` or `cmp:` try with n ≥ 1). In the reproduction, branches fail from minute 5:
- The Now row reads "Now · 12:04 pm" from minute 4 on.
- The block appears at the third failure (minute 7) as "Can't read since 12:04 pm" / "So nothing from Service-Desk after 12:04 pm shows…".
- It holds through minute 11 while the desk's own read finishes each minute.
- If the failures stop after minute 8, the time catches up at minute 9 (12:09) and the block goes.

The held time is the one the CoS called: it starts at the first failed try. This works because `pageOf` passes `keptAt: pg.listAt` for a page-only failure (timeline.js:417), and `stateNode` takes it first (tl-page.js:718).

**AC10 and AC11's desk-read path is unchanged.** `outcome.ok` was already false there. The Builder's second test (desk poll failing) passes, and pageOf's desk path (timeline.js:413) has no diff.

**B1, blocking: on a first open, the page-only "Can't read since" time moves every minute.** Repro, head, MODE=list: on a first open the commit list fails every try while the desk's own read finishes every minute.
- The block shows "Can't read since 12:02 pm" at minute 2, then 12:03, 12:04 … 12:11 at minute 11.
- Its second line says "So nothing from Service-Desk after 12:11 pm shows". But nothing of the list shows at all.

Why it happens: `pageAsOf` and `keptAt` are both null here, so `listAt` is null and tl-page.js:718 falls back to `m.read.ok` (hp.ok, the desk's last finished read).

On the CoS's question, my answer is that this does not read truthfully. It is exactly the moving time and the false "after <time>" that the owner ruled against. It also does not follow L-0093's words:
- L-0093 redefines AC11's time for every page-only failure as "the read the page's list is drawn from" (the kept read where this opening has not read it whole).
- It keeps the as-built desk time only "where the desk's own read fails".
- With no read the list is drawn from, there is no time to give.

The block should say "Can't read" with no time. tl-page.js:719-722 already draws that form, and the second line then drops "after <time>". Whoever owns that call may rule otherwise, but as built this case is not held still.

**N2, non-blocking, for the Design reviewer.** During the first two failed tries, before the block shows, the Now row keeps the old time over a line that says the read just happened. At minutes 5-6 the reproduction shows "Now · 12:04 pm" over "Nothing newer. Read just now." (tl-page.js:529-535: `ago` uses the desk's read, the title uses `listAt`). This is the CoS's stated call, but the two lines disagree for up to 2 minutes.

**N3, non-blocking.** The doc comment for `branchesDue` ("a branches round is under way, or one is due…") sits above the `failing` getter (scheduler.js:2615-2617). It is misplaced; cosmetic only.

## Open questions
1. B1: should a page-only failure on a first open with no kept read say "Can't read" with no time (my reading of L-0093), or is a moving time acceptable there? If the latter, it needs the owner, since it keeps the symptom the owner ruled out.
2. Not reproduced: while a later branches round keeps failing, a compare could still succeed and bring a push's events into the list. `pageAsOf` would stay held, so the block would say "nothing … after <held time> shows" while events after that time do show. Is the list "read whole" in that state? Worth a test before this case is relied on.
3. N1: should "shown" mean shown now (pageWanted cleared when the owner leaves the page), or stay "shown in this opening" as J12 always was? If the latter, the comment at :702-703 should say so.
4. The charter's "What this means for you" check: this round is two Builder commits merging into item/P-005, with no pull request body to check. It applies when item/P-005's pull request is reviewed.

Files: /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page/src/lib/scheduler.js (:703-704, :1865, :2576, :2615-2617), /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page/src/public/timeline.js (:398, :413, :417), /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page/src/public/lib/tl-page.js (:529-535, :718-722), /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page/tests/desk/s025-branch-rounds.test.mjs, /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page/tests/desk/s025-cant-read-since.test.mjs. Run logs: /tmp/claude-0/-home-user/586fe0b2-b639-552f-b04a-37ced93e6893/tasks/bmznjxpy5.output (head), bz1wh8jph.output and bh1xxp4tn.output (base), b5u0l1z3k.output (desk suite).

Memory: none used; nothing new to save.
