# Brief: Builder, piece 13 round 8 (the bell): the count when the cut hides the current phase (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026, under L-0070.*

The Design reviewer failed round 7 (c177f75b) on one point. Fix that point alone.

**The fault.** On a project with a plan, the J14 count ("N new since you looked") is drawn only inside the current phase's heading (src/lib/tl-page.js ~:710). The map's cut hides any heading it leaves empty (levelNode ~:697). The fallback line (~:870) checks whether the tree holds the current phase, not whether that phase's heading is drawn. So when a cut empties the current phase, the count is drawn nowhere.
- **Seen on the real desk:** Model-Lab with "Reviews and checks" shows only "Nothing open matches…", while the bell keeps its dot.
- **Seen in the fixture:** Service-Desk with Research and 3.2.1 off.
- **The bell on its own (745fbe0e) and a project with no plan** both keep the count.

**The fix, by my call.** Follow the code's own rule at ~:869. Whenever the current phase's heading is not drawn on the page, for any reason, the count heads the list on a line of its own, before "Nothing open matches…", as it does for a project with no plan. Change nothing else.

**Tests.** Add desk tests for each case:
- a cut that empties the current phase on a plan project;
- the same cut with a branch switched off;
- a cut that keeps the current phase.

In the first two, the count shows exactly once. In the third, it shows once, in the heading. Check the first case in Chromium at 360 and 414 px with the page's real CSS.

**Where, identity and runs.**
- Work in /tmp/claude-0/s/370755368728/scratchpad/wt-bell on build/builder/S-020-bell.
- Commit as `builder <builder@agents.invalid>` with `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13j` and `Spec: S-020`.
  - End the message with ONE trailer paragraph: `Outcome:`, `Agent-Session:` and `Spec:` on consecutive lines.
  - Never amend, rebase or force. Push the branch when done.
- Run the locked runners S-025, S-024, S-023 and S-020 at a99846bf (base) and at your head, as in round 7.
  - Use `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and a TMPDIR per run, emptied only after that run ends. Give S-025 a job of its own.
  - Compare the set of results per test name.
  - A Reviewer is running in wt-rev-bell; leave its processes alone, and stop only processes you started, by their id.
- Run the desk tests, the build, `cmp`, and `python3 governance/checks/surface_guard.py diff --range a99846bf..HEAD --branch build/builder/S-020-bell`.
- Wait for every run to finish before ending your turn.

Do not read reviews/ or anything named *review*. Return the six-part contract.
