*Recorded verbatim by the Orchestrator from the Design reviewer's return on build/builder/S-020-mainline at f1dc6f43, round 5 of the main-line design review.*

Verdict: PASS
Outcome: At f1dc6f43, Home and the project page render exactly as they do at f67bfe74 for a kept device and for a fresh one, except that the kept device no longer shows a "frozen" event that f67bfe74 put on the wrong commit after a change was hidden and then restored.

**What I ran** (Design reviewer's part only; everything outside the repository, under /tmp/claude-0/s/249873984055/scratchpad/dr-ml5)

- **Setup.** I made detached worktrees at f67bfe74 ("base") and f1dc6f43 ("head") and ran `npm ci` in each. When done I removed both with `git worktree remove` and emptied the temp folder.
- **Made-up history.** I added commits on 805e9c64 in a scratch copy of the repository, at /tmp/claude-0/s/249873984055/scratchpad/dr-ml5/sim. The commit ids are in /tmp/claude-0/s/249873984055/scratchpad/dr-ml5/shas.txt.
  - **Flow X (hidden change and restore):**
    - X1 8d357c48 drafts S-099.
    - X2 0a33d6d0 freezes it.
    - A two-commit push follows: R1 aea78f56 unfreezes it, then R2 7294a55e re-freezes it with the exact same text.
    - X4 1cc09bc0 edits the body.
  - **Flow Y (one commit passed over):**
    - X1 drafts S-099.
    - Y2 96f564bb edits it.
    - Y3 000507c9 is one commit that leaves the spec alone.
    - Y4 70534d72 freezes it.
- **Kept and fresh devices.** At each sha, a kept device opened every step in turn, keeping and restoring its data between steps, through the real `createDesk`, `api.js` and timeline modules against a fake GitHub. Fresh devices opened at R2, X4 and Y4. The script is /tmp/claude-0/s/249873984055/scratchpad/dr-ml5/tools/kept.mjs.
- **Rendering.** Home, the project page, and the full Timeline with the S-099 rows unfolded, wrapped in the real style.css, sandbox.css and timeline.css. I captured them with Playwright and Chromium at 360×740 and 414×896, light and dark: 144 captures, each with the rendered text, computed styles, contrast and scroll width. The script is /tmp/claude-0/s/249873984055/scratchpad/dr-ml5/tools/cap.cjs.
  - Screenshots: /tmp/claude-0/s/249873984055/scratchpad/dr-ml5/shots/
  - Text and style dump: /tmp/claude-0/s/249873984055/scratchpad/dr-ml5/shots/report.json
- **What changed.** f67bfe74..f1dc6f43 touches only src/lib/scheduler.js, its copy src/public/lib/scheduler.js (around :2254, :2299 and :2382–2413), and tests/desk/s020-mainline-kept.test.mjs. No CSS or markup code changed.

**What I saw** (frozen events for S-099, base vs head)

| Step | Base (f67bfe74) | Head (f1dc6f43) | Fresh device, both shas |
|---|---|---|---|
| Kept, X2 | frozen @X2 | frozen @X2 | — |
| Kept, R2 | frozen @X2 (wrong date) | none | frozen @R2 |
| Kept, X4 | none | none | frozen @X4 |
| Kept, Y4 | frozen @Y4 | frozen @Y4 | frozen @Y4 |

- **Kept, after R2:** f67bfe74 shows the row "A spec is frozen · 20 Dec, 10:00 am · not recorded", folded with "1 more step: Freeze spec S-099 (made up)". That date is wrong, because a fresh device dates the freeze at R2. f1dc6f43 shows no frozen event, and X2 appears as an ordinary row: "Commit · 20 Dec, 10:00 am · not recorded / Freeze spec S-099 (made up) / Done".
  - Compare /tmp/claude-0/s/249873984055/scratchpad/dr-ml5/shots/base-xk3-full-360-light-rows.png with /tmp/claude-0/s/249873984055/scratchpad/dr-ml5/shots/head-xk3-full-360-light-rows.png.
- **Every other render is the same at both shas.** The rendered HTML is byte-identical for all 31 other step-and-view files, and Home is byte-identical at every step. The text and style dumps match in all 120 captures outside the kept-R2 project page and Timeline.
- **The kept-R2 page and Timeline differ only by that one event.** Apart from the withheld event and X2 as a plain row, the only differences are row numbers moving down by one (5500 to 5499 and so on) and the filter panel's internal `data-sig` attribute.
- **Flow Y:** both shas give the kept device the event at Y4, as a fresh device does, so this flow shows no difference on screen.

**Checklist findings** (part A only; the change carries out no mockup v2 direction, so part B does not apply)

- **Items 1–5, 7: pass.** Withholding the wrong date keeps item 5 (no made-up figures) and AC1 ("no event rather than a guess"). The kept device shows no event where f67bfe74 showed a stale date. Not blocking.
- **Item 6: pass.** I rendered the Service-Desk project only, from the scratch history; the change alters no rendering code, and I checked no other fixture.
- **Item 8: pass.** On the X2 row that now shows, title, meta line and row number keep their existing roles: 15.04 px link, 13 px meta, 12 px monospace number, the same as the other commit rows. Not blocking.
- **Items 10 and 25: pass, light and dark.** The lowest contrast on the changed rows is 4.86:1 (summary "1 more step…", dark), carried over unchanged from the base. On the X2 row itself the lowest is 6.25:1 light and 7.33:1 dark. From report.json. Not blocking.
- **Item 12: pass.** No sideways scroll in any of the 144 captures (scrollWidth equals clientWidth, 360/360 and 414/414). No page errors and no failed loads (cap.log). Not blocking.
- **Items 13, 14, 19, 20: pass.** "Done" and "Unknown" are words; times read as America/Chicago (16:00Z shows as 10:00 am); there is no new use of colour. Not blocking.
- **Item 23 (typeface): already there before the change, not blocking.** Timeline rows compute to -apple-system / system-ui, not IBM Plex. This is identical at f67bfe74; it is reported as a follow-up, not a FAIL.

**Open questions** (not blocking, and not design)

- **For the Reviewer: the fresh device dates the freeze at X4.** At X4, a body-only edit with the same status line, a fresh device dates S-099's freeze at X4 rather than R2, at both shas. The round-6 test at tests/desk/s020-mainline-kept.test.mjs (second "round 6" test) expects R2 for a similar body edit. My R1 unfroze the spec rather than editing its body, so the flows differ. This is the same at f67bfe74, so the commits under review did not cause it, but it may be worth a probe against AC1 and :120.
- **Flow Y shows no difference on screen.** The kept device gets the Y4 event at both shas, so the round-7 pass-over makes no visible difference in this flow.
