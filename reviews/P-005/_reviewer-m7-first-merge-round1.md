Verdict: FAIL
Outcome: The joined code is sound and today's desk still opens after a rollback, but the ledger lacks the list of allowed red tests the owner ruled for, and L-0125 says the device keeps something it does not.

Both blocking faults are in the records; no code needs to change. I judged 2a781c97..3c341b86 (trial merge 6bcd64a4, same tree) in my own worktrees, now removed, and left j2 alone. The kind marks piece (da912cc8) I judged only as a join. I have not seen the long run's result or the pull request's body.

## Blocking
1. **The named list of red tests is missing.** The owner ruled that "a ledger entry names every later-work test allowed to fail at M7" and that any red test not on it blocks the merge (L-0121 (1), decisions/questions/P-005-m7-red-checks.md). No entry up to L-0125 is that list. Naming the tests on the card does not meet the ruling. Add the entry, by test name, once the long run is read against it.
2. **L-0125 does not match the code.**
   - It says a kept pull request gains "its head commit". `keptPull` (src/lib/pulls.js:352) keeps none, and the GitHub query, unchanged from main, does not ask for one. My probe gave no such field. The page works it out from main's merge commits (`withMerges`, src/public/timeline.js).
   - It says "the portfolio's files' histories are read". Only those of waiting cards and questions are (`PORTFOLIO_HISTORY_RE`).
   - It should also name the other device stores: desk-history-v2 (replacing v1), desk-portfolio-history-v1 and the page's store, desk-page-reads.
   - Correct the text before it is pushed, or add a correcting entry if it already is.

## 1. The joins: sound
- **Conflicts:** I read every hand resolution in e2585dc9, e1f35c21, c0c964e4 and 595a304f. Neither side lost anything.
- **Tests:** nine join-related desk test files pass (148). The build passes, with the public copies in step.
- **Held text beside an opened record:** held text wins, even when the opened read failed. Opened text is used when nothing is held. "Checking", "can't read" and "not read" each show in the right case, and another file's text is never used.
- **`listHeld` beside "Can't read since":** a step already listed keeps its sheet. A new card the desk cannot date is never called "no longer waiting"; its address opens the project's page with no sheet. It lists once read.
- **BUILT_FORM 3:** it covers both sides' reasons, so older kept lists are rebuilt.
- **The key:** it stands after At work now and above Ahead, as L-0125 says, and is absent where no list is kept. I checked its place beside landings and folds by reading only.

## 2. Scope: holds
- `v3_checks scope` is OK from both 2a781c97 and main. `surface_guard` is OK from main. From 2a781c97 it names three commits, all already on main.
- **Locked tests:** one commit (9fd599b3) changes six test files and three READMEs. It makes only the two corrections L-0121 allows, repeated in the S-018 and S-019 copies. L-0121 names only the S-020 file for J13, so say so on the card.
- **ac87's edit** sits only in ec80a437. It is sound and should be named on the card.

## 3. Ledger L-0118 to L-0124
These match what I found, but for the missing list. L-0124 cites docs/design/audit-2026-12-22-m7.md, which is not in this range, and neither are the pieces' m7 reviews. Bring both in with the merge, or main will cite files it does not hold.

## 4. The change's own risks
- **The function:** no new address, secret or write. New reads are fixed forms with checked shas, paths and cursors, within the 25-unit budget. The runs-at-work part is left out if it would pass 30 requests. `src/functions`, `src/notify`, `src/config` and the three sender risk files are unchanged from main.
- **Rollback, simulated:** I filled a device with the new desk on Service-Desk's real records, then opened main's desk on it.
  - It opens with no failure and the same result as on an empty device.
  - It ignores the new keys and reads its records once more.
  - Storage used was about 2.8 million characters of the roughly 5.2 million I assumed a browser allows. With too little room it still opened, working from memory.
  - By reading only: a new page left open across a rollback has its portfolio history reads refused until it is reloaded.

## Not blocking
- `record_checks merges` fails on the trial merge, because the Orchestrator made it with no `Item:` trailer. The real merge must be the owner's own, or carry the trailer. Every other governance check passed or only warned.
- The audit's six unmet items must be on the card by name, as L-0124 requires.

## What turns this to PASS
Both records corrected, the long run's red tests all on the list, and the kind marks' own PASS. If no code changes, I need only read those.

