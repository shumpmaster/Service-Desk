# Brief: Definer, a citation-only correction of S-021, S-022, S-023 and S-024 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 20 December 2026, under the owner's answer "Citation-only fix (Recommended)" (questions/P-005-facts-citations.md, #577; the answer record is at /tmp/claude-0/s/249873984055/scratchpad/P-005-facts-citations.md) and ledger entry L-0100 on item/P-005, which licenses this correction of frozen specs.*

**Where.** /tmp/claude-0/s/249873984055/scratchpad/wt-def, on build/definer/S-021-24-citations from item/P-005 at 2188963d. Touch only specs/S-021.md, specs/S-022.md, specs/S-023.md and specs/S-024.md.

**The finding.** `python3 governance/checks/spec_check.py facts --base origin/main --root .` gives "FAIL: 21 violation(s)":
- S-021 lines 58 to 65 (facts) and 66 (a known limit naming platform behaviour);
- S-022 lines 141, 164, 167 (facts) and 168 (a known limit);
- S-023 lines 118, 119, 128 (facts) and 137 (a known limit);
- S-024 lines 303, 317, 322 and 323 (facts).
The check wants each fact's evidence as a path with a line (dir/file.ext:12, or a path plus a bare ":line"), a command in backticks, or a docs/research/ spike (spec_check.py:271-420). Most of these lines cite evidence in short forms, such as "v56:1011" for docs/design/mockups/timeline-v56-craft.html:1011, "js:17" or "README:27".

**The correction.**
1. For each of the 21 lines, write each short citation out as the full repository path and line it means (resolve "v56", "v57", "js", "README" and the like from the spec's own text and the files at 2188963d; open each cited line and confirm it says what the fact claims). Where a fact's evidence is a file not in this repository (for example a script in a session's scratchpad), cite the repository record that reports it, with its line, if one exists.
2. Change no other word: no criterion, no join, no fact's claim, no status or frozen line, no other line. A known limit gets the same evidence as a fact.
3. If any citation, written out, does not support its fact, or no repository record can be cited for it, do not change that line: list it in your return with what you found. It goes back to the owner.

**Checks.** `spec_check.py facts --base origin/main --root .` before and after (expect OK, or only the lines you list under 3); `git diff -U0 2188963d -- specs/` shows only the 21 lines; `python3 governance/checks/v3_checks.py freeze --base origin/item/P-005`, `trace` and `joins`; `bash governance/checks/check_all.sh . origin/item/P-005` (note any finding you did not cause).

**Identity.** `git -c user.name=definer -c user.email=definer@agents.invalid commit`; a plain subject; ONE trailer paragraph at the end: `Outcome: <one plain sentence>`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/definer-1`, `Spec: S-021` (one commit per spec is fine, each with its own `Spec:`). No model names, no co-author lines. Never amend or force; push with `git push -u origin build/definer/S-021-24-citations`.

Return the six-part contract, with a table: spec, line, the old citation, the new citation, and "supports the fact: yes/no".
