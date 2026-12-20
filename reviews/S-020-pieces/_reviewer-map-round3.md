Verdict: PASS
Outcome: Round 3's four points work and no test changed result in any locked runner; there are two small non-blocking gaps: focus is lost after a "Show all" tap that changes nothing, and the 500-station, 50-lane minute is still about 50-55 ms by the 4× estimate.

Checklist: my charter points to docs/archive/OPERATING_MODEL_v2.5.1.md §12 (L-0112). Service-Desk still has no such file; neither /home/user/Service-Desk/docs/archive nor the checkout's docs/archive exists. As in rounds 1 and 2, I reviewed against AGENTS.md, the CLAUDE.md landing steps and the brief. This branch range has no pull request, so there was no PR body to check for the "What this means for you" opening.

## What I ran

Everything is in /tmp/claude-0/s/370755368728/scratchpad/rv-map/r3: the outputs, run.sh, and the probes in scripts/.

- **Setup.**
  - Base: my own detached worktree at c6462c87, with `npm ci`, removed when I was done.
  - Head: /tmp/claude-0/s/370755368728/scratchpad/wt-rev-map at da09b609. It is still clean.
  - `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`, with a TMPDIR per run under rv-map/tmp, emptied after each run finished. rv-map/tmp is empty now.
  - S-025 ran in a job of its own (about 105 minutes).
  - I stopped only what I started. My static server (port 18743) was stopped by its background time limit after the probes had finished. None of my processes is still running.

- **Locked runners, compared by test name (rv-map/scripts/cmp.py).** No test changed result in any runner.

| Runner | Test names | Tests | Pass | Fail | Skipped |
| --- | --- | --- | --- | --- | --- |
| S-020 | 463 | 518 | 325 | 114 | 79 |
| S-023 | 469 | 525 | 339 | 106 | 80 |
| S-024 | 477 | 533 | 348 | 105 | 80 |
| S-025 | 520 | 576 | 390 | 106 | 80 |

  - The counts are the same at base and head in every runner.
  - In S-020, the "ledger: each S-020 copy…" test now passes at both base and head, which is c6462c87's fix. The AC56 test (ok 438) passes.

- **`npm --prefix src test`:** 1870 tests, 1869 pass, 0 fail, 1 skipped.
- **Build:** "build: PASS (3 connected projects; 56 page modules in step)".
- **`cmp`:** src/lib and src/public/lib are identical for tl-map.js and tl-page.js.
- **`surface_guard.py diff --range c6462c87..da09b609 --branch build/builder/S-020-map`:** "OK: 14 commit(s) … checked (2 merge(s) skipped, 0 exempt, 0 human)", exit 0.
- **Authors and trailers:**
  - 044d4b1f is a real two-parent merge (368155fa, c6462c87).
  - Both new commits (044d4b1f and da09b609) are authored and committed as `builder <builder@agents.invalid>`.
  - Each ends with one trailer paragraph: `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-11c` and `Spec: S-020` on consecutive lines.
  - No model names or co-author lines appear in the messages or in the diff.
- **Scope checks:**
  - timeline.js still has exactly 4 hunks against cee6618f.
  - sandbox.js is unchanged.

## The round, as tested

- **Point 3 (`domOf` follows `_from`, timeline.js:48).** Tested in Chromium (scripts/probe.cjs, scripts/bench3.html: the real modules, the desk's CSS, `installMap` live, and sandbox.js's own `morphChildren`).
  - The two-replace case that emptied the map in round 2 now ends with 175 stations and 0 stand-ins.
  - A replace followed by a morph in the same task also ends with 175 stations and 0 stand-ins.

- **Point 4 (panel keyed, tl-map.js:492-506; `fill` over `[data-sig]`, :785-797).**
  - A no-change minute by morph keeps the same panel element and the same `li` objects.
  - A replace minute moves the same `li` objects into the new panel.
  - A switch tapped (Enter or click) gets a new panel `data-sig`, its `aria-checked` flips, and focus is back on that switch (tl-map.js:802-815).
  - With 50 lanes, a tap on switch 41 after scrolling the panel keeps the focus on it and in view.
  - "Show all" after hiding a lane: focus returns to the button.
  - Escape: focus goes to the summary.

- **Point 2 (cut names).**
  - At 414 px, with a cut on and two lanes hidden, the last name becomes "3.1.4 Sprint" (`data-cut=67`), with the whole name in its title.
  - At 360 px in the same state, that name is hidden, which is the case the brief accepts. The visual check is the Design reviewer's.

- **Point 1 (the fade).** The CSS rule is at timeline.css:532, and the desk test checks the rule's text. I left the visual strip probe to the Design reviewer.

- **No-change minute.** Main-thread CPU per minute from a Chromium trace, minus an idle baseline, times 4, in three runs (scripts/trace.cjs, trace.txt). The load average was 23-35, so these are rough.

| Case | Base (no map) | Head | Head in round 2 |
| --- | --- | --- | --- |
| 175 stations, 1 lane (AC5's case) | 23-30 ms | 31-35 ms | 29-37 ms |
| 500 stations, 50 lanes | 36-42 ms | 50-55 ms | 50-56 ms |
| 175 stations, 50 lanes | 30-34 ms | 34-44 ms | 44-50 ms |
| 500 stations, 1 lane | 24-27 ms | 32-43 ms | — |

  - Unthrottled best in-page minute (bench-rate1.txt): 3.3 ms at head against 2.8 ms at base for 500 stations with 50 lanes, and 2.3 against 1.9 ms for 175 stations with 1 lane.
  - The observer and the frame work cost 0 ms on a no-change minute.

## Findings

1. **Not blocking: focus is lost after a "Show all" tap that changes nothing.**
   - Where: tl-map.js:802-815 with :785 and :874.
   - What happens: with no lane hidden, the panel's sig does not change, so the redraw makes an empty stand-in. `act()` then looks for `[data-map-lanes="all"]` before `fill` has run (`fill` runs in the MutationObserver's microtask). It finds nothing, and the old button, moved in later, has already lost focus.
   - Seen in Chromium: `document.activeElement` was BODY after this tap.
   - Fix: call `fill()` before the refocus, or refocus in a microtask.
   - Also: no desk test checks focus after a tap. tests/desk/s020-map-3.test.mjs:165-196 has no focus assertion, and fake-dom has no `activeElement`.

2. **Not blocking (headroom): keying the panel did not lower the 500-station, 50-lane minute.**
   - It is still about 50-55 ms by the 4× CPU estimate, as in round 2.
   - Head's JS is under 0.5 ms more than base's. The rest looks like rendering of the taller card.
   - AC5's own case (175 stations, 1 lane) stays at 31-35 ms, so it passes.

3. **Not blocking (for the Design reviewer): a name cut only by dropping its code shows no "…".**
   - Where: tl-map.js:638-645.
   - Example: at 414 px, "3.1.4 Sprint PR #13" is drawn as "3.1.4 Sprint". It reads as complete, though its title holds the whole name.
   - "…" appears only once the words themselves are shortened. Whether the brief's "cut with '…' (the code dropped first)" wants a "…" in this case is a design call.

## Open questions

1. The reviewer checklist cited in my charter (docs/archive/OPERATING_MODEL_v2.5.1.md §12, L-0112) is still missing from Service-Desk. Should the reviewer instructions point to AGENTS.md instead?
2. The "What this means for you" check on the PR body is still to be applied when this piece's pull request is opened.
3. Is finding 3's code-only cut (no "…") what MapFilter intends?

Nothing new for memory. I used no stored memory; the missing-checklist point comes from my own round 2 verdict (pending/reviews/S-020-pieces/_reviewer-map-round2.md).
