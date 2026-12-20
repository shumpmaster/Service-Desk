Verdict: FAIL
Outcome: The map is drawn as designed and every locked check matches the base. But the desk rebuilds the whole map every minute, and a no-change minute then measured over S-025 AC5's 50 ms in Chromium.

## What I ran

All runs used the fixed `S018_CLONES` snapshot and my own TMPDIR (now empty). The base worktree was added at 3fe8bd6c and removed when done. The head checkout's `git status` is clean. I stopped only the processes I started (my static server, PID 17396).

- **`npm --prefix src test` at aeaf4d59:** 1856 tests, 1855 pass, 0 fail, 1 skipped.
- **Build:** "build: PASS (3 connected projects; 56 page modules in step)". `cmp` shows src/lib and src/public/lib are identical for tl-map.js and tl-page.js.
- **`surface_guard.py diff --range 3fe8bd6c..aeaf4d59 --branch build/builder/S-020-map`:** "OK: 6 commit(s) … checked", exit 0.
- **Identities:** all 6 commits are authored and committed as `builder <builder@agents.invalid>`. None is a merge. Each carries `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-11` and `Spec: S-020`. No model names are in the messages or the diff.
- **Locked runners, base against head, compared by test name. No test changed result in any runner:**
  - S-020: 463 names. 518 tests, 325 pass, 114 fail at both.
  - S-023: 469 names. 525 tests, 339 pass, 106 fail at both.
  - S-024: 477 names. 533 tests, 348 pass, 105 fail at both.
  - S-025 runner: stopped by my background time limit (about 60 min on a machine with load about 25) at test 557 on both trees. Up to there the 501 names matched exactly. I then ran S-025's own s025-page, s025-ranges and s025-reads test files in one process (`--experimental-test-isolation=none`, which is allowed because S-025 adds no hook): 29 of 29 pass at both trees. The S-025 runner itself never ran to completion.

## Blocking findings

**B1. The map is rebuilt every minute in the desk, so commit dd9b31f5's claim is untrue there.**
- The map is supposed to be worked out once per list built. Its cache check compares the pull-request name lookup by identity (/tmp/claude-0/s/370755368728/scratchpad/wt-rev-map/src/lib/tl-map.js:121).
- But `pageExtras` makes a new lookup function on every call (src/lib/tl-sheets.js:949). `deskWorld` calls it on every draw (src/public/timeline.js:343), and `pageOf` passes it on (src/public/timeline.js:416). So the cache misses at every draw, in plan and no-plan projects alike.
- Reproduced through the desk's own path (createDesk → deskWorld → pageOf), script /tmp/claude-0/s/370755368728/scratchpad/rv-map/scripts/desk-minutes2.mjs: at minutes 1 to 5, the read is whole and the list is the same object, but the lookup differs and the map base differs every minute.
- Node, 5,500 events in the phase (/tmp/claude-0/s/370755368728/scratchpad/rv-map/scripts/memo.mjs): 5.8 ms a minute with a stable lookup, 159.6 ms with a new one each minute, as the desk hands it.
- The Builder's tests and timing used a fixed lookup, so they could not see this.

**B2. A no-change minute is over S-025 AC5's 50 ms of main-thread work.**
- The desk replaces the whole place on every draw (src/public/sandbox.js:5531; tl-page.js:863 puts the map card in the band). So every minute it rebuilds every station of the phase in the page as about 7 SVG elements, with a nested icon and a title (tl-map.js:332-343).
- Size used: Service-Desk at 131984fa, every part read, through the locked reads harness, has a "Branch map of the Build phase" with 175 stations and 1 lane (6,059 events in all). Script: /tmp/claude-0/s/370755368728/scratchpad/rv-map/scripts/real-first.mjs.
- Measurement: Chromium, 4× CPU throttling, synthetic events at that size, best of 6 minute redraws (page model, page node, DOM, layout). Files: /tmp/claude-0/s/370755368728/scratchpad/rv-map/scripts/bench.html and bench.cjs.

| Case | Base (no map) | Head |
| --- | --- | --- |
| 175 stations, 1 lane | 25–28 ms | 56–71 ms |
| 175 stations, 50 lanes | 15–27 ms | 122–138 ms |
| 500 stations (median) | about 80 ms | 317–355 ms |
| 5,500 stations (median) | about 93 ms | 2.9–4.2 s |

- Caveats: the machine's load average was about 25, this is not the Design reviewer's phone stand-in, and the events were made up at the real size. Even so, the best head minute is over 50 ms, and the cost grows in step with the phase's size. The Builder's note says the browser's page-building cost was never measured, so the 50 ms claim is unverified.

## Non-blocking findings

- **N1 (J3, FixedCentre):** an event whose time is not recorded gets no station (tl-map.js:139, :165 filter on `row.time != null`). FixedCentre's arrow therefore hides at such a row. Probe: "Timeless" is drawn in the list but not on the map (/tmp/claude-0/s/370755368728/scratchpad/rv-map/scripts/probe.mjs).
- **N2 (BranchToggle):** switching Main off hides only merges. Phase events in no sprint are drawn on main's line (tl-map.js:235) but have no lane key (tl-map.js:261), so they stay on the map and in the list. Probe: "Proceed" and "Ship start" stay. The library says "Switching one off hides it on the map and in the list."
- **N3 (ProjectSummary):** on Service-Desk's real page the summary line reads "2 things wait on you" with no phase, while the map is labelled the Build phase. `phaseOfFiles(m.files)` (tl-map.js:317) finds no status file in the page's files. The commit and the file header claim the line gives the phase from the status file. Piece 14 replaces these words; carry it to the join.
- **N4 (motion, for the Design reviewer):** every redraw builds a new map, and the stylesheet eases the pan over 450 ms (src/public/timeline.css:624). Wherever something measures the page before the next frame, the map slides in from its left end and the window from x=0. `redrawHere` does measure right after replacing (src/public/timeline.js:474). Shown in Chromium in isolation (the computed pan was midway at 120 ms; /tmp/claude-0/s/370755368728/scratchpad/rv-map/scripts/swoop.cjs), not watched in the desk. This goes against BranchMap v33, "moves instead of being rebuilt".
- **N5:** the comment at tl-map.js:339 says "the map names no folded row's record (AC11)". But each station's `<title>` holds its kind and title (tl-map.js:341); the real page's markup has 176 titles. I found no AC breach, but the comment is untrue.
- **N6:** the "Research" cut is left out (tl-map.js:57) because of the locked AC56 check. This is already known and goes to the owner.

## What held up

- **AC12:** the list is identical with a milestone selected and cleared, and the chip and outline follow the opened milestone (probe).
- **Filter and switches:** cuts and branch switches hide list rows, and each heading counts what it hides.
- **AC6:** "Checking <project>…" appears once. The summary line says just "Checking", and S-025 AC6's locked tests pass at head.
- **L-0093:** the summary line's can't-read time is the same held time as the can't-read block's (`cantSince`).
- **Motion:** it sits only under `prefers-reduced-motion: no-preference`.
- **Listeners:** they are installed once per timeline, not once per page.

## Open questions

1. My charter instruction points to docs/archive/OPERATING_MODEL_v2.5.1.md §12 "per L-0112", but that file is not in Service-Desk. It exists only in Personal-Org-Operating-Model, where §12 is the starter kit and holds no reviewer checklist. Service-Desk's governance/OPERATING_MODEL_VERSION reads 3.10.1. So I reviewed against Service-Desk's AGENTS.md and .claude/agents/reviewer.md. Which checklist should govern this repository?
2. No pull request body exists for this branch range, so the "What this means for you" check had nothing to apply to. It should be applied when the piece's pull request is opened.
3. Should the Design reviewer redo B2's minute timing on its stand-in for a mid-range phone, as S-025 AC5 names, once B1 is fixed?
