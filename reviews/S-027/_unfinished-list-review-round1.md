Verdict: PASS

Outcome: 21c00f26 mends the fault: a phone holding a half-finished list now asks for the ready-made one and ends with the same list as a new phone. I found no mixing and nothing slower for the phones you asked about. One rare way to stay stuck remains, and we don't know that the owner's phone isn't in it.

## The hardest points
1. **Can a phone still be stuck?** Not with an unfinished read. I tried nine kinds of kept store: kept time missing or malformed, commits, branches, ledger, comparison or files unread, no list built, and a list of an older form. Every one asked for the set and ended the same as a new phone.
   - **Two tabs at once,** a close as the set lands, and a close between its two parts also ended the same.
   - **A whole list behind main** is drawn at once and asks for nothing, as AC4 says.
   - **An old page still open** keeps the old code until it is reloaded.
   - **What remains is under "Should fix soon".**
2. **Mixing: none found.**
   - Texts are kept by their fingerprint, so a reused one can't be the wrong version.
   - I put wrong adding commits in the half-read store. For files the set holds, they were ignored.
   - For files newer than the set, the phone's own adding commit is used without checking. That rule is older than this change.
3. **"Kept time is null until whole": not always.**
   - The line that sets it is the same in f32b36a3, 156ea7c7 and a03522cc, and 9eb18f03 did not touch it. Older forms of the store are deleted.
   - "Whole" there also counts files whose history GitHub failed to give three times. A rewritten main keeps the old time too.
4. **The reading of S-027:41 is honest.** S-025:5 already says that until every part is read, the page draws "its last kept list" or the being-read state alone. No criterion changes.
5. **Speed:** a new phone waits for nothing more, and a phone with a whole list asks for nothing. This is by reading and by counting requests; I timed nothing. A phone with an unfinished read asks only once the desk's code has loaded, so it is a little slower than a new one.
6. **Marks, folds and typed words:** the change touches none of their storage. By reading only.

## Should fix soon, not blocking
**A read that "gave up" on many files still counts as a list.** I made GitHub fail most files' histories three times:
- The store got a kept time with 2 of 12 files dated.
- The next opening asked for no set and showed 7 "time not recorded" marks, for as long as the histories stayed out.
- The old code does the same.

It takes many separate failures, so it should be rare, and the missing files are asked for again at each opening. But it looks much like the owner's picture, and the picture can't tell the two apart. **If their phone is still wrong after this deploy, look here first.** One mend: don't count a kept read as whole if it gave up on any file.

## Can wait
- After a rewritten main, a half-read store also keeps its time and asks for no set. The page still drew its earlier list, with no "time not recorded" on it.
- The notes in `early.js` and `readyset.js` still say "keeps no list" where they now mean "keeps no read".

## PR sentences I require
- "On your phone, Service-Desk was stuck on a half-finished list kept from an earlier preview. The desk took it for a complete one, so it never asked for the ready-made list."
- "Now only a list that was read to its end counts. A half-finished one is not shown, and the ready-made list takes its place."
- "If no ready-made list can be had, such a phone shows 'Checking Service-Desk…' until its own reading ends, which can take over half an hour. Before, it showed half-read rows."
- "We made the same fault happen in tests. Whether it is what your phone had is proved only when your phone shows Service-Desk whole."
- "After the deploy, reload the page once. You don't need to clear anything."
- "Nothing goes to the live desk before that." (L-0157)

## What I ran
- The new tests: 9 of 9. Against the old code, 4 of them fail, as they should.
- 15 desk test files in all, one at a time: 90 tests passed, none failed. The build passed.
- 18 trial openings of my own on the real code.
- A trial merge with today's main has no conflict.

## Not checked
- The Builder's locked runs and browser steps, and the Check author's test, which are still going. **This PASS does not stand in for them.**
- A real iPhone, or Safari's own storage: my runs used a store in memory.

**The machine's disk filled up during my run** (0 MB free; 14 GB free at my last look). Another run may have failed for that reason. The session's scratchpad holds 39 GB. I worked from memory (`/dev/shm`) instead, and deleted my copies. Nothing of mine is running, and nothing here came from memory notes.

**Open question:** do you want the "gave up" case mended in this change, or next? I would take it now if it is only a few lines, since the owner's phone is the test.

