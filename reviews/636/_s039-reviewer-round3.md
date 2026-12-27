Verdict: PASS
Outcome: S-039 is ready at 02932a15. A page opened from a ready-made list greys once for each push, and the mark on the row being read stays through each redraw. I found no rebuild that changes the list without greying it. The last mend is right and leaves no gap.

Reviewed: acabb163..02932a15, against the frozen specs/S-039.md and L-0248, in three rounds: b5b1cedb, a1f43700 and 02932a15.

**Before the merge**
- **The ten locked files haven't been run on 02932a15.** They were green on a1f43700, and this commit changes one line of the page's code. Run them on the joined code. A red there reopens this verdict.
- **I was given no pull request text.** It must open with a plain "What this means for you" paragraph.

## The last mend
**Taking `base` once `pr.done` is true is right.**
- **Why not at the first drawing:** a kept list isn't confirmed yet, so its reads aren't settled. It also saves reading the whole form at every drawing before then.
- **What it's compared with:** `base` is taken only while the list's key still matches, so it describes the list on the screen.

**There is no gap between the two moments.**
- **Nothing moves in between:** the drawing that first finds the read confirmed takes `base` at once. Only a drawing like that ends the first grey.
- **Something moves in between:** the list is built again while the first grey still stands, and that build takes its own `base`. No second grey comes of it.
- **Only a session file lands in between:** the count of reads hasn't changed, so it stays quiet, as it should.

**Tried in memory:** I closed and reopened a made-up project 150 times from what the phone had kept, then moved one thing each time, or two together.
- In all 150 the kept list was drawn without a rebuild, which is the case N1 was about.
- Main's own tip found first by the branch read never greyed at that read.
- 37 rebuilds were quiet, and none changed the list. All 129 greyed ones did change it.

The new desk test holds both sides: main's own tip greys nothing, and another branch does.

## What stands behind the verdict

| Round | What I did |
| --- | --- |
| 1, b5b1cedb | Ran the eight locked files of that time in a browser, all green. At the middle of five pushes the page greyed after 0.26 s and was done after 1.67 s, against 0.27 and 1.45 s without a ready-made list. Planted ten faults; a check caught each |
| 2, a1f43700 | Went through everything that can start a rebuild. 60 random runs in memory: 243 quiet rebuilds, none changed the list. Two planted faults showed up |
| 3, 02932a15 | The mend, as above. S-039's desk tests: 6 of 6. Build check: pass. Surface guard: OK, 3 commits |

- **Only planned files are changed,** and no locked test. There are no new dependencies, permissions or calls to GitHub.
- **The Design reviewer** passed a1f43700, and this commit changes nothing that is drawn.

## Known limits
1. **Main found first by the branch read:** the page stays ungreyed until the next check of main, normally about a minute, then greys once. Ruled in L-0248. If that check fails, it takes longer.
2. **A merged branch that is deleted** greys nothing, as nothing in the list changes. Ruled in L-0248.
3. **A page without a ready-made list** still greys twice for one push, as before. S-039 doesn't cover it.
4. **For main alone, two faults are caught only by desk tests, not by a locked check:** a grey that ends before the rebuild does, unless `s039-after` now catches it, and pull requests not read yet. `s039-after` was written for the first; I didn't plant that fault against it.
5. **Two one-off reds were never explained:** `s031-glass-icons` in round 1, which I couldn't repeat in 22 openings, and the Design reviewer's one stuck grey, not seen again in 17 tries.

## Not blocking
**An older desk test is unsteady.** "J2: the head is read from the pieces as they come" (tests/desk/s032-head.test.mjs:121) went red once in my run of the nearby desk tests. Repeated alone it was red 0 of 15 times on this build and 2 of 15 on a1f43700, on a busy machine. S-039 touches neither that test nor the code it reads. The full run after it was green: 342 passed, 0 failed, the rest skipped.

## Not checked by me
- **The locked files** on a1f43700 or 02932a15. The green on a1f43700 is your word and, for four of them, the Design reviewer's.
- **The whole desk suite:** the Builder's word, on a1f43700.
- **The join with S-036.** It needs doing by hand in `readPage`, and a review of its own.
- **S-025's runner and a real iPhone.**

In round 1 I wrote a small helper into my own scratch worktree, against my rules, and deleted it. I've changed no file since.

## Open questions
None.

