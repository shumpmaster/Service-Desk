# Ruling needed: S-019's draft 8 review failed on one reviewer's check the sweep was not told to search; name it and confirm once

Milestone: M7, M8

## In plain words
- The idea: S-019 freezes once a reviewer passes it; the weekly alert count has moved to a spec of its own.
- Established: draft 8's sweep by search worked where it looked. The reviewer's own search confirmed every trace of the count in the spec and in every locked test is now moved or noted, every test the spec keeps can still load, and nothing was added. The draft 7 review's five findings are all fixed. But one locked check sits in a different folder, the reviewers' written checklist, which the sweep was not told to search. One line there still fails the build unless the operating notes explain how to run the weekly count, which S-019 no longer builds. That is the only trace there; the reviewer searched the whole folder.
- Left open: how to go on.
- Next: on the recommendation, the Definer names that one checklist line as moving with the count (and the contract line the reviewer suggested moving), searches every locked file in both folders again, and a fresh reviewer checks only that change and the wider search. On a pass, S-019 freezes with no question to you, and the work goes on this session to the Check author's tests and the Build gate's case. A fail comes back to you.
- Heading: the Build gate.
- Outlook: Plan adjusted, Process fault.

WHY: the freeze gate needs a reviewer's pass, and the spec cannot freeze while a locked check contradicts it.
OPTIONS:
  A. Name the line, widen the search to every locked file, one focused confirmation, then the freeze, this session (confirm). Brings: the freeze today, with the search covering everything locked. Costs: one small draft and one short review; a FAIL comes back to you.
  B. Hold for now (hold). Costs: the freeze waits.
RECOMMENDATION: A. The fault is one line in a folder outside the search, not a fault of the method; the reviewer searched that folder and found nothing else. Sure: high. Would change it: a finding of a different kind.
RISK CLASS: R0 (records)   REVERSIBILITY: reversible   BLAST RADIUS: S-019's freeze
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- The Critic's focused review of draft 8: FAIL on one blocking finding, checks/S-018/review-rubric-d3.md:29 (D3-R12) still requires "AC41's counts" in the operating notes and the spec never names it; two non-blocking notes (source: reviews/S-019/_plan-review-draft8-critic.md)
- Draft 8's search covered specs/S-019.md and tests/acceptance/S-018/ only, as the ruling and the brief set it (source: docs/briefs/P-005-S-019-definer-8.md; docs/reports/P-005-S-019-definer-8.md)
- The owner chose a full sweep by search, one focused review, then the freeze (source: decisions/questions/P-005-s019-draft7-stop.md, ledger L-0076)
