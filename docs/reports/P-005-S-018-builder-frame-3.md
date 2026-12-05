# P-005: the Builder's return on piece 3's open-branch fix (brief docs/briefs/P-005-S-018-builder-frame-3.md), verbatim

*Recorded by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. Tip 13bd248b on build/builder/S-018-github-kinds. It follows unchanged.*

---

## Plain summary
The open-branch fix is done and committed. One locked check fails that passed in round 2: AC61 (#312), the census check, so the locked checks show 75 passed where round 2 had 76. My change did not cause this. The unchanged tip 1988e329 gives the same 75 when run here. The cause is in the records: the census check reads origin/main, which has since gained review files the census puts in no group. A branch whose pull request is open or a draft now shows `other` with GitHub's word "open", the same as its pull request, instead of the made-up "Running". All 17 J1 cases and all 18 J2 value cases from round 2 still pass.

**Tip commit:** 13bd248b53ff8119eaa00e2ca9735a83a7ed3b7b on build/builder/S-018-github-kinds. Author `builder <builder@agents.invalid>`, committer `Claude <noreply@anthropic.com>` as briefed. Trailers: `Agent-Session: session_01QBwHGMvQCRMb5u8iJENsG6/builder-S018-frame-3`, `Spec: S-018`, `Outcome: An open or draft pull request's branch now reads the same word as its pull request instead of the made-up "Running".` Not pushed, not merged.

## 1. Changed
- /tmp/claude-0/s/639346606870/scratchpad/wt-builder/src/lib/events.js
  - Line 281, a branch read as a ref: `pr ? (pr.merged_at ? 'done' : pr.state === 'closed' ? 'other' : 'running') : 'unknown'` became `pr ? (pr.merged_at ? 'done' : 'other') : 'unknown'`.
  - Line 300, a branch seen only through its pull request: `pr.merged_at ? 'done' : pr.state === 'closed' ? 'other' : 'running'` became `pr.merged_at ? 'done' : 'other'`.
  - In both places the word was already `first(pr.state, NR)` for `other`, so it is GitHub's value as the record holds it. A merged branch is unchanged (`done`).
- /tmp/claude-0/s/639346606870/scratchpad/wt-builder/src/public/lib/events.js: a byte-identical copy.
- /tmp/claude-0/s/639346606870/scratchpad/wt-builder/tests/desk/s018-events.test.mjs: a new test after the closed case (formerly :164), "AC5: a branch whose pull request is open or a draft shows other with GitHub's word "open", as its pull request does, never running".
  - It covers an open and a draft pull request, each on both paths (a ref read, and a branch seen only through its pull request).
  - For each, it asserts the branch is `['other', 'open']`, that this equals its pull request's state and word, and that no event is `running`.
  - It fails against 1988e329's events.js (`not ok 17`, pass 18, fail 1) and passes with the fix.

## 2. Why
Reviewer round 2, finding 1 (blocking): AC5 and J2 give no mapping for an open or draft pull request's branch, so it takes `other` with the record's own word, as the pull request itself (:254) and a closed branch already did.

## 3. Verified (Node v22.23.5)
**Probe** (/tmp/claude-0/s/639346606870/scratchpad/probe/branch-states.mjs; outputs in before.txt and after.txt in the same folder). Same result on both paths.

Before (1988e329):
```
pull request/T1 | other | "open"
pull request/T2 | other | "open"
branch/build/builder/t1 | running | "Running"
branch/build/builder/t2 | running | "Running"
branch/build/builder/t3 | other | "closed"
branch/build/builder/t4 | done | "Done"
```
After (13bd248b):
```
pull request/T1 | other | "open"
pull request/T2 | other | "open"
branch/build/builder/t1 | other | "open"
branch/build/builder/t2 | other | "open"
branch/build/builder/t3 | other | "closed"
branch/build/builder/t4 | done | "Done"
```
In both, t1 is open and t2 is a draft (`state: 'open', draft: true`).

**Locked checks:** `node --test tests/acceptance/S-018/`
- After: `# tests 398` / `# pass 75` / `# fail 321` / `# skipped 2`
- Before, at 1988e329 run here: `# pass 75` / `# fail 321` / `# skipped 2`
- A diff of the ok and not-ok lines before and after is empty.
- Skipped: #107 (J17) and #398 (J8), as in round 2.
- J1 passing: all 17 of round 2's (-awkward-more, -branch, -check, -commit, -deploy-approved, -deploy-no-approval, -merge-agent-commit, -merge-chief-of-staff, -merge-none, -merge-orchestrator, -not-kept, -not-kept-unnamed, -offset-unknown, -other-project-forms, -pull-agent, -pull-owner-head, -rerun), plus #313, #358 and #359.
- J2 passing: all 18 value cases (#378-#395), plus coverage #376 and colours #396. #377 (model-step) still fails, as before.
- AC passing: #290, #292, #293, #294, #295, #298, #300, #301, #303, as in round 2.
- The one difference from round 2: #312, AC61 "the census check, run as the spec writes it, prints its pass line", fails with `SD origin/main reviews/S-018-pieces/_design-reviewer-round2.md: no group`, and the same for _design-reviewer.md, _reviewer-round2.md, _reviewer.md and reviews/S-019/_plan-review-round1-critic.md. Those files reached origin/main after round 2 ran (for example 10731bfe at 23:56:17 UTC; round 2 ran 23:39 to 23:55).

**Desk suite:** `npm --prefix src test` gave `# tests 1613` / `# pass 1613` / `# fail 0` / `# skipped 0`. That is one test more than round 2's 1612: the new one.

**Build:** `npm --prefix src run build` gave `build: PASS (3 connected projects; 41 page modules in step)`.

**Copies:** `cmp` printed nothing for either file: `events.js identical`, `states.js identical`.

**Surface guard:** `python3 governance/checks/surface_guard.py diff --range a311606b..build/builder/S-018-github-kinds --branch build/builder/S-018-github-kinds` gave `OK: 3 commit(s) in a311606b..build/builder/S-018-github-kinds checked (0 merge(s) skipped, 0 exempt, 0 human)`, exit 0.

**git status:** `nothing to commit, working tree clean`. The branch is 1 commit ahead of origin/build/builder/S-018-github-kinds and was not pushed.

## 4. Undone
- As briefed, the non-blocking findings stay for later pieces: Reviewer round 2 findings 6-11 and Design round 2 items 4-8. These include the gone run's writer, the empty run and status titles, the `context: description` title, a build-branch `who` with no trailer, T11_TAKEN, prOutcome, `waits_on_owner`, and the trailer labels.
- AC61 (#312) is not fixed. It is not mine to fix (see 5).

## 5. Needed outside my surface
- Census or records owner (the definer under a brief): AC61's census check now fails on origin/main because nothing groups reviews/S-018-pieces/*.md and reviews/S-019/*.md. Either the census (specs/_S-018-census.md) gives them a group, or the records move. This is independent of this branch.
- Check author (Reviewer round 2's request, repeated): a locked case for an open or draft pull request's branch. Today only my unit test covers it.

## 6. Open questions
1. Should AC61's failure, caused by records that landed on main after the freeze, be counted against this piece at the Build gate, or noted as an environment change? I recommend noting it.
2. A branch whose pull request has no `state` now reads `other` "not recorded", the same as the pull request (Design round 2, item 6, which notes AC5 says such a record shows `unknown`). I left this as is, per "touch nothing else".
