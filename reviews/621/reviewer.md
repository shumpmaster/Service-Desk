Verdict: PASS
Outcome: The bar, the panel, the coloured rows and the lighter glass do what S-028 asks, and they sit rightly with the silent worker's mend; one desk test fails on this branch alone, and passes once the Check author's newer glass values are joined.

This is one text for all of S-028: build/builder/S-028 at f070f46a, over main 5fc253f3 (#620).

## Blocking findings
None in the code.

**Two things must be true before the pull request opens:**
1. **Join build/check-author/S-028 at c313ee96.**
   - On f070f46a alone, `tests/desk/s028-rows.test.mjs` test 3 fails ("light: tint", `#d3dcf01f` against `#b9c6e63d`). The locked list of values on this branch is still the first glass, and the code has the Lighter one the owner chose (L-0172).
   - With c313ee96's list in my copy, all 5 tests in that file pass.
   - So expect that one failure in the Builder's full suite on this head. Any other failure is new to me and not covered by this verdict.
   - orch/P-005-S-028 (1ca875eb) has 0e15b92d but not c313ee96 yet, nor this branch's newest commits.
2. **Run the full suite and the locked S-028 and S-027 checks on the joined head**, the glass's contrast above all (see "Not checked").

## What I judged earlier
- **S-028 as a whole:** it failed at 842117cb. The mends passed at 83917136, 16072214 and 4a56192c.
- **Later commits:** 88f7e6f3, a805cfc2, 0c3350d0 and 06aae194 passed one by one.
- **What came in from main:** #617, #619 and #620, each passed in its own review.

## What is new, and holds
**1e821c7e, the commit that filed a waiting question: right. I withdraw the choice I passed in 83917136.**
- A greyed ready-made list can't know that the question waits, so the confirmed row may only add to it. The small line is now the same in both, and the tag is added.
- Only a commit or merge that filed the step is treated so. Any other event that waits looks as before.
- The row is still amber, and a merge's mark is still the hourglass. This keeps AC7: "A commit's row, which has no mark, keeps its tag."
- I undid each half in my copy (the quiet line, then the writer's words). The desk test caught both.

**78cfe0f4, the two follow-ups I asked for: both met.**
- The shade takes taps until it has faded, and only the bar stands above it. A second tap to close opens nothing behind it.
- A shift the browser makes on a still page no longer counts as the owner's scroll. During a flick, or with a finger down, every step is still theirs.

**b2b68695, the lighter glass: right.** Light and dark match S-031 part A letter for letter. The rim, the shade and the solid colours are unchanged.

**"At work now": unchanged since I passed it.** The words are as in L-0163 and L-0166.

**timeline.js, with the silent worker's mend: they sit together rightly.**
- `pageBuilder` is identical to main's.
- Taps on the bar and the panel are let through before the line that clears `lost`, so opening the panel doesn't give up a jump still under way.
- Every place where the desk itself sets `deskY` also sets `movedY`, both places in the scroll restore included. `noteHeight` alone doesn't, and that is right: it only notes a height.
- The merges of main left no hand-made change in this file, but for 8d890668, whose two joins I read.

**The joined page: right.** A fresh join with esbuild 0.28.1 gives the same `src/joined.json`, byte for byte. It lists 68 files, `tl-float.js` among them, and `index.html` has its preload line. The four served copies equal their sources.

**The glass trial is gone.** Nothing in src, tests or the workflows names it.

**The surface guard passes** (35 commits, 9 merges skipped). Every commit has its session and spec trailers.

## The draft for the owner
It opens with the right heading and a plain first paragraph, and it has all its sections. Please correct three points; none blocks:
1. **The first Context bullet is the owner's own answers** (L-0132, L-0136, L-0137, L-0172). AGENTS.md §4 says an answer is the ruling and goes in Why. Move it there; a few of their words would serve better than the paraphrase.
2. **"The desk opens as fast as before this change"** has no earlier figures beside it, and its source is only the measuring script. Give the earlier figures, or say just "The desk opens inside your limits". Name the record that holds the results, and the commit measured. If that was before f070f46a, say so.
3. **Service-Desk is close to two limits on a weak signal:** 7.5 of 8 seconds and 53.9 of 60. Three openings can't show that it always holds, so add "close to the limit".

## What I ran
All in a scratch copy, one file at a time, now deleted. No browser and no whole suite.

| Desk test file | Passed | Failed |
|---|---|---|
| s028-float | 11 | 0 |
| s028-rows | 4 | 1 (the old glass values; 5 of 5 with c313ee96's) |
| s027-worker | 17 | 0 |
| s027-ahead | 11 | 0 |
| s027-unfinished | 19 | 0 |
| s027-read | 15 | 0 |
| s027-at-work | 6 | 0 |
| s020-page | 18 | 0 |
| s020-home | 33 | 0 |

I also ran the fresh join, the two undoings above and the surface guard.

## Not checked
- **Contrast on the lighter glass** (AC5: 4.5:1 for words, 3:1 for icons, at the worst point). A thinner tint gives less help here, and only the locked browser check can show it.
- **S-027's locked check that greyed equals confirmed** (`s027-set`). I judged its cause by reading and by the desk test; its four runs need repeating.
- The Builder's full suite, the timings in the draft, and anything on a real iPhone, in Safari or with VoiceOver.
- The joined head itself, orch/P-005-S-028, and the library's pages. I only saw that its `tokens.json` has the new tint.

## Known limits
- The row can say "No AI session at work" while a session not yet recorded is open. The owner accepted this (L-0166).
- While GitHub refuses the pull requests, an open session the desk knows of can stay unnamed. The draft says so.

## Open questions
None for the owner.

One small tidy-up, whenever the file is next open: in `tl-float.js`, the note that describes `createFloat` now stands above `GLIDE` and `ownMove`.
