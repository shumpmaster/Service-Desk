Ruling: A in all four — (1) every later-work red test is listed by name in a ledger entry, and any red test not on the list blocks the merge; (2) the Words sheet stays as frozen and the test stops asking it for four names; (3) the timeline reads the recent review forms as the next item after M7, a recorded gap until then; (4) the test writer corrects the one faulty locked test
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 21 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGHzHFPtpDwprjqJr9A)
Milestone: M7

Questions, as put:
  1. "M7 and later work's failing tests (card questions/P-005-m7-red-checks.md, in #599). One run of locked tests covers M7, M8 and the after-launch work, and its notes allow only two failing. Most of the 98 failing test things not built yet: M8's alerts, one-tap actions and handovers, and the after-launch counts and notes. How should they count at M7?"
     Options: "List them by name (Recommended)": "A ledger entry names every later-work test allowed to fail at M7. Any failing test not on the list blocks the merge." / "Wait for that work": "The timeline merges only when M8 and the after-launch work are built too. Likely weeks."
  2. "The Words sheet (same card, #599). The design you froze has no entry for four kinds of waiting step: Question, Design gate, Failure card and Deploy. A locked test asks for them. You earlier ruled "Design stands, fix test" on this sheet's order and wording. Which gives way here?"
     Options: "Design stands, fix test (Recommended)": "Words stays as frozen. The test writer stops the test asking for the four names, and a Critic checks the change." / "Add the four words": "Words explains all four. A small change to the frozen design, with a Design review."
  3. "Recent reviews missing from the timeline (same card, #599). The timeline shows no "review passed" or "review failed" for 82 reviews of its own pieces and 18 reviews of four recent plans, because their files use forms it doesn't know. Their commits still show. M7's goal says "every recorded event". When should this be fixed?"
     Options: "Next item after M7 (Recommended)": "Recorded as a known gap in M7. You get the timeline sooner, without those review results at first." / "Before M7": "M7 waits for a plan revision, its reviews, new tests and a build. Every recorded review then shows from the first day."
  4. "One faulty locked test (same card, #599). The test for opening an already-answered step crashes on a sample entry that has no id, so it fails whatever the desk does. There is also a real fault behind it, which is being fixed now. May the test be corrected?"
     Options: "Correct the test (Recommended)": "The test writer makes it skip entries with no id, and nothing else. A Critic checks it still catches the real fault." / "Leave it failing": "The test stays untouched and goes on the list of known failures. The desk's fix rests on the builder's own test."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-21 by the session's question tool, after the question file was filed in #599.

## The owner's words, verbatim
1. "List them by name (Recommended)"
2. "Design stands, fix test (Recommended)"
3. "Next item after M7 (Recommended)"
4. "Correct the test (Recommended)"

## How it is carried out
- Ledger entry L-0121 on the merge branch for item/P-005 records the four answers. The list of later-work tests, by name, goes in a ledger entry of its own once M7's fixes have joined and the full run has been read against it.
- The Check author makes the two test corrections on build/check-author/S-020-m7-tests; a Critic checks them before they join.
- The review forms join the next items after M7, beside the history re-read (L-0112, L-0114).
