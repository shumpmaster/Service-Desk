# Ruling needed: three small things the timeline spec asks for that the frozen design never drew

Milestone: M7, M8

## In plain words
- The idea: the spec may only ask the build for what the frozen design draws, or what you rule.
- Established: the Critic's first review of the rewritten spec (S-015) found three places the spec asks for something v56 does not draw: the weekly link that saves the phone's log of when the desk was open, the weekly sample for the hand check, and a line saying what could not be found.
- Left open: where each lives.
- Next: your answer goes to the spec writer with the Critic's other findings, then the Critic's second round.
- Heading: the spec frozen, then the build of M7 and M8 once batch 1 is in force.
- Outlook: Plan adjusted.
- Sure: high. Would change it: if you want to see the link drawn before it is built.

WHY: The spec cannot be frozen while it asks for screens nobody drew; the Critic rated the weekly link a blocker.
OPTIONS:
  1. **The weekly link that saves the phone's log** (AC26: once a week, a prefilled link that commits that week's log of when the desk was open, which V8's counts need).
    A. Save this week's log (a row in More) — a fourth part of More, "This week's log", with one row and its link, drawn with More's existing row and button; the Design reviewer checks it against the library. Brings: no design round. Asks of you: one tap a week. Costs: nothing now.
    B. Draw it first (v57) — Brings: you see it before it is built. Costs: one design round.
  2. **The weekly sample for the hand check** (AC42: 20 events and every waiting step, exported for a reviewer).
    A. A tool, not a screen — a script in the desk's tools that the Chief of Staff runs weekly; nothing on screen. Brings: nothing new to draw. Costs: nothing.
    B. A screen — needs a drawing first.
  3. **"What could not be found"** (AC48: when an address points at something no longer there).
    A. One line in the existing can't-read style — drawn as ProjectStates' line, checked by the Design reviewer.
    B. Draw it first (v57).
RECOMMENDATION: 1A, 2A, 3A: each uses what v56 already draws, or nothing on screen.
RISK CLASS: R1   REVERSIBILITY: reversible   BLAST RADIUS: the timeline's spec (S-015) and its build
DEFAULT: none (asked in the session; the freeze waits on it)   TIMEOUT: none

## Context
- The Critic's plan review of S-015, round 1, failed on B2: AC26's weekly link is drawn nowhere in v56 and no ruling allows it; findings 7 and 8 name AC42's export and AC48's not-found line (source: reviews/S-015/_plan-review-round1.md on orch/S-015-plan-review)
- The owner's earlier ruling 2A covered only the items its question listed (source: decisions/questions/P-005-s015-rulings.md)
- v56's More holds Notifications, Usage, Words and a "Mockup only" part that is not built (source: docs/design/library/components/MoreSheet/README.md)
