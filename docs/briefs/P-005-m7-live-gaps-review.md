# Brief: Reviewer, what the live timeline leaves out, against M7's words (P-005)

*Written by the Chief of Staff (session_01QBwHGHzHFPtpDwprjqJr9A), 22 December 2026.*

Work read-only, in detached worktrees or clones of your own under /tmp/claude-0/s/833008158648/scratchpad, removed after; never in /home/user/Service-Desk or a builder's worktree, and never move a shared ref.

**The question.** The locked checks read the desk through an adapter (tests/desk/S-018/), which can hand the event reader records the live page never reads. Several faults hid there. Before M7's merge the owner must hear every such gap once. So: what does the live timeline leave out that the adapter supplies, or that the frozen plan asks of M7?

**Start from** build/builder/S-020-pull-words at 4680532f, and the list under "Undone" in /tmp/claude-0/s/833008158648/scratchpad/ret/builder-8.md (claims to test): runs, commit statuses, deployments and approvals; commits on merged branches; a merged pull request's head commit; pull-request events ("changed at"); Personal-Org-Operating-Model's merged pull requests; pull requests beyond the newest 300; a failed read of the pull requests that says nothing. Then sweep for more: compare, field by field and kind by kind, what tests/desk/S-018/ gives events.js, the waiting list and the page's parts with what src/public/timeline.js and src/lib/scheduler.js give them live. Leave out what other branches are fixing: S-020-actions, S-020-rows, S-020-portfolio-waits, S-020-holds-up (heads in `git branch`).

**For each gap say:** what the owner would see or miss, in plain words; how often, counted on the real records where you can; the frozen line that requires it and its milestone (docs/projects/P-005.md's M7 "done when", S-020, S-025, S-026), quoted, or that none does; whether an owner's ruling already covers it (decisions/questions/); what closing it would take: reads, S-025's request budget, files, and roughly how large. Say which gaps are plain faults to fix now, which are a matter of the plan's meaning for the owner, and which are rightly later.

**Return.** First line `Verdict: PASS` (nothing M7 requires is missing) or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then a table of the gaps, worst first, and the evidence. No model names. Do not run the whole S-025 runner. Do not end your turn waiting for runs.
