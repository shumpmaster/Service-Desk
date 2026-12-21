*Recorded verbatim by the Orchestrator from the Reviewer's return on build/builder/S-020-mainline at 397501c9, round 3 of the main-line review (briefs docs/briefs/P-005-S-020-mainline-review-3.md and before).*

Verdict: FAIL
Outcome: A device that kept its read still shows no "A spec is frozen" when an earlier push only edited the drafted spec, even though the later freezing push meets every condition the brief and the commit name. In that flow a fresh device shows the event.

**Checklist used.** My instructions point to docs/archive/OPERATING_MODEL_v2.5.1.md §12 (L-0112), but that file is not in Service-Desk: `ls docs/archive/` gives "No such file or directory". Earlier reviews hit the same gap (reviews/541/reviewer.md:6). I reviewed against AGENTS.md:74, the CLAUDE.md landing steps and the brief. The rule that a PR body must open with a plain "What this means for you" paragraph does not apply here. There is no pull request for build/builder/S-020-mainline: `gh api repos/shumpmaster/Service-Desk/pulls?head=…&state=all` returned nothing. This is not a finding.

## What I ran
I used detached worktrees at 397501c9 and 7c3ecee5, each with `npm ci` and its own TMPDIR, set `S018_CLONES=/tmp/claude-0/s/249873984055/scratchpad/clones`, and ran Node v22.23.5. I removed both worktrees and the temporary directories afterwards.
- **Unit tests:** `npm --prefix src test` at 397501c9: 1990 tests, 1990 pass, 0 fail.
- **Build:** `npm --prefix src run build`: "build: PASS (3 connected projects; 58 page modules in step)".
- **Mirror copy:** `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: identical.
- **Surface guard:** `python3 governance/checks/surface_guard.py diff --range 7c3ecee5..397501c9 --branch build/builder/S-020-mainline`: "OK: 1 commit(s) … checked", exit 0.
- **Locked runners at both shas (TAP):** the two shas give identical totals:

| Runner | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| S-020 | 518 | 333 | 106 | 79 |
| S-023 | 525 | 347 | 98 | 80 |
| S-024 | 533 | 356 | 97 | 80 |

  The sets of test names and of failing test names are the same at both shas. After stripping durations and test numbers, the TAP output matches line for line, except 16 lines in S-023 that are Node runtime stack frames (scheduling order), not failure messages. The failures were already there at 7c3ecee5; this commit adds none and fixes none. Outputs are in /tmp/claude-0/s/249873984055/scratchpad/rv3-{old,new}-S-02{0,3,4}.tap and /tmp/claude-0/s/249873984055/scratchpad/rv3-new-unit.tap.
- **Revert check:** on a copy of 397501c9 with both scheduler.js files taken from 7c3ecee5, tests/desk/s020-mainline-kept.test.mjs gives `not ok 5 - round 4 (S-020 AC47) …` and passes the other 5, as required.
- **Probe:** a throwaway script (deleted) drove createPageReader and readTimeline at both shas through keep/restore, as the tests' `pushTo` and `readAt` do. It compared the kept device with a fresh device at the same head. Results are below.

## Findings

**1. Blocking: an earlier edit push stops a later freezing push from being dated.** src/lib/scheduler.js:2385-2391 (same lines in src/public/lib/scheduler.js), with `pushedChanges` at :2707-2716.
- **Reproduction.** Drafted at H, read and kept. One-commit push H2 edits the drafted body; its text is read and kept. One-commit push H3 freezes the spec, with `frozen_at` set to H3's sha or H3's day.
  - Kept device: `[]`, in one session and across keep/restore.
  - Fresh device at H3: `[specs/S-040.md@H3]`.
- **Why this is not one of the listed limits.** The H3 push is one first-parent commit and changes the spec. The text before it (H2's) is held and not frozen, and the new text is frozen. That is exactly the case the brief and the commit say is now dated. It is not "a second push before the freezing text is read": H2's text was read.
- **Cause.**
  - At H2, `grown` is set to H and `pushed` to {H2, was S1}.
  - At H3, `pushedChanges` returns null because H2's push was not a freeze, so nothing is folded into `changes`.
  - `s.pushed.delete(p)` then runs, and because `s.grown.has(p)` is still true, the `!s.grown.has(p)` branch never records a `pushed` for H3.
  - In form(), `heldHolds` then gives false.
- **Real flow.** This is the usual way a spec is made: edited on main while drafted, then frozen.
- **Possible fix (Builder's call).** For a single-parent push, held history plus the push commit is the whole history at the head whether or not the push froze anything. So a settled `pushed` could be folded on every later change, not only on a freezing one. Folding a non-freezing push only makes the history whole; it dates no event by itself. The same change would also cover the "old text not held" and "second push before the freezing text is read" limits for single-parent pushes. Either way, add a test for this flow.
- **Wording.** The commit's Outcome line ("now shows … at the freezing push, as a fresh device does") claims more than holds in this flow.

**2. Not blocking: `pushed` is stored, restored and cleared consistently with `grown`, and I found no case where a stale `pushed` dates a wrong event.** Checked against the code and the probe:
- **Restore:** kept only where `grown` holds the path (:2297). A keep with `pushed` but no `grown` restores to `pushed {}` and gives no event.
- **Keep:** written beside `grown` (:2324).
- **Main rewritten:** cleared with `grown` (:2346). A diverged compare leaves `pushed {}`, `grown {}` and the commit list read again.
- **Other clears:** on file removal (:2372), when the spec's history is read (:2606), and whenever the spec changes again (:2387).
- **Same blob:** a later push that leaves the spec alone keeps the event at H2 on both devices.
- **Probe comparisons, kept device then fresh device:**
  - Freeze, then unfreeze: [] and [].
  - Freeze with no `frozen_at`, then a body edit: [] and [].
  - Freeze with `frozen_at` = sha, then a body edit: H2 and H2. This was a mismatch at 7c3ecee5, so it is improved.
  - Merge with `frozen_at` = merge day: M and M. Improved the same way.
  - Merge with `frozen_at` = an earlier day: H and H.
  - Merge with no `frozen_at`: [] and [].

  `pushedChanges` reads line 3 with the same normalisation as `heldHolds`. It is only a precondition: the date still comes from recordevents.js `frozenBy`, so a disagreement could only lead to no event. List order does not matter, because `placedOf` sorts by the line (src/lib/eventbase.js:249).

**3. Not blocking: S-025 AC4 (no history read).** After each push in my probes the plan held only `blob` reads. The new tests assert the same. The new `pushed` field goes into the kept form without a store-version bump. That is fine: PAGE_STORE_VERSION 2 came in with 7c3ecee5, which is not on origin/main (main has no PAGE_STORE_VERSION), so no device holds a shipped v2 keep. If v2 has shipped by the time this lands, that would need another look.

**4. The limits, judged against the plan:**
- **(a) Multi-commit push:** within the brief's words. The kept device gives no event, never a guess. The second new test covers it.
- **(b) Old text not held:** within the brief's words. But see finding 1: for a single-parent push, the old text is not actually needed to know the history.
- **(c) Second push before the freezing text is read:** gives no event (probe: kept [], fresh H2). This is not among the cases the brief allows as a limit. It is acceptable as "no event rather than a guess", but finding 1's fix would remove it.
- **(d) Freezing merge whose `frozen_at` names a commit on the merged branch:** kept [], fresh M. No event, not a wrong one. The brief's "one new commit on main's first-parent line" fits a merge, so this is a fair recorded limit.
- **(e) `frozen_at` day earlier than the push day:** both devices give H, the commit where line 3 still read `drafted`. AC47 holds because the two devices agree. Against :606's rule ("the main-line commit after which the spec's line 3 starts `status: frozen`"), though, that date is wrong. It comes from `frozenBy`'s day rule (src/lib/recordevents.js:314-329), which predates this commit. Not this commit's fault and not blocking here, but it is a fault, not a limit (open question 1).

**5. Not blocking: authorship and trailers.** Author and committer are `builder <builder@agents.invalid>`. One trailer paragraph, parsed by `git interpret-trailers --parse`, holds `Outcome:`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-4` and `Spec: S-020`. No co-author or model lines. The subject is plain (AGENTS.md:74). Its parent is 7c3ecee5, and it touches only src/** and tests/desk/**.

## Open questions
1. `frozenBy`'s day rule dates a freeze at the last change on or before `frozen_at`, even when line 3 there was not yet frozen (finding 4e). Should that go to a later item as a fault against S-020 :606, rather than be recorded as a limit?
2. The reviewer checklist named in my instructions, docs/archive/OPERATING_MODEL_v2.5.1.md §12 and L-0112, is still missing from Service-Desk. Should the instructions point at AGENTS.md?
3. The Design reviewer part of this brief was not done here. I acted only as the Reviewer.

Nothing in this report comes from memory; the memory index for this session was empty.
