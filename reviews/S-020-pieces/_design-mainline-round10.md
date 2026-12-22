*Recorded verbatim by the Orchestrator from the Design reviewer's return on build/builder/S-020-mainline at ce8525c9, round 10 of the main-line design review.*

Verdict: PASS
Outcome: Nothing on screen changes between bc401d22 and ce8525c9. I could not reproduce the one intended change (a re-added spec's frozen row withheld on a kept phone) end to end on any route, because on every route the full desk already shows the correct row at both shas.

**Summary.** This commit changes no CSS, HTML or words. It changes only two copies of scheduler.js, and they are identical. I rendered 159 pages per sha. Every one is byte-identical between the two shas, and so are all 144 pairs of screenshots and their style dumps. That includes six new routes where a spec is removed and added back. On those routes, both builds already showed the correct "A spec is frozen" row. The withheld-row case exists only in the unit state of test 25. That test fails against the base code and passes at ce8525c9. So the change is real, but I could not make it show on a rendered page. I took the pack's "No visible change" path.

**What I ran** (detached worktrees of both shas under /tmp/claude-0/s/249873984055/scratchpad/dr-ml10, removed when done; a TMPDIR per run, emptied after; `S018_CLONES` set as the brief says):
- **Diff.** bc401d22..ce8525c9 touches src/lib/scheduler.js, src/public/lib/scheduler.js (:2304-2313 and :2394-2403) and tests/desk/s020-mainline-kept.test.mjs. `cmp` shows the two scheduler.js copies identical at ce8525c9. No .css or .html file changes.
- **Earlier routes rerun at both shas:** kept.mjs (25 states, routes X, Y, V, U), kept2.mjs (8), routew.mjs (4).
  - Base results are identical to round 12's head results. Base and head match each other in every S-099 event and event count.
- **New remove-and-re-add routes** (scratch repo /tmp/claude-0/s/249873984055/scratchpad/dr-ml10/sim; commits listed in newshas.txt and newshas2.txt there). Kept and fresh phones on each:
  - rk/rf: removed, then added back by a later direct commit.
  - mk/mf: added back through a merge, so the kept phone cannot see the side-branch commit.
  - dk/df: added back as a draft, then frozen again.
  - hk: a kept phone that skips the removal.
  - zk/zf: the test-25 shape — freeze pushed, a same-day merge, then removal and re-add on the freeze day.
  - qk/qf: the same without the merge.
  - Base and head agree on every state. A kept phone always matches the fresh phone. For example, zkA and zfA both give "frozen d226328e", which is the re-add commit and not X2.
- **Captures.** cap.cjs (Playwright + Chromium) on the real style.css, sandbox.css and timeline.css, at 360x740 and 414x896, light and dark. Tags: skM ukM vfM vkB wkM xk3 rkR rkA rfA mkM dkF hkA; home, page and full views.
  - 288 captures. None overflows sideways and none has a page error.
  - The 144 base/head pairs match byte for byte as PNGs, and their text and style dumps (text, size, weight, colour, contrast, width) are equal.
  - No text measures under 4.5:1 in these dumps.
  - The 159 rendered HTML files under kout/ are byte-identical base to head, including zk and qk, which I did not screenshot.
- **Round 13 tests.** Run alone at head: 2 pass. The same test file run against base code: both fail (copy placed briefly in my own detached worktree, then removed). This confirms the change takes effect in the state the test builds.

**Findings**
1. Not blocking. No visible change: checklist Part A item 1 and the pack's "No visible change" rule (governance/domains/design/README.md:492). The change alters which events the page reader holds (src/public/lib/scheduler.js:2397-2403 and :2313). On every route I could build, the rendered output is unchanged. Items 4, 5, 6, 10, 12 and 25 hold equally at both shas.
2. Not blocking. I could not show the intended visible change. The withheld row needs the desk's own read to still hold the old adding commit (the `deskAdding = X1d` argument in tests/desk/s020-mainline-kept.test.mjs:680-716). In the full desk, a re-add sets off a fresh history read, so both builds already showed the correct date. Where this commit does change a screen, the change is the removal of a row: no event rather than a wrong date, per AC1. Removing that row is consistent with item 5 (no made-up figures).
3. Not blocking, already present before this change. The text dumps report `-apple-system`/`system-ui` as the first font family, not IBM Plex Sans (item 23). The same holds at base.

**Open questions**
- For the Reviewer, not a design finding. On route dk (removed, drafted again on 2027-01-06, frozen again on 2027-01-07 with the same text, frozen_at 2026-12-20), both builds and fresh phones date the freeze to the pre-removal commit 0a33d6d0. That follows the spec's own frozen_at date, so it may be intended, but someone should confirm it against AC1/AC47.

Evidence files:
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml10/shots (report.json and 288 PNGs)
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml10/cap.log
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml10/rr-base.log
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml10/rr-head.log
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml10/rr2-base.log
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml10/rr2-head.log
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml10/kout
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml10/tools/rr.mjs
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml10/tools/rr2.mjs

My first combined run hit the 30-minute background limit and was stopped while running the head side. The base side had already finished. I then ran the head side again on its own, and it completed. No memory was used.
