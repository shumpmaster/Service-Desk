Both locked tests are corrected and committed, and both still fail on item/P-005 as it stands, now only for faults in the desk. Neither goes green from this change alone. One fifth name, "Start the next session", will hit the same Words problem later and needs the owner (open question 1).

Commit `9fd599b3` on `build/check-author/S-020-m7-tests`, one commit on item/P-005 at `2a781c97`, in `/tmp/claude-0/s/833008158648/scratchpad/c1`. Not pushed. No Critic has checked it yet.

## 1. Changed (by file)
All paths are under `/tmp/claude-0/s/833008158648/scratchpad/c1`. Each file has one line changed, so no line numbers move.

**Words test (AC53, red check 76).** The Words sheet is no longer asked for four entries: question/"Question", gate/"Design gate", card/"Failure card" and deploy/"Deploy". Each is matched on kind and name together, so any other name of those kinds is still looked for there. Every other place is checked as before.
- `tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs:180`
- `tests/acceptance/S-019/s019-d2-ac12-13-53-56-words.test.mjs:180`
- `tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs:190`

**Answered step (J13, red check 85).** The list of gone steps skips entries with no id, and nothing else.
- `tests/acceptance/S-020/s020-j13-addresses.test.mjs:164`
- `tests/acceptance/S-019/s019-j13-addresses.test.mjs:164`
- `tests/acceptance/S-018/d2-j13-addresses.test.mjs:152`

**Text saying the same:**
- `checks/S-018/review-rubric-d2.md` (D2-16)
- `tests/acceptance/S-018/d2-README.md` (D2-7)
- `tests/acceptance/S-019/README.md` and `tests/acceptance/S-020/README.md` (the words-test row in each)

## 2. Why
- The reason is the owner's two answers in #599: "Design stands, fix test (Recommended)" and "Correct the test (Recommended)".
- I changed all three copies alike, as the S-018-fix correction did (`c7e3b779`, `4e2a94a9`).
- The ledgers and supersede tables need no change: the address copies stay alike, and the words line (S-018's :190) is already in both HAND tables.

## 3. Verified
**Before and after, by name.** I ran the S-025 runner's hooks and redirects over the S-018 and S-020 copies of both tests and the S-019, S-020, S-023 and S-024 ledger tests:
`bash /tmp/claude-0/s/833008158648/scratchpad/ca1-tools/go.sh <root> <out.tap>`
- Both runs gave 76 tests: 50 pass, 4 fail, 22 skipped (superseded), with the same result for every test name.
- All the ledger tests pass.
- The other two failures, both before and after, are AC12 on what a waiting row holds up, and AC53 on the core Waiting screen. I did not touch them.

| Test | Message before | Message after, on item/P-005 |
|---|---|---|
| Words | Needs you empty, plus "the Words sheet has no entry for…" the four names | No Words complaints. Needs you draws nothing (`#/t/needs: … drawn 0 times, not once`), and J4 (the desk's list of what waits) holds no handover in S018-D2-session-batch1 |
| Answered step | `Cannot read properties of undefined (reading 'replace')` | `does not show its record decisions/questions/P-005-s012-pr-counted.md`, and the same for `-pr-return` |

**Stand-in desk.** It is the real adapter's answer, repaired and then broken one way at a time (`ca1-tools/modes.sh`, in a separate copy at `scratchpad/ca1-standin`).

| Test | Repaired desk | Breaks that fail it, each with its own message |
|---|---|---|
| Answered step | Passes | Sheet null; address falls back to the project; no record; no "done" words; still drawn as waiting; J4 still lists it |
| Words | Passes, but only with "Start the next session" added to Words | Words lacks Stop card, Readiness card or Pull request; deploy renamed "Go live" everywhere; gate named "Question"; home renames Question; sheets lack the name; Needs you empty |

- The first stand-in batch for the Words test hit its 10-minute limit after four modes. I ran the other six again with a longer limit, and they all finished.

**Surface guard.** `python3 governance/checks/surface_guard.py diff --range 2a781c97..build/check-author/S-020-m7-tests --branch build/check-author/S-020-m7-tests` gives "OK: 1 commit(s) … checked". It needs the commit id because there is no local `item/P-005` branch.

## 4. Undone
- The whole runner was not run, as the brief says.
- The S-018 and S-019 copies of the two tests were not run. In this runner S-018's are skipped as superseded and S-019's are not loaded. I checked their syntax only, and the ledger tests pass.

## 5. Needed outside my surface
- **The answer record:** the changed files cite `decisions/questions/P-005-m7-red-checks.md`, which is not on this branch. It must be on item/P-005 when this joins.
- **A Critic's check of both corrections,** as the owner's answers ask.
- **Desk faults for the Builder:**
  - Needs you is empty.
  - The answered step's sheet has no content.
  - The handover in S018-D2-session-batch1 is not listed.

## 6. Open questions
1. **A fifth name, for the owner.** v56's Words sheet has no "Start the next session" either; it has "Handover needed". The desk does not list that handover yet. Once it does, the Words test fails with `the Words sheet has no entry for "Start the next session"`, which I confirmed with the stand-in. The answer covers four names only, so I left it. Until this is ruled, the test cannot pass on a correct desk with the frozen Words sheet.
2. **The answered-step fault looks different from the brief.** The desk reports the sheet's kind and id even for a made-up question id, with no "not found". The text it gives is the project page's own.
   - On today's desk only the "shows its record" check catches the fault. The "sheet" check passes, and the "done" check passes on unrelated "Done" rows of the project page.
   - The Critic may want those two tightened later. The owner allowed no other change here.

**What I saw outside my pack.** I saw no builder's code or return. I did see:
- the first lines of `tests/desk/S-018/adapter.mjs`;
- two of the b4 helper scripts at the top of the scratchpad;
- failing test names from other agents' runs, through a file pattern that was too wide.

I used none of it to write the checks. The adapter's file name and command form were used only to build the stand-in.

Nothing here came from memory, and I have nothing to suggest saving.
