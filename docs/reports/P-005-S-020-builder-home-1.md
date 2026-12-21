*Recorded verbatim by the Orchestrator from the helper's return (builder-home-1), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Home now gives the same phase as the project's page from the desk's first read. On Service-Desk it showed Discovery before the page's read and now shows Build, and Build after. The unit suite, the build and the surface guard pass. The four locked runners have the same result for every test name at 09c02d91 and at my head. One side effect for the reviewers: in one S-025 case, after a push, the page's read finishes a minute later than before (see Verified and Open questions).

Branch `build/builder/S-020-home-phase` at 3d4a762f is one commit on 09c02d91, committed as builder with the brief's trailer, and pushed. Worktree: /tmp/claude-0/s/249873984055/scratchpad/wt-home

## 1. What changed
- **/tmp/claude-0/s/249873984055/scratchpad/wt-home/src/lib/model.js** (copied to src/public/lib/model.js by `npm --prefix src run sync`; `cmp` shows them identical):
  - In `neededReads`, v3 block, after the raised-card answers: it finds the open project item using tl-home.js's own `phaseOf`, so it picks the same item home does. It then adds every `decisions/<item>/{dor,criteria,launch}-<n>.md` in the tree as a required read. Notes files are left out.
  - The item is known once the status files are read. Each blob is read once per sha and kept, like any other record.
  - New import: `import { phaseOf } from './tl-home.js'`. tl-home imports only tl-address, so there is no cycle.
- **/tmp/claude-0/s/249873984055/scratchpad/wt-home/tests/desk/s020-home-phase-reads.test.mjs** (new, 4 tests):
  - Sample records shaped like Service-Desk's: rulings for gates passed long ago that never appear as raised cards, plus notes, a stop ruling and a closed item.
  - It runs the read plan the way the scheduler does, then works out home's phase exactly as timeline.js does. Home must say Build; the five P-005 gate rulings must be required reads; the notes, the stop ruling and the closed item's rulings must not be read.
  - It also checks gate order: a gate counts only on `proceed`, and a launch ruling gives Launch. With no open item, nothing is read and there is no phase. With two open items, the newest is used.
- **/tmp/claude-0/s/249873984055/scratchpad/wt-home/tests/desk/fake-dom.test.mjs** (new, 2 tests; part 50, Still open 4): tests the `>` child selector in querySelectorAll, querySelector and closest — with and without spaces, chained, mixed with a space join, with attribute and id selectors, and in a comma list.

## 2. Why
The owner's ruling, verbatim: "Fix home's reading (Recommended)".

Before, home loaded a gate ruling only when its card was raised in the two log months or waiting on the owner. So dor-3, criteria-9 and criteria-12 were never loaded, `phaseOf` counted no gates passed, and home said Discovery until the page's first whole read.

**Required read, not optional.** The brief let me choose; I measured both on the Service-Desk clone with a throwaway probe, now deleted:
- With required reads, the first successful read still comes at minute 0 after 7 function calls. GitHub requests go from 105 to 110 (the 5 rulings), and home says Build at that moment.
- The whole first read is still 159 calls over 23 minutes.
- Optional reads also gave Build in this probe, but they compete for leftover space in each cycle's calls with the read-only test environment's (J11) reads and the page's reads. Required ties the phase to the same read that marks the project read.
- The cost: if one of these blobs fails to load, the project's read fails. That is already how the raised cards' answers behave.

timeline.js's existing hand-over is unchanged: after the page's first whole read, its label takes over (L-0097).

## 3. What I verified
- `npm --prefix src test`: 1970 tests, 1969 pass, 0 fail, 1 skipped (the first-open test, which needs the clones). The output is in /tmp/claude-0/s/249873984055/scratchpad/bh/unit-head.txt
- `npm --prefix src run build`: "build: PASS (3 connected projects; 58 page modules in step)". `cmp` src/lib against src/public/lib for model.js and tl-home.js: identical.
- `python3 governance/checks/surface_guard.py diff --range 09c02d91..HEAD --branch build/builder/S-020-home-phase`: "OK: 1 commit(s) in 09c02d91..HEAD checked", exit 0.
- **Proof the new test catches the fault:** on a copy of the tree with my model.js change left out, the new test file fails 3 of 4 (the no-open-item case passes either way). With the change it passes 4 of 4. The copy is deleted.
- **First-open test** (`tests/desk/s020-first-open.test.mjs`, with the clones; Service-Desk at origin/main 805e9c64):

  | | Home before the page's read | Home after | Page label | Desk's first read |
  |---|---|---|---|---|
  | 09c02d91 | Discovery | Build | Build | 159 calls, 1516 GitHub requests (693 blobs), 23 min |
  | My head | Build | Build | Build | 159 calls, 1521 GitHub requests (698 blobs), 23 min |

  The page's own read after it is shown: 113 calls / 2466 requests at base, 112 / 2461 at head. Both runs pass.
- **Locked runners**, at 09c02d91 (a separate worktree, since removed) and at my head, each with its own TMPDIR emptied after its run. S-025 ran in jobs of its own (about 54 and 51 minutes).

  | Runner | 09c02d91 | My head |
  |---|---|---|
  | S-024 | 353 pass, 100 fail, 80 skip | the same |
  | S-023 | 344 pass, 101 fail, 80 skip | the same |
  | S-020 | 330 pass, 109 fail, 79 skip | the same |
  | S-025 | 392 pass, 104 fail, 80 skip | the same |

  - Compared by test name: no status changed. For every test failing on both sides, the failure text is the same once durations and temp paths are stripped. Three blocks differ only in Node's internal stack frames (test-runner scheduling): S-020's two AC40 tests and S-025's AC61 census test.
  - No test turned green. The locked checks don't read home's phase before the page's read.
- **S-025 diagnostic lines that differ** (all those tests pass on both sides):
  - First open: every part read at minute 25, 3364 requests counted and 225 calls on both sides. The page's share is 2552 at base and 2547 at head (5 reads moved to the desk's own read).
  - Push b9a001ee → 131984fa: 138 requests counted for the page at base, 140 at head; the limit is 191.
  - The same push case, later open: the rows change at minute 3 at base and minute 4 at head ("minutes held unread: 2" against "2, 3"). I reran just this case on both sides and got the same result each time; the call-by-call logs are in /tmp/claude-0/s/249873984055/scratchpad/bh/ac6-base.txt and ac6-head.txt. After the push the desk's own reads take a little more room in minutes 2 and 3, so the page's last reads run over into minute 4. The kept rows stay drawn throughout, which the test allows.
- All result files are in /tmp/claude-0/s/249873984055/scratchpad/bh/ (base-*.tap, head-*.tap, fo-base.txt, fo-head.txt, fo-req.txt). The comparison scripts are in /tmp/claude-0/s/249873984055/scratchpad/bh/tools/ (cmp.py, blocks.py, ac6.mjs).

## 4. Undone
- Nothing in the brief is left. The map card's height and "No estimate yet" beside Reached are untouched, as ruled.
- The clone's origin/main is 805e9c64, not the 1c93efa the brief names. I did not fetch, so the base and head runs read the same clone. P-005's rulings there are the same three proceeds the brief names.

## 5. Needed outside my lane
- Reviews by the Reviewer and the Design reviewer before this joins item/P-005, and the merge itself.
- Ledger L-0099 (the three answers of #575) is the Chief of Staff's.

## 6. Open questions
- **The one-minute-later page finish after a push** (S-025 b9a001ee push case): is it acceptable? It is within the locked test and the request limit (140 of 191). If not, the reviewers could ask for optional reads instead. Those still take room before the page's part, so they may not avoid it.
- I saw S-024 runner processes (ids 499 and 505) still running at the end. They are not mine, and I left them.
