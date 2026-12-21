*Recorded verbatim by the Orchestrator from the Design reviewer's return on build/builder/S-020-mainline at 8ede4500, round 6 of the main-line design review.*

Verdict: PASS
Outcome: On the real CSS, at 360 and 414 px and in light and dark, home and the project page look exactly the same at 8ede4500 as at f1dc6f43, on both kept and fresh devices, including the devices restoring an old store.

Plain English: Commit 8ede4500 changes only how the page reader treats push records it has kept (`src/lib/scheduler.js` and its copy `src/public/lib/scheduler.js`, which `cmp` shows are byte-identical) and adds a test. It touches no CSS, markup or wording. I built the screens the owner sees at both commits from one set of made-up histories, then rendered them in Chromium. Every page file, screenshot and style dump came out byte-identical. So this is the pack's "No visible change" path (governance/domains/design/README.md:492-497).

**What I ran**
- **Worktrees:** Detached worktrees at f1dc6f43 (base) and 8ede4500 (head), with `npm --prefix <dir>/src ci` in each, and TMPDIR set to /tmp/claude-0/s/249873984055/scratchpad/dr-ml6/tmp.
- **Diff:** `git diff --stat f1dc6f43..8ede4500` lists 3 files: `src/lib/scheduler.js`, `src/public/lib/scheduler.js` and `tests/desk/s020-mainline-kept.test.mjs`. No file under `src/public/` other than `lib/scheduler.js` changed, and no .css file changed.
- **Desk run:** I reused my round-5 harness (/tmp/claude-0/s/249873984055/scratchpad/dr-ml6/tools/kept.mjs). It runs the real `createDesk`, API handler and page reader against a scratch git repository with made-up S-099 commits: X1 draft, X2 freeze, R1 unfreeze, R2 refreeze, X4 body edit, Y2 edit, Y3 note, Y4 freeze. It writes home, the first page, and the fully open page as HTML, at both shas. The device runs were:
  - **Kept device, X1 to X2 to R2 to X4 (xk1-4):** the same store reopened at each commit.
  - **Fresh devices at R2 and X4 (xf3, xf4).**
  - **Kept and fresh at Y4 (yk1-4, yf4).**
  - **Old store, restored at X2 (zk2b):** after X2, `at` was removed from every kept push record, as an earlier build wrote them, and the store reopened at X2 itself.
  - **Same old store, reopened at X4 (zk4).**
  - **Old store, kept through Y3 (wk1-4):** `at` removed, then the store opened at Y4.
- **Captures:** `node tools/cap.cjs xk4 xf4 yk4 yf4 zk4 wk4` (Playwright and Chromium) loads each HTML file with the real `style.css`, `sandbox.css` and `timeline.css` from each worktree. It takes 360x740 and 414x896 views, light and dark: home full-page, the page, and the open page scrolled to the S-099 rows. It also dumps the rendered text and computed styles (size, weight, family, colour, contrast, width) to /tmp/claude-0/s/249873984055/scratchpad/dr-ml6/shots/report.json.
- **Cleanup:** Both worktrees removed, the scratch repository and TMPDIR emptied. Screenshots are kept outside the repository.

**Evidence**
- **Page files:** All 77 files in kout/base and kout/head are byte-identical under `cmp`. That covers home, page and full-page HTML, the S-099 event JSON for all 19 opens, and summary.json.
- **Screenshots:** All 72 base/head PNG pairs are byte-identical (6 device runs x 3 views x 2 widths x 2 schemes).
- **Style dumps:** The text and computed-style dumps match for every pair.
- **Overflow and errors:** On all 144 renders, scrollWidth equals clientWidth (360/360 and 414/414), with 0 page errors and 0 failed requests (/tmp/claude-0/s/249873984055/scratchpad/dr-ml6/cap.log).
- **Contrast:** The lowest text contrast at head is 4.56, the badge "2" on wk4 home at 360 dark. It is the same at base.
- **S-099 events, the same at both shas:**
  - **Fresh devices:** xf3 shows frozen at R2 (7294a55e). xf4 shows frozen at X4 (1cc09bc0).
  - **Kept device (xk3, xk4):** drafted only, no freeze event.
  - **Y series:** yk4 and yf4 both show frozen at Y4 (70534d72).
  - **zk2b (old store restored at the tree kept):** still frozen at X2 (0a33d6d0), so the record is kept.
  - **Old store moved on (zk4, wk4):** drafted only, so the freeze is withheld. This is the exception the brief allows. In these runs it also matches what f1dc6f43 did, so it is not a visible change.
- **Example rendered rows (head-xk4-full-360-dark):** "A spec is drafted · 20 Dec, 9:00 am · not recorded" (13px, rgb(152,152,159)), title 15.04px, and the "Unknown" and "Done" badges, identical to base.

**Findings**
1. Not blocking, already present before this change (identical at f1dc6f43): a kept device that saw X1, X2, R2 and X4 shows no "A spec is frozen" event for S-099 (xk3, xk4, zk4). A fresh device dates the freeze at R2 when opened at R2, and at X4 when opened at X4 (xf3, xf4). So two devices can show the owner different Timelines for the same history. Whether that, and the fresh device's date at X4, breaks S-020 :120/:606 is the Reviewer's question in this brief. This commit does not change it on screen.
2. No blocking findings. Part A has nothing new to judge, because nothing that renders changed. Part B does not apply, because this change carries out no direction drawn in the mockup.

**Author and trailer:** 8ede4500 is signed `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-8` and `Spec: S-020`.

**Open questions:** None for design.

Files:
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml6/shots/ (72 base/head screenshot pairs and report.json)
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml6/kout/base and /tmp/claude-0/s/249873984055/scratchpad/dr-ml6/kout/head (rendered HTML and summary.json)
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml6/cap.log
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml6/tools/kept.mjs and /tmp/claude-0/s/249873984055/scratchpad/dr-ml6/tools/cap.cjs
- /home/user/Service-Desk/src/public/lib/scheduler.js:2300-2306 and :2766-2768 (the changed lines)

Nothing in this report came from memory.
