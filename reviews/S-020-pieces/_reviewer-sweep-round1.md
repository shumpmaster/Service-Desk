Verdict: FAIL
Outcome: The sweep's code does what it says and no locked runner changes at either side, but two of its fixes (N-2's list time and the Now row's time) have no test, though both can be tested, so either one can be reverted with the whole desk suite still green.

I edited nothing in any repository. Scratch files are only in /tmp/claude-0/s/370755368728/scratchpad/rv-sweep/ (out/, probe/, run.sh). I removed my base worktree (rv-sweep-base) and my mutation copies and emptied every TMPDIR after its run finished. The checkout /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell has a clean git status.

**What I ran**
- **Locked runners** S-020, S-023 and S-024 at base 0786129a and at head 88cc13f4, and S-025 as a job of its own on each side. Each run had `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and its own TMPDIR. I compared the result set for each test name, and the failure messages of tests failing on both sides (rv-sweep/probe/cmp.py):

  | Runner | Base pass / fail / skip | Head pass / fail / skip |
  |---|---|---|
  | S-020 | 330 / 109 / 79 | 330 / 109 / 79 |
  | S-023 | 344 / 101 / 80 | 344 / 101 / 80 |
  | S-024 | 353 / 100 / 80 | 353 / 100 / 80 |
  | S-025 | 395 / 101 / 80 | 395 / 101 / 80 |

  No test name changed result and no failure message changed. In S-025, the only red test of its own is "item 1, waits for E3", as its README allows. The change to the adapter's home phase (tests/desk/S-018/view.mjs:115) moves no locked result.
- **`npm --prefix src test`:** 1959 tests, 1958 pass, 0 fail, 1 skipped. The skipped one is s020-first-open, which needs the clones. I ran it alone with them and it passes. Its diagnostic shows home's phase as "Discovery" before the page's list is read and "Build" after, matching the page's label.
- **Build:** "build: PASS (3 connected projects; 58 page modules in step)".
- **cmp:** every file in src/public/lib is identical to its src/lib copy. access.js, api.js, configcheck.js and github.js exist only in src/lib, which is expected for server-only files.
- **surface_guard.py diff --range 0786129a..88cc13f4 --branch build/builder/S-020-sweep:** "OK: 5 commit(s) … checked", exit 0.
- **Mutation checks** on full copies of the tree, with both src/lib and src/public/lib changed, full desk suite each time:
  - (a) scheduler.js:1895 changed back from `st.pageAsOf = start` to `st.pageAsOf = st.lastSuccessAt`;
  - (b) tl-page.js:596 changed back from `agoWords(listAt || at, …)` to `agoWords(at, …)`.
  - Both runs: 1958 pass, 0 fail.
- **Spacing probe** in Chromium (rv-sweep/probe/spacing.mjs), using the real style.css, sandbox.css and timeline.css at base and head, on `html.sb` and on `html.sb.tl-page`.

**Findings**

1. **BLOCKING: N-2 has no test.** scheduler.js:1895 now sets the list's time to the cycle's start. Reverting it leaves the whole desk suite green (mutation a). The Builder's brief asks for a test "where it can be tested", and this one can be, with the fakeClock scheduler setup already in s020-sweep.test.mjs:194. On the choice itself, taking the cycle's start is sound. It is earlier than the poll that reads main's head, so Mark as seen can never write past an event made while the cycle ran. The cost is that "Now · <time>" and "Can't read since" show a time a few seconds early. That fits S-025 AC11 and L-0093, because the time still names the read the drawn list comes from.

2. **BLOCKING: the Now row's time (piece 10's N2) has no test.** tl-page.js:596 now takes "Read …" from the list's time. Reverting it leaves the suite green (mutation b). It is a pure model function, so it is easy to test.

3. **Not blocking: leaving a page for a core screen still leaves it wanted.** timeline.js:822 calls `world.left` only for home, Needs you, More or another project. The path to a core screen (sandbox.js:5535, `leftPlace` and `forgetSaid`) never calls it. So the page's later branches rounds and its runs-at-work reads go on while the owner is on a core screen. Every timeline screen is covered (TL_SCREENS in tl-address.js:24). Apart from this gap, I judge the change right: reads already begun finish (`pageLeft`, scheduler.js:708-711) and no new ones start. The test at s020-sweep.test.mjs:194 shows this for the scheduler and the one at :235 for the timeline.

4. **Not blocking: three fixes are pinned only by tests that read the source text.**
   - Map focus going back to the filter button after a cut or "Show everything": s020-sweep-ahead.test.mjs:107.
   - The spacing reset: :114.
   - The contrast tokens: :128.

   The Earlier focus does have a behaviour test, through the fake DOM (s020-page-2.test.mjs:133). The code for map focus reads correctly: tl-map.js:788-801.

5. **Not blocking, with an open question: a reached milestone's Ahead row and its card differ.** The row drops "No estimate yet" (tl-ahead.js:395). The card keeps it (tl-ahead.js:562), as the locked J17 check requires (tests/acceptance/S-018/d2-j17-not-recorded.test.mjs:232). Keeping it on the card is correct under AC55 and J17. Dropping it from the row follows the Builder's brief, but AC55's own list (specs/S-020.md, the AC55 bullet "The plan ahead") names AheadSection's rough finish as "No estimate yet" until T31 exists. So the row's change goes further than the spec's literal words.

6. **Not blocking: home's phase before the page's first whole read.** timeline.js:376 keeps home's status-file phase until the page's list is read whole. This fits L-0097, which rules only on the summary line, About and Ahead, and leaves home to piece 15. But home still contradicts the page's label until the owner opens the page: I measured Discovery against Build on Service-Desk. The commit's claim that home, the summary line, About and Ahead "agree" holds only after that read. The wiring is tested only by the clone-gated s020-first-open test, which `npm test` skips.

7. **Not blocking: piece 10 round 11 ("Checking", then AC14a).** This fits S-025 AC9 ("holds before 4 minutes and after"; AC14a's banner joins it) and AC11 and L-0093. A page read kept from an earlier open that was never whole carries no `keptAt` (scheduler.js:691), so the device holds no successful read, and "Checking" is right. The test at s020-sweep.test.mjs:264 pins only the moment after 4 minutes and the case where `keptAt` is set. It does not pin the moment before 4 minutes, or the AC14a banner.

8. **Lane name placed from its first station: agreed.** placeLabels (tl-map.js:587-593) now matches the rule its own comment already stated ("never before the lane's first event"). Names with no room from their first station are cut or hidden. The three placeLabels tests that changed (s020-map-2.test.mjs:273-283, s020-map-3.test.mjs:90-100) move their lanes' first stations so that the same expectations still hold, and they add assertions for the new rule. None of them was loosened.

9. **Spacing: no core screen shifts.** On `html.sb`, every paragraph's margin is the same at base and head, including `.notify-top p`, `.recheck p`, a bare `p` and `.v2 p`. Only `html.sb.tl-page` changes: `.tl-blsince` becomes 0 0 4px, `.tl-blquiet` 10px 0 0, `.tl-ah-p` 6px 0 0 and `.tl-mempty` 4px 4px 8px. `html.tl-page` is added only on timeline places and removed for core screens (sandbox.js:5526, :5609). `.recheck p` would now take style.css's 4px on a timeline place, but no timeline module draws `.recheck`.

10. **The other claims have code and a test:**
    - The menu's words with no doubled "Checking": s020-sweep.test.mjs:42 and :49, s020-page-3.
    - The sessions named from commit trailers: :58.
    - "Nothing open matches", where the rows are: :75 and :85.
    - pageLabelPhase: :94.
    - N-3: :105.
    - N5-2: :121.
    - N7-2: :144.
    - N7-1: :155 and s020-bell-cut.
    - N7-3: :168.
    - The bell drawn over its page or home: :235.
    - The summary line before the desk's first read: :286.
    - "Your answer brings: not recorded": s020-home.test.mjs:203.
    - Ahead (Passed, impossible date, Reached, Not begun): s020-sweep-ahead.test.mjs:39, :65, :73.
    - Earlier's flag: :97, plus the behaviour test in s020-page-2.

11. **Commits: all correct.** All five have author and committer `builder <builder@agents.invalid>`. Each ends with one trailer paragraph holding Outcome, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-15a` and `Spec: S-020` on consecutive lines. There are no co-author lines and no model names, and the history is linear from 0786129a.

**Open questions**
1. The checklist my instructions point to, docs/archive/OPERATING_MODEL_v2.5.1.md §12, is not in Service-Desk, and the ledger has no L-0112. Earlier reviews hit the same gap: reviews/341/_reviewer-verbatim.md:11 and reviews/S-020-pieces/_reviewer-map-round1.md:61. I reviewed against the brief, AGENTS.md's reviewer role (.claude/agents/reviewer.md) and the frozen specs. Should the instruction be corrected for this repository?
2. There is no pull request for build/builder/S-020-sweep (REST query on head=build/builder/S-020-sweep, state=all, returned none). So the "What this means for you" opening could not be checked. It applies once a PR is opened.
3. Does the Chief of Staff accept the Ahead row dropping "No estimate yet" beside Reached while AC55 names AheadSection's finish (finding 5), or does it need a ruling?
4. Is home showing the status-file phase until the owner opens a project's page acceptable after L-0097 (finding 6)? I did not verify whether a whole list kept from an earlier visit counts as "whole" at a later open before it is read again.

Nothing here came from memory; no memory notes were available.
