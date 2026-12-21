*Recorded verbatim by the Orchestrator from the Design reviewer's return on build/builder/S-020-mainline at 397501c9, round 3 of the main-line design review.*

Verdict: PASS
Outcome: On a device that kept its read, a spec frozen by a one-commit push now shows "A spec is frozen" at that push, just as on a fresh device; home and the rest of the timeline are unchanged at 360 and 414 px, light and dark.

**In plain words.** I tested this in two ways. First, on a fresh device, home and the whole project page render exactly the same before and after the change, byte for byte. Second, I set up a device that kept its read: a made-up spec is drafted on main, the device keeps its read, then a single push freezes the spec and the device opens again. Before the change, that push showed only as a plain "Commit" row. After the change, it shows "A spec is frozen", with the freezing commit folded under it as "1 more step". This is exactly what a fresh device shows. The event stays in place after a later push that doesn't touch the spec. Home and the page's first screen look identical, pixel for pixel, before and after the change. Nothing scrolls sideways, there are no page errors, and the row uses the type and colours the timeline already had. Nothing in this commit blocks.

**What I ran** (everything is outside the repository, in /tmp/claude-0/s/249873984055/scratchpad/dr-ml3/. Both of my worktrees are removed and tmp/ is emptied.)
- Detached worktrees at 397501c9 (head) and 7c3ecee5 (base), each with `npm --prefix src ci`. The diff 7c3ecee5..397501c9 touches only src/lib/scheduler.js, its src/public/lib copy and tests/desk/s020-mainline-kept.test.mjs. The two scheduler.js files are byte-identical (`cmp`).
- **Fresh device** (tools/world.mjs, the same tool as round 2): the real scheduler and `handle`, with a fake GitHub served from S018_CLONES/Service-Desk at origin/main 805e9c64. All 10 outputs are byte-identical between base and head: home before and after the page reads, the first-open page, the whole page with every fold open, events.json, counts.json, cuts.json and the GitHub call counts.
- **Kept device** (tools/kept.mjs, new): a scratch bare repo (sim/) borrows the clone's objects and holds three made-up commits on origin/main:
  - C1 8d357c48 drafts specs/S-099.md
  - C2 889b055a freezes it, `frozen_at: 2026-12-21`, as a single push
  - C3 f3a8981c touches another file
  
  One device keeps its store and page store across three openings (k1 at C1, k2 at C2, k3 at C3). The page store is copied through JSON on each save, as on a real device. Fresh devices open at C2 (f2) and C3 (f3). Results:
  - Base k2 and k3: drafted at C1, and no frozen event. This is the defect.
  - Head k2 and k3: drafted at C1, and frozen at C2. The S-099 event records are identical to f2 and f3 (kout/head/k2-s099.json).
  - Head k2's GitHub calls: one compare and one blob, no history read (the S-025 AC4 rule).
  - k1, f2 and f3 renders are byte-identical between base and head.
- **Text diffs.** Head k2 against head f2 differs only in "Now · 5:01 pm" against "5:38 pm" and "Live · as of …" (the two openings end at different clock times) and the internal `data-sig` counters. Base k2 against head k2 differs only in the one row: "Commit · 21 Dec, 9:00 am · not recorded / Freeze spec S-099 (made up) / Done" becomes "A spec is frozen · 21 Dec, 9:00 am · not recorded / Spec S-099 — A made-up spec for the design review / Unknown", followed by the "1 more step: Freeze spec S-099 (made up)" fold (5501, Done). At k3, the later row is renumbered from 5502 to 5503. The page's branch map and filter panel text are unchanged.
- **Captures.** Playwright and Chromium on the real style.css, sandbox.css and timeline.css under `html.sb.tl-page`, at 360×740 and 414×896, light and dark, 28 captures in all, each with its text, sizes, colours and contrast (shots/report.json).
  - Home and the first-open page at k2: base and head screenshots are pixel-identical at both widths and both themes.
  - The frozen row with its fold open is pixel-identical between kept and fresh, except the "Now · time" line below it.
- `npm --prefix src test` at 397501c9 with S018_CLONES set: 1990 tests, 1990 pass, 0 fail. This includes the two new round-4 tests and the fixture suites.
- From the commit itself: author `builder <builder@agents.invalid>`, one trailer paragraph (Outcome, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-4`, `Spec: S-020`), and no model names. Judging the trailers is the Reviewer's part.

**Checklist (part A only: the change does not carry out mockup v2, so part B does not apply)**
- Item 1 (rulings, P-001-redesign-conflicts.md item 3): the Timeline keeps one feed, newest at the top. The new row sits where a fresh device puts it, and the commit it replaces folds as "1 more step", the existing pattern. Not blocking: none.
- Item 5 (no made-up figures): the event's time is C2's own commit time, shown as 21 Dec, 9:00 am America/Chicago (C2 is 15:00Z). Where a value is unknown, the row says "not recorded" and "Unknown" in words.
- Items 8 and 23 (type): the row uses the existing roles: number 12/400, meta 13/400, title 15.04/400, chips 12/600, fold 13/400. There are no new sizes or weights.
- Items 10 and 25 (contrast): lowest values are 5.39 in light (the "Done" chip) and 4.86 in dark (the "Unknown" chip and the fold summary). Everything else is 5.55 to 18.88. All are at or above 4.5:1.
- Items 12 and 25 (width): page width equals the viewport on all 28 captures, and there are no page errors or failed requests.
- Items 13 and 14 (colour): no new colour and no coral. The state shows as a word ("Unknown", "Done") and an icon.
- Item 19 (plain words first): the kind name "A spec is frozen" comes first; the commit is one step down, in the fold.
- Item 20 (times): America/Chicago.
- Item 6 (every project): the fixture suites pass within the 1990 tests.

**Screenshots:**
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml3/shots/head-k2-full-414-dark-row-open.png
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml3/shots/head-k2-full-360-light-row-open.png
- /tmp/claude-0/s/249873984055/scratchpad/dr-ml3/shots/base-k2-full-360-light-row.png
- The home and page sets: shots/{base,head}-k2-{home,page}-{360,414}-{light,dark}.png

**Findings**
- None blocking.
- Not blocking, and already on the page before this change, unchanged by it:
  - The new event's state chip reads "Unknown", the same as a fresh device's frozen and drafted events (the event's `state: unknown`).
  - The timeline uses the system font stack, not IBM Plex (item 23; timeline.css:12, as noted in round 2).
  - In the 360 px capture the row's number sits under the sticky header. This comes from where my capture scrolled, not from the layout; the 414 px capture shows "5502".

**Open questions:** none for design. I judged only what renders. Whether the commit's reported limits are acceptable under S-020 and S-025 (multi-commit pushes, an old text not held, a second push before the text is read, a merge's `frozen_at`) is the Reviewer's part.

Nothing here came from memory.
