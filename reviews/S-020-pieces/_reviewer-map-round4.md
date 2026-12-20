Verdict: PASS
Outcome: Both merges kept every file and every piece's behaviour, the summary line shows exactly once or not at all as piece 14 intends, the focus fix works in Chromium, and no test changed result in any locked runner; there are two small non-blocking points about tests.

## What I ran

My outputs are in /tmp/claude-0/s/370755368728/scratchpad/rv-map/r4 (the locked runners' TAP files). I ran my probes from stdin, so none of them is saved as a file.

**Setup**
- Head: /tmp/claude-0/s/370755368728/scratchpad/wt-rev-map at 1da5f394. It is still clean and matches build/builder/S-020-map and origin.
- Base: my own detached worktree at 7573724e (rv-map/base4), with `npm ci`. I have removed it.
- Every run used `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and its own TMPDIR, emptied after that run finished. rv-map/tmp is empty now.
- I started a static server for the Chromium probe (pid 20141) and stopped it. The node runs still active under rv-bell are not mine, and I left them alone.
- I edited no repository file. The only files I wrote were test output and TMPDIRs in my scratchpad.

**Locked runners, compared by test name** (rv-map/scripts/cmp.py; S-025 ran as a job of its own). No test changed result between base and head in any runner. The counts are the same at both sides:

| Runner | Names | Tests | Pass | Fail | Skipped |
| --- | --- | --- | --- | --- | --- |
| S-020 | 463 | 518 | 325 | 114 | 79 |
| S-023 | 469 | 525 | 339 | 106 | 80 |
| S-024 | 477 | 533 | 348 | 105 | 80 |
| S-025 | 520 | 576 | 390 | 106 | 80 |

**Other checks**
- `npm --prefix src test`: 1905 tests, 1904 pass, 0 fail, 1 skipped.
- Build: "build: PASS (3 connected projects; 57 page modules in step)".
- `cmp`: src/lib and src/public/lib are identical for tl-map.js, tl-page.js, tl-ahead.js and scheduler.js. Only the server-only modules differ.
- `surface_guard.py diff --range 7573724e..1da5f394 --branch build/builder/S-020-map`: "OK: 17 commit(s) … (4 merge(s) skipped, 0 exempt, 0 human)", exit 0.

**Authors and trailers**
- b480fdf2 is a real merge of da09b609 and b1f0304f. 5947868e is a real merge of b480fdf2 and 7573724e. 1da5f394 has one parent.
- All three are authored and committed by `builder <builder@agents.invalid>`.
- Each ends with one trailer paragraph that `git interpret-trailers --parse` reads as `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-11d` and `Spec: S-020`.
- No model names or co-author lines appear in the messages or the diff.

## The merge itself (the record-loss check)

- No file from b1f0304f, 7573724e or da09b609 is missing at 1da5f394. The merges deleted nothing against either parent.
- What 5947868e brings in is exactly piece 10's round 11: b480fdf2..5947868e matches b1f0304f..7573724e (12 files, +822/-32).
- c99b0482 differs from 7573724e only by six review-record files. That is expected, because the brief fixes the base at 7573724e.
- I read the `--remerge-diff` of b480fdf2's conflict choices in tl-page.js, timeline.css, timeline.js, build.mjs and fake-dom.mjs:
  - Both sides' imports and both sides' fake-dom additions are kept.
  - The build list includes both tl-ahead.js and tl-map.js.
  - The card's old `.tl-psl` CSS and `summaryOf`/`cantSince` are gone.
  - `cantSinceOf` replaces `cantSince` in stateNode.

## Evidence per brief item

**Items 1 and 3: one line, never twice, never missing where it should show.** I probed both the real desk and the page model.
- Real desk, through the adapter's `reads` kind on Service-Desk's clone:
  - First open: minutes 0 to 24 say "Checking Service-Desk…" once, with no summary line. The list arrives at minute 25.
  - From minute 25 on, "Build · 2 things wait on you" appears once. At head it is inside `section.tl-mc`; at base it is in the page's own slot.
  - There is exactly one `data-k="tl-summary"` on both sides.
  - Fail-kept, page-only fail and no-list cases: the card is `tl-mc noline reading`, with no line, and the block says it once.
- Page model, nine states:
  - Quiet, waiting and ok each draw one `tl-summary`, and the card has no `noline`.
  - Checking, cant (desk), cant (page-only), cant with no list, and error each draw no `tl-summary`, and the card is `noline`.
- `m.mm` is always an object (tl-page.js:369), so the page's own slot (tl-page.js:884) cannot draw while the card is drawn.

**Item 2: before the desk's first read comes back.**
- The fixture claim reproduces: with read ok/failed null, events read and no `unfinished`, the state is `checking` but the line says "Build · nothing waits on you" (`isChecking`, tl-ahead.js:187).
- The real page never reaches that state. timeline.js:436 sets `unfinished: hp.state === 'checking'`, and home reads a never-read project as `checking` (tl-home.js:109-116, :243).
- On the real desk the line never said "nothing waits on you" in any minute of the first-open, fail-first, list-fails, fail-kept or page-fail cases, at head or base.
- At a later open from a kept store, minute 0 shows "Build · 2 things wait on you" next to At work now's "Checking Service-Desk…". It is the same at base (piece 14's and piece 10's behaviour, from the kept read), so this merge did not cause it.

**Item 4: `cantSinceOf` (L-0093).** The card has no line in the can't-read states, so it names no time. The block's time and the list's time agree in every case:

| Case | Block says | List says |
| --- | --- | --- |
| Page-only fail (adapter) | "Can't read since 8:39 pm" | "Now · 8:39 pm" |
| Fail-kept (adapter) | "Can't read since 17 Dec, 8:39 pm" | same read |
| List-fails, no list drawn | "Can't read", no time | no list |
| Page model, page-only with keptAt | 10:40 am in both the block and summaryLine | — |

**Item 5: the focus fix and `activeElement`.**
- `fill()` now runs right after `redraw(keep)` (tl-map.js:790-792).
- In Chromium (rv-map/r3/scripts/probe.cjs against the head modules), a "Show all" tap with nothing hidden leaves the focus on `BUTTON data-map-lanes=all`. In round 3 it was BODY. A switch tap, "Show all" after hiding a lane, and Escape still behave as in round 3.
- fake-dom's new getter (tests/desk/fake-dom.mjs:175-176) returns the body for an element taken out of the document, as a browser does.
- s020-map-4 passes inside the suite run above.

## Checklist (v2.5.1 §12)

The checklist is at /home/user/Personal-Org-Operating-Model/docs/archive/OPERATING_MODEL_v2.5.1.md:857-877, in the operating-model repository. It is not in Service-Desk, which is why round 3 said it was missing.

1. **Does the diff implement the mechanism, not just pass the tests?** Yes. The card calls piece 14's `summaryLine`/`summaryNode` (tl-map.js:25, :362, :534). I found no special-cased inputs and no swallowed errors.
2. **Test-file changes:**
   - fake-dom: `cloneNode` is neutral; `activeElement` is stronger.
   - s020-map-4: new tests, so stronger.
   - s020-page-3 `pillsOf`: neutral.
   - s020-map.test.mjs: the switch to piece 14's words is neutral. "Drawn once" (:90) and "noline" are stronger. The dot-colour test became a check of the row's class, which is weaker but follows piece 14.
   - s020-map-2.test.mjs:305: weaker. See finding 1.
3. **Likeliest production failures:** a line drawn twice or not at all, a quiet line before the first read, and focus lost. The first and third are covered by tests and my probes. The second is covered only by the caller (finding 1).
4. **New dependencies, permissions or network calls:** none. No package files changed, and the adapter's network trap logged nothing.
5. **Active rulings:** L-0093 is held (item 4). L-0097 is held: the line takes the pill's phase.
6. **Redesign evidence:** not applicable.
7. **Surface guard:** OK (above).

**PR body:** this range has no pull request, so I could not check the opening "What this means for you" paragraph. It is not marked as a finding.

## Findings

1. **Not blocking: the round 2 guard against a quiet line before the desk's first read is no longer tested.**
   - Where: tests/desk/s020-map-2.test.mjs:305-311 dropped the assertion that `read: {ok: null, failed: null}` with no `unfinished` never says "nothing waits on you".
   - Why it matters: the rule now depends only on timeline.js:436 setting `unfinished`, and no desk test runs through `deskWorld`/`pageOf` to pin it. `isChecking` (tl-ahead.js:187) gives a quiet line for that model.
   - Today: correct on the real page (item 2).
   - Suggestion: a desk test through `pageOf` with home's project at `checking` and the list read.
2. **Not blocking: "Can't read" counts in a full page's text include the ledger's own L-0093 event titles.** I saw it on minutes 25+ ("…'Can't read since' holds the time…"). It does not affect the page; it only matters to anyone writing a check that counts that phrase in a whole page.

## Open questions

1. Should the S-025 later-open minute 0 show the summary line from the kept read ("Build · 2 things wait on you") while At work now says "Checking Service-Desk…"? It is the same at base and is piece 14's and piece 10's behaviour, so it is outside this round.
2. The "What this means for you" check is still to be applied when this piece's pull request is opened.
3. Should the reviewer charter name the checklist's real location, /home/user/Personal-Org-Operating-Model/docs/archive/OPERATING_MODEL_v2.5.1.md? Service-Desk's README.md:8-10 says it is in the operating-model repository, but round 3's verdict reported it as missing.

For memory: I used no stored memory. Possibly worth saving, learned from Service-Desk README.md:8-10 and checked on disk this session: the v2.5.1 reviewer checklist lives at /home/user/Personal-Org-Operating-Model/docs/archive/OPERATING_MODEL_v2.5.1.md §12, "Reviewer brief", lines 857-877.
