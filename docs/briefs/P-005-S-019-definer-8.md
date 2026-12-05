# Brief: the Definer writes S-019 draft 8: every trace of the weekly count found by search and moved or noted in one draft

*Written by the Chief of Staff (session_01QBwHGLxL1Y4CMTUWrrEXuK), 5 December 2026. Earlier briefs hold. Read /home/user/Service-Desk/reviews/S-019/_plan-review-draft7-critic.md and /home/user/Service-Desk/decisions/questions/P-005-s019-draft7-stop.md (L-0076).*

**Why:** three reviews in a row found a leftover of the weekly count's removal, each one the last review had not listed. The owner chose "Full sweep next session (Recommended)" (L-0076): find every trace by search, not by a reviewer's list, and move or note each in one draft, adding nothing. One focused review follows; on a PASS, S-019 freezes at draft 8.

**Worktree:** /tmp/claude-0/s/177609107540/scratchpad/wt-definer, branch build/definer/S-019, tip bc2ee820 (draft 7). The stash of draft 6's freeze edits was in a lost container; there is nothing to drop. Commit once, with `status: draft` kept, using `git -c user.name=definer -c user.email=definer@agents.invalid commit`, and a trailer paragraph holding `Agent-Session: session_01QBwHGLxL1Y4CMTUWrrEXuK/definer-S019-8`, `Spec: S-019` and `Outcome: <one plain sentence>`. In scope: specs/S-019.md only. Do not edit any test, case or library. Do not push or merge.

## What to do (one commit)
1. **Search first, then decide.** Run, case-insensitive, over specs/S-019.md and all of tests/acceptance/S-018/ (tests, cases, d3-lib.mjs, d3-README.md): `unseen`, `unseen-count`, `unseen count`, `d3-ac41`, `AC41`, `weekly count`, `weekly alert count`, `AC41's count`, `count` near `V8`, `missed`/`miss` near `alert`, and any other name the spec gives the count (read "What depends on the count" and AC41 for them, and search those too). Give the commands and the hit counts in your return.
2. **Classify every hit,** in a table in your return (file:line, the text, its class):
   - **moves:** it builds, schedules, imports, tests or describes the weekly count or its totals, so it goes to the count's own spec (L-0073) and is named in the locked-check list as moving, off "Stand unchanged";
   - **note:** a spec line that leans on the count (a risk, limit, mitigation, join or reading): it says briefly that the count is the weekly count's own spec (L-0073), so the part that rests on it waits for it;
   - **incidental:** the word appears in recorded data (a case file's copy of a ledger entry, a review text, a pull request title) that no S-019 test reads as the count; leave it, and say why in one phrase.
   For a test file, check its imports line by line: a named import of anything that moves, moves with it (the draft 7 review's finding 1: d3-j9-device-log.test.mjs:10 imports `unseen`). Name exact line ranges (finding 2: `unseen()` is d3-lib.mjs:207-216).
3. **The draft 7 review's findings 1 to 5:** finding 1 (the `unseen` import moves with :109-126; the file's header comment :2-6 is named as tidied with it), finding 2 (the range), finding 3 (d3-README.md:88 moves with :41 and :80; :27, :38 and :57 noted), finding 4 (:796, :815, :813 get the note), finding 5 (the preamble at :22: drafts 8 back to 1, and "as of draft 8"). Its open questions: name the d3-ac38-limits.test.mjs:9 `loadCases` import as left (still exported, unused, harmless); J9's title line (:621) keeps "→ the unseen count" only if it says that part is the count's own spec's; otherwise reword it to say so.
4. **Add nothing:** no criterion, rule, check or behaviour. A new "What changed from S-019's draft 7" section lists every line moved, noted or reworded. Header and "Plan review": draft 8 after L-0076.
5. **Check the result by search again** after the edit: every remaining hit in the spec is in a section that says it is the count's own spec's, a note, or the moving list; and every hit in a test file S-019 keeps as standing is classed incidental. Give the second search's output.

## Return
The six-part contract (changed · why · verified · undone · needed outside your surface · open questions), the two search outputs, the classification table, and the list of lines moved, noted or reworded. Do not name the model you run on.
