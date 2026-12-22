# Brief: Check author, round 2 of the AC56 correction (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

**What went wrong.** Your commit 6e61e6bf (joined into item/P-005 at cee6618f) changed the S-020 copy's line 213. s020-ledger.test.mjs's test "ledger: each S-020 copy is its S-018 file with only the superseded tests kept…" allows a copy to differ from its S-018 file only at the lines its `HAND` table names (s020-ledger.test.mjs:78). Line 223 of S-018's d2-ac12-13-53-56-words.test.mjs (the S-020 copy's :213) is not in the table, so the test now fails: "S-018 line 223: add … /\bsearch\b/ …; del … /search/ …". The Critic and I both missed this.

**The fix.** Add S-018 line 223 to `HAND['d2-ac12-13-53-56-words.test.mjs']`. Change the comment above it (:76-77) to name the owner's answer as its cause: decisions/questions/P-005-research-cut.md ("Correct the one (Recommended)"). If the README or s020-supersede.mjs lists the lines the section changes, add 223 there too. Change nothing else.

**Where.** /tmp/claude-0/s/370755368728/scratchpad/wt-ca on build/check-author/S-020-research. First merge item/P-005 (cee6618f) with `git merge --no-ff`, under your identity and trailers. Touch only tests/acceptance/**. Do not read src/ or tests/desk/.

**Identity.** Same as round 1, with `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/check-author-2`. Never amend or force. Push with `git push origin build/check-author/S-020-research`.

**Run.** With `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and a TMPDIR under your own folder (ca-tmp), emptied after each run:
- s020-ledger.test.mjs before and after;
- the whole S-020 runner (`node --test tests/acceptance/S-020/`) at cee6618f and at your head, compared by test name.

No test that passes at cee6618f may fail at your head, and the ledger test must pass. Return the six-part contract.
