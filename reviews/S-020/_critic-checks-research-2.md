Verdict: PASS
Outcome: The ledger fix allows only S-018 line 223 in the one copy, gives the owner's answer as the reason, and turns the ledger test green without turning any other test red.

**What I read**
- /tmp/claude-0/s/370755368728/scratchpad/critic-research-2.diff: merge 7f4b81f6 and commit 86674ee3.
- /tmp/claude-0/s/370755368728/scratchpad/pending/docs/briefs/P-005-S-020-check-author-research-2.md
- In /tmp/claude-0/s/370755368728/scratchpad/wt-ca:
  - tests/acceptance/S-020/s020-ledger.test.mjs:55-114
  - tests/acceptance/S-020/README.md:125-154
  - tests/acceptance/S-020/s020-supersede.mjs:66-79 (`CITED`)
  - tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs:200-221
  - AGENTS.md:74
- In /tmp/claude-0/s/370755368728/scratchpad/ca-tmp/: ledger-before.txt, ledger-after.txt, names-before.txt and names-after.txt.

**The checks**
1. **Only 223 is added, and the reason is given.** The diff adds `223` to `HAND['d2-ac12-13-53-56-words.test.mjs']` and nothing else changes in code. `d3-ac45` stays `[32, 34]`. The comment above the table says the section does not name :223 and cites the owner's answer "Correct the one (Recommended)" (decisions/questions/P-005-research-cut.md). S-018 :223 is the copy's :213, `/\bsearch\b/i`, inside the kept AC56 test (:216). The comment describes the change correctly.
2. **Nothing else is loosened.** The set is per file and per line, so every other copy and every other line of this copy is still held to an exact diff. The d2-lib and d3-lib tests and the `#/t/` address check are untouched. `CITED` in s020-supersede.mjs is rightly left alone: it lists the lines the spec section cites, and adding :223 there would claim a citation the section does not make.
3. **The test runs bear this out.**
   - Before the fix, the ledger test fails only on the copy's S-018 line 223, as one add/del pair (`/\bsearch\b/` for `/search/`).
   - After the fix, the ledger file passes 9 of 9.
   - The two runs of the whole S-020 suite both list 518 tests. I compared them by eye, since I have no shell to diff them. The only change I found is line 513, the copy ledger test, going from not ok to ok. No test that passed before fails after.
4. **The README row is accurate.** The row for s020-d2-ac12-13-53-56-words.test.mjs now says ":216 (with :223, changed by the owner's answer in decisions/questions/P-005-research-cut.md)". That matches the code: :223 is in test :216, and the line was changed by that answer, not by the section.
5. **Identity.** Both commits are by `check-author <check-author@agents.invalid>`. Each has `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/check-author-2`, `Spec: S-020` and an `Outcome:` line. The merge is a real two-parent merge, as `--no-ff` requires.
6. **No model names.** Neither commit message nor the diff names a model, and there is no co-author line.

**Findings**
- **F1 (not blocking): `Outcome:` sits in the wrong paragraph.** In both commits, `Outcome:` is in its own paragraph, separated by a blank line from the `Agent-Session:` / `Spec:` paragraph. AGENTS.md:74 says the trailer paragraph holds `Outcome:` beside `Agent-Session:`. The desk's reader (briefs 1h and 2d) takes the outcome only from a last paragraph that holds both. So the desk will show "not recorded" for these two commits' outcomes. I rate it not blocking because only what the desk shows is affected, and the brief forbids amending or force-pushing, so these commits cannot be fixed. Future check-author briefs should say "one trailer paragraph: Outcome, Agent-Session, Spec."
- **F2 (not blocking): the allowance covers any edit to line 223.** `HAND` allows any change at S-018 :223, not only the `\bsearch\b` edit. A later, unrelated change to that line would pass the ledger unnoticed. This works the same way as the table's existing entries, so the change is consistent with the locked design, but the allowance is wider than the one change it was added for.
- **F3 (not blocking): this implicates the Critic's earlier check (D-050 flag).** The ledger failure this change fixes came from round 1 (6e61e6bf), which an earlier Critic check passed without noticing the `HAND` table. The brief records this: "The Critic and I both missed this." Triage should count it as a miss by the Critic's earlier check. I am a fresh session and did not do that check.

Nothing new to save to memory, and memory had no notes for this session.
