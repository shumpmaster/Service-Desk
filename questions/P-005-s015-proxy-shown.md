# Ruling needed: how the timeline shows a decision the Chief of Staff wrote down for you

Milestone: M7

WHY: The timeline spec's third check failed on this one point, and its next version cannot be written without it. Every decision record the Chief of Staff commits must carry the same tag, "done at the owner's request", whether you answered yourself in a session or the assistant decided under a permission you gave. So the desk cannot tell the two apart. The failed spec drew every such record as "By proxy", including your own Design-gate "Proceed". Unruled, the next spec writer meets the same choice and the stop card recurs.
OPTIONS:
  A. Yours — a decision carrying the tag shows as your ruling, with the Chief of Staff named as the one who wrote it down. Right for the five P-005 decisions you gave yourself; a decision the assistant really made under your standing permission (P-001's dor-fail-1, for one) also shows as yours until the records mark the difference.
  B. By proxy — every such decision shows as made for you by the assistant. Wrong for most of them, your Design-gate answer among them, and against the design's rule that a gate is never answered by proxy.
  C. Who decided: not recorded — honest about the gap, but every decision the Chief of Staff recorded, your own gate answers included, shows no decider.
  Whichever is chosen, a gate always shows as yours (the frozen design).
RECOMMENDATION: A, because the tag is required on every such record and so tells nothing about who decided, every one traces to you, and the design already treats gates as yours; telling true proxies apart is then a records change for a later ruling.
RISK CLASS: R0   REVERSIBILITY: reversible   BLAST RADIUS: the timeline spec's who-acted rule (J1, AC3) and its waiting-time count (AC40, V7)
DEFAULT: none — put in the session with the stop card, never defaulted   TIMEOUT: none

## Context
- S-015's third plan review failed on B1: the new rule draws answers the Chief of Staff recorded as "By proxy", the owner's Design-gate "Proceed" among them (source: reviews/S-015/_plan-review-round3.md on item/P-005)
- Every decisions/ record committed by `chief-of-staff` must carry `Proxy: done at the owner's request` (source: governance/checks/record_checks.py:16-20)
- P-005's dor-2, dor-3, stop-4, stop-5 and stop-6 are logged `"proxy":true`, while each record says the answer is the owner's own (source: dispatch-log/2026-11.jsonl lines 460, 464, 476, 492, 508; decisions/P-005/dor-3.md:2)
- The same tag marks real standing-proxy acts (source: decisions/P-001/dor-fail-1.md:2, "You can be my proxy there."; LEDGER L-0049)
- The design: "By proxy: a decision made for the owner under a standing proxy" and "A gate is never answered by proxy (L-0049)" (source: docs/design/library/components/YoursMark/README.md:6; GateOpen/README.md:10)
- The record prose varies, so reading it would be a guess, which AC1 forbids (source: triage/P-005-S-015-round3.md, part 3)
- The fault was known and never fixed (source: docs/handoff/2026-11-12-chief-of-staff-p005-4.md:27)
