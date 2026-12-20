Verdict: FAIL
Outcome: Round 9 fixes B1, Q2, N1 and N3 as called, but at a later open whose page reads fail from the start, "Can't read since" and the Now row give this opening's first desk read instead of the kept read's time, so the block can say nothing after 2:00 pm shows while a 12:07 pm push on main is not drawn.

## What I ran
- **Checkout:** /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page, detached at 7abe5e29. It is still clean at the end.
- **Base worktree:** c6462c87 at /tmp/claude-0/s/370755368728/scratchpad/rv-page/base. I removed it with `git worktree remove`.
- **TMPDIRs:** under /tmp/claude-0/s/370755368728/scratchpad/rv-page/tmp/{head,base,unit}. Each was emptied after its run, and rv-page/tmp is empty now (0 entries).
- **Process note:** I first ran all four runners in one job for each commit. S-025 took about 65 minutes per commit, so the job would have hit the 2-hour background limit. I stopped only my own two scripts and their child processes (by pid) at the start of S-024, and re-ran S-024, S-023 and S-020 as separate jobs. Every result below is from a run that finished.
- **Locked runners,** with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`. I compared the set of results for each test name, and no name differs between base and head:

| Runner | Tests | Pass | Fail | Skip | Names differing, base vs head |
|---|---|---|---|---|---|
| S-025 | 576 | 390 | 106 | 80 | 0 |
| S-024 | 533 | 348 | 105 | 80 | 0 |
| S-023 | 525 | 339 | 106 | 80 | 0 |
| S-020 | 518 | 325 | 114 | 79 | 0 |

  The figures match the round-8 review exactly, so the failures are the same environmental set at both commits.
- **`npm --prefix src test`** (with S018_CLONES set): 1847 tests, 1847 pass, 0 fail. This includes the new L-0093 B1 and Q2 tests (ok 1824 and 1825).
- **`npm --prefix src run build`:** "build: PASS (3 connected projects; 55 page modules in step)", exit 0.
- **`cmp`:** all 55 src/lib files that have a src/public/lib copy match it byte for byte. access.js, api.js, configcheck.js and github.js have no copy.
- **`surface_guard.py diff --range c6462c87..7abe5e29 --branch build/builder/S-020-page`:** "OK: 6 commit(s) … checked (3 merge(s) skipped, 0 exempt, 0 human)", exit 0.
- **Commits f8260c51 and 7abe5e29:**
  - Both are authored and committed by `builder <builder@agents.invalid>`.
  - In each, `git interpret-trailers --parse` finds one trailer paragraph: Outcome, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-10i`, `Spec: S-025`.
  - Neither has a co-author line or a model name.
  - f8260c51 has parents 82bb1e0a and c6462c87. Outside src/ and tests/desk it is identical to c6462c87.
- **Reproductions:** my own script, /tmp/claude-0/s/370755368728/scratchpad/rv-page/repro/repro.mjs. It drives the real createDesk, deskWorld, pageOf and pageNode one minute at a time, with the round-9 test's mocks extended (list, blob and branches failures, a push that adds a record file, and a second opening from a kept page store).
  - I ran it against head, and against an extract of 82bb1e0a (round 8) at /tmp/claude-0/s/370755368728/scratchpad/rv-page/r8.
  - Times below are as the page draws them: 18:00Z shows as 12:00 pm.

## The calls
**B1: passes.**
- **Branches failing from minute 0, first open, nothing kept:** minutes 0-1 show no block. From minute 2 to minute 11 the block says "Can't read" / "So nothing from Service-Desk shows, …", with no time and no "after". The Now row is not drawn at all. listAt stays null while the desk's own read finishes every minute.
- **The commit list failing from minute 0:** the same result.
- **The desk-read failure path is unchanged:** timeline.js:412 still builds `read` the same way, and the change at tl-page.js:719 and :532 applies only when `read.page` is set. The Builder's desk-read test (ok 1827) passes.

**Q2: passes for a page read whole in this opening.**
- **Branches failing from minute 5, push at minute 8:** the time holds at 12:04 pm through minute 7. At minute 8 it moves once to 12:08 pm, when the push shows. It then holds through minute 15.
- **The push adds a record file:** same result.
- **The push's blobs also fail:**
  - Minutes 8-9: the list is not drawn and the time stays at 12:04 pm.
  - Minute 10: the blob is given up, the push is drawn, and the time moves to 12:10 pm.
  - This is the Builder's noted case.
- **Trying to break it:**
  - The time only moves when `done()` is true, and `done()` is false while a compare or a commit-list page is outstanding (scheduler.js:2537-2548). So a branch change can't move the time past an unread push.
  - In this opening the list is drawn only when it is whole, so I found no case where the held time stays behind an event that is drawn.

**N1: done.** scheduler.js:700-704 now says rounds stop with the opening and that `pageWanted` stays set once the page is shown in this opening. The code is unchanged.

**N3: done.** The doc comment now sits directly above `branchesDue` at scheduler.js:2623-2624.

## Findings
**B2 (blocking).** At a later open whose page reads fail from the start, the time is this opening's desk read, not the kept read's.
- **Repro** (`laterq2`, `later`, `laterpush0` in repro.mjs):
  1. The first opening reads everything, and its read is kept at 12:03 pm.
  2. Two hours later the page opens again. Main has moved to a push made at 12:07 pm, and the page's branches pages fail from minute 0.
- **What head draws, minute 2 onward:**
  - The block says "Can't read since 2:00 pm" / "So nothing from Service-Desk after 2:00 pm shows".
  - The Now row says "Now · 2:00 pm".
  - The list drawn is the kept list (two commits, at 11:00 am and 8 Dec). It is greyed (`unread` all true) and does not include the 12:07 pm push.
  - The compare was read (the reader's version went from 6 to 10), but timeline.js:233-241 keeps drawing the kept list until this opening's read is whole, which needs `branchesChecked`.
- **Why this breaks L-0093:** it says the time is "the kept read's time where this opening has not read it whole". The words "nothing after 2:00 pm shows" are untrue when a 12:07 pm commit on main is missing. The time names a read that the drawn list does not hold, which contradicts the commit's own claim that "the held time names the newest read the drawn list holds".
- **The same happens with no push** (`later`): head shows 2:00 pm while the kept read is 12:03 pm.
- **Two causes:**
  1. Already in round 8 (82bb1e0a gives the same 2:00 pm): `savePage` overwrites the restored read's `keptAt` with this opening's desk read, because `pageAsOf` is null (scheduler.js:686-687, `const at = st.pageAsOf != null ? st.pageAsOf : st.lastSuccessAt; … reader.setKeptAt(at)`). `pageReads.at` then falls back to that value (:936).
  2. New in round 9: `st.pageAsOfVersion` starts undefined, so on the first finished read with `done()` and `checked`, `st.page.version !== st.pageAsOfVersion` is true even while failing. That sets `pageAsOf` to this opening's read (scheduler.js:1869-1871). The probe shows `pageAsOf` set at 20:00 on head, and still unset on round 8.
- **What a fix must do:** both routes need fixing for the kept time to hold. For example, seed `pageAsOfVersion` from the restored version, and don't move `keptAt` while the restored read hasn't been read whole and the page's reads are failing.
- This is outside the four calls and mostly predates this round. I treat it as blocking because it is the L-0093 case and the words shown are false. The CoS may rule it a follow-up instead.

**N4 (not blocking): "Can't read since" can now name a time after reads began failing.** In the Q2 run, branches have failed since 12:05 pm, but after the push the block says "Can't read since 12:08 pm" (12:10 pm in the blob case). This follows from the CoS's chosen form (the time names the newest read the list holds), and the second line stays true. The first line reads as "failing since". I'm flagging it for the Design reviewer and the CoS: it is plain, but not literally accurate.

**N5 (not blocking, unchanged):** the "Checking Checking" pill text shows beside the block in the later-open repro. This is not part of this round's diff.

## Open questions
1. B2: should a later open whose page reads fail before this opening reads the list whole keep the kept read's time (my reading of L-0093's parenthetical), or does the CoS accept this opening's first desk read there?
2. N4: should the block's first line keep the list's time after a compare moves it, or keep the time of the first failure? That is a wording call for the CoS or the Design reviewer.
3. My standing instructions point to a reviewer checklist at docs/archive/OPERATING_MODEL_v2.5.1.md §12 under L-0112. Neither the file nor L-0112 exists in this checkout (`find` and `grep` of docs/LEDGER.md found nothing), so I followed the brief's Reviewer list.
4. The "What this means for you" pull-request-body check doesn't apply here: these are two Builder commits with no pull request body. It applies when item/P-005's pull request is reviewed.

## Files
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page/src/lib/scheduler.js (:686-687, :700-706, :936, :1866-1872, :2582-2583, :2623-2624)
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page/src/lib/tl-page.js (:530-532, :719-721)
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page/src/public/timeline.js (:233-241, :340, :412-418)
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-page/tests/desk/s025-cant-read-first-open.test.mjs
- Repro script: /tmp/claude-0/s/370755368728/scratchpad/rv-page/repro/repro.mjs
- Runner logs: /tmp/claude-0/s/370755368728/scratchpad/rv-page/logs/ (head-S-0xx.tap, base-S-0xx.tap, unit.txt, *-status.txt)
- Comparison script: /tmp/claude-0/s/370755368728/scratchpad/rv-page/cmp-tap.py

Memory: none used, and nothing new to save.
