*Recorded verbatim by the Orchestrator from the Design reviewer's return on build/builder/S-020-mainline at 819b9cf0, round 11 of the main-line design review.*

Verdict: PASS
Outcome: At 819b9cf0 the screen changes in one way only. When a kept phone read a spec's history at a merge that took the side branch's text, and the spec changes later, the phone now leaves out the frozen row it used to show dated at the drafted commit. A spec left alone keeps its row across merges, and nothing else renders differently.

**What I ran** (everything outside the repository, under /tmp/claude-0/s/249873984055/scratchpad/dr-ml12)
- I made detached worktrees at 6b1fe908 (base) and 819b9cf0 (head), and removed both when done. `S018_CLONES` was set as the brief says. Each tool got its own TMPDIR, emptied after its run. Base and head ran as separate background runs, each finishing within the 25-minute limit.
- I reran all my earlier routes at both shas: kept, kept2, routew, rr and rr2 (from dr-ml10/tools).
- I added a new route file, tools/rr3.mjs, on a copy of my scratch history. The new commits are listed in newshas3.txt:
  - On main, after the freeze, E changes S-099.
  - SD freezes S-099 with different text on a side branch taken from the draft.
  - M1 merges E and SD and takes SD's text. Git's history of the file at M1 is just [SD, draft], so the main-line freeze and E are left out.
  - C changes the spec after M1 on the main line.
  - M2 merges a second side branch with a new spec text.
  - N plus M3 is a merge that leaves the spec alone, and C3 changes the spec after M3.
- The new routes:
  - ak: kept phone read first at M1, then C.
  - bk: kept phone read first at M1, then M2.
  - ck: kept phone read first at M1, then M3 (spec left alone), then C3.
  - ek: kept phone at the freeze, then E, then M1, then C.
  - gk: kept phone at the freeze, then M3.
  - afC, bfM and cfM: fresh phones at C, M2 and M3, for comparison.
- Screenshots used Playwright and Chromium on the real style.css, sandbox.css and timeline.css from each worktree. Sizes were 360×740 and 414×896, light and dark, for home, the project page and the full list. Script: tools/cap.cjs. Output: shots/report.json (rendered text, font sizes, weights, colours, contrast, page width) and shots/*.png.

**Findings per checklist item**
- **No visible change outside the intended row (Evidence, "No visible change"; part A items 1, 2 and 12).** I compared the rendered HTML byte for byte across all 326 base and head files from every route. The only files that differ are akC-page/full, bkM-page/full and ckC-page/full, plus their S-099 JSON and the rr3 summary. All earlier routes gave identical logs and HTML at both shas, and every home render is identical.
- **What differs, in each of the three cases.** The base showed a row "A spec is frozen · 20 Dec, 9:00 am · not recorded" whose id carries the draft commit 8d357c48. That is the wrong date p2 describes. At head the row is gone, and the knock-on effects follow from one fewer row:
  - the following rows are renumbered (5500 becomes 5499, and so on);
  - "Earlier: N more events" drops by 1;
  - the first page draws in one more older commit;
  - the filter panel's internal `data-sig` value changes.
  
  Compare shots/base-akC-full-360-light-rows.png with shots/head-akC-full-360-light-rows.png, and see shots/head-bkM-full-414-dark-rows.png. At head the drafted row stays, with its "1 more step: Draft spec S-099" summary.
- **Styles and layout.** For every captured pair, the set of class, font size, weight, family, colour and contrast is identical between base and head. There is no horizontal overflow at either width in either scheme, and no page errors (cap.log).
- **The spec left alone keeps its row across merges.** On the ck route, ckM (kept phone read at M1, opened at M3) shows "drafted 8d357c48, frozen 12b1dff1" at both shas, the same as a fresh phone at M3 (cfM). On the earlier zkM, mkM and wkM routes the kept phone keeps "frozen 0a33d6d0" across merges at both shas. After the spec changes at C3, ckC drops the frozen row at head, as the change intends.
- **The scheduler copies match.** Running `cmp` on src/lib/scheduler.js against src/public/lib/scheduler.js at head finds no difference. Under src/public, only lib/scheduler.js changed between 6b1fe908 and 819b9cf0; there are no CSS or markup changes. The withholding happens at src/lib/scheduler.js:2462 (the `readWhole` check at :2762).

**Non-blocking. All of these were already there at 6b1fe908, are not made worse, and are data questions for the Reviewer rather than design ones.**
1. A fresh phone at C (afC) shows "A spec is frozen" dated at the draft commit 8d357c48 at both shas. GitHub's own file history at C also skips the main-line freeze. This looks like the history-simplification limit (L-0113); I have not judged it.
2. On a kept phone read at the freeze and then opened at E, a single-parent change that keeps the spec frozen with a new frozen_at, the frozen row disappears at both shas (ekE, ekM). It comes back at C as "frozen 0a33d6d0" (ekC).
3. A kept phone read at the freeze and opened at M3 (gkM) shows no frozen row at both shas, while a fresh phone at M3 shows "frozen 12b1dff1".
4. The `--soft` contrast follow-up the pack already lists still stands.

**Open questions**
- None for the design side. Whether findings 1 to 3 are acceptable under L-0112 and L-0113 is for the Reviewer.

**Files**
- Harness and logs: /tmp/claude-0/s/249873984055/scratchpad/dr-ml12/run.sh, /tmp/claude-0/s/249873984055/scratchpad/dr-ml12/tools/rr3.mjs, /tmp/claude-0/s/249873984055/scratchpad/dr-ml12/rr3-base.log, /tmp/claude-0/s/249873984055/scratchpad/dr-ml12/rr3-head.log, /tmp/claude-0/s/249873984055/scratchpad/dr-ml12/cap.log
- Screenshots and dumps: /tmp/claude-0/s/249873984055/scratchpad/dr-ml12/shots/ (report.json and *.png)
- Renders: /tmp/claude-0/s/249873984055/scratchpad/dr-ml12/kout/base and /tmp/claude-0/s/249873984055/scratchpad/dr-ml12/kout/head

I did not use memory for this review. I wrote nothing in the repository; the untracked briefs in /home/user/Service-Desk were there before this run.
