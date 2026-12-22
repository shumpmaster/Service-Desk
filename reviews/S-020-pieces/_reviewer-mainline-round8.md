*Recorded verbatim by the Orchestrator from the Reviewer's return on build/builder/S-020-mainline at 35106a22, round 8 of the main-line review (briefs docs/briefs/P-005-S-020-mainline-review-8.md and before).*

Verdict: PASS
Outcome: The fold at a move is sound: across about 53,000 compared steps no kept device gave a date that contradicts S-020 :120, and every check the brief names passes at 35106a22 exactly as it does at 3449d1fc.

**What I ran** (in my own detached worktrees at 35106a22 and 3449d1fc, plus a third one for the revert check; all three are removed, the per-run TMPDIRs are emptied, and `S018_CLONES` was set to the scratchpad clones)
- `npm --prefix src test`: 35106a22 passes 2006 of 2006 and 3449d1fc passes 2005 of 2005. The one extra test is the new test 22. Both exit 0.
- Build (`npm --prefix src run build`): `build: PASS (3 connected projects; 58 page modules in step)` at both shas.
- `cmp src/lib/scheduler.js src/public/lib/scheduler.js` at 35106a22: identical.
- `surface_guard.py diff --range 3449d1fc..35106a22 --branch build/builder/S-020-mainline`: `OK: 1 commit(s) ... checked`, exit 0.
- Locked runners at both shas, compared line by line on each test's name and `error`/`message` lines, with timings stripped. There is no difference for any of the three:
  - S-020: 518 tests, 333 pass, 106 fail
  - S-023: 525 tests, 347 pass, 98 fail
  - S-024: 533 tests, 356 pass, 97 fail, 80 skipped
  - These counts are the same as round 7's 3449d1fc run.
- Revert check: I put 3449d1fc's two scheduler.js files under 35106a22's tests and ran tests/desk/s020-mainline-kept.test.mjs. Tests 12, 16 and 22 fail and the other 19 pass, so the new code is what makes the new assertions pass.
- Test diff: in tests 12 and 16 only the held-history assertion changed, from `[H]` to `[P1, H]` (s020-mainline-kept.test.mjs:372, :437). Their event answers (`[]`) are unchanged. Test 22 (route V, :558-603) also checks that a record that is no longer current at the move is dropped without being folded.
- Author and trailers: 35106a22 has author and committer `builder <builder@agents.invalid>`, a single parent 3449d1fc, and trailers `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-11` and `Spec: S-020`. There are no co-author lines, and no model names in the message or the diff. It has an `Outcome:` line in the trailer paragraph, as 3449d1fc does.
- Sweep: round 7's sweep4.mjs, with hidden change-and-restore moves excluded, N=300 per seed.
  - 35106a22 with 3449d1fc as an earlier writer build: seeds 1-12, about 53,000 compared steps, no errors.
  - Each build alone: seeds 1-6.

**Is the fold sound?** Yes, by reading the code (src/lib/scheduler.js:2413-2421) and by the sweep.
- A record whose `at` is the tree last taken is a main-line commit whose blob is unchanged up to `filesAt`.
- Folding it (singleParentChanges, which checks for one parent equal to `grown`, else pushedChanges) gives a history that is whole to `filesAt`. Marking `grown` as `filesAt` claims nothing more.
- After the fold, heldHolds still walks every first-parent commit from the move to `filesAt` with the day rule. So a date can move only through what L-0113 already allows.
- In the sweep, every kept-versus-fresh difference at 35106a22 falls in the sweep's class "kept = :120's first-parent answer". None is in the classes "fresh = truth" or "neither", so there is no wrong date.

**Findings**
1. Not blocking. Kept and fresh devices still differ in some cases, and the fold makes this more common (src/lib/scheduler.js:2413-2421).
   - Cause: the fresh device reads GitHub's file history. At a merge whose spec text equals its second parent's, that history follows only the second parent. It therefore leaves out first-parent commits that a kept device holds.
   - Effect: in those cases the fresh device gives no event, or an earlier day-matched commit. The kept device gives the answer :120 defines.
   - How often:
     - 3449d1fc alone already does this for day-dated freezes: 4/2/2/2/8 cases on seeds 1/3/4/5/6.
     - 35106a22 alone adds commit-named cases: 16/8/10/8/16 on the same seeds.
     - Example: seed 1, trajectory 28. A draft one-commit push e8862e56 is followed by merge 42076c0c, whose second parent has the same text, with `frozen_at: e8862e5644`. The kept device now shows e8862e56. The fresh device shows nothing. Before this commit the push record was dropped there, so the two matched.
   - Why not blocking: the event the kept device adds is :120-correct, and the fresh device's missing event is allowed by AC1. It is still an AC47 "same list" difference that L-0113's wording, which covers only a change and restore inside one move, does not describe.
2. Not blocking. The commit message says the fold covers "a freeze seen arriving as a one-commit push". In fact it folds any current one-commit push, frozen or not, as its own code comment says. The difference in finding 1 comes from such non-freezing pushes.

**Open questions**
- Finding 1: should L-0113's limit name this case (a merge whose text equals its second parent's, which drops first-parent commits from the fresh history), or is it a fresh-device question for later?
- Your instructions to me cite docs/archive/OPERATING_MODEL_v2.5.1.md §12 as a reviewer checklist, and say this repository keeps v2.5.1's process "per L-0112". That premise does not match what I found:
  - The file is only in /home/user/Personal-Org-Operating-Model/docs/archive/, and its §12 is the "Starter kit" (a repository skeleton), not a checklist.
  - This repository runs model 3.10.0 (/home/user/Service-Desk/governance/OPERATING_MODEL_VERSION).
  - L-0112 is the kept-freeze ruling (/home/user/Service-Desk/docs/LEDGER.md:1501), not a process rule.
  - This review covers a commit on a local branch with no PR, so the "What this means for you" PR-body rule had nothing to apply to. I did not turn it into a FAIL. Please confirm which checklist you meant.

Files kept for evidence: /tmp/claude-0/s/249873984055/scratchpad/rv8-out/ (unit-*.txt, build-*.txt, S-020/S-023/S-024-{head,base}.tap). /tmp/claude-0/s/249873984055/scratchpad/rv8-run.sh is the runner I adapted from round 7's run.sh. The Design reviewer's worktrees in /tmp/claude-0/s/249873984055/scratchpad/dr-ml8/ were left alone. I used nothing from memory, and I have nothing new to suggest saving.
