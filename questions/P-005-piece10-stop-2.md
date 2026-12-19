# Piece 10's round under S-025 and S-026 failed both reviews on eight fixable faults: one more round?

Milestone: M7

## In plain words
- The idea: a project's page on the timeline reads everything it draws, dates every record, keeps its read on the device, and never starves the desk's own reads.
- Established: the Builder built S-025 and S-026. No locked test that passed before fails now, and 26 more pass. A first open is right: an empty list says "Checking for anything newer…", and once read, no Service-Desk or Model-Lab row says "time not recorded" (round 3 had 855). Both reviewers still failed it, on eight faults, each held to a line of the frozen plans:
  - The time beside Now names the moment the page opened, not the time of the read it shows, and then stops moving.
  - On Personal-Org-Operating-Model, 141 ledger rulings show just above Now as "time not recorded", though the page read the versions that date them.
  - Opening from the read kept on the device takes about 2 seconds on the test machine and 7 to 9 on a stand-in phone, against the plan's 1.5 seconds. The whole list is built in one go; it needs building in slices or off the main thread. This is the largest fix.
  - "Checking Service-Desk…" shows twice on a later open.
  - While the list is read, At work now shows a lone green "at work" dot, when nothing is known to be at work.
  - When the commit list keeps failing, the page says "Checking" for ever and never "Can't read".
  - The desk's reserve under the floor prices four kinds of the desk's own reads short (the pull-request list, deployments, verdict reads and new heads' checks), so in a busy hour they eat the safety margin unseen.
  - One of the project's own tests (the first-open test) now fails, because it reads the old form.
- Left open: two of S-025's locked tests and its fake GitHub are wrong against the frozen plans (the next question).
- Next: with your yes, a fifth round on these eight faults, reviewed by both reviewers; then piece 10 joins the timeline's branch and piece 12 after it.
- Heading: pieces 10 and 12 join the timeline's branch.
- Outlook: Plan adjusted, Late.

WHY: A FAIL after the plans your ruling at the round 3 stop produced comes back to you (your answer on piece 10's stop).
OPTIONS:
  A. One more round, all eight (revise) — Brings: every fault fixed and reviewed; the page meets S-025 as frozen, phone speed included. Asks of you: allow a fifth round. Costs: about half a day of helpers' time; the speed fix is the bulk.
  B. One more round, speed later (revise) — Brings: the seven small faults fixed now; the 1.5-second limit is left to piece 15's sweep. Asks of you: a later open is slow on a phone until then, and S-025's limit is knowingly missed for now. Costs: a short round now, the speed work later.
  C. Stop piece 10 (stop) — Brings: nothing joins; piece 12 waits too. Asks of you: decide later what the page should do. Costs: the work so far sits unused.
RECOMMENDATION: A. Every fault is held to a line you froze, and the speed fault is what a phone user would feel first. Sure: high. Would change it: wanting the page on the branch sooner than its speed.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the timeline's project page only; nothing on the desk's main branch until the Build gate
DEFAULT: none   TIMEOUT: none

## Context
- The Design reviewer's round 4 failed the Now time, the undated ledger rulings, the kept read's speed, the doubled "Checking" line and the green dot (source: reviews/S-020-pieces/_design-page-round4.md)
- The Reviewer's round 4 failed the missing "Can't read" state, the short-priced reserve and the failing first-open test (source: reviews/S-020-pieces/_reviewer-page-round4.md)
- The owner chose a short spec before finishing piece 10 (source: decisions/questions/P-005-piece10-stop.md)
