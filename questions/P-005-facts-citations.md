# Four frozen plans cite their evidence in short form: fix the citations so the timeline can merge to main?

Milestone: M7

## In plain words
- The idea: every fact a plan relies on must cite its evidence as a file and line, a command, or a research spike. The check that enforces it runs on every plan frozen since main, so it runs on the timeline's merge to main.
- Established: on the timeline's branch, the check fails with 21 findings in four frozen plans: S-021 (9), S-022 (4), S-023 (4) and S-024 (4). S-020 has none. The facts do cite evidence, but in short forms the check does not read, such as "v56:1011" for the mockup file's line 1011, or "js:17".
- Decoded: no fact is unsupported; the check cannot see the short citations. Until they are written out in full, the merge of the timeline into main fails its governance check. A frozen plan changes only by a superseding ledger entry, so this route is yours.
- Left open: whether any of the 21 turns out to lack evidence once written out in full; if one does, it comes back to you.
- Next: with A, a ledger entry licenses a citation-only correction; the Definer writes each of the 21 citations out as a full path and line (or a command), changing no other word; a Critic confirms no criterion or meaning changed and the check passes; it joins item/P-005.
- Heading: the Build gate, your acceptance of M7, the merge to main and the deploy.
- Outlook: Plan adjusted, Late.

WHY: changing a frozen plan's text, even its citations, needs your leave (AGENTS.md: a superseding entry; L-0070: a frozen spec's meaning and freeze are yours).
OPTIONS:
  A. Citation-only correction (revise) — Brings: the merge to main can pass its checks; every fact points to a file a reader can open. Asks of you: leave to touch four frozen plans' citations only. Costs: one Definer round and a Critic, about a day.
  B. Leave them (keep) — Brings: no change to frozen plans. Asks of you: the timeline cannot merge to main while the check fails. Costs: blocks the deploy.
RECOMMENDATION: A. The facts are supported; only the citation form is off. Sure: high. Would change it: a citation that, written out, does not support its fact.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the "Facts relied on" and known-limit lines of S-021, S-022, S-023 and S-024
DEFAULT: none   TIMEOUT: none

## Context
- `python3 governance/checks/spec_check.py facts --base origin/main --root .` on item/P-005 at c1bfac45 gives "FAIL: 21 violation(s)" (source: the command, run in session session_01QBwHGKhdwRfXMZn4KWkxwf)
- The check runs in CI on a pull request to main (source: governance/checks/check_all.sh:129)
- S-021's facts cite the mockup as "v56:<line>" (source: specs/S-021.md:58-66 on item/P-005)
