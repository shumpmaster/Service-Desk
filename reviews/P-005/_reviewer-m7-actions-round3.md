Verdict: PASS
Outcome: No choice text is lost, every button keeps its own letter, and a waiting gate's sheet now shows its own document's plain words for one extra file read.

**In plain words.** Round 2's gate finding is fixed on the live desk. One small fault should be fixed before the merge. A device that kept a gate document from the older desk can say "not read yet" until that document changes or the gate is answered. No gate on record today would trigger it.

## What you asked me to check

| Point | Result |
|---|---|
| Choice text lost or misplaced | **None lost.** I drew every version of every question ever filed in the three repositories: 586 versions, 1,886 choices, 256 of them split. Every word of each choice's line was drawn, apart from "(Recommended)", which the tag says. The six distinct cases with a dash line or a "Can't be undone" line read correctly. |
| Each button's own letter | **Holds.** No answer link among the 1,886 choices carried another letter. |
| Unread against "not recorded" | **Holds for a project's steps**, except findings 1 and 2. A case missing from main reads "not recorded". One on main but unread says so. |
| The gate case its card names | **Holds.** Card `P-005-dor-3` names case 2, and that is the file read. It is read once per version, and never for an answered gate, even with its card still in the queue. |
| Titles | **Hold.** All 586 question versions are titled from their own heading. A portfolio card headed only by its code takes the decision it asks for, from the same file. |
| The two worded labels | **Both fit.** "retry" is recorded as "back to where the work stopped", and "rebuild" as "back to the Builder (stage 5), rounds reset". The record's words still follow each label. |

## The extra read against S-025's figures
**It stays within them.**
- **Live harness, one waiting gate, 067da9cf against d7609b17:** blobs went from 9 to 10. Polls (34), blob calls (22), the largest call (7 blobs) and page items (248) did not change.
- **From the code:** it is one of the desk's own optional reads. It fits inside the existing 25-blob call and 6-call cycle, and `ownPrice` counts it in the reserve (src/lib/scheduler.js). It adds nothing to the page's own later-open or push figures.
- **The S-025 tests do not exercise it.** None of the 12 Service-Desk commits those files name has a waiting gate. The final full run will show nothing else broke, but not this read's cost.

## Findings
1. **Not blocking, but fix before the merge: the kept-record key was not moved.** d7609b17 adds the document's text to what a gate case is parsed into (src/lib/model.js:128). `BLOB_CACHE_KEY` stays `desk-blobs-v8` (src/lib/scheduler.js:31), the same as on main.
   - **The rule it breaks:** the comment above the key says to "bump it whenever a parser's output changes". Version 7 was made for this same record kind.
   - **Reproduced:** I kept a gate case without its text, as the older desk does, and reopened. After 20 minutes the sheet still said "The desk has not read this gate's whole record yet", with 0 reads of the file.
   - **Why not blocking:** the older desk guesses the case's number from the card's. In all ten recorded gate cards that name a case, the two numbers differ, and no gate waits now. A new project whose first card names case 1 would meet it.
   - **Fix:** move the key to v9 and list v8 as old, with a test. Every device then reads its records once more. A narrower fix is to treat a kept gate case with no text as unread.
2. **Not blocking: a gate waiting in the portfolio.** The desk never reads the portfolio's gate cases, and `heldTexts` gets no paths for it. The sheet said "The idea: not recorded" though the made-up case held one. The portfolio has no queue today, so fix it with the portfolio item, or record it as a gap.
3. **Not blocking, older than this piece: wrapped choices.** Only a choice's first line is read. 221 choices across all versions continue on a next line that is not drawn. Among questions with a plain-words block, that is one file, `P-005-s016-choices`.

## S-025 page and reads files
I stopped both runs as you asked, my own processes only. The same 17 tests had finished on each side, **all passing**.

**Finished, page file (all 10):**
- AC6: first open; later open
- AC5: 100 rows; a poll answered 304; a minute passing
- AC8, AC9, AC10, AC11 and AC12

**Finished, reads file (7):**
- J2's form
- first open, AC7's figures
- first open, AC1's times and writers
- branches
- floor
- a push during a first open
- the one-move case

**Not run on either side (11):**
- a record file whose history read fails
- a failed read of the commit list
- a later open with nothing changed
- a push while the page is shown
- a push from a kept store
- a rewritten main, three cases: diverged, behind and 404
- a capped read
- a grown project
- a store that refuses writes

## Also run
surface_guard and v3_checks scope are both OK. The generated copies of the five changed src/lib files match, and no locked or governance file was touched. I did not repeat the desk suite, or rerun the 28 locked files the Builder reports unchanged.

## Reviewer checklist
1. **Mechanism:** real, shown through the desk's own reads.
2. **Tests:** stronger. The one changed expectation, a question's short heading, matches the new design.
3. **Likeliest failure in use:** an old kept gate case, finding 1, is not covered.
4. **New data flow:** one file already in the project, through the existing read.
5. **Active rulings:** none broken.
6. **Redesign:** does not apply.
7. **Surface:** inside the Builder's.

## Limits
- I did not look at drawn screens; that is the Design reviewer's.
- I read the Builder's return as claims only. Nothing came from memory.
- My worktrees are removed. `rv5-cache.mjs` in /tmp/claude-0/s/833008158648/scratchpad reproduces finding 1 and needs a worktree of d7609b17 at `rv5`.

## Open question
**Chief of Staff:** should finding 1 go in now as a small follow-up commit, before the joined head's full run? That way the full run covers it.

