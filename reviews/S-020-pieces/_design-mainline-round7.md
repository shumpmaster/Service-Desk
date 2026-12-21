*Recorded verbatim by the Orchestrator from the Design reviewer's return on build/builder/S-020-mainline at 3449d1fc, round 7 of the main-line design review.*

Verdict: PASS
Outcome: On the real CSS at 360 and 414 px, light and dark, Home and the project page look exactly the same at 3449d1fc as at 8ede4500 for every kept and fresh device I ran; the only difference is that a store written under the v2 name is deleted and the page is read from scratch, and it then matches a fresh device.

**Scope (No visible change path, design pack "Evidence").** What changed in 8ede4500..3449d1fc under src/public:
- `PAGE_STORE_VERSION` goes from 2 to 3 (src/public/lib/scheduler.js:2213).
- `oldPageStoreNames` now also lists `<project>#page-v2` (:2215).
- A comment at :2406-2409 and the same edit to src/lib/scheduler.js.
- The test file tests/desk/s020-mainline-kept.test.mjs.

No CSS, words, layout or markup changed. The only thing that can show up on screen is which kept read a device restores. I checked that by rendering before and after.

**What I ran (all outside the repository, in /tmp/claude-0/s/249873984055/scratchpad/dr-ml7)**
- Set up detached worktrees at 3449d1fc (head) and 8ede4500 (base), ran `npm ci` in each, and removed them when done. The TMPDIRs are emptied and S018_CLONES is set as the brief says.
- Made a scratch copy of the earlier review's made-up git history (sim/). I added a merge M = d7c9a8ac and a two-commit push P2 = 87bbf5df on top of the freeze X2 = 0a33d6d0, both leaving S-099 alone, then a one-commit body edit B = 1a7171a8 (shas.txt). The Service-Desk desk ran against a fake GitHub served from that history, through the real api.js, scheduler.js and page renderer (tools/kept.mjs, tools/kept2.mjs).
- Sequences, each run as a kept device and a fresh one:
  - X: the hidden change-and-restore, the L-0112 limit.
  - Y: single-commit pushes.
  - V: draft, then freeze seen as a one-commit push, then merge M, then P2, then B.
  - T: first read at X2, then M, P2, B.
  - S: X1, X2, X2 reopened, then M.
  - U: a device holding the base build's own store after X2 (key `Service-Desk#page-v2`, seed-v2.json) opens at M and then B.
- Captures: tools/cap.cjs, Playwright with Chromium, at 360×740 and 414×896 in light and dark. Tags xk4, xf4, yk4, yf4, vkM, vfM, vkB, vfB, ukM; views home, page, and full (every S-099 row opened). That is 216 renders: shots/*.png, with text and computed styles (size, weight, family, colour, contrast) in shots/report.json, and the log in cap.log.

**Findings per checklist item**
- **Items 1, 2, 6 (service-desk fixture only), 12 and 25: pass.**
  - All 216 renders: no sideways scroll (scrollWidth equals clientWidth, 360/360 and 414/414) and no page errors (cap.log).
  - For xk4, xf4, yk4, yf4, vkM, vfM, vkB and vfB, the home, page and full HTML is byte-identical between base and head (`cmp`).
  - The text and computed-style dumps are identical for all 96 of those base/head pairs.
  - Event lists match base vs head for every step of X, Y, V, T and S: kout/{base,head}/summary.json and summary2.json, ids and kind_name.
- **Store version (S-020 AC4, brief finding 2): pass.**
  - At head, the device seeded with `Service-Desk#page-v2` ends holding only `Service-Desk#page-v3`, so the v2 name is deleted (summary.json uKeysAfter).
  - Its page lists exactly the fresh device's S-099 events at M: drafted at 8d357c48, frozen at 0a33d6d0.
  - Its rendered text dump is identical to the fresh device's (head ukM vs vfM, home and page). The HTML differs only in `data-sig` render counters.
  - At base, the same seed is restored and matches base's kept device (vkM). The only differences are the "as of" and "Now" clock stamps of the run.
  - So the one base/head difference is the expected "v2 store read afresh".
- **L-0112 limit (Reviewer's round 6 finding 1, not failed on).**
  - X: the kept device gives no "A spec is frozen" after the hidden change-and-restore (xk3, xk4), the same at both shas.
  - The fresh device dates it by the `frozen_at` day rule (recordevents.js frozenBy): 7294a55e at xf3, 1cc09bc0 at xf4.
- **Wrong-date sweep (hidden change-and-restore excluded).** No kept device in Y, V, T, S or U named a freeze commit that the fresh device at the same head would not name. Every difference is a missing event, which AC1 allows, never a different date.
- **Items 3 to 5, 7 to 11, 13 to 24 and part B:** not touched. The change sets no colour, size, font, target, sheet, word or layout. The style dumps are identical base vs head.

**Non-blocking (already present at 8ede4500, not made worse)**
1. **On one route the kept phone still loses the frozen date after a merge (L-0112).** The ruling's text (decisions/questions/P-005-kept-freeze.md, Ruling A) is "after a merge or a push of several commits, a phone that kept its read keeps a spec's frozen date". Two routes behave differently, at both shas:
   - **Kept (as the ruling says):** a phone that first read the spec after the freeze keeps "A spec is frozen · 0a33d6d0" across merge M and the two-commit push P2 (summary2.json tkM, tkP).
   - **Lost:** a phone that saw the freeze arrive as a one-commit push loses it at merge M, even after reopening at X2 (skM, vkM; sk2b had it). It does not come back after P2 or B (vkP, vkB), while a fresh device at M or P2 shows it at 0a33d6d0 (vfM, vfP).
   - Screens: shots/head-vkM-full-360-dark-rows.png (no frozen row) vs shots/head-vfM-full-360-light-rows.png (frozen row present).
   - This is a missing event, which AC1 allows. It is the same at 8ede4500, so it is not a regression.
   - The round-10 test, tests/desk/s020-mainline-kept.test.mjs:530, covers only the read-whole route ("read whole there and kept").
   - This looks like the push records that are dropped at such a move (src/public/lib/scheduler.js:2409, "Push records are dropped at such a move").
2. **Both kept routes lose the frozen row after a later body edit.** After the one-commit body edit B, both kept routes lose the frozen row (tkB, vkB), while a fresh device dates it at B. My made-up B carries the `frozen_at` day, so by the day rule, frozenBy picks B on the fresh device. This is a missing event on the kept device, not a wrong date, and the same at both shas.
3. **Typeface (item 23), already present.** The rendered families on these screens are -apple-system and system-ui, not IBM Plex (report.json). The change does not set fonts, and the page is identical base vs head.

**Open questions (for the Orchestrator to put to the owner if wanted; I do not pick)**
- Did the owner mean L-0112's "a phone that kept its read keeps a spec's frozen date" to cover a phone that saw the freeze arrive live as a single push (finding 1)? If yes, that needs a further Builder round. If no, finding 1 should be recorded beside the L-0112 limit.

Files: the evidence is under /tmp/claude-0/s/249873984055/scratchpad/dr-ml7/ (shots/, shots/report.json, kout/base/summary.json, kout/head/summary.json, kout/base/summary2.json, kout/head/summary2.json, cap.log, shas.txt, tools/). The harness was adapted from the earlier review's scratch tools in /tmp/claude-0/s/249873984055/scratchpad/dr-ml6/tools/. Nothing was written in the repository apart from the temporary worktrees, now removed. Memory had no notes and nothing here came from memory.
