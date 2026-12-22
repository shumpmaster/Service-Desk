Ruling: A — S-025's adding-commit helper follows S-020's main-line rule for the four card-map rows of table rule (x) (:116 a spec is drafted, :120 a spec is frozen, :148 a fact is filed in the library, :151 an experiment is registered); every other record event still holds to its file's first commit
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 21 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf)
Milestone: M7

Question, as put: "S-025 adding-commit card (P-005-s025-adding-commit, filed in #580): the hand check found that a project's page never showed 'spec drafted', 'spec frozen' or 'experiment registered', because most files arrive on main through a merge. The fix dates these four kinds by that merge, as S-020's plan says, and 13 events now show on Service-Desk's page. One locked S-025 test holds every record event to the file's first commit and now fails on them. Which way?"

Options, as put:
  1. "Follow the plan's rule (Recommended)": "A (revise): the Check author adds the four kinds to the test helper's exceptions, a Critic checks it, then both reviewers judge the fix before it joins. Every other event still holds to its first commit."
  2. "Keep the test as is": "B (keep): no change to locked tests; the fix is set aside and pages never show these four kinds."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-21 by the session's question tool, after the question file was filed in #580.

## The owner's words, verbatim
"Follow the plan's rule (Recommended)"

## How it is carried out
- Ledger entry L-0102 on item/P-005 records the answer.
- The Check author corrects tests/acceptance/S-025/s025-lib.mjs on build/check-author/S-025-mainline; a Critic checks it; the Reviewer and the Design reviewer judge build/builder/S-020-mainline before it joins item/P-005.
