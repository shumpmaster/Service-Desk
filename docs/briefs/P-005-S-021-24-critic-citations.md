# Brief: Critic, the citation-only correction of S-021 to S-024 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 20 December 2026.*

Read-only. Review the four commits on build/definer/S-021-24-citations (2f10f80b, ca69a423, 683542fc, ed028ac2, from 2188963d) against the owner's licence, ledger entry L-0100 on item/P-005 (point 3): "the Definer writes each of the 21 citations out as a full path and line, or a command, and changes no other word, no criterion and no join". Use `git -C /home/user/Service-Desk diff 2188963d build/definer/S-021-24-citations -- specs/` and open each cited file at the cited line (`git show 2188963d:<path>`, or origin/main for files not on item/P-005).

Check, line by line: (1) only citation text changed; no other word, criterion, join, status or frozen line; (2) each new citation names the file the short form meant (S-021's key at specs/S-021.md:11 for v56, js, README) and the cited lines say what the fact claims; (3) the five lines left unchanged (S-022:167, S-023:137, S-024:303, :317, :322): is the Definer right that none has a short citation to write out?

**Return.** `Verdict: PASS` or `Verdict: FAIL` on the first line, then `Outcome: <one plain sentence>`, then a table per changed line (spec, line, supports the fact: yes/no, note) and your view of the five. Do not repeat the verdict line anywhere else in your return.
