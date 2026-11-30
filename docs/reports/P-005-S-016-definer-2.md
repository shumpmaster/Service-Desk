# The Definer's return: S-016 draft 2

*Recorded by the Orchestrator (session_01QBwHGMumkGccqsZYqqubbL), 30 November 2026, word for word as returned. Brief: docs/briefs/P-005-S-016-definer-2.md (dc99e9b1). The commit, b25c9ea3 on build/definer/S-016-d2 (from item/P-005 at c35bf127), is local, not yet merged into item/P-005. Tokens: 174,473; about 4 minutes. The brief's item 8 was wrong: the old commit id 100d8378 was in the Definer's first return (docs/reports/P-005-S-016-definer.md:17), not in the spec; that return's header already gives the new id, 76eeb178.*

---

S-016 draft 2 is written and committed. The commit is b25c9ea3 on the local branch `build/definer/S-016-d2`, in the worktree /home/user/wt-definer-S016-d2, branched from origin/item/P-005 at c35bf127. It is not pushed and not merged. The surface guard passes.

One thing in the brief did not hold. Item 8 says S-016 :17 cites the old brief commit 100d8378, but the spec never cited it. That id is in my previous return (docs/reports/P-005-S-016-definer.md:17 on main), which is not in my surface. I fixed it the nearest true way: the spec now names the draft-1 brief and its corrected commit, 76eeb178 (:18).

**changed**
- /home/user/wt-definer-S016-d2/specs/S-016.md
  - New section "What changed in draft 2" (:47-63).
  - Plan review round 1 added (:65-67).
  - "Who decided" (b) at :75 and its S-042 line at :79.
  - AC40's wait rule (:174) and its test (:176); J1's test (:229); J11 (:239); the records row (:260).
  - Facts (:335, :337); Known limits (:349); the experiments line (:389).
  - Open questions 15 to 18 (:427-430) and a new question 21 (:433).
- /home/user/wt-definer-S016-d2/experiments/P-005-E1.md: line 3 and line 28.
- /home/user/wt-definer-S016-d2/experiments/P-005-E2.md: line 3.

**why**
The brief's items 1-10: the Critic's notes N1-N7 (reviews/S-016/plan.md), model S-042 as frozen at draft 4 (Personal-Org-Operating-Model f04aec9), and the two registration fixes I flagged in my last return.

**verified**
- `surface_guard.py diff --range origin/item/P-005..HEAD --branch build/definer/S-016-d2`: "OK: 1 commit(s) ... checked".
- `spec_check.py status --root .`: OK. `facts --root . --base origin/item/P-005`: OK. `frozen --root . --base origin/item/P-005`: OK, no frozen spec changed.
- `git diff --check` is clean.
- Commit: author `definer <definer@agents.invalid>`, committer `Claude <noreply@anthropic.com>`, trailers `Agent-Session: session_01QBwHGMumkGccqsZYqqubbL/definer-S016-d2` and `Spec: S-016`.
- Every new citation was checked against its source:
  - S-042 at f04aec9 (:3, :5, :33, :34, :37, :43, :67).
  - record_checks.py:16-20 (profile approvals from :20) and asks_merge.py:212-213 (the PROXY_RE test is :212, the message :213). Triage part 3 point 3 is triage/P-005-S-015-round3.md:33.
  - The design: cards/README.md:115, :162, :165-166, :267, :335-336; YoursMark:6; GateOpen:10.
  - The rulings: proxy-shown.md:7/:9, stop-7.md:1-2/:10-13, e2-result-scope.md:7.
  - The plan's line 70.

**undone**
- experiments/P-005-E1.md line 26 still cites "S-015 AC40". It was outside the lines the brief put in scope.
- My previous return's "100d8378" (docs/reports/P-005-S-016-definer.md:17) is unchanged. It is the Orchestrator's record.
- The lines in "What changed from S-015" (:37, :42) still say the registrations name S-015. I kept them as the record of what draft 1 changed; the header note at :18 says they are draft 1's, and draft 2's lines supersede them.

**needed outside your surface**
- The Orchestrator: plan review round 2 of draft 2, merging b25c9ea3 into item/P-005, and the brief-commit correction in docs/reports/P-005-S-016-definer.md if wanted.
- E1 line 26's S-015 citation, if a later brief puts it in scope.

**open questions**
- For the owner: new question 21 (:433), on own-lane `Proxy:` answers once the recorded mark is in force. Choices: (i) show them as the rule reads them, By proxy; (ii) show the Chief of Staff as who acted, a revision of "Who decided", J1 and AC40; (iii) wait for the model's answer to S-042's open question 1. No choice is taken.
- For the Orchestrator: whether to point E1 line 26's citation at S-016 too.

**Per item (draft 2 line numbers)**
1. **N1, S-042 as frozen:** done.
   - Facts :337 is rewritten to draft 4 at f04aec9. It no longer refuses `Proxy:` at the gates, and it keeps `Proxy:` on own-lane answers (:43, :67).
   - :79 says S-042 is frozen, not released and taken up by no desk repository; if a later model version changes either mark, (b) and question 21 are what to revise.
   - (b) at :75 says what an own-lane `Proxy:` answer committed after uptake shows: By proxy, "Done at your request", and counted as the proxy's in AC40.
   - Because the design does not settle it, that case is open question 21 (:433), with no choice taken. Rule (c) still rests on GateOpen:10.
2. **N2:** done. (b) at :75 now says "on that repository's main branch's first-parent line". AC40's test (:176) and J1's test (:229) take the uptake record "in a form the test names".
3. **N3:** done at :75. By proxy draws "Done at your request" (cards :166, :336); Yours draws "Your ruling is recorded" (:165, :335). "Done at your request" is drawn for no record while (a) applies.
4. **N4:** done at :428. The interim count equals answer (iii)'s; answers (i) and (ii) would extend "Who decided" to merges.
5. **N5:** done.
   - Question 15 (:427) names where the owner would see the unjoined question: the Answered row in Needs you (AC22, AC58), which could not open what was asked; the question's sheet ("A question for you", cards :162, AskSheets); and its WaitTime.
   - Questions 17 (:429) and 18 (:430) quote the plan's line 70.
6. **N6:** done at :335. record_checks.py:16-20 is cited for decision records and profile approvals, asks_merge.py:212-213 for question answers, and Triage part 3 point 3.
7. **N7:** closed. The rulings' citations at :9 and :406-409 are kept and readable on main.
8. **The brief's commit id:** the spec never cited 100d8378 (see the opening). It now names the draft-1 brief at 76eeb178 (:18).
9. **Registration fixes:** done.
   - E1 line 3 and E2 line 3 now name `specs/S-016.md`, and nothing else on those lines changed.
   - E1 line 28 counts a wait as the proxy's exactly when "Who decided" shows its ending record By proxy, and as the owner's otherwise, citing S-016 AC40 and "Who decided". That line's other citations (AC40, J4, AC59, carried word for word) now name S-016.
   - Neither registration's question, pass mark or output form changed. This is recorded at :62, and the spec's text about the registrations now matches (:174, :239, :349, :389).
10. **What changed and plan review:** "What changed in draft 2" (:47-63) has one line per change, each saying whether a criterion's meaning changed; none did. "Plan review" (:65-67) records round 1: PASS, notes N1-N7, verbatim at reviews/S-016/plan.md, and where each is fixed.
