*Recorded verbatim by the Orchestrator from the Reviewer's return on build/builder/S-020-mainline at 819b9cf0, round 12 of the main-line review (briefs docs/briefs/P-005-S-020-mainline-review-12.md and before).*

Verdict: FAIL
Outcome: The new `readAt` check fixes the reported p2 case, but it only looks at whether the read head itself is a merge, so a kept phone can still date a freeze at a drafted commit when the history was read at an ordinary commit sitting on top of such a merge.

**What I ran** (on my own detached `--shared` clones at 819b9cf0, 6b1fe908, ce8525c9 and bc401d22; `S018_CLONES=/tmp/claude-0/s/249873984055/scratchpad/clones`; one TMPDIR per run, emptied afterwards; clones removed; I stopped only processes I started)
- `npm --prefix src test`: head 2015/2015 pass, base 2011/2011 pass, both exit 0.
- `npm --prefix src run build`: `build: PASS (3 connected projects; 58 page modules in step)` at both shas.
- `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: exit 0 at both.
- `surface_guard.py diff --range 6b1fe908..819b9cf0 --branch build/builder/S-020-mainline`: `OK: 1 commit(s) ... checked`, exit 0.
- Locked runners, base vs head. All three fail at both shas, and the names of the failing tests are identical at both, so 819b9cf0 adds no failures:
  - S-020: 333 pass, 106 fail.
  - S-023: 347 pass, 98 fail.
  - S-024: 356 pass, 97 fail.
  - The counts match round 11. An example of the old failure: "J15 awkward ... 'J4 lists no deploy entry'".
- Revert check: I put 6b1fe908's two scheduler.js files into 819b9cf0 and ran the round-15 tests. All 4 fail, so they do test the change. Test 2 ("left alone keeps its row") fails at base only because it asserts `state.readAt`. Its behaviour is unchanged from base, so it is not a regression test.
- Author and trailers:
  - Author and committer are both `builder <builder@agents.invalid>`.
  - `git interpret-trailers --parse` gives `Outcome:`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-15` and `Spec: S-020`.
  - No model names and no co-author line.
- p2 (from rv11):
  - head: kept and restored both give `[]` where they gave `a1a1` before.
  - base and bc401d22: still `a1a1`.
  - A fresh device at M2 gives `f1f1`.
- sweep5: N=150, seeds 1–6, PREM 0.15/0.3, about 80,700 steps, 0 errs. Writer modes from 6b1fe908, ce8525c9 and bc401d22 switch into 819b9cf0, with removals, re-adds and reads begun at merges.
  - Head and every real writer mode: no case where kept and truth differ.
  - Every "bad" case is `b0/relabel/afterRemoval` (between 2 and 24 per seed). That mode is artificial: bc401d22 stores relabelled to the current version, which a real page refuses.
  - "none" (the kept device shows no event where a fresh one does) rose from about 2.3k–4.7k to about 5.8k–10.3k per seed. That is the cost of the new drop.
- New probe p3, at `/tmp/claude-0/s/249873984055/scratchpad/rv12/scripts/p3.mjs`.

**Findings**

1. **Blocking: wrong date outside L-0113** (src/lib/scheduler.js:2462, `readWhole` at :2761–2766; same in src/public/lib/scheduler.js).
   - `readWhole` decides the history is complete because the read head has one parent. But git's history simplification drops first-parent changes at *any* merge below the head whose text equals the side branch's, not only when the head itself is that merge.
   - p3 is p2 with the read taken at X, a single-parent commit on M1 that leaves the spec alone. Real `git log -- s.md` at X gives `SD, A` (checked with a real repository), the same incomplete history as at M1.
   - A push to M2 (a merge that changes the spec) then gives:
     - 819b9cf0: kept and restored `a1a1` (A, a drafted commit). A fresh device gives `f1f1`, which is the truth by the day rule.
     - 6b1fe908: the same `a1a1`.
   - X→M2 does not restore the spec's text, so this is outside L-0113. It also breaks AC1's "no event rather than a guess". It is the same fault as round 11's blocking finding, so the fix is incomplete rather than a regression.
   - The test is wrong in the same way: "a held history read at a single-parent head is still extended" (tests/desk/s020-mainline-kept.test.mjs, third round-15 test) assumes a single-parent head means a whole history.
   - The fix has to cover simplification at merges below the read head. One possible sign: a held change that is not on the first-parent line from the read head (SD here). That sign alone does not catch every case, for example a merge that reverts main's own change.
2. Not blocking: `readAt` storage looks sound.
   - It is set only when `changes` is set (:2689–2691).
   - It is restored only for a path whose history is kept (:2316) and written in keep (:2358).
   - It is cleared when main is rewritten (:2381), when the file is removed (:2412) and when the history is dropped (:2462).
   - A store without it is treated as read at a merge, which is the safe choice.
   - A head commit missing from `commits`/`extra` also counts as not whole, which is safe too.
   - The restore filter for `adding`/`histLast` (:2307–2308) is correct.
3. Not blocking: owner-facing cost. The Chief of Staff accepted this departure, but it is close to what the owner turned down in L-0112. A spec whose history was read at a merge (most heads on Service-Desk main are merges: 80 of the 151 first-parent commits since 1 December) loses its frozen row on its next change. The row does not come back on its own: the commit itself says no later read here makes it while the adding commit is kept. No spec on origin/main has changed since 1 December, so no row is affected today.

**Open questions**
1. My standing checklist, docs/archive/OPERATING_MODEL_v2.5.1.md §12, is not in Service-Desk. It exists only in /home/user/Personal-Org-Operating-Model, and there L-0112 means "v3.0.0 adopted". The brief's L-0112 and L-0113 are Service-Desk's (/home/user/Service-Desk/docs/LEDGER.md:1501, :1516), so I reviewed against the brief and those entries.
2. The rule about a PR body opening with "What this means for you": I found no pull request for this work (REST search on head item/P-005 returned none, and the build branch is local), so I could not check it. Whoever opens the PR should check it then.
3. Should a spec whose history is dropped be read again (this needs S-025 AC4 revised), rather than lose its frozen row for good?

Files: /tmp/claude-0/s/249873984055/scratchpad/rv12/scripts/p3.mjs, /tmp/claude-0/s/249873984055/scratchpad/rv12/out/ (sweep-1..6.txt, unit-*, build-*, cmp-*, S-0*-{base,head}.tap and .fail), /tmp/claude-0/s/249873984055/scratchpad/rv12/run.sh, /tmp/claude-0/s/249873984055/scratchpad/rv12/sweep.sh. Nothing here came from memory, and I found nothing new worth saving to it.
