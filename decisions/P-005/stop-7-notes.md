# Chief of Staff's notes — P-005 stop-7 (the stop rule on spec S-015)

**Recommendation: `criteria-wrong`, with the proxy question (questions/P-005-s015-proxy-shown.md) answered first.** A new spec replaces S-015, goes back to the Definer, and the plan rounds reset; it is not a strike. A stop card is never answered by proxy.

## Why the work stopped
- S-015's third plan review failed on 30 November (reviews/S-015/_plan-review-round3.md on item/P-005, 191ebfc9): one blocking finding, B1, and ten non-blocking ones. Round 1 failed and round 2 passed; round 3 reviewed the revision for experiment E2's result.
- The spec's stop rule sends a third failed plan-review round to the owner (specs/S-015.md:326). A pass does not reset the count; only the owner's words do (governance/checks/orchestrator.py:600). The rounds were run by hand, so status/P-005.toml shows none and the machine raises no card; this one is filed by hand (triage/P-005-S-015-round3.md, part 5).
- B1: the revision added a rule that draws any answer the Chief of Staff recorded as "By proxy". Your own Design-gate "Proceed" (decisions/P-005/dor-3.md) and the stop-4 ruling the spec quotes for its "three writers" rule would both show as the assistant's act. The design says a gate is never answered by proxy (GateOpen:10). The brief told the spec writer to leave this choice open (docs/briefs/P-005-S-015-definer-3.md:15).

## Triage's root cause (triage/P-005-S-015-round3.md)
- The records cannot tell the two cases apart. One tag, `Proxy: done at the owner's request`, is required on every decision record the Chief of Staff commits (governance/checks/record_checks.py:16-20), so it marks both "the owner decided, the Chief of Staff wrote it down" and "the Chief of Staff decided under a standing proxy". The dispatch log's `proxy: true` follows the tag. P-005's dor-2, dor-3, stop-4, stop-5 and stop-6 all carry it, though each says the answer is the owner's own.
- This was known since part 4 of these handoffs and never fixed (docs/handoff/2026-11-12-chief-of-staff-p005-4.md:27; -13.md:39).
- The same fault sits in AC40, the waiting-time count behind V7: your own in-session answers would count as the proxy's waits. No review caught it from S-011 on (D-050 flag on the S-011 plan review and on round 3).

## Why `criteria-wrong`, and not the other words
- `criteria-wrong`: AC3's proxy half and AC40's proxy rule rest on a meaning the records do not hold. The fix is a new spec carrying your answer on the proxy question, as stop-4, stop-5 and stop-6 were settled. Not a strike.
- `re-specify`: the same new spec, counted as a strike. A fair reading, since the spec writer made a choice its brief withheld. I recommend against it because the root cause lies in the records, not in the spec.
- `confirm`: one focused check. B1 contradicts the frozen design, so the check would fail again.
- `re-scope` or `drop`: closes or reshapes the timeline work. Triage finds nothing to support either; E2 met no stop rule.

## The proxy question, put with this card
How should the desk show a decision carrying the shared tag until the records keep the two cases apart: as yours, as decided for you, or with who decided "not recorded"? Gates stay "Yours" whichever is chosen (frozen design). My recommendation and its reasons are in questions/P-005-s015-proxy-shown.md.

## What the next spec should fix besides B1 (round 3's N1 to N10 and Triage's routing)
- N1 a deploy's `who`; N2 CI's whole verdict reader and which files are verdicts; N3 the cost of open question 12's options and AC46's undeclared meaning change; N4 the places and effects of open questions 13 to 15; N5 E2's research milestones and its 20 reconstructed cells given a question; N6 `Z` times keep their offset; N7 J1, AC40 and E1 line 28 read "proxy" by one rule; N8 "By proxy" on merges, as an open question; N9 the stale citation; N10 the full-clone note, P-001's status, Known limits :294.
- Drop "batch 1 in force" from join-up row 5's conditions (round 3; round 2's own D-050 flag).

## Something to weigh
This is P-005's fourth stop card (stop-4 to stop-7) on the same milestones. This one's cause sits outside the spec, in the operating model's record form. A records change that marks "recorded for the owner" apart from "decided under a proxy" would stop the question from recurring. It is a governance change (R3) and needs its own ruling. It is not asked now.
