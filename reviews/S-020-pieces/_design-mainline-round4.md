*Recorded verbatim by the Orchestrator from the Design reviewer's return on build/builder/S-020-mainline at f67bfe74, round 4 of the main-line design review.*

Verdict: PASS
Outcome: Commit f67bfe74 changes one thing on the page: a device that kept its read now shows "A spec is frozen" after an edit push and then a freezing push, and its Timeline then matches a fresh device's. Home and every other screen render the same as at 397501c9.

**What I ran** (Design reviewer's part only; all files outside the repository, under /tmp/claude-0/s/249873984055/scratchpad/dr-ml4/)
- **Worktrees.** Made detached worktrees at 397501c9 (`base`) and f67bfe74 (`head`) and ran `npm ci` in each. Both are now removed and the TMPDIRs emptied. Every process I started has exited.
- **Made-up history.** In a copy of the round-3 scratch repository (dr-ml4/sim), main is 805e9c64 and then:
  - C1 8d357c48: S-099 drafted
  - C2 96f564bb: an edit push, the body changes and status stays drafted
  - C3 9ade7b9a: the freezing push, `status: frozen   frozen_at: 2026-12-22`
  - C4 8e774a90: a later push that does not touch the spec
- **Two devices** (dr-ml4/tools/kept.mjs, through the real api.js, scheduler and timeline renderers):
  - A kept device opened at C1, C2, C3 and C4 in turn (k1 to k4), keeping its page store between openings.
  - A fresh device opened at C3 (f3) and at C4 (f4).
  - Results are in dr-ml4/kept-base.log and kept-head.log.
- **Real main** (round 3's world.mjs, `S018_CLONES` at origin/main 805e9c64), rendered at both commits: dr-ml4/out-{base,head}.log.
- **Captures.** Playwright and Chromium on the real style.css, sandbox.css and timeline.css, at 360×740 and 414×896, light and dark (dr-ml4/tools/cap.cjs). Shots and the text and computed-style dump are in dr-ml4/shots/ (report.json).
- **Checks.** `cmp` of src/lib/scheduler.js against src/public/lib/scheduler.js at head: identical. `npm --prefix src test` at head: 1995 tests, 1994 pass, 0 fail, 1 skipped.

**What the evidence shows**
1. **Bug reproduced at 397501c9 and fixed at f67bfe74.**
   - At base, kept k3 and k4 have no "A spec is frozen" event, while fresh f3 and f4 have it at `S-099.md@9ade7b9a#:120`.
   - At head, kept k3 and k4 both have it, and their event counts equal the fresh device's: 5999 at C3, 6000 at C4.
2. **Kept device now matches a fresh one.** At head, the kept device's home, page and full Timeline HTML differ from the fresh device's only in the clock ("Live · as of 5:01 pm" against 5:38 pm, "Now · …") and internal `data-sig` counters (m3/m5, p3/p5).
   - In all four sizes and themes, the frozen row's text and style dump is the same for the kept device (head-k3-full) and the fresh one (head-f3-full).
3. **Nothing else renders differently.**
   - These are byte-identical between base and head: all of k1, k2, f3 and f4, and k3 and k4 home.
   - All of the real-main renders are byte-identical too: before/after home, page, full, m0, events, counts and cuts.
   - Home screenshots at 360/414, light and dark, have identical image hashes base against head. So do the first-screen captures of the project page.
4. **The one change on the page.** On the project page and full Timeline (k3 and k4), the C3 row "Commit · Freeze spec S-099 (made up) · Done" (row 5502) is replaced by:
   - "A spec is frozen · 22 Dec, 9:00 am · not recorded", with the title "Spec S-099 — A made-up spec for the design review" and the state "Unknown" (row 5503);
   - inside it, a folded "1 more step: Freeze spec S-099 (made up)" that holds the commit 5502 with "Done".

   This is the same row the fresh device draws. The text dump differs from base by exactly those 4 → 8 items at every size and theme, and nothing else (report.json).

**Checklist items that apply** (part A, as far as this commit touches the page; part B does not apply, because the commit carries out no mockup v2 frame)
- **Item 12 (Width) and item 6 (Every project).** No sideways scroll on any of the 36 captures (scrollWidth equals clientWidth, 360/360 and 414/414). No page errors and no failed requests. The fixture tests for service-desk, poom and md-extremes pass in the full suite.
- **Item 10 and item 25 (Contrast, light and dark).** The new row, from the 360 dump:

  | Text | Light | Dark |
  |---|---|---|
  | meta | 6.25 | 7.33 |
  | title | 18.16 | 18.88 |
  | "Unknown" | 5.55 | 4.86 |
  | "1 more step" | 5.55 | 4.86 |
  | step text | 15.72 | 18.82 |
  | "Done" | 5.39 | 11.46 |

  All are at least 4.5:1.
- **Item 13 (Colour alone).** "Unknown" and "Done" are words in their state pills, not colour alone.
- **Items 1, 14 and 19 (Rulings, one meaning per colour, plain words first).**
  - The row uses the existing event-row renderer, unchanged by this commit, so its sizes and classes are the same as at base.
  - Plain words come first ("A spec is frozen"), with the commit one step down in the fold.
  - No vermilion is added.
- **Item 5 (No made-up figures).** The time comes from the commit, and a missing record reads "not recorded" in words.

**Findings**
- None blocking.
- Non-blocking, there before the commit and unchanged by it (base and the fresh device show the same):
  - In the dump, the computed family for the row's text starts `-apple-system`, and for the title `system-ui`, rather than IBM Plex (item 23, P-001-redesign-type.md). On this Linux capture the face falls back. I did not judge type for this commit, because base and head are identical.
  - The row title computes to 15.04 px, not a whole-pixel step of the scale (item 27 is part B, so it does not apply here). It is the same at base.
  - Neither of these is caused by f67bfe74.

**Open questions**
- None for the Design part. The limits the commit reports itself are logic questions for the Reviewer: a freezing push whose own old text is not held, a multi-commit push, and a freezing merge whose `frozen_at` names a branch commit. My captures cover only a one-commit edit push followed by a one-commit freezing push.

**Key paths**
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml4/kept-base.log and /tmp/claude-0/s/249873984055/scratchpad/dr-ml4/kept-head.log
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml4/shots/report.json
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml4/shots/head-k3-full-360-light-row-open.png and the other `head-k3-full-*`, `head-f3-full-*` and `base-k3-full-*` captures
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml4/shots/{base,head}-k3-home-{360,414}-{light,dark}.png
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml4/kout/{base,head}/ (rendered HTML)
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml4/test-head.txt
- Change under review: src/public/lib/scheduler.js:2384-2394 (takeTree loop) and :2720-2731 (`singleParentChanges`) at f67bfe74.

Nothing in this report came from memory; the memory snapshot held no notes.
