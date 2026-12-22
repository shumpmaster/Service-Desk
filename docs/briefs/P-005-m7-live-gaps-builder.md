# Brief: Builder, the plain faults in what the live timeline leaves out (P-005, S-020, M7)

*Written by the Chief of Staff (session_01QBwHGHzHFPtpDwprjqJr9A), 22 December 2026.*

Worktree /tmp/claude-0/s/833008158648/scratchpad/b10, branch build/builder/S-020-live-gaps, from build/builder/S-020-pull-words at 4680532f (in review now). The Reviewer's return, whose gap numbers are used here: /tmp/claude-0/s/833008158648/scratchpad/ret/reviewer-live-gaps.md. Check each claim before building on it.

Build, each as a commit of its own, cheapest first:
- **4. A merged pull request's who, session, head commit and commits,** from the merge commit's parents and the commits already held. No new read.
- **2 and 3. Pull requests beyond the newest 300, and Personal-Org-Operating-Model's merged ones,** as rows built from the merge commits already held, marked "reconstructed" as S-020 AC2 (:426) asks, each field no record holds "not recorded", replaced by the real row where one is read, never doubled. Do not lift S-001's cap.
- **5. A failed read of the pull requests** says so on the page in one line, AC16's can't-read state (:553), without holding the page back.
- **6. Home's strip** takes the dots of every project whose list the device holds (AC9). For a project not yet opened, do not draw an empty strip as if nothing happened: say what the frozen words allow and what you did.
- **9. Ahead's "Not milestones yet"** reads intake/later-work.md (AC52, AC55).
- **8. A card that went missing** (S-023 AC2, AC3): the further call for the status file's history, only when it happens.
- **10. Gate cases and old question files** open in the desk's reader (AC13), read when opened, not before. build/builder/S-020-actions already reads a waiting gate's case (its newest commit): use its way, so that the two join.

**Not yours:** 1, 7, 11 and 12 (with the owner), 13 and 14 (M8).

Every new count of requests stays inside S-025's figures; give them before and after. Prove each through the real `createDesk` and `deskWorld`, not the adapter. Other branches change timeline.js, tl-page.js and scheduler.js now (S-020-rows, S-020-actions, S-020-portfolio-waits): keep edits small and say what conflicts in a trial merge.

Commit as `git -c user.name=builder -c user.email=builder@agents.invalid commit`; every commit has one trailer paragraph: `Outcome: <one plain sentence>`, `Agent-Session: session_01QBwHGHzHFPtpDwprjqJr9A/builder-10`, `Spec: S-020`. No model names anywhere. Do not touch tests/acceptance/** or governance/**. The Reviewer's sort of the red locked checks, with causes and lines, is /tmp/claude-0/s/833008158648/scratchpad/ret/reviewer-red.md; the numbered failures are in /tmp/claude-0/s/833008158648/scratchpad/fails.json. Check each cause yourself before fixing it. Fix the desk so it does the thing for real; never make the adapter report what the desk does not do. Keep src/lib and src/public/lib in step (`npm --prefix src run sync`, then `run build`). Add tests in tests/desk/ that fail when your fix is reverted. This machine is shared with other builders and a long run: run the locked files your change can reach (under the S-025 runner's hooks, S018_CLONES=/tmp/claude-0/s/833008158648/scratchpad/clones, a TMPDIR of your own), before and after, compared by test name and failure message, then the desk suite (`npm --prefix src ci && npm --prefix src test`) once at the end, and `python3 governance/checks/surface_guard.py diff --range 4680532f..HEAD --branch build/builder/S-020-live-gaps` and v3_checks scope. Do not run the whole S-025 runner. If the frozen plan's words don't settle a choice, don't build either reading: say so in your return.

**Return** the six-part contract: changed (by file) · why · verified (command + output) · undone · needed outside your surface · open questions. Do not end your turn waiting for runs.
