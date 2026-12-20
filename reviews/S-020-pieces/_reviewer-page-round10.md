Verdict: FAIL
Outcome: Round 10 fixes B2, and its third condition held in every case I tried, but a later open that draws no list still says "Can't read since 12:03 pm", and this repeats the B1 fault at a later open.

## What I ran
- **Checkout:** /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page, detached at ba7d5160. It is still clean at the end (`git status` shows 0 entries).
- **Base worktree:** c6462c87 at /tmp/claude-0/s/370755368728/scratchpad/rv-page/base, with `npm --prefix src ci`. I removed it with `git worktree remove` after the runs.
- **TMPDIRs:** under /tmp/claude-0/s/370755368728/scratchpad/rv-page/tmp/{head25,base25,head,base,unit}. Each was emptied after its run, and all five hold 0 entries now.
- **Locked runners,** with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`:
  - S-025 ran in a job of its own for each commit (about 83 minutes each; the machine was loaded by other runs).
  - S-024, S-023 and S-020 ran one after another, one job per commit.
  - Every run finished. I compared the set of results for each test name with rv-page/cmp-tap.py.

| Runner | Pass | Fail | Skip | Names differing, base vs head |
|---|---|---|---|---|
| S-025 | 390 | 106 | 80 | 0 |
| S-024 | 348 | 105 | 80 | 0 |
| S-023 | 339 | 106 | 80 | 0 |
| S-020 | 325 | 114 | 79 | 0 |

  These match rounds 8 and 9 exactly, so the failures are the same set from the environment at both commits.
- **`npm --prefix src test`** (with S018_CLONES): 1851 tests, 1851 pass, 0 fail. That is round 9's 1847 plus the 4 new ones.
  - My first try cut its own output short with a `head` in the pipe, so I reran it with no filter. The figures above are from the rerun.
- **The new test file against round 9:** I ran tests/desk/s025-cant-read-later-open.test.mjs against an extract of 7abe5e29 (rv-page/r9). All 4 tests fail there and all 4 pass at ba7d5160, so the tests do pin B2.
- **Build:** "build: PASS (3 connected projects; 55 page modules in step)", exit 0.
- **`cmp`:** all 55 src/lib files that have a src/public/lib copy match it byte for byte, scheduler.js included. access.js, api.js, configcheck.js and github.js have no copy.
- **`surface_guard.py diff --range c6462c87..ba7d5160 --branch build/builder/S-020-page`:** "OK: 7 commit(s) … checked (3 merge(s) skipped, 0 exempt, 0 human)", exit 0.
- **Commit ba7d5160:**
  - Author and committer are both `builder <builder@agents.invalid>`. Its one parent is 7abe5e29.
  - `git interpret-trailers --parse` finds one trailer paragraph: `Outcome: …`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-10j`, `Spec: S-025`. This matches the builder brief.
  - It has no co-author line and no model name.
  - The diff touches only src/lib/scheduler.js, src/public/lib/scheduler.js and the new test file.
- **Reproductions:** rv-page/repro/repro.mjs, unchanged. For the new cases I piped a sed-extended copy to `node -` on stdin, adding list, branches and compare failures that can recover. I wrote no new file.
  - I also ran these cases against round 9 (rv-page/r9, which I extracted with `git archive`) and round 8 (rv-page/r8).
  - Times are as the page draws them: 18:00Z shows as 12:00 pm.

## The fix
**B2: passes.**
- **`later`:** from minute 2 the block says "Can't read since 12:03 pm" / "So nothing from Service-Desk after 12:03 pm shows". The Now row says "Now · 12:03 pm" through minute 9. Round 9 showed 2:00 pm here.
- **`laterpush0`:** the same 12:03 pm in all three places. The push is not drawn, while the reader's version went to 10.
- **`laterq2`:** unchanged from round 9. The branches answer at minute 0, the time is this opening's (2:00 pm, then 2:04 pm), and it moves to 2:08 pm when the push lands.
- **Round 9 runs, all as in round 9:** the first-open and Q2 runs (`b1branches`, `b1list`, `q2`, `q2newfile`, `q2newfileblobfail`, `nofail`), plus `laterlist` and `laterq2blob`.
- **A third open:** the page is kept at the second open with a push read and the branches failing, then opened again. It holds 12:03 pm and the kept list without the push. Round 9 showed 4:00 pm there.

**The third condition (`branchesChecked`), my attempts to break it:**
- **Q1 (branches answer, list pages fail): it never shows this opening's time.**
  - A partial kept read (page 2 of the list failing at both opens): 12:03 pm.
  - No list read at the first open: 12:03 pm.
  - Main rewritten at the later open (compare 404) and the list failing: 12:03 pm.
  - Round 9 gave 2:00 pm in all three. B3 below covers what these cases do show.
- **Q2 (the time staying at the kept read once the list is whole): I found no case.**
  - Nothing failing: 2:00 pm at minute 0.
  - A push and nothing failing: 2:00 pm, with the push drawn.
  - Branches failing from minute 0 to 5, then answering: 2:05 pm at minute 5. This holds with a push at minute 0 and with a push at minute 3; the push is drawn when the time moves.
  - Branches failing only at minute 0: 2:01 pm at minute 1.
  - The compare failing until minute 5: 2:05 pm with the push drawn. With the branches also failing from minute 1, it stays at 2:05 pm, which is N4's form.
  - The push's blobs failing: 2:02 pm once they are given up.
  - Opening 3 recovering: 4:00 pm at minute 0.
- **Why the condition is needed (from the code):** `pageAsOfVersion` starts at the restored version (6). A compare at minute 0 brings it to 10, so without `branchesChecked` the condition `version !== pageAsOfVersion` would move the time while the branches still fail.
- **Multi-page branches:** `branchesChecked` is set only when the round's last page answers (`!a.next`, scheduler.js ~:2497-2503), so a first page alone does not move the time.

## Findings
**B3 (blocking; it predates this round, and the CoS may rule it a follow-up).** At a later open that draws no list, the block still gives the kept time.
- **What shows:** the block says "Can't read since 12:03 pm" / "So nothing from Service-Desk after 12:03 pm shows". The page draws no list (0 events) and no Now row.
- **When it happens:**
  - The first opening never read the list whole, so the kept read holds no list. Repro `nolistkept`: the list fails at both opens, and the kept read has `done:false`, version 1 and keptAt 18:03Z.
  - The first opening kept a partial list. Repro `partialkept`: page 2 of a two-page list fails at both opens.
  - Main is rewritten at the later open (the compare gives 404) and the new list read fails. Repro `laterrewritelistfail`.
- **Why the words are untrue:**
  - In the first two cases the desk never read the list whole, so "Can't read since 12:03 pm" names a read of the list that never happened.
  - In all three cases, "nothing after 12:03 pm shows" implies that what came before shows, but nothing shows.
  - This is the case round 9's B1 call settled for the first open ("Give no time on a page-only failure with no list read") and N4's form (the time names the newest read the drawn list holds). Here the drawn list holds no read.
- **It predates this round:** round 9 and round 8 give "since 2:00 pm" in the same cases, so round 10 moved the time from 2:00 pm to 12:03 pm without making it true.
- **Causes:**
  - src/lib/scheduler.js:691. A first opening that is not restored still sets keptAt to `lastSuccessAt` when its list was never whole.
  - src/lib/scheduler.js:941. `at` falls back to `keptAt` whether or not the kept read is drawable.
  - src/public/timeline.js:418 and src/lib/tl-page.js:721. The block takes `keptAt` / `listAt` without checking that a list is drawn.
- **Possible fixes:** give keptAt only when the list was read whole. Or have the block and the Now row give no time when the restored read is not drawable, as B1 does at a first open.
- **Severity:** I mark it blocking for the same reason as round 9's B2: the words shown are untrue under L-0093's rule. It needs a first opening closed while a list page fails, or a rewrite during an outage, so the CoS may rule it a follow-up instead.

**N4 and N5:** unchanged, as the CoS called them. In the `laterq2` run the pill's "Checking Checking" still shows; it is outside this round.

**Non-blocking note:** in `laterq2blob` (later open, the push's blobs failing), minutes 8-9 draw the list held at 2:04 pm with the Now row. At a first open (`q2newfileblobfail`) the Now row is absent at those minutes. Both are true ("nothing after 2:04 pm shows" holds while the 2:08 pm push is not drawn). I'm noting the difference for the Design reviewer only.

## Open questions
1. **B3:** should a later open whose restored read draws no list give no time, as round 9's B1 does at a first open? And should a first opening that never read its list whole keep a keptAt at all? Or does the CoS take this as a follow-up for the sweep?
2. **The checklist under L-0112:** my standing instructions point to docs/archive/OPERATING_MODEL_v2.5.1.md §12. Neither the file nor L-0112 exists in this checkout (checked with `ls` and a grep of docs/LEDGER.md), so I followed the brief's Reviewer list.
3. **The "What this means for you" pull-request-body check:** it doesn't apply here, because this is one Builder commit with no pull request body. It applies when item/P-005's pull request is reviewed.

## Files
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page/src/lib/scheduler.js (:672-680, :689-691, :941, :1870-1880, ~:2497-2503)
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page/src/lib/tl-page.js (:531, :719-721)
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page/src/public/timeline.js (:418)
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page/tests/desk/s025-cant-read-later-open.test.mjs
- Repro script: /tmp/claude-0/s/370755368728/scratchpad/rv-page/repro/repro.mjs. The extended scenarios were piped on stdin and are not saved.
- Round 9 extract: /tmp/claude-0/s/370755368728/scratchpad/rv-page/r9 (new; delete it when you no longer need it).
- Comparison script: /tmp/claude-0/s/370755368728/scratchpad/rv-page/cmp-tap.py
- **Run outputs:** I captured these as background-job output, not in rv-page/logs.
  - Head S-025: /tmp/claude-0/-home-user/586fe0b2-b639-552f-b04a-37ced93e6893/tasks/bc25lkr27.output
  - Base S-025: /tmp/claude-0/-home-user/586fe0b2-b639-552f-b04a-37ced93e6893/tasks/bd532k82b.output
  - Head S-024, S-023 and S-020: /tmp/claude-0/-home-user/586fe0b2-b639-552f-b04a-37ced93e6893/tasks/bnxln059p.output
  - Base S-024, S-023 and S-020: /tmp/claude-0/-home-user/586fe0b2-b639-552f-b04a-37ced93e6893/tasks/bjnjkrxp9.output
  - Unit tests: /tmp/claude-0/-home-user/586fe0b2-b639-552f-b04a-37ced93e6893/tasks/b3t1zhqou.output

Memory: none used, and nothing new to save.
