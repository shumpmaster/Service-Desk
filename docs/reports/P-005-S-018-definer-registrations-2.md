# The Definer's return: E1's owner-question row brought into line with S-018 AC40 (brief docs/briefs/P-005-S-018-definer-registrations-2.md)

*Recorded verbatim by the Orchestrator (session_01QBwHGKTEFs33uZUc51nZ5x), 2 December 2026, with the harness's indentation removed. The Chief of Staff checked the commit (d8e222cc, experiments/P-005-E1.md only; surface guard OK) and accepted the amendment line's place at the end of the file, which keeps every E1 line number the spec cites.*

---

E1's owner-question row now ends a wait exactly where S-018 AC40 and J4's question rule end it. It is committed in d8e222cc on build/definer/S-018 and not pushed. Line 21 was the only rule line that said where an owner question's wait ends. J11's test passes by hand.

One departure from the brief: the amendment line is at the end of the registration, not directly after the rule. Inserting it after the rule would have moved E1's output line from 33 to 35. The spec cites "E1 line 33" in J11 and in its notes, and this brief does not let me change the spec. At the end, every E1 line number the spec cites (3, 13, 21, 23, 26, 28, 30, 33) stays where it is. If you want it right after the rule instead, those citations in the spec need updating in a later change.

## Six-part contract
- **Changed:** `/home/user/wt-definer-S018/experiments/P-005-E1.md` only. Commit d8e222cc, by `definer <definer@agents.invalid>`, with `Agent-Session: session_01QBwHGKTEFs33uZUc51nZ5x/definer-S018-reg2`, `Spec: S-018` and an `Outcome:` line.
- **Why:** `docs/briefs/P-005-S-018-definer-registrations-2.md`. E1's rule has to say what S-018 AC40 says (J11), and the owner's ruling on open question 27, choice (ii) with (ii-b), sets that end.
- **Verified:** J11's test by hand (below), the diff, and a clean `git status`. Nothing else changed: E1's other rule lines, E2 and the spec are as they were.
- **Undone:** not pushed.
- **Needed outside my surface:** nothing, unless you want the amendment line moved right after the rule; then the spec's citations of E1 line 33 need updating.
- **Open questions:** none.

## Changed lines, before → after
- **Line 21, before:** `| Owner question | its file's pull request opened | the first main-line commit holding its answer record |`
- **Line 21, after:** `| Owner question | its file's pull request opened | the first main-line commit holding its answer record of the same name (decisions/questions/<name>.md), or, in a project that keeps no answer records (its main branch holds no decisions/ folder), the first main-line commit holding the owner's answer file named for it, reviews/<folder>/_owner-answer-q<nnn>.md for questions/Q-<nnn>-<slug>.md (S-018 AC40 and J4's question rule; the owner's ruling on open question 27, choice (ii) with (ii-b), decisions/questions/P-005-s018-open.md) |`
- **Added at the end of the file**, after a blank line: `*Amended 2 December 2026, before E1 runs: the owner-question row's end (line 21) now also ends a wait, in a project that keeps no answer records, at the owner's answer file named for the question, so this rule says what S-018 AC40 and J4's question rule say (S-018 J11; docs/briefs/P-005-S-018-definer-registrations-2.md). Nothing else in the rule changed.*`

## J11's test, by hand
1. Line 3 names `specs/S-018.md` in both E1 and E2: pass.
2. E2's output (line 19) has a row for each of J4's six waiting kinds (card, question, gate, pull request, deploy, handover): pass, unchanged.
3. E1's rule says what AC40 says:
   - the proxy, by "Who decided" (line 28): pass.
   - unknown `-00:00` offsets, listed and left out of the medians (line 28): pass.
   - pull requests, "any moment while it was open" (line 26): pass.
   - the handover kind, "is not timed" (line 28): pass.
   - an owner question with no file, "asked only in a session; no question file" (line 30): pass.
   - where an owner question's wait ends (line 21): now pass. Before this change it gave only the answer record.
4. E1's output (line 33) holds the list of untimed waits: pass.
5. E1's rule lines 13 to 30 cite S-018 nine times and never S-017, S-016 or S-015: pass.
