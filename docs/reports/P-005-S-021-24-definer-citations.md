*Recorded verbatim by the Orchestrator from the helper's return (definer-citations), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

## 1. Outcome
I rewrote the short citations on 16 of the 21 flagged lines as full repository paths with line numbers. On S-021/S-022/S-023/S-024 the facts check against origin/main dropped from 21 findings to 5. I left the other 5 lines unchanged because none of them has a short citation to write out, and I found no repository record that reports them. They go back to the owner (part 4).

There is one new failure. My edits trip `spec_check frozen` on all four specs, both against origin/item/P-005 and against origin/main. Fixing the facts block on the merge to main therefore creates a frozen-spec block in its place (part 5).

## 2. What changed
Branch build/definer/S-021-24-citations (from item/P-005 at 2188963d) is pushed to origin. There are four commits as `definer`, one per spec, each with its own `Spec:` trailer and no co-author line: 2f10f80b (S-021), ca69a423 (S-022), 683542fc (S-023), ed028ac2 (S-024).

How the short forms were resolved:
- **S-021:** its own key at line 11 says v56 = docs/design/mockups/timeline-v56-craft.html, js = docs/design/mockups/build-v57/source/mapleads.js and README = docs/design/mockups/build-v57/README.md. None of these files has changed since the commits the spec pins (2cb0e13, 63e29cf).
- **S-022, S-023, S-024:** `S-020:<n>` and `S-023:<n>` mean specs/S-020.md and specs/S-023.md. Neither file has changed since the spec's pinned commit (07a461ff, ab609184, a6b0fbf4).
- **Bare `:n`:** where a bare `:n` follows a citation that is now a full path, such as ":3553" or ":50", I left it as it is. The check accepts a path followed by a bare ":line".
- **Diff:** `git diff -U0 2188963d -- specs/` touches only these 20 lines and nothing else.

| Spec | Line | Old citation | New citation | Supports the fact |
|---|---|---|---|---|
| S-021 | 58 | v56:1011 | docs/design/mockups/timeline-v56-craft.html:1011 | yes (`touch-action: pan-y`) |
| S-021 | 59 | v56:4291-4296 | docs/design/mockups/timeline-v56-craft.html:4291-4296 | yes (60, ×1.5, on pointerup) |
| S-021 | 60 | v56:7471-7475; v56:11813-11825, :3553 | docs/design/mockups/timeline-v56-craft.html:7471-7475; docs/design/mockups/timeline-v56-craft.html:11813-11825, :3553 | yes (r8Centre; blLand uses it and `.bl-hit`) |
| S-021 | 61 | v56:4931-4971, :5078-5085, :5731; README:13 | docs/design/mockups/timeline-v56-craft.html:4931-4971, :5078-5085, :5731; docs/design/mockups/build-v57/README.md:13 | yes (fold keys sp/it/ph; opening selects) |
| S-021 | 62 | v56:4865-4872 | docs/design/mockups/timeline-v56-craft.html:4865-4872 | yes (current phase only, planned sprints skipped) |
| S-021 | 63 | v56:5021-5037 | docs/design/mockups/timeline-v56-craft.html:5021-5037 | yes (pan13, v13sync) |
| S-021 | 64 | js:17, :50, :89, :106, :162, :180 | docs/design/mockups/build-v57/source/mapleads.js:17, :50, :89, :106, :162, :180 | yes (26/8/24, 2400 ms, 14 inset, vibrate(4), name, value text) |
| S-021 | 65 | README:27 | docs/design/mockups/build-v57/README.md:27 | yes ("51 assertions … 360, 393 and 414 … All 51 passed") |
| S-021 | 66 (limit) | README:22 | docs/design/mockups/build-v57/README.md:22 | yes for the haptic part; nothing in the repository records "desktop engine" in those words |
| S-022 | 141 | S-020:576-577 | specs/S-020.md:576-577 | yes ("-copying-job.md 6", rolled-up cold readings) |
| S-022 | 164 (edit on continuation line 165) | :75 | dispatch-log/2026-12.jsonl:75 | yes, at fd1bc131 and on origin/main (:75 route build-to-checks, :76 result error). On item/P-005 the file has only 61 lines; the spec pins the log to origin/main at fd1bc131. |
| S-022 | 168 (limit) | "the d2-j3 limit above" | "the d2-j3 limit above (specs/S-022.md:147)" | yes, as a reference to the limit. This is a self-citation: the line was flagged only because it contains the word "platform". The Critic should judge whether this is acceptable. |
| S-023 | 118 | S-020:553 | specs/S-020.md:553 | yes (quoted words present) |
| S-023 | 119 | S-020:409; plan line 140 | specs/S-020.md:409; docs/projects/P-005.md:140 | yes |
| S-023 | 128 | S-020:440 | specs/S-020.md:440 | yes ("Late: the last read was <n> minutes ago …") |
| S-024 | 323 (edits on 324-328) | S-020:708; S-023:59; S-020:553; S-020:719; S-020:710 | specs/S-020.md:708; specs/S-023.md:59; specs/S-020.md:553; specs/S-020.md:719; specs/S-020.md:710 | yes, each quote is on its line (the elisions are the spec's own) |

## 3. Checks
- **`spec_check.py facts --base origin/main --root .`:** 21 findings before, 5 after. The 5 are exactly the lines in part 4.
- **`v3_checks.py freeze --base origin/item/P-005`:** OK.
- **`trace`:** FAIL with 2 findings: S-022:45 AC3a and S-023:62 AC14. `joins`: FAIL with 19 findings. Both outputs are identical to the same runs at 2188963d, so these existed before my change.
- **`check_all.sh . origin/item/P-005`:** compared with the run at 2188963d, the only differences are the new `spec_check frozen` failure (4 findings) and a NOTE about definer-lane paths. The failures that existed before are review_check lint (reviews/S-018/census.md, 2 findings), trace and joins.

## 4. Left unchanged, for the owner (brief rule 3)
None of these five lines has a short citation to write out, and I found no repository record to cite instead:
- **S-022:167**, "No locked expectation is changed by AC4 or AC5. The only stall expectations are cases/ac8's …"
  - It cites no line, only directories.
  - The "only" claim is a negative that one line cannot prove.
  - The ac8 expectations are tests/acceptance/S-018/cases/ac8/S018-AC8-step-stalled.json:153 and S018-AC8-step-running.json:153. "stalled" also appears in many other cases (j1, d3-j4 and others); for example S018-J1-not-kept.json lists it in a `not_in`. I did not audit whether any of those are stall expectations.
- **S-023:137**, the known limit "the 19 failing tests and their causes are the Check author's count (CA)".
  - CA is docs/reports/P-005-S-020-check-author-due-times.md. That file is on origin/main, added in 912a0d16, and is not on item/P-005.
  - It reports the causes case by case, but it does not give the count 19. Its line 11 says "I did not run the build or the tests".
  - The count 19 appears in decisions/questions/P-005-s023-due-times.md:7 on origin/main, which is the question card the owner was asked, not the Check author's count.
  - So the citation, written out, does not support "the Check author's count".
- **S-024:303**, "The first-parent test on today's cases … every adding commit … passes; the exception is 2730c0ce".
  - It cites no line and no command, and no record reports the run. reviews/S-024/plan.md:12 says "Facts :302 report that the test passes … I could not run it myself."
  - That review names the exception as the path queue/Q-028-merge-by-hand.md, while the spec names the commit 2730c0ce.
- **S-024:317**, "52d1a9f0 … adds decisions/questions/P-003-baseline-proof.md".
  - It has no citation. I checked it: `git log -1 --format='%h %cI' 52d1a9f0` gives 2026-11-12T10:08:55-06:00, `git diff --name-status 52d1a9f0^1 52d1a9f0` shows the file added, and the commit is first-parent on origin/main.
  - Adding a command would be new evidence, not a written-out citation, so I left it. The fact is true.
- **S-024:322**, "#473 and #498 were never drafts".
  - It has no citation, and no repository record reports the issue timelines. docs/reports/P-005-S-018-check-author-3d.md:26 describes only an altered sample in which #473 goes back to draft.

## 5. Findings I did not cause, and one I did
- **Caused by this change:** `spec_check.py frozen` now fails on S-021/S-022/S-023/S-024. It fails with base origin/item/P-005 (it was OK at 2188963d) and with base origin/main (1 finding at 2188963d, S-019, which already existed; 5 now). The check allows only a status-word change to "superseded" with a ledger `amends:` entry. L-0100 licenses the correction, but the check cannot see that. So this branch swaps the facts block on the merge to main for a frozen-spec block. Clearing it needs a governance decision, either an allowance in the check or a different route. That is outside my lane.
- **Already there:** trace (2), joins (19), review_check lint on reviews/S-018/census.md (2), and the frozen-check finding on S-019 against origin/main.
- **Spec-text observations (not changed):** S-023:137's attribution of the 19-test count to the Check author does not match that author's record. S-024:303 and reviews/S-024/plan.md:12 name the exception differently (a commit in the spec, a path in the review).

## 6. Files and branch
- Worktree: /tmp/claude-0/s/249873984055/scratchpad/wt-def, branch build/definer/S-021-24-citations, pushed to origin.
- Changed: /tmp/claude-0/s/249873984055/scratchpad/wt-def/specs/S-021.md, /tmp/claude-0/s/249873984055/scratchpad/wt-def/specs/S-022.md, /tmp/claude-0/s/249873984055/scratchpad/wt-def/specs/S-023.md, /tmp/claude-0/s/249873984055/scratchpad/wt-def/specs/S-024.md
- Edit script (scratch): /tmp/claude-0/s/249873984055/scratchpad/cite.py. Check outputs: /tmp/claude-0/s/249873984055/scratchpad/base-all.txt and /tmp/claude-0/s/249873984055/scratchpad/new-all.txt (check_all), plus base-/new-trace.txt and base-/new-joins.txt in the same folder.
- Next: a Critic confirms the table, then L-0100's join. The owner gets part 4's five lines and part 5's frozen-check conflict before the merge to main.

Nothing from memory was used, and I have nothing new for memory.
