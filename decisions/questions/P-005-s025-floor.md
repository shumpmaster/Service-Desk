Ruling: The desk's own reads go first — under the 500 floor, each read cycle serves the desk's own reads before the timeline page's, so the desk's own reads are never refused for the page's sake; written as a short spec extending S-025, checked by a Critic, frozen, and then held by S-025's locked checks
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 18 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2)
Milestone: M7

Question, as put: "S-025's test writer stopped, as your freeze asked it to. If the timeline page reads before the desk's own reads, the page stops at the 500 floor as it should. But the desk's own reads (Needs you, the runs at work) then use up GitHub's hourly allowance and are refused for about 40 minutes. The spec allows that order, yet its locked check forbids the refusals, so a desk built to the spec could fail. Which reads go first under the floor? (Card: questions/P-005-s025-floor.md)"

Options, as put:
  1. "Desk's reads first (Recommended)": "Under the floor, each cycle serves the desk's own reads before the page's, so Needs you is never starved by the timeline. The proof then holds. Costs a one-clause spec change, a Critic check and a refreeze."
  2. "Allow refusals": "Either order stays allowed. On a new device's first open, Needs you and the runs at work may stop updating for up to about 40 minutes until GitHub's hourly reset."
  3. "Stop S-025": "Nothing changes. Piece 10 and every piece after it wait."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-18 by the session's question tool, after the card was filed on the records branch (questions/P-005-s025-floor.md, merged to main in #551).

## The owner's words, verbatim
"Desk's reads first (Recommended)"

## How it is carried out
- S-025 is frozen and stands; by AGENTS.md ("an owner change after freezing becomes a new spec that extends the frozen one") the change is a short spec, S-026, extending S-025's AC4 and AC7 with the order rule and nothing else.
- A Critic checks S-026; on PASS it is frozen under this answer, which named the spec change, the Critic check and the freeze. On FAIL it comes back to the owner.
- The Check author then completes S-025's checks to the order rule, with the Critic's other findings (reviews/S-025/_critic-checks-round1.md), and a Critic checks them again.
