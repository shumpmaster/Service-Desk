# The Definer's return: S-016, superseding S-015, verbatim

*Recorded by the Orchestrator (session_01QBwHGHxgG2v4emgUwqqipg), 30 November 2026, word for word as returned. Brief: docs/briefs/P-005-S-016-definer.md. The commit, 71b23940 on build/definer/S-016 (from item/P-005 at 6fdd48c3), is local, not yet merged into item/P-005. Tokens: 248,213. The brief's commit, 100d8378 in the return, is 76eeb178 after this session's committer-only rewrite of its unpushed commits (the owner's answer, 30 November 2026); its text is unchanged.*

S-016 is written as a draft for plan review and committed. Nothing was pushed or merged. It replaces S-015, which failed its third review, under the owner's "criteria-wrong (Recommended)". Under the owner's "Yours (Recommended)", any decision record carrying the shared proxy tag now shows as the owner's own. A gate is never shown "By proxy". The desk will show "By proxy" only once the operating model's new recorded mark is in force in a repository, and then only on a `Proxy:` line committed after that point. Every point the design and rulings do not settle went to the owner as an open question, numbered 12 to 20; I chose none of them. One governance check fails (the digest check), and it failed before this change too. Two registration lines still need changing by someone else (listed below).

- **Final commit:** 71b23940, on branch build/definer/S-016, made from origin/item/P-005 at 6fdd48c3. Commit identity: `definer <definer@agents.invalid>`, with trailers `Agent-Session: session_01QBwHGHxgG2v4emgUwqqipg/definer-S016` and `Spec: S-016`.
- **Worktree:** /home/user/wt-definer-S016

## Six-part contract

**changed**
- /home/user/wt-definer-S016/specs/S-016.md (new, 423 lines). It is S-015 word for word except for what "What changed from S-015" lists, one line per change, each saying whether a criterion's meaning changed.
- /home/user/wt-definer-S016/specs/S-015.md: line 3 now reads `status: superseded by S-016`. Nothing else in it changed.

**why**
- Brief docs/briefs/P-005-S-016-definer.md (100d8378).
- The owner's rulings: decisions/P-005/stop-7.md, decisions/questions/P-005-s015-proxy-shown.md and decisions/questions/P-005-e2-result-scope.md.
- Round 3's findings (reviews/S-015/_plan-review-round3.md) and Triage's routing and part 4 (triage/P-005-S-015-round3.md).

**verified**
- `bash governance/checks/check_all.sh . origin/item/P-005`: every check PASS except `digest check`. That check fails the same way with my change stashed ("digest/project.md: missing, out of date or hand-edited"), so it predates this work. The digest is generated and outside my surface.
- `python3 governance/checks/surface_guard.py diff --range origin/item/P-005..build/definer/S-016 --branch build/definer/S-016` → "OK: 1 commit(s) … checked".
- I re-read every new citation against its source before using it, including:
  - review_check.py:56, :67-87, :90-107, :150-151
  - reviews/63/reviewer.md:101 and reviews/469/reviewer.md:3
  - record_checks.py:16-20
  - GateOpen:10, YoursMark:6, EventWeight:10-11, AskSheets:8
  - cards/README.md:117-119, :165-166, :269-271, :335-336
  - E2 result :26-84, with its 20 reconstructed cells counted and listed in AC46 row D
  - stop-4.md:10, plan line 70, orchestrator.py:874-876
  - model S-042 draft 1 (c0f519a)

**undone**
- No ledger entry recording the supersession; that is the Orchestrator's, per orchestrator.py:871-876.
- The registrations were not edited, as the brief says.
- No test was written or run beyond the governance checks.
- Round 3's open question 3 (whether the key trial must run before Design closes) is left out, as the brief says.

**needed outside your surface**
- experiments/P-005-E1.md line 28 counts a wait as the proxy's by a `Proxy:` line alone. It must say: a wait is the proxy's exactly when S-016's "Who decided" rule shows its ending record By proxy, and the owner's otherwise. Today that makes every wait the owner's. This must change before E1 runs.
- experiments/P-005-E1.md line 3 and experiments/P-005-E2.md line 3 still read `spec: specs/S-015.md`. Both must name `specs/S-016.md` before freeze. J11 and its join test expect that.
- The Orchestrator's ledger entry for the supersession.
- Regenerating the digest, which was already stale.
- Making the operating-model records change (model S-042) and having this project take it up. Rule (b) applies only after that.

**open questions**
- For the owner: 12(a), 12(b), and 13 to 20, as written in the spec. Each names the design's place, the ruling's words, the choices and what each answer changes.
- For the Orchestrator: whether the registration fixes above go to the Definer under a brief of their own, since experiments/** is in my surface but this brief kept them out.

## Brief items
1. **B1 (J1 and AC3):** done.
   - The "Who decided" rule sits in "Words used throughout".
     - (a) Today, every decision shows as Yours.
     - (b) Once "the model's recorded mark, once in force here (model S-042)" applies, a `Recorded:` line shows Yours. A `Proxy:` line committed after that uptake shows By proxy; one committed before still shows Yours.
     - (c) A gate shows Yours in every case.
   - The rule never reads a record's free prose or the dispatch log's `proxy` field, and never takes the decider from the commit's author.
   - The rule says that (b) is the only line that depends on S-042.
   - J1 and AC3 cite the rule.
2. **AC40, E1 line 28 and V7:** done. AC40 and J1 both cite the one rule, and the rule says the shown `who` and the counted actor never differ. E1 line 28 is listed under "needed outside your surface".
3. **N1 to N10:** done. Each is fixed or put to the owner; the per-finding lines are below. N1 is open question 12(b) and N8 is open question 16, neither chosen.
4. **N5, E2's fields:** done. AC46 gains a table, rows A to I, with a place for the owner's ruling beside every field E2 :56 lists and beside the who and question fields. Open questions 13, 17 and 18 ask whether each group is accepted as a class or put event by event.
5. **Join-up row 5:** done. "Batch 1 landing" is dropped, and the key trial is added. "Needed changes to the records" names E2's items and S-042's mark.
6. **Round 3's open questions 2 to 4:**
   - Question 2 is open question 12(b).
   - Question 3 is left out.
   - Question 4 is answered in part from the card map (cards/README.md:117-118): a spec's reviews/<spec id>/plan.md is a review event, with `who` the Critic. Experiment checks and `_`-prefixed files are not settled by the design and became open question 20.
7. **Carried from S-015:** done. Numbering is kept; new questions start at 16. The "What changed from S-015" section is added.
8. **Plan review:** done. The section reads "None yet; rounds reset by stop-7 (criteria-wrong)."

## Round 3's findings
- **B1:** Words used throughout ("Who decided"); AC3; J1's gate/decision/stop line; AC46 row F.
- **N1:** J1's deploy line goes to open question 12(b); Known limits has the approvals key trial; join-up row 5.
- **N2:** J1's review source cites `verdict_files` and `parse_verdict`; malformed or missing verdicts are `unknown` (J1 and J2); J1's join test covers both.
- **N3:** open question 12(a) gives each choice's cost, including M6's stop under (i), and cites stop-4.md:10 as the owner's words apart from the record's reading. AC46 now asks for rulings beside carried who fields (rows F and G), and the change of meaning is declared.
- **N4:** open questions 13, 14 and 15 rewritten with the design's place, the ruling's words, the record-change choice, and the effect on E1, J4's id rule and AC40.
- **N5:** AC46 rows B, D and E; open questions 17 and 18; the E2 line in Known limits.
- **N6:** AC6; AC40's unknown-offset bullet and test; J1's commit field and its `-00:00` awkward case (`Z` means `offset_known` true).
- **N7:** one rule, cited by AC40's bullet and J1; J11; E1 line 28 flagged outside my surface.
- **N8:** J1's merge line goes to open question 16, with no `on_behalf_of` until the owner answers.
- **N9:** Facts relied on now cite reviews/P-005-E2/_reviewer-run2.md and _reviewer-correction2.md on main.
- **N10:** a Known limit and an AC40 test line on full history; open question 19 on P-001's status file; the stale Known limit replaced.
