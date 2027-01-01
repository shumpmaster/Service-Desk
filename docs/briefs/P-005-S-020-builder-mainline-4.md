# Brief: Builder, main-line dating round 4: the freezing push on a kept device (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 21 December 2026, under the owner's pace ruling (L-0070). Confirmed by runs, not another review round (part 50, "Runs, not a round").*

**Where.** /tmp/claude-0/s/249873984055/scratchpad/wt-mainline, on build/builder/S-020-mainline at 7c3ecee5. Touch only src/** and tests/desk/**.

**Read** the Reviewer's round 2, /tmp/claude-0/s/249873984055/scratchpad/returns/reviewer-mainline-2.md, finding 4's remaining case: a device that kept its read before a spec drafted on main is frozen never shows "A spec is frozen", while a fresh device does (S-020 AC47). **Change:** when an ahead push's compare gives exactly one new commit on main's first-parent line and that push changed the spec, that commit is the spec's last main-line change; if the spec's text before it does not read `status: frozen` on line 3 and its new text does, that commit is the freeze commit (S-020 :606's rule), so the kept device dates the frozen event there, exactly as a fresh device would. Make no history read (S-025 AC4) and no guess (AC1): any other case (several first-parent commits in the push, the old text not held) keeps today's "no event" and is recorded as a known limit by the Chief of Staff. Test it on a kept device and a fresh one (the Reviewer's reproduction: drafted at H, push H2 freezing it, then H3: both devices show the event at H2), and a two-commit push still gives no event on the kept device; revert the change on a copy and see the new test fail.

**Identity.** `git -c user.name=builder -c user.email=builder@agents.invalid commit`; a plain subject; ONE trailer paragraph: `Outcome: <one plain sentence>`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-4`, `Spec: S-020`. No model names, no co-author lines. Never amend or force; push with `git push origin build/builder/S-020-mainline`.

**Run.** `npm --prefix src test` with `S018_CLONES=/tmp/claude-0/s/249873984055/scratchpad/clones`, the build, `cmp` of each touched lib file with its copy, and the S-020, S-023 and S-024 locked runners at 7c3ecee5 and your head compared per test name and by failure messages (not S-025). A TMPDIR of your own under /tmp/claude-0/s/249873984055/scratchpad/bm4-tmp, emptied after each run ends; stop only processes you start, by id. Do not end your turn waiting for runs.

Return the six-part contract.
