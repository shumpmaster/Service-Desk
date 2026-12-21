*Recorded verbatim by the Orchestrator from the helper's return (design-home-1), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Verdict: PASS
Outcome: Before you open Service-Desk's page, home now says "Build", which is what the page's pill says. The only thing that changed on home is the phase line on the Service-Desk tile and its bar.

**Plain English.** I ran the commit and its base side by side, using the real desk code on a local copy of Service-Desk's main branch. On the base, home said "Discovery" at every minute of the desk's first read, from minute 0 to minute 23. Only after the page had been opened and read in full did it switch to "Build". With the change, home says "Build" from minute 0. Once the page is fully read, its pill says "3 Build", so home and page agree. The rest of home did not change at either width or in either theme.

**What I ran** (all in the scratchpad; nothing in the repository was changed)
- **Base worktree.** A detached worktree at 09c02d91, sharing the head checkout's `src/node_modules` through a symlink (the commit touches no package files). I removed it with `git worktree remove` when done. The head checkout is still clean at 3d4a762f.
- **The first open, with the real desk behind it.** `/tmp/claude-0/s/249873984055/scratchpad/dr-home/tools/world.mjs` follows tests/desk/s020-first-open.test.mjs: `S018_CLONES` clone at origin/main 805e9c64, the real scheduler, `api.js` and `deskWorld`. I recorded home's phase at every minute of the first read, then the state "before" (read done, page not opened), then called `shown()` and recorded "after" (page reads complete). Home was drawn with `homeModel`/`homeNode`/`shellTree`/`toHtml` as `timeline.js` `view()` does, and the page with `pageOf`/`pageNode`. Each side ran with its own TMPDIR.
  - Head: first read took 23 minutes and 1521 GitHub requests; page reads took 15 minutes. Home's phase was "P-005 Build" at every minute 0 to 23. After: "Build". Page pill: "Checking" before the page is opened (it is unread), "3 Build" after.
  - Base: 23 minutes, 1516 requests, 15 minutes. Home's phase was "P-005 Discovery" at every minute 0 to 23. After: "Build" (L-0097). Page pill: "3 Build".
  - Diff of home's markup, base against head: at minute 0 and "before", the only differences are the PhaseSeries bar's `aria-label` ("Phase 1 of 4, Discovery" against "Phase 3 of 4, Build"), its segment classes, and the `<b>` phase word. "After": identical.
- **Captures.** `/tmp/claude-0/s/249873984055/scratchpad/dr-home/tools/cap.cjs` and `tile.cjs` use Playwright with Chromium 1243, `html.sb.tl-page` and the real style.css, sandbox.css and timeline.css from each side. They capture 360×740 and 414×896, light and dark, full page plus a crop of the Service-Desk tile (`.tl-prow`), and dump the rendered text, sizes, weights, colours, contrast, scrollWidth and page errors.
- **Full suite** on the head checkout (`npm test`, own TMPDIR, `S018_CLONES` set): 1970 tests, 1970 pass, 0 fail, 0 skipped. `cmp src/lib/model.js src/public/lib/model.js`: identical.

**Findings, by checklist item**
- **Item 1, the owner's ruling P-005-home-phase.md ("Fix home's reading").** Kept. Home names the page pill's phase from the first read: head "before" 360-light tile against the page's "3 Build". Not blocking.
- **Items 4 and 5 (Quiet is honest; no made-up figures).** The read state is unchanged: `read.ok` is set every minute on both sides, the same as before. The phase comes from rulings on record (decisions/P-005/dor-*, criteria-*). src/lib/model.js:315-325.
- **Item 6 (every project).** The new reads sit inside `if (project.model === 'v3')` (src/lib/model.js:288), so poom's older pipeline is untouched. The suite's fixture tests (service-desk, poom, md-extremes) all pass.
- **Items 8, 9, 10, 25 (type roles, text boxes, contrast, light and dark).**
  - Phase word: 13px/600 at 15.72:1 light and 18.82:1 dark. "· waiting on you": 13px/600 at 6.25:1 light and 8.77:1 dark. Both identical to what the base drew after the page was read.
  - Sizes on home, every capture: 11, 12, 13, 14, 16, 17 and 34 px, the same set on both sides.
  - Lowest contrast on home: 4.56:1, the same on both sides.
- **Item 12 (width).** scrollWidth equals clientWidth (360 and 414) in all 16 captures. No page errors.
- **Item 13 (colour alone).** The current segment is still named in words and in the `aria-label` ("Phase 3 of 4, Build, waiting on you"). Passed phases take the green "ok" segments.
- **Nothing else on home changed.** The full-page text dumps of head "before" and base "after" match line for line except the "Live · as of" time (5:23 pm against 5:38 pm, a later snapshot). Head "after" equals base "after" exactly.
- **No new layout change.** Tile row height: 95 px on head at 360 and 414. On the base "before" at 360 light it was 111 px, because "Discovery · waiting on you" wrapped to two lines. "Build" no longer wraps, which matches the base's own post-page tile.

**Non-blocking, present before the change (follow-up, not caused by it)**
- In a full-page Playwright capture, the fixed tab bar is drawn over the middle of the page. This comes from how full-page capture handles `position: fixed`, not from the desk. For the tile I took element crops with the tab bar hidden.
- Typeface: the timeline uses the system font stack (timeline.css:12, citing P-005-freeze.md 2A), so captures on Linux fall back to another font and no IBM Plex is loaded. The change sets no font, so item 23 does not apply.

**Open questions:** none.

**Evidence** (all under `/tmp/claude-0/s/249873984055/scratchpad/dr-home/`)
- Before and after rendered home: `out/base/` and `out/head/`, each with `before.html`, `after.html`, `m0.html`, `*-page.html` and `summary.json` (phase at every minute).
- Wrapped pages: `pages/`.
- Screenshots: `shots/<base|head>-<before|after>-<360|414>-<light|dark>.png`, plus `-tile.png` crops.
- Text and style dumps: `shots/report.json` and `tile.txt`.
- Suite output: `test-head.txt`.
