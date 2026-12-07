# Ruling needed: what the "Late" banner says when the desk has never read anything yet

Milestone: M7

## In plain words
- The idea: the timeline shows a "Late" banner when no read has worked for more than 4 minutes. Its words give the time of the last read.
- Established: on a device's very first open, there is no last read, so those words would be false. Piece 9 drew its own words: "Late: no read has worked in the 6 minutes since the desk opened. The desk reads every 2 minutes, so nothing here is known yet." The Design reviewer passed how it looks; the Definer says new words on a frozen design are yours to approve. A device that has read before keeps the usual words, with its last read's time.
- Left open: whether to add these words.
- Next: on A, the words go into S-023 (or its own small plan) as AC14a; on B, a first open shows only "Checking <project>…" and no banner.
- Heading: M7 built, then the Build gate.
- Outlook: On course.

WHY: On a first open with a broken connection, the desk otherwise says nothing about being late.
OPTIONS:
  A. Add the words (approve) — Brings: a first open that tells you the desk is late and knows nothing yet. Asks of you: nothing more. Costs: one criterion in the next plan.
  B. No banner on a first open (revise) — Brings: no new words. Asks of you: nothing. Costs: a first open with a broken connection only shows "Checking…".
RECOMMENDATION: A. It is the honest state, and it reuses the banner you already approved. Sure: medium. Would change it: you prefer fewer words.
RISK CLASS: R1 (words)   REVERSIBILITY: reversible   BLAST RADIUS: one banner's words on a first open
DEFAULT: none   TIMEOUT: none

## Context
- The Definer's note on AC14 and the drafted AC14a (source: docs/reports/P-005-S-020-definer-due-times.md)
- The Design reviewer's pass on the banner (source: reviews/S-020-pieces/_design-home-round2.md)
